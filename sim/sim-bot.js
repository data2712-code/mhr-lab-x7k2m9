/* ===================================================================
   MHR BATTLE SIM — BOT (sim-bot.js)          v0.15 · Easy/Normal/Hard/Expert
   ===================================================================
   Dipakai untuk uji otomatis dan sebagai lawan mode Latihan (riwayat #50–#51). Tiga gaya:
   - 'random' : memilih acak di antara aksi sah (level Easy).
   - 'greedy' : heuristik sederhana (memanggil karakter kuat, menyerang
                Weakness atau target yang lebih lemah) (level Normal).
   - 'hard'   : mencoba kandidat pada salinan yang dikaburkan lalu menilai hasil giliran (level Hard).
   Bot hanya membaca informasi yang boleh dilihat pemainnya sendiri:
   tangan sendiri, FIELD terbuka kedua pihak, jumlah kartu lawan.
   RNG bot terpisah dari RNG pertandingan.
   =================================================================== */
(function (root) {
  'use strict';
  const S = (typeof module !== 'undefined' && module.exports) ? require('./sim.js') : root.MHRSim;

  function makeRng(seed) {
    let s = seed >>> 0;
    return function () {
      let t = (s = (s + 0x6D2B79F5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  // o2.61: prompt distinct:'name' (BP01-040) — kandidat hanya satu kartu per nama, supaya pilihan bot tidak ditolak mesin.
  const fromOf = (st, pr) => { if (pr.distinct !== 'name' || st.lg148) return pr.from; const seen = new Set(); return pr.from.filter(i => { const n = S.nameOf(st, i); if (seen.has(n)) return false; seen.add(n); return true; }); };

  function chooseRandom(st, rng) {
    const pr = st.prompt;
    if (pr.type === 'discard') return discardLowest(st, pr);
    if (pr.type === 'choose') {
      const from = fromOf(st, pr).slice(), n = Math.min(from.length, pr.min + Math.floor(rng() * (pr.max - pr.min + 1)));
      for (let i = from.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const x = from[i]; from[i] = from[j]; from[j] = x; }
      return { t: 'choose', cards: from.slice(0, n) };
    }
    let acts = S.legalActions(st, { limit: 200 });
    if (pr.type === 'main' && acts.length > 1 && rng() < 0.75) acts = acts.filter(a => a.t !== 'endAction');
    return pick(rng, acts);
  }

  function value(st, iid) { return S.getPower(st, iid) + 400 * S.getR(st, iid); }
  function discardLowest(st, pr) {
    const h = st.P[pr.p].hand.slice().sort((a, b) => value(st, a) - value(st, b));
    return { t: 'discard', cards: h.slice(0, pr.n) };
  }

  /* v0.15 (riwayat #208): angka-angka aturan greedy jadi parameter. GP0 = nilai v0.14 (level Normal tetap memakainya);
     simulasi di dalam Hard/Expert bisa memakai set lain (opt.gp) yang disetel lewat pertandingan bot-vs-bot. */
  const GP0 = { callMin: 1500, acti: 0.45, depHand: 2, ctrActi: 0.3, mullLv: 6, mullKeep: 2 };
  let ROLL_GP = null;   // parameter greedy untuk simulasi Hard/Expert (null = GP0); diisi setelah penyetelan (riwayat #208)
  function rollPol(o) {
    if (o && o.pol === 'L' && LEARNED) return chooseLearned;
    const gp = o && o.gp !== undefined ? o.gp : ROLL_GP;
    return gp ? (c, r) => chooseGreedy(c, r, gp) : chooseGreedy;
  }
  function chooseGreedy(st, rng, gp) {
    const pr = st.prompt, p = pr.p, P = st.P[p], G = gp || GP0;
    switch (pr.type) {
      case 'mulligan': {
        // Kembalikan kartu Lv6 kalau tangan berisi lebih dari 2.
        const big = P.hand.filter(i => S.getLv(st, i) >= G.mullLv);
        return { t: 'mulligan', cards: big.length > G.mullKeep ? big.slice(G.mullKeep) : [] };
      }
      case 'main': {
        const acts = S.legalActions(st);
        // v0.15 (opsi gp.depFirst / gp.actiFirst, riwayat #209): pemain pemenang sering Base Deployment (tarik 1) dan ACTI sebelum CALL.
        if (G.depFirst) { const d0 = acts.filter(a => a.t === 'deploy'); if (d0.length && P.hand.length > G.depHand) return d0.sort((x, y) => value(st, x.c) - value(st, y.c))[0]; }
        if (G.actiFirst) { const a0 = acts.filter(a => a.t === 'acti'); if (a0.length && rng() < G.acti) return pick(rng, a0); }
        // 1) CALL terbaik ke BATTLE yang kosong (power tertinggi), korban sesedikit mungkin dari BASE.
        const calls = acts.filter(a => a.t === 'call' && a.to !== 'BASE');
        if (calls.length) {
          const score = a => {
            const lostBattle = (a.cost || []).filter(i => S.locate(st, i).zone === 'bat').reduce((s, i) => s + value(st, i), 0);
            const need = { F: 1, W1: 2, W2: 2, B: 3 }[a.to];          // R minimum agar bisa menjangkau FRONT lawan
            const slotBonus = (S.getR(st, a.c) >= need ? 300 : -3000) + (a.to === 'F' ? 200 : 0);
            return value(st, a.c) - lostBattle - 50 * (a.cost || []).length + slotBonus + rng();
          };
          const best = calls.sort((x, y) => score(y) - score(x))[0];
          if (score(best) > G.callMin) return best;
        }
        // 2) Pindahkan karakter BASE ke slot BATTLE kosong.
        const moveUp = acts.filter(a => a.t === 'bbmove' && a.to !== 'BASE');
        if (moveUp.length) return moveUp.sort((x, y) => value(st, y.c) - value(st, x.c))[0];
        // 2b) Efek ACTI (pasang Hulk Buster / Black Widow, dsb.) kadang-kadang.
        const actis = acts.filter(a => a.t === 'acti');
        if (actis.length && rng() < G.acti) return pick(rng, actis);
        // 3) Base Deployment kartu paling lemah (menambah bahan korban, tarik 1).
        const dep = acts.filter(a => a.t === 'deploy');
        if (dep.length && P.hand.length > G.depHand) return dep.sort((x, y) => value(st, x.c) - value(st, y.c))[0];
        return { t: 'endAction' };
      }
      case 'arrange': {
        // Isi BACK dengan R>=3, WING dengan R>=2, FRONT dengan karakter terkuat sisanya,
        // supaya sebanyak mungkin karakter bisa menjangkau FRONT lawan.
        const chars = S.SLOTS.map(s => P.bat[s]).filter(Boolean).sort((a, b) => S.getR(st, b) - S.getR(st, a) || S.getPower(st, b) - S.getPower(st, a));
        const map = { F: null, W1: null, W2: null, B: null }, rest = chars.slice();
        const take = min => { const i = rest.findIndex(c => S.getR(st, c) >= min); return i < 0 ? null : rest.splice(i, 1)[0]; };
        map.B = take(3); map.W1 = take(2); map.W2 = take(2);
        rest.sort((a, b) => S.getPower(st, b) - S.getPower(st, a));
        map.F = rest.shift() || null;
        ['W1', 'W2', 'B'].forEach(s => { if (!map[s] && rest.length) map[s] = rest.shift(); });
        return S.check(st, { t: 'arrange', map }) ? { t: 'arrange', map: null } : { t: 'arrange', map };
      }
      case 'attack': {
        const atk = S.attackersNow(st);
        let best = null, bestScore = -Infinity;
        atk.forEach(a => {
          const pa = S.getPower(st, a);
          S.targetsFor(st, a).forEach(tg => {
            let sc;
            let air = false;
            if (!tg.iid) sc = 10000;                                  // Weakness = Rush Point
            else if (S.hasAbility(st, a, 'air')) { sc = 9000; air = true; }   // AIR STRIKE: area terisi = Weakness
            else { const pd = S.getPower(st, tg.iid); sc = pa > pd ? 5000 + pd : pa === pd ? 100 : -1000; }
            sc += rng();
            if (sc > bestScore) { bestScore = sc; best = air ? { t: 'attack', a, tg: tg.slot, air: true } : { t: 'attack', a, tg: tg.slot }; }
          });
        });
        if (best && bestScore > 0) return best;
        return { t: 'noAttack', a: atk[0] };
      }
      case 'counter': {
        if (st.vanilla) return { t: 'pass' };
        const acts = S.legalActions(st);
        const b = st.bt && st.bt.cur;
        // COUNTER CALL ke area yang sedang diserang sebagai Weakness.
        const cc = acts.filter(a => a.t === 'ccall' && b && !b.tg && a.to === b.slot && pr.p !== st.tp);
        if (cc.length) return cc[0];
        const ac = acts.filter(a => a.t === 'acti');
        if (ac.length && rng() < G.ctrActi) return pick(rng, ac);
        return { t: 'pass' };
      }
      case 'discard': return discardLowest(st, pr);
      case 'opt': return { t: 'opt', yes: true };
      case 'yesno': return { t: 'yesno', yes: true };
      case 'order': return { t: 'order', job: pr.jobs[0].id };
      case 'choose': {
        const from = fromOf(st, pr).slice();
        if (pr.prefer === 'high') from.sort((a, b) => value(st, b) - value(st, a)); else from.sort((a, b) => value(st, a) - value(st, b));
        return { t: 'choose', cards: from.slice(0, pr.max) };
      }
      case 'retarget': {
        const ts = S.targetsFor(st, pr.a);
        const w = ts.find(t => !t.iid);
        return { t: 'retarget', tg: (w || ts.sort((x, y) => S.getPower(st, x.iid) - S.getPower(st, y.iid))[0]).slot };
      }
    }
    return S.legalActions(st)[0];
  }

  /* ---------- 'hard' (keputusan pemilik O-13, 7 Nov 2026: level Easy / Normal / Hard) ----------
     Untuk keputusan penting (aksi utama, serangan, Counter, opsi efek) bot mencoba setiap kandidat pada
     SALINAN permainan, menjalankan sisa giliran dengan gaya greedy, lalu menilai hasilnya.
     Kejujuran informasi: sebelum setiap percobaan, salinan "dikaburkan" — kartu HAND lawan dicampur
     dengan Deck lawan lalu dibagi ulang secara acak, Deck sendiri dikocok, RNG pertandingan diganti, dan
     Siaga lawan dikosongkan. Jadi bot tidak melihat isi HAND lawan, urutan Deck, atau hasil acak berikutnya. */
  const HARD_TYPES = { main: 1, attack: 1, counter: 1, opt: 1, yesno: 1, pick: 1, retarget: 1 };
  const HARD_MAX_CAND = 14, HARD_BUDGET_MS = 260, HARD_SAMPLES = 2;
  function shuffleArr(rng, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function hiddenClone(st, me, rng) {
    const L = st.log, A = st.actions;
    st.log = []; st.actions = [];
    let c;
    try { c = S.clone(st); } finally { st.log = L; st.actions = A; }
    c.log = new Array(L.length); c.actions = [];
    c.noPreview = true;                    // o2.40: pratinjau akibat efek hanya untuk tampilan, tidak perlu di simulasi bot
    const o = 1 - me, O = c.P[o], hn = O.hand.length;
    const pool = shuffleArr(rng, O.hand.concat(O.deck));
    O.hand = pool.slice(0, hn); O.deck = pool.slice(hn); O.armed = [];
    shuffleArr(rng, c.P[me].deck);
    c.rng = Math.floor(rng() * 4294967296) >>> 0;
    return c;
  }
  /* v0.15 (riwayat #208): bobot penilaian posisi jadi parameter (EW0 = nilai v0.14), supaya bisa disetel lewat pertandingan bot. */
  const EW0 = { rp: 1300, rp7: 600, occ: 220, pw: 8, r: 60, empty: 320, base: 35, hand: 70, handCap: 7, deck: 450, rpHi: 400, handDiff: 25 };
  let EW = EW0;
  function boardScore(st, p, w) {
    w = w || EW; const P = st.P[p];
    let s = 0;
    S.SLOTS.forEach(sl => {
      const i = P.bat[sl];
      if (i) s += w.occ + S.getPower(st, i) / w.pw + w.r * S.getR(st, i);
      else s -= w.empty;                                         // Weakness terbuka
    });
    s += w.base * P.base.length + w.hand * Math.min(P.hand.length, w.handCap);
    if (P.deck.length < 6) s -= (6 - P.deck.length) * w.deck;    // 103.1.b: Deck habis = kalah
    return s;
  }
  function evaluate(st, me, w) {
    if (st.result) return st.result.winner === me ? 1e6 : st.result.winner < 0 ? 0 : -1e6;
    w = w || EW; const o = 1 - me;
    return w.rp * (st.P[me].rp - st.P[o].rp) + (st.P[me].rp >= 7 ? w.rp7 : 0) - (st.P[o].rp >= 7 ? w.rp7 : 0) +
      boardScore(st, me, w) - boardScore(st, o, w);
  }
  // Jalankan sisa giliran (kedua pihak greedy) sampai giliran berganti atau permainan selesai.
  function rollout(c, rng, turn0, pol) {
    pol = pol || chooseGreedy;
    for (let k = 0; k < 160 && !c.result && c.prompt && c.turn === turn0; k++) {
      const a = c.prompt.type === 'rps' ? { t: 'rps', v: 'rock' } : pol(c, rng);
      if (!S.apply(c, a).ok) break;
    }
  }
  function chooseHard(st, rng, opt) {
    const pr = st.prompt, pol = rollPol(opt);
    if (!pr || !HARD_TYPES[pr.type] || st.vanilla && pr.type === 'counter') return chooseGreedy(st, rng);
    let acts = S.legalActions(st, { limit: 200 });
    if (acts.length <= 1) return acts[0] || chooseGreedy(st, rng);
    const g = chooseGreedy(st, rng), gk = JSON.stringify(g);
    // Kandidat: pilihan greedy selalu ikut; sisanya diambil acak bila terlalu banyak.
    let rest = shuffleArr(rng, acts.filter(a => JSON.stringify(a) !== gk));
    if (((opt && opt.order) || ORDER_DEF) === 'L' && LEARNED && LEARN_TYPES[pr.type]) { const gk2 = akey(g); rest = rest.map(a => [scoreL(st, a, LEARNED, gk2), a]).sort((x, y) => y[0] - x[0]).map(x => x[1]); }
    const cand = [g].concat(rest.slice(0, HARD_MAX_CAND - 1));
    const me = pr.p, t0 = Date.now();
    let best = g, bestV = -Infinity;
    for (let ci = 0; ci < cand.length; ci++) {
      if (ci > 0 && Date.now() - t0 > HARD_BUDGET_MS) break;
      let v = 0;
      for (let s = 0; s < HARD_SAMPLES; s++) {
        const c = hiddenClone(st, me, rng);
        if (!S.apply(c, cand[ci]).ok) { v = -Infinity; break; }
        rollout(c, rng, st.turn, pol);
        v += evaluate(c, me, opt && opt.ew);
      }
      v = v / HARD_SAMPLES + (ci === 0 ? 40 : 0) + rng();          // seri: condong ke pilihan greedy
      if (v > bestV) { bestV = v; best = cand[ci]; }
    }
    return best;
  }

  /* ---------- 'expert' (laporan #10, keputusan pemilik 13 Nov 2026: Bot Hard terlalu mudah → level Expert) ----------
     Sama jujurnya dengan Hard (salinan dikaburkan: tidak melihat HAND lawan, urutan Deck, atau hasil acak), tetapi:
     - lebih banyak kandidat & sampel, waktu berpikir lebih panjang;
     - ikut menimbang pilihan efek (choose), susunan Reposition (arrange), dan urutan efek (order);
     - penilaian Rush Point bertingkat (makin dekat 9 makin berharga) + selisih kartu HAND.
     Uji 80 pertandingan bot-vs-bot (13 Nov 2026): Expert menang 49–31 (61%) melawan Hard. Simulasi sampai akhir giliran
     lawan (opt.long) diuji dan justru lebih lemah (14–26), jadi tidak dipakai bawaan.
     v0.14 (14 Nov 2026, laporan #15 "Expert is still too easy"): penilaian = rata-rata dua cakrawala (opt.mix 0,5): akhir giliran
     sendiri DAN akhir giliran lawan berikutnya, jadi serangan balik lawan ikut ditimbang; waktu berpikir sampai ±1,2 dtk.
     Uji dengan 9 deck juara turnamen: 53% melawan Expert lama (800 pertandingan, 4 varian), 57% melawan Hard (200).
     Penilaian v2 (opt.ev 'x2'), sampel/kandidat lebih banyak diuji dan tidak lebih baik, jadi tidak dipakai bawaan. */
  const EXP_TYPES = { main: 1, attack: 1, counter: 1, opt: 1, yesno: 1, pick: 1, retarget: 1, choose: 1, arrange: 1, order: 1 };
  const EXP_MAX_CAND = 22, EXP_BUDGET_MS = 1200, EXP_SAMPLES = 3, EXP_MIX = 0.5;
  function chooseCands(st, rng) {
    const pr = st.prompt, out = [], seen = new Set();
    const add = cards => { const k = cards.slice().sort().join(','); if (!seen.has(k) && cards.length >= pr.min && cards.length <= pr.max) { seen.add(k); out.push({ t: 'choose', cards }); } };
    const F = fromOf(st, pr), hi = F.slice().sort((a, b) => value(st, b) - value(st, a));
    add(hi.slice(0, pr.max)); add(hi.slice().reverse().slice(0, pr.max)); if (pr.min < pr.max) add(hi.slice(0, pr.min));
    for (let k = 0; k < 10 && out.length < 8; k++) { const n = pr.min + Math.floor(rng() * (pr.max - pr.min + 1)); add(shuffleArr(rng, F.slice()).slice(0, n)); }
    return out;
  }
  function arrangeCands(st, rng) {
    const P = st.P[st.prompt.p], chars = S.SLOTS.map(s => P.bat[s]).filter(Boolean), out = [{ t: 'arrange', map: null }];
    const g = chooseGreedy(st, rng); if (g.map) out.push(g);
    for (let k = 0; k < 6; k++) {
      const sl = shuffleArr(rng, S.SLOTS.slice()), map = { F: null, W1: null, W2: null, B: null };
      chars.forEach((c, i) => { map[sl[i]] = c; });
      if (!S.check(st, { t: 'arrange', map })) out.push({ t: 'arrange', map });
    }
    return out;
  }
  function rolloutLong(c, rng, turn0, pol) {
    pol = pol || chooseGreedy;
    for (let k = 0; k < 420 && !c.result && c.prompt && c.turn <= turn0 + 1; k++) {
      const a = c.prompt.type === 'rps' ? { t: 'rps', v: pick(rng, RPS) } : pol(c, rng);
      if (!S.apply(c, a).ok) break;
    }
  }
  function evaluateX(st, me, w) {
    if (st.result) return st.result.winner === me ? 1e6 : st.result.winner < 0 ? 0 : -1e6;
    w = w || EW; const o = 1 - me, rm = st.P[me].rp, ro = st.P[o].rp;
    // Rush Point makin berharga mendekati 9 (RP_WIN); ancaman lawan di 7–8 dihitung berat.
    const rpv = r => w.rp * r + (r >= 6 ? w.rpHi * (r - 5) : 0);
    return rpv(rm) - rpv(ro) + boardScore(st, me, w) - boardScore(st, o, w) + w.handDiff * (st.P[me].hand.length - st.P[o].hand.length);
  }
  // Penilaian v2 (uji 14 Nov 2026): Weakness dihitung sebagai ancaman Rush Point nyata — tiap area BATTLE kosong yang bisa
  // diserang lawan pada giliran berikutnya bernilai mendekati 1 Rush Point, dibatasi jumlah penyerang yang bisa lawan siapkan.
  function sideV2(st, p, wEmpty) {
    const P = st.P[p], O = st.P[1 - p];
    let s = 0, empty = 0;
    S.SLOTS.forEach(sl => { const i = P.bat[sl]; if (i) s += 220 + S.getPower(st, i) / 8 + 60 * S.getR(st, i); else empty++; });
    const oppAtk = S.SLOTS.filter(sl => O.bat[sl]).length + Math.min(3, O.hand.length);
    s -= wEmpty * Math.min(empty, oppAtk);
    s += 35 * P.base.length + 70 * Math.min(P.hand.length, 7);
    if (P.deck.length < 6) s -= (6 - P.deck.length) * 450;
    return s;
  }
  function evaluateX2(st, me, wEmpty) {
    if (st.result) return st.result.winner === me ? 1e6 : st.result.winner < 0 ? 0 : -1e6;
    const o = 1 - me, rpv = r => 1300 * r + (r >= 6 ? 400 * (r - 5) : 0);
    // giliran siapa berikutnya: pihak yang akan diserang lebih dulu menanggung ancaman penuh, pihak lain setengahnya
    const meNext = st.tp === me && st.phase !== 'end' ? 0.5 : 1, opNext = 1.5 - meNext;
    return rpv(st.P[me].rp) - rpv(st.P[o].rp) + sideV2(st, me, wEmpty * meNext) - sideV2(st, o, wEmpty * opNext) + 25 * (st.P[me].hand.length - st.P[o].hand.length);
  }
  function chooseExpert(st, rng, opt) {
    const pr = st.prompt;
    const o = Object.assign({ cand: EXP_MAX_CAND, ms: EXP_BUDGET_MS, n: EXP_SAMPLES, mix: EXP_MIX }, opt || {});
    if (!pr || !(o.types || EXP_TYPES)[pr.type] || st.vanilla && pr.type === 'counter') return chooseGreedy(st, rng);
    let acts = pr.type === 'choose' ? chooseCands(st, rng) : pr.type === 'arrange' ? arrangeCands(st, rng)
      : pr.type === 'order' ? pr.jobs.map(j => ({ t: 'order', job: j.id })) : S.legalActions(st, { limit: 300 });
    if (acts.length <= 1) return acts[0] || chooseGreedy(st, rng);
    const g = chooseGreedy(st, rng), gk = JSON.stringify(g);
    let rest = shuffleArr(rng, acts.filter(a => JSON.stringify(a) !== gk));
    // v0.15: kandidat diurutkan penilai hasil belajar (langkah yang mirip pilihan pemain pemenang dicoba lebih dulu)
    const gk2 = akey(g);
    if ((o.order || ORDER_DEF) === 'L' && LEARNED && LEARN_TYPES[pr.type]) rest = rest.map(a => [scoreL(st, a, LEARNED, gk2), a]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
    const cand = [g].concat(rest.slice(0, o.cand - 1));
    const me = pr.p, t0 = Date.now(), pol = rollPol(o);
    const sample = a => {
      const c = hiddenClone(st, me, rng);
      if (!S.apply(c, a).ok) return -Infinity;
      if (o.long) rolloutLong(c, rng, st.turn, pol); else rollout(c, rng, st.turn, pol);
      let e = o.ev === 'h' ? evaluate(c, me, o.ew) : o.ev === 'x2' ? evaluateX2(c, me, o.we || 700) : evaluateX(c, me, o.ew);
      if (o.mix && !c.result) { rolloutLong(c, rng, st.turn, pol); e = (1 - o.mix) * e + o.mix * (o.ev === 'x2' ? evaluateX2(c, me, o.we || 700) : evaluateX(c, me, o.ew)); }
      return e;
    };
    if (o.sh) {
      /* opt.sh (uji v0.15): "successive halving" — semua kandidat dicoba sekali, lalu sisa waktu dipakai untuk menambah sampel
         pada kandidat terbaik (separuh teratas tiap putaran), jadi pilihan akhir tidak ditentukan oleh satu-dua sampel yang kebetulan. */
      const R = [];
      for (let ci = 0; ci < cand.length; ci++) {
        if (ci > 0 && Date.now() - t0 > o.ms * 0.45) break;
        const e = sample(cand[ci]); R.push({ a: cand[ci], s: e, n: 1, b: ci === 0 ? 60 : 0 });
      }
      let live = R.filter(r => r.s > -Infinity);
      const mean = r => r.s / r.n + r.b;
      while (live.length > 1 && Date.now() - t0 < o.ms) {
        live.sort((x, y) => mean(y) - mean(x));
        live = live.slice(0, Math.max(2, Math.ceil(live.length / 2)));
        for (const r of live) { if (Date.now() - t0 > o.ms) break; const e = sample(r.a); if (e === -Infinity) { r.s = -Infinity; } else { r.s += e; r.n++; } }
        if (live.every(r => r.n >= 12)) break;
      }
      let best = g, bestV = -Infinity;
      for (const r of R) { const v = mean(r) + rng(); if (v > bestV) { bestV = v; best = r.a; } }
      return best;
    }
    let best = g, bestV = -Infinity;
    for (let ci = 0; ci < cand.length; ci++) {
      if (ci > 0 && Date.now() - t0 > o.ms) break;
      let v = 0;
      for (let s = 0; s < o.n; s++) {
        const e = sample(cand[ci]);
        if (e === -Infinity) { v = -Infinity; break; }
        v += e;
      }
      v = v / o.n + (ci === 0 ? 60 : 0) + rng();
      if (v > bestV) { bestV = v; best = cand[ci]; }
    }
    return best;
  }

  /* ---------- v0.15 (riwayat #208): penilai langkah hasil belajar ----------
     feat(st, a) mengubah satu aksi sah menjadi vektor ciri (hanya informasi yang boleh dilihat pemain: kartu sendiri, FIELD terbuka).
     Bobot LEARNED dilatih di luar browser (mhr-simulator\analisis-bot\latih.js) dari langkah pemain pemenang di riwayat pertandingan
     online dan dari pertandingan bot; dipakai (1) sebagai kebijakan di dalam simulasi Hard/Expert (opt.pol 'L') dan (2) untuk
     mengurutkan kandidat Hard/Expert (bawaan sejak v0.15, lihat LEARNED). opt.order 'none' atau setLearned(null) = perilaku v0.14. */
  const FEAT_N = 33;   // [32] = aksi ini pilihan greedy (model belajar kapan menyimpang dari greedy)
  const akey = a => [a.t, a.c, a.to, a.a, a.tg, a.air ? 1 : 0, a.eff, a.yes, (a.cost || []).slice().sort().join('.')].join('|');
  const NEED = { F: 1, W1: 2, W2: 2, B: 3 };
  function feat(st, a, gk) {
    const f = new Float32Array(FEAT_N), p = st.prompt.p, P = st.P[p];
    if (gk && akey(a) === gk) f[32] = 1;
    switch (a.t) {
      case 'endAction': f[0] = 1; f[18] = S.SLOTS.filter(s => !P.bat[s]).length; f[19] = P.hand.length / 10; break;
      case 'call': {
        f[1] = 1; f[6] = S.getPower(st, a.c) / 1000; f[7] = S.getR(st, a.c); f[20] = S.getLv(st, a.c);
        f[8] = a.to !== 'BASE' && S.getR(st, a.c) >= NEED[a.to] ? 1 : 0; f[9] = a.to === 'F' ? 1 : 0; f[10] = a.to === 'BASE' ? 1 : 0;
        f[11] = (a.cost || []).length; f[12] = (a.cost || []).filter(i => S.locate(st, i).zone === 'bat').reduce((s, i) => s + value(st, i), 0) / 1000;
        f[13] = a.to !== 'BASE' && !P.bat[a.to] ? 1 : 0; f[14] = S.hasResolver && S.hasResolver(st.inst[a.c].no) ? 1 : 0;
        break;
      }
      case 'deploy': f[2] = 1; f[15] = value(st, a.c) / 1000; f[16] = P.hand.length >= 5 ? 1 : 0; break;
      case 'bbmove': if (a.to === 'BASE') f[4] = 1; else f[3] = 1; f[17] = value(st, a.c) / 1000; break;
      case 'acti': f[5] = 1; break;
      case 'attack': {
        const pa = S.getPower(st, a.a), tg = st.P[1 - p].bat[a.tg];
        if (!tg) f[21] = 1; else if (a.air) f[22] = 1;
        else { const pd = S.getPower(st, tg); if (pa > pd) { f[23] = 1; f[26] = pd / 1000; } else if (pa === pd) f[24] = 1; else f[25] = 1; }
        break;
      }
      case 'noAttack': f[27] = 1; break;
      case 'ccall': { const b = st.bt && st.bt.cur; if (b && !b.tg && a.to === b.slot) f[28] = 1; else f[29] = 1; break; }
      case 'pass': f[31] = 1; break;
    }
    if (a.t === 'acti' && st.prompt.type === 'counter') { f[5] = 0; f[30] = 1; }
    return f;
  }
  /* v0.15 (riwayat #209, 12 Des 2026): bobot dilatih dari 4.313 pertandingan pemain (sim_matches 11 Nov–11 Des 2026, 212 rb keputusan pemenang;
     akurasi meniru 53,1% vs greedy 48,3%). Dipakai HANYA untuk urutan kandidat Hard/Expert (ORDER_DEF): uji A/B vs v0.14 —
     Hard 52,6% ± 1,8 (3.000), Expert 52,1% ± 2,2 dan 51,9% ± 2,2 (2 × 2.000, seed & kumpulan deck berbeda). Sebagai kebijakan simulasi
     (opt.pol 'L') justru lebih lemah (Hard 43%), jadi tidak dipakai. opt.order 'none' = perilaku v0.14. */
  let LEARNED = Float32Array.from([0.9194,-0.5944,-0.1615,-0.578,0.3296,0.0015,0.0918,-0.0404,1.7172,0.017,-1.1502,-0.8074,-0.5983,-0.0902,-0.5944,0.0382,0.8872,-0.6475,-0.1815,-0.4158,-0.2053,1.5627,-0.0039,1.5419,0.9704,-2.6223,0.5718,-0.8333,-0.4225,-1.2362,-0.3073,1.9328,0.1852]);
  const ORDER_DEF = 'L';
  const LEARN_TYPES = { main: 1, attack: 1, counter: 1 };
  function scoreL(st, a, w, gk) { const f = feat(st, a, gk); let s = 0; for (let k = 0; k < FEAT_N; k++) s += f[k] * w[k]; return s; }
  function chooseLearned(st, rng, w) {
    w = w || LEARNED; const pr = st.prompt;
    if (!w || !pr || !LEARN_TYPES[pr.type] || st.vanilla && pr.type === 'counter') return chooseGreedy(st, rng);
    const acts = S.legalActions(st, { limit: 300 });
    if (acts.length <= 1) return acts[0] || chooseGreedy(st, rng);
    const gk = akey(chooseGreedy(st, rng));
    let best = null, bv = -Infinity;
    for (const a of acts) { const v = scoreL(st, a, w, gk) + rng() * 1e-3; if (v > bv) { bv = v; best = a; } }
    return best;
  }

  // Jankenpon (O-14): pilihan acak murni, tidak melihat pilihan lawan.
  const RPS = ['rock', 'paper', 'scissors'];
  function choose(st, style, rng, opt) {
    if (st.prompt && st.prompt.type === 'rps') return { t: 'rps', v: pick(rng, RPS) };
    return (style === 'random' ? chooseRandom : style === 'hard' ? chooseHard : style === 'expert' ? chooseExpert : style === 'learned' ? chooseLearned : (s, r) => chooseGreedy(s, r, opt && opt.gp))(st, rng, opt);
  }

  const API = { makeRng, choose, chooseRandom, chooseGreedy, chooseHard, chooseExpert, chooseLearned, feat, FEAT_N, akey, GP0, EW0, setEW: w => { EW = w ? Object.assign({}, EW0, w) : EW0; }, getEW: () => EW,
    setRollGP: g => { ROLL_GP = g || null; }, getRollGP: () => ROLL_GP,
    setLearned: w => { LEARNED = w ? Float32Array.from(w) : null; }, getLearned: () => LEARNED };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.MHRBot = API;
})(typeof window !== 'undefined' ? window : this);
