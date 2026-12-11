/* ===================================================================
   MHR BATTLE SIM — PAPAN (sim-ui.js)        Tahap 3 · UI v5 "Broadcast" + Sandbox + Siaga
   UI v5 (riwayat #40–#41) + #52–#54: pelat pemain gaya Tabletop (lawan di atas papan, Anda di bawah di samping HAND,
   avatar dengan cincin jam), kapsul giliran·fase·jam + baki keputusan di tengah papan, Timeline di kanan, popover kartu
   (info + aksi) saat kartu diketuk/diklik, panel kanan hanya Play-by-play, tanpa kotak Continue (kilasan Rush Point
   hilang sendiri). Warna pemain mengikuti sudut pandang (bawah = biru, atas = merah).
   UI v3 (riwayat #32): perencana serangan, rincian stat, panel Counter, log berfilter, drag & drop (tekan-tahan),
   jam giliran/respons, efek suara (sim-sound.js).
   Semua teks yang tampil di layar berbahasa Inggris (keputusan pemilik 29 Okt 2026, riwayat #14).
   ===================================================================
   Papan pass-and-play lokal. Semua aturan ada di sim.js; berkas ini hanya
   menampilkan status, menerjemahkan klik menjadi aksi, dan menjaga
   informasi tersembunyi (tangan & kartu tertutup lawan, layar serah-terima).
   Mode Sandbox (Tahap 1c): satu orang memegang kedua pihak, semua kartu terbuka,
   tanpa layar serah-terima; editor posisinya ada di sim-sandbox.js.
   Mode online (O2, riwayat #63): G = status bayangan dari tampilan server (sim-shadow.js); aksi dikirim ke server
   lewat sim-online.js, server yang memutuskan; jam, Undo dengan izin lawan, dan hasil dari server.
   =================================================================== */
(function () {
  'use strict';
  const S = window.MHRSim, Bot = window.MHRBot, Shadow = window.MHRSimShadow;
  const BASE = window.MHRSIM_BASE || '../../mhr-lab-x7k2m9/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const COLOR = { Merah: '#E4442E', Kuning: '#F2B01E', Biru: '#3B87E8', Hijau: '#33A45C', Orange: '#E8821E', Purple: '#8B5CF6' };
  const PHASES = [['draw', 'Draw'], ['action', 'Action'], ['battle', 'Battle'], ['counterPhase', 'Counter'], ['end', 'End']];

  let G = null;
  const ui = {
    ctrl: ['human', 'human'], viewer: null, manualCounter: false,
    tab: 'log', sideOn: false, hover: null,  // UI v5: tab panel kanan, panel terbuka di HP, kartu yang disorot
    sel: null, mode: null, callType: 'call', cost: [], arr: null, arrPick: null, atk: null, tg: null, pick: [],
    hist: [], replay: null, botRng: null, botTimer: null, msg: '', mullSel: [], discSel: [], overClosed: false, sandbox: false,
    siagaAsked: null,                       // Siaga: pemain yang sudah ditanya sebelum serah-terima ini
    // UI v3
    timer: 'standard', clk: null,            // jam giliran/respons
    sndN: 0, logPrevN: 0, logF: 'all',       // suara: entri log yang sudah dibunyikan; log: entri baru, filter
    seenN: {}, flashN: null,                 // Timeline: batas kejadian 'baru' per penonton; kilasan Rush Point
    drag: null, justDragged: 0, dropDest: null, bottomP: 0,
    // Riwayat #50: mode (practice | friend | custom), level bot, nama deck, sisi "saya" untuk riwayat, sudah dicatat?
    gmode: 'custom', botLevel: 'normal', deckNames: [], youIdx: null, recorded: false
  };
  /* ---------- penyimpanan di perangkat (riwayat #50): permainan yang sedang berjalan + riwayat pertandingan offline ----------
     localStorage bisa kosong/terlarang (mode privat): semua akses dibungkus try/catch, tampilan tetap jalan tanpanya. */
  const KEY_CUR = 'mhrsim.current.v1', KEY_HIST = 'mhrsim.history.v1', HIST_MAX = 100;
  const store = {
    get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  };
  function savedGame() { const c = store.get(KEY_CUR); return c && c.code ? c : null; }
  function clearSaved() { store.del(KEY_CUR); }
  function history() { const h = store.get(KEY_HIST); return Array.isArray(h) ? h : []; }
  function histSet(list) { return store.set(KEY_HIST, list.slice(0, HIST_MAX)); }
  function histDel(id) { histSet(history().filter(r => r.id !== id)); }

  /* ---------------- muat data kartu ---------------- */
  function boot() {
    if (window.MHRSIM_CARDS_FAIL || !Array.isArray(window.CARDS)) {
      const e = $('loaderr'); e.style.display = 'block';
      e.innerHTML = '<b>Card data not found.</b>\nThe simulator reads <code>' + esc(BASE) + 'cards.js</code> from the site repo.\n' +
        'Make sure <code>GitHub\\mhr-simulator\\app\\index.html</code> and <code>GitHub\\mhr-lab-x7k2m9\\cards.js</code> are inside the same <code>GitHub</code> folder.';
      $('setup').style.display = 'none';
      return;
    }
    const n = S.init(window.CARDS);
    $('dbinfo').textContent = 'Data: ' + n + ' Characters from ' + BASE + 'cards.js (English card text) · engine v' + S.VERSION + '.' +
      (S.hiddenCount() ? ' ' + S.hiddenList() + ' (' + S.hiddenCount() + ' cards) are hidden until their card effects are ready.' : '');
    ['0', '1'].forEach(k => {
      // Tahap 5: deck komunitas dari data.js situs (nama deck saja) sebagai pilihan tambahan.
      const dk = $('dk' + k), cds = Array.isArray(window.DECK_KOMUNITAS) ? window.DECK_KOMUNITAS : [];
      const valid = cds.map((d, i) => ({ d, i })).filter(o => o.d && o.d.cd && !/</.test(o.d.cd));
      if (valid.length && !dk.querySelector('optgroup[data-cd]')) {
        const og = document.createElement('optgroup'); og.label = 'Community decks (MHR Deck Lab)'; og.setAttribute('data-cd', '1');
        valid.forEach(o => { const op = document.createElement('option'); op.value = 'cd:' + o.i; op.textContent = o.d.nm; og.appendChild(op); });
        dk.insertBefore(og, dk.querySelector('option[value="code"]'));
      }
      $('dk' + k).onchange = () => { $('dc' + k).style.display = $('dk' + k).value === 'code' ? 'block' : 'none'; };
    });
    $('btnStart').onclick = startNew;
    $('btnContinue').onclick = () => loadLog(false);
    $('btnReplay').onclick = () => loadLog(true);
    $('btnCopy').onclick = copyLog;
    $('btnUndo').onclick = undo;
    $('btnConcede').onclick = concede;
    $('btnConf').onclick = confCycle;
    if ($('btnHints')) $('btnHints').onclick = hintsToggle;
    // o2.66 (permintaan pemilik): layout papan Classic / Arena (uji; desktop saja). ?layout=arena atau #layout=arena juga bisa.
    if ($('btnLayout')) $('btnLayout').onclick = () => { ui.layout = ui.layout === 'arena' ? 'classic' : 'arena'; try { localStorage.setItem(KEY_LAYOUT, ui.layout); } catch (e) { /* abaikan */ } if (G) render(); };
    // Riwayat #94: di HP sisi kanan hanya Undo + "⋯"; tombol lain (Log, suara, Counter prompts, Hints, Concede, Menu) di dalam "⋯".
    if ($('btnMore')) {
      $('btnMore').onclick = e => { e.stopPropagation(); $('acts').classList.toggle('open'); };
      document.addEventListener('click', e => { const a = $('acts'); if (a && a.classList.contains('open') && !e.target.closest('#btnMore')) a.classList.remove('open'); }, true);
    }
    $('btnMenu').onclick = () => {
      if (net.on) { if (G && G.result || confirm('Leave this online game? Your seat is kept for 2 minutes; open Battle Sim again to return.')) window.MHRSimOnline.leaveGame(); return; }
      const keep = G && !G.result && !ui.replay;
      if (!keep || confirm('Back to the menu? This game is saved on this device: choose "Resume" on the menu to continue.')) toMenu();
    };
    // Tab/aplikasi berganti (mis. HP): simpan segera; jam berhenti selama halaman tersembunyi (clockPaused).
    document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
    window.addEventListener('pagehide', () => persist());
    $('rpStart').onclick = () => replayTo(0); $('rpEnd').onclick = () => replayTo(ui.replay.max);
    $('rpPrev').onclick = () => replayTo(ui.replay.n - 1); $('rpNext').onclick = () => replayTo(ui.replay.n + 1);
    $('rpRange').oninput = e => replayTo(+e.target.value);
    $('rpPlay').onclick = playFromReplay;
    $('btnEditPos').onclick = editPosition;
    $('btnSiaga').onclick = () => openSiaga(false);
    $('btnCopyPos').onclick = copyPosition;
    $('btnSandbox').onclick = () => window.MHRSandbox && window.MHRSandbox.open(null);
    document.addEventListener('click', onClick);
    $('btnSound').onclick = () => { const on = window.MHRSound && MHRSound.toggle(); $('btnSound').textContent = on ? '🔊' : '🔇'; };
    if (window.MHRSound) $('btnSound').textContent = MHRSound.on ? '🔊' : '🔇';
    initDrag();
    setInterval(tickClock, 250);
    window.addEventListener('resize', () => { if (G) render(); });
    document.addEventListener('keydown', e => {
      if (!G || e.target.closest('input,textarea,select')) return;
      if (e.key === 'Escape') { resetSel(); render(); }
    });
  }

  function readDeck(k) { return deckFrom($('dk' + k).value, $('dc' + k).value, 'Player ' + (+k + 1) + "'s"); }
  // Deck dari nilai pilihan menu (deck uji, deck komunitas, atau kode deck yang ditempel).
  function deckFrom(v, codeText, who) {
    if (/^sd0[1-6]$/.test(v)) return { list: S.testDeck(v.toUpperCase()), name: v.toUpperCase() + ' test deck' };
    if (/^bp01[rybg]$/.test(v)) return { list: S.testDeck(v.toUpperCase()), name: 'BP01 ' + ({ r: 'Red', y: 'Yellow', b: 'Blue', g: 'Green' })[v[4]] + ' test deck' };
    if (/^s4[rybg]$/.test(v)) return { list: S.testDeck(v.toUpperCase()), name: 'Stage 4 ' + ({ r: 'Red', y: 'Yellow', b: 'Blue', g: 'Green' })[v[2]] + ' test deck' };
    if (/^sp[rybg]$/.test(v)) return { list: S.testDeck(v.toUpperCase()), name: 'SP01 ' + ({ r: 'Red', y: 'Yellow', b: 'Blue', g: 'Green' })[v[2]] + ' test deck' };
    // o2.95 (riwayat #208): deck meta turnamen (sim-modes.js WINNER_DECKS: juara + variasi).
    const md = /^md:(\d+)$/.exec(v || ''), MD = window.MHRSIM_WINNER_DECKS;
    if (md && MD && MD[+md[1]]) { const d = S.decodeDeckCode(MD[+md[1]][1]); if (d) return { list: d.list, name: MD[+md[1]][0], unknown: d.unknown, hidden: d.hidden, art: d.art }; }
    // Tahap 5: deck komunitas dari data.js situs (dibaca saja).
    const cm = v.match(/^cd:(\d+)$/);
    if (cm && window.DECK_KOMUNITAS && window.DECK_KOMUNITAS[+cm[1]]) {
      const dd = window.DECK_KOMUNITAS[+cm[1]], d = S.decodeDeckCode(dd.cd);
      if (!d) return { err: 'Community deck "' + dd.nm + '" could not be read.' };
      return { list: d.list, name: dd.nm, unknown: d.unknown, hidden: d.hidden, art: d.art };
    }
    const d = S.decodeDeckCode(codeText);
    if (!d) return { err: (who || 'The') + " deck code could not be read. Paste a link or a \"1.xxx.xxx\" code from the Deck Builder." };
    return d;
  }
  // Satu mode (keputusan pemilik, riwayat #39): efek selalu aktif, jam standar, tanpa pembukaan Counter manual.
  function readSetup() {
    ui.ctrl = [$('ct0').value, $('ct1').value];
    ui.manualCounter = false;
    ui.timer = $('clk') ? $('clk').value : 'standard';
    ui.botLevel = 'normal';
  }
  function startNew() {
    readSetup();
    ui.sandbox = false;
    const errs = [], decks = [];
    ['0', '1'].forEach(k => {
      const d = readDeck(k);
      if (d.err) { errs.push(d.err); return; }
      const v = S.validateDeck(d.list);
      if (v.length) errs.push('Player ' + (+k + 1) + "'s deck (" + d.name + '):\n- ' + v.join('\n- '));
      if (d.hidden) errs.push('Player ' + (+k + 1) + "'s deck has " + d.hidden + ' card(s) from ' + S.HIDDEN_SETS.join(' / ') + '. ' + S.HIDDEN_MSG + '.');
      if (d.unknown) errs.push('Player ' + (+k + 1) + "'s deck: " + d.unknown + ' unknown card code(s).');
      decks.push(d.list);
    });
    if (errs.length) { $('setupErr').textContent = errs.join('\n\n'); return; }
    $('setupErr').textContent = '';
    const sv = $('seed').value.trim();
    const seed = sv === '' ? undefined : (/^\d+$/.test(sv) ? +sv : S.seedFromString(sv));
    const f = $('first').value;
    const both = ui.ctrl[0] === 'human' && ui.ctrl[1] === 'human';
    launch({ decks, seed, first: f === 'random' ? 'random' : +f, names: [$('n0').value || 'Player 1', $('n1').value || 'Player 2'],
      ctrl: ui.ctrl, timer: ui.timer, botLevel: 'normal', gmode: both ? 'friend' : 'custom', deckNames: [0, 1].map(k => readDeck(k).name || 'Deck'),
      youIdx: both ? null : ui.ctrl.indexOf('human'), arts: [0, 1].map(k => readDeck(k).art || {}) });
  }
  /* Mulai permainan baru dari mode mana pun (riwayat #50). o: { decks, names, ctrl, first, seed, timer, botLevel, gmode,
     deckNames, youIdx }. Mode Siaga hanya di pass-and-play dua orang (kartu di HAND tetap rahasia). */
  /* o2.34 (riwayat #113): statistik pemakaian anonim untuk laporan Battle Sim di Control Tower. Situs induk mencatat lewat
     MHRSimHost.mark (usage.js: satu kali per fitur per hari per perangkat, tanpa akun / isi permainan). Tanpa situs induk = diam. */
  function track(f) {
    try { const h = (window.parent !== window && window.parent.MHRSimHost) || window.MHRSimHost; if (h && h.mark) h.mark(f); } catch (e) { /* abaikan */ }
  }
  function launch(o) {
    clearTimeout(ui.botTimer);
    track('sim_' + (['practice', 'friend', 'custom'].includes(o.gmode) ? o.gmode : 'custom'));
    ui.ctrl = o.ctrl.slice(); ui.manualCounter = false; ui.sandbox = false;
    ui.timer = o.timer || 'standard'; ui.botLevel = o.botLevel || 'normal'; ui.gmode = o.gmode || 'custom';
    ui.deckNames = (o.deckNames || []).slice(); ui.youIdx = o.youIdx == null ? null : o.youIdx; ui.recorded = false;
    ui.arts = [0, 1].map(k => Object.assign({}, (o.arts || [])[k] || {}));   // #137: versi kartu per pemain
    ui.mleft = MATCH[ui.timer] || null;
    ui.lastLaunch = Object.assign({}, o, { seed: undefined });
    G = S.createGame({ decks: o.decks, seed: o.seed, first: o.first == null ? 'random' : o.first, names: o.names, vanilla: false,
      siaga: false, confirm: true });   // #82: Siaga dihapus dari mode satu perangkat (keputusan pemilik 12 Nov 2026)   // pilihan tunggal tetap ditanyakan
    ui.hist = []; ui.replay = null;
    begin();
    return G;
  }
  // Lanjutkan permainan yang tersimpan otomatis di perangkat (mis. setelah tab/aplikasi berganti di HP).
  function resumeSaved() {
    const c = savedGame(); if (!c) return false;
    const o = S.parseLog(c.code); if (!o) { clearSaved(); return false; }
    clearTimeout(ui.botTimer);
    ui.ctrl = (c.ctrl || ['human', 'human']).slice(); ui.manualCounter = false; ui.sandbox = !!c.sandbox;
    ui.timer = c.timer || 'standard'; ui.botLevel = c.botLevel || 'normal'; ui.gmode = c.gmode || 'custom';
    ui.deckNames = (c.deckNames || []).slice(); ui.youIdx = c.youIdx == null ? null : c.youIdx; ui.recorded = false;
    ui.arts = Array.isArray(c.arts) ? c.arts : [{}, {}];   // #137
    ui.mleft = MATCH[ui.timer] ? (c.mleft != null ? Math.max(0, +c.mleft) : MATCH[ui.timer]) : null;
    G = S.replay(o);
    if (G.replayError) ui.msg = G.replayError;
    rebuildHist(); ui.replay = null;
    begin();
    return true;
  }
  // Simpan otomatis setelah setiap langkah; saat permainan selesai, catat ke riwayat offline lalu hapus simpanan.
  function persist() {
    if (!G || ui.replay || net.on || ui.lesson) return;      // o2.35: pelajaran Learn to Play tidak disimpan / tidak masuk riwayat
    if (G.result) {
      if (!ui.recorded && !ui.sandbox) { const h = history(); h.unshift(matchRecord()); histSet(h); track('sim_finish'); }
      ui.recorded = true; clearSaved(); return;
    }
    store.set(KEY_CUR, { v: 1, code: S.exportLog(G), gmode: ui.sandbox ? 'sandbox' : ui.gmode, ctrl: ui.ctrl, timer: ui.timer, botLevel: ui.botLevel,
      deckNames: ui.deckNames, arts: ui.arts, youIdx: ui.youIdx, sandbox: ui.sandbox, names: G.names, turn: G.turn, mleft: ui.mleft, at: Date.now() });
  }
  // Satu baris riwayat (bentuk dekat dengan match_logs fitur Performance: context, deck, lawan, games[{r,f,e}]).
  function matchRecord() {
    const r = G.result, cause = r.cause || '';
    const end = r.time ? 'time' : r.winner < 0 ? 'draw' : /Rush Points/.test(cause) ? 'rp' : /0 cards/.test(cause) ? 'deck' : 'other';
    return {
      id: 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), at: new Date().toISOString(),
      online: false, context: 'sim_offline', mode: ui.gmode, names: G.names.slice(), ctrl: ui.ctrl.slice(), botLevel: ui.botLevel,
      decks: ui.deckNames.slice(), deckCodes: G.decks.map((d, i) => S.encodeDeckCode(d, ui.deckNames[i] || 'Deck')),
      first: G.first, winner: r.winner, end, cause, turns: G.turn, rp: [G.P[0].rp, G.P[1].rp], me: ui.youIdx, timeouts: G.to || [0, 0],
      clock: ui.timer, timeLeft: MATCH[ui.timer] ? Math.max(0, Math.round(ui.mleft || 0)) : null,
      code: S.exportLog(G), engine: S.VERSION
    };
  }
  function loadLog(asReplay) {
    readSetup();
    ui.mleft = MATCH[ui.timer] || null;
    const o = S.parseLog($('logIn').value);
    if (!o) { $('logErr').textContent = 'Log code could not be read (it must start with MHRSIM1.).'; return; }
    if (o.e && o.e !== S.VERSION) $('logErr').textContent = 'Note: this log was made with engine v' + o.e + '; current engine is v' + S.VERSION + '.';
    else $('logErr').textContent = '';
    ui.sandbox = !!o.q; ui.gmode = 'custom'; ui.youIdx = null; ui.recorded = false; ui.lastLaunch = null;
    if (ui.sandbox) ui.ctrl = ['human', 'human'];   // Sandbox: satu orang memegang kedua pihak
    if (asReplay) { ui.replay = { o, n: 0, max: (o.a || []).length }; G = S.replay(o, 0); ui.hist = []; begin(); replayTo(ui.replay.max); return; }
    G = S.replay(o);
    if (G.replayError) { $('logErr').textContent = G.replayError; }
    rebuildHist();
    ui.replay = null;
    begin();
  }
  function rebuildHist() {
    const o = S.parseLog(S.exportLog(G));
    const st = S.replay(o, 0);                 // titik awal yang sama (permainan biasa atau posisi Sandbox)
    ui.hist = [];
    (o.a || []).forEach(a => {
      const pr = st.prompt;
      const auto = pr.type === 'counter' && a.t === 'pass' && ((st.vanilla && !ui.manualCounter) ||
        (!st.vanilla && ui.ctrl[1 - pr.p] === 'bot' && S.legalActions(st, { limit: 5 }).every(x => x.t === 'pass')));
      ui.hist.push({ p: a.t === 'arm' || a.t === 'timeout' ? a.p : pr.p, auto: auto || a.t === 'timeout' }); S.apply(st, a);
    });
  }
  function begin() {
    $('setup').style.display = 'none'; document.querySelector('.wrap').style.display = 'none'; $('game').classList.add('on');
    ui.viewer = null; ui.overClosed = false; resetSel(); ui.tbKey = null;
    ui.sndN = logEnd(); ui.logPrevN = logEnd(); ui.seenN = {}; ui.flashN = logEnd(); ui.toastN = logEnd(); ui.peek = false; ui.clk = null; ui.mlast = Date.now();
    ui.botRng = Bot.makeRng((G.seed ^ 0x9e3779b9) >>> 0);
    $('replayBar').classList.toggle('on', !!ui.replay);
    $('sbBadge').style.display = ui.sandbox ? '' : 'none';
    $('btnCopyPos').style.display = ui.sandbox ? '' : 'none';
    hostGame(true);
    step();
  }
  // O2: situs induk (iframe Battle Sim) memperbesar bingkai ke layar penuh selama permainan.
  function hostGame(on) { try { const h = window.MHRSimOnline && window.MHRSimOnline.host(); if (h && h.gameMode) h.gameMode(on); } catch (e) { /* abaikan */ } }
  /* ---------------- Sandbox (Tahap 1c) ---------------- */
  function startSandbox(pos) {
    const errs = S.validatePosition(pos);
    if (errs.length) return errs;
    track('sim_sandbox');
    clearTimeout(ui.botTimer);
    ui.ctrl = ['human', 'human']; ui.manualCounter = false; ui.sandbox = true;
    G = S.createGame({ position: pos, names: pos.names, vanilla: false, confirm: true });   // satu mode: efek selalu aktif
    ui.hist = []; ui.replay = null; ui.msg = '';
    begin();
    return [];
  }
  /* o2.35 Learn to Play (sim-learn.js): pelajaran = posisi Sandbox + lawan yang diatur skrip + panel pelatih. */
  function startLesson(pos, lesson) {
    const errs = S.validatePosition(pos);
    if (errs.length) return errs;
    clearTimeout(ui.botTimer);
    ui.lesson = lesson; ui.ctrl = ['human', 'bot']; ui.botLevel = 'easy'; ui.manualCounter = false; ui.sandbox = false; ui.gmode = 'lesson';
    ui.recorded = true; ui.lastLaunch = null; ui.timer = 'off'; ui.mleft = null;
    G = S.createGame({ position: pos, names: pos.names, vanilla: false, confirm: true });
    ui.hist = []; ui.replay = null; ui.msg = '';
    begin();
    return [];
  }
  function editPosition() {
    if (!G || ui.replay) return;
    const pos = S.positionFrom(G);
    if (!pos) { ui.msg = 'A position can be taken only at an Action Phase prompt with no effect waiting to resolve.'; render(); return; }
    if (!ui.sandbox && humans().length === 2 && !confirm('The position editor shows every card, including both HANDs and face-down cards. Continue?')) return;
    clearTimeout(ui.botTimer);
    $('game').classList.remove('on'); closePop(); closeOv();
    window.MHRSandbox.open(pos, true);
  }
  // Kembali ke permainan yang sama dari editor (tombol "Back to the game").
  function resumeGame() {
    if (!G) return false;
    $('setup').style.display = 'none'; document.querySelector('.wrap').style.display = 'none'; $('game').classList.add('on');
    step();
    return true;
  }
  function copyPosition() {
    if (!G) return;
    const pos = S.positionFrom(G);
    if (!pos) { ui.msg = 'A position code can be taken only at an Action Phase prompt with no effect waiting to resolve.'; render(); return; }
    const code = S.exportPosition(pos);
    const done = () => { ui.msg = 'Position code copied (MHRPOS1.). Load it in the Sandbox editor to play this position again.' + (pos.lostThisTurn ? ' Note: effects that apply only "this turn" are not stored in a position code.' : ''); render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => showCode(code, 'Position code'));
    else showCode(code, 'Position code');
  }
  function toMenu() {
    clearTimeout(ui.botTimer);
    net.on = false; hostGame(false);
    G = null; ui.replay = null; ui.sandbox = false; ui.sideOn = false; $('game').classList.remove('sideOn');
    if (ui.lesson) { ui.lesson = null; if (window.MHRSimLearn) window.MHRSimLearn.after(null, ui); }
    $('game').classList.remove('on'); document.querySelector('.wrap').style.display = ''; $('setup').style.display = 'block'; closePop();
    if ($('sandbox')) $('sandbox').style.display = 'none';
    closeOv();
    if (window.MHRSimModes) window.MHRSimModes.show(window.MHRSimModes.view());   // riwayat #50: kembali ke layar menu terakhir
  }

  /* ---------------- menjalankan aksi ---------------- */
  function resetSel() { ui.sel = null; ui.mode = null; ui.callType = 'call'; ui.pick = []; ui.cost = []; ui.costOk = false; ui.pickList = false; ui.arr = null; ui.arrPick = null; ui.atk = null; ui.tg = null; ui.mullSel = []; ui.discSel = []; ui.dropDest = null; ui.pickTouched = false; }
  function act(a, auto) {
    if (net.on) return netAct(a);
    if (!G || !G.prompt || ui.replay) return false;
    const p = a.t === 'arm' ? a.p : G.prompt.p, vk = annKey(viewer());
    // o2.35 Learn to Play: pelajaran bisa menahan aksi yang keluar dari jalur (pesan dari pelatih)
    if (ui.lesson && ui.lesson.allow && !auto) { const why = ui.lesson.allow(G, a); if (why) { ui.msg = why; if (window.MHRSound) MHRSound.play('error'); render(); return false; } }
    // o2.74 (laporan #121): +5 dtk jam giliran untuk tiap jawaban pilihan efek di giliran sendiri (maks. sisa 3:00), sama dengan server.
    const bonus = !auto && ui.clk && clockActive() && CHOICE_T.includes(a.t) && clockKind(G.prompt) === 'turn' && G.prompt.p === G.tp;
    const r = S.apply(G, a);
    if (!r.ok) { ui.msg = r.err; if (window.MHRSound) MHRSound.play('error'); render(); return false; }
    if (bonus) ui.clk.turnLeft = Math.max(ui.clk.turnLeft, Math.min(TURN_CAP, ui.clk.turnLeft + CHOICE_BONUS));
    ui.hist.push({ p, auto: !!auto });
    if (!auto) ui.seenN[vk] = logEnd();          // Timeline: kejadian setelah langkah ini ditandai "baru"
    ui.msg = ''; resetSel(); ui.pickClosed = false;
    step();
    return true;
  }
  // Jalankan pass otomatis (window Counter mode vanilla) & bot, lalu gambar ulang.
  function step() {
    clearTimeout(ui.botTimer);
    if (net.on) { render(); return; }
    let guard = 0, offTip = false;
    while (G && G.prompt && !ui.replay && guard++ < 50) {
      const pr = G.prompt;
      if (pr.type === 'counter' && G.vanilla && !ui.manualCounter && ui.ctrl[pr.p] === 'human') {
        const p = pr.p; S.apply(G, { t: 'pass' }); ui.hist.push({ p, auto: true }); continue;
      }
      // Lawan bot: kalau pemain manusia tidak punya aksi selain pass, pass otomatis (tidak ada
      // informasi yang bocor ke bot). Melawan manusia, window tetap selalu dibuka.
      if (pr.type === 'counter' && !G.vanilla && ui.ctrl[pr.p] === 'human' && ui.ctrl[1 - pr.p] === 'bot' && ui.autoPassBot !== false &&
          (confMode() === 'off' || (confMode() === 'auto' && S.legalActions(G, { limit: 5 }).every(x => x.t === 'pass')))) {
        if (confMode() === 'off' && !S.legalActions(G, { limit: 5 }).every(x => x.t === 'pass')) offTip = true;
        const p = pr.p; S.apply(G, { t: 'pass' }); ui.hist.push({ p, auto: true }); continue;
      }
      // Jam giliran habis: sisa keputusan pemain giliran pada giliran ini dijalankan dengan aksi bawaan.
      if (ui.clk && ui.clk.hurry === G.turn && pr.p === G.tp && ui.ctrl[pr.p] === 'human' && clockKind(pr) === 'turn' && (!ui.clk.hurryPh || G.phase === ui.clk.hurryPh)) {
        const p = pr.p, a = defaultAction();
        if (a && S.apply(G, Object.assign({}, a, { auto: 1 })).ok) { ui.hist.push({ p, auto: true }); continue; }
      }
      // o2.74 (laporan #121): waktu giliran habis di Action Phase → Battle Phase mendapat 0:45 untuk menyerang.
      if (ui.clk && ui.clk.hurryPh === 'action' && ui.clk.hurry === G.turn && G.phase !== 'action') {
        ui.clk.hurry = null; ui.clk.hurryPh = null; ui.clk.turnLeft = Math.max(ui.clk.turnLeft, BATTLE_GRACE);
      }
      break;
    }
    render();
    if (offTip) counterOffTip();
    persist();
    if (G && G.prompt && !ui.replay && ui.ctrl[G.prompt.p] === 'bot') {
      ui.botTimer = setTimeout(() => {
        if (!G || !G.prompt || ui.ctrl[G.prompt.p] !== 'bot') return;
        const p = G.prompt.p;
        const a = (ui.lesson && ui.lesson.opp && ui.lesson.opp(G)) || Bot.choose(G, ui.botLevel === 'easy' ? 'random' : ui.botLevel === 'hard' ? 'hard' : ui.botLevel === 'expert' ? 'expert' : 'greedy', ui.botRng);   // o2.35: lawan pelajaran diatur skrip
        const r = S.apply(G, a);
        if (!r.ok) { ui.msg = 'The test bot made an illegal action (report it to Claude with the log code): ' + r.err; render(); return; }
        ui.hist.push({ p, auto: true });
        step();
      }, window.MHRSIM_BOT_DELAY != null ? window.MHRSIM_BOT_DELAY : (G.prompt.type === 'counter' ? 120 : 450));
    }
  }
  function undo() {
    if (net.on) { netUndo(); return; }
    if (!G || ui.replay) return;
    if (G.tu) { ui.msg = 'Match time is up: moves can no longer be undone.'; render(); return; }
    let i = ui.hist.length - 1;
    while (i >= 0 && (ui.hist[i].auto || ui.ctrl[ui.hist[i].p] !== 'human')) i--;
    if (i < 0) { ui.msg = 'There is no move of yours to undo.'; render(); return; }
    const o = S.parseLog(S.exportLog(G));
    G = S.replay(o, i);
    ui.hist.length = i; ui.clk = null; ui.sndN = logEnd(); ui.seenN = {}; ui.flashN = logEnd(); ui.toastN = logEnd();
    ui.msg = ui.sandbox || ui.gmode === 'practice' ? 'Move undone.' : 'Move undone (test mode). Undo can reveal hidden information; use it for testing only.';
    resetSel(); step();
  }
  /* Laporan #5 (13 Nov 2026): batalkan efek ACTI yang baru diaktifkan selama masih memilih target/biaya. Aman karena resolver
     menanyakan semua pilihan SEBELUM perubahan pertama: permainan diputar ulang ke sebelum aktivasi. Hanya permainan lokal
     (online: undo butuh persetujuan lawan).
     o2.60 (laporan #83, keputusan pemilik): juga ONLINE tanpa izin lawan dan tanpa jatah Undo, dan juga untuk efek opsional
     yang sudah dijawab "Yes" (kembali ke pertanyaan "Use this effect?"). Mesin yang menentukan (S.cancelPoint / view.cancelEff):
     efek masih menunggu pilihan pemain itu sendiri dan belum ada informasi tersembunyi yang terbuka. */
  function cancelIdx() {
    const m = ui.actiMark, pr = G && G.prompt;
    if (!pr || ui.replay || net.on || ui.ctrl[pr.p] !== 'human') return -1;
    if (m && G.job && G.job.kind === 'acti' && G.job.id === m.jid && G.job.p === pr.p && ui.hist.length >= m.n) return m.n;
    const c = S.cancelPoint ? S.cancelPoint(G, pr.p) : null;
    return c && c.idx <= ui.hist.length && ui.hist.slice(c.idx).every(h => h.p === pr.p && !h.auto) ? c.idx : -1;
  }
  function canCancelEff() {
    const pr = G && G.prompt;
    if (!pr || ui.replay || !['choose', 'pick', 'yesno'].includes(pr.type)) return false;
    if (net.on) return !!(G.cancelEff && pr.p === net.seat && !G.result && !G.tu && !net.waitUndo && !(net.last && net.last.undoPending));
    return cancelIdx() >= 0;
  }
  function cancelEffect() {
    if (!canCancelEff()) return;
    if (net.on) { ui.pick = []; ui.pickTouched = false; ui.pickClosed = false; closeOv(); ui.msg = ''; net.send({ type: 'eff_cancel' }); render(); return; }
    const n = cancelIdx(), o = S.parseLog(S.exportLog(G));
    G = S.replay(o, n);
    ui.hist.length = n; ui.clk = null; ui.sndN = logEnd(); ui.seenN = {}; ui.flashN = logEnd(); ui.toastN = logEnd();
    ui.actiMark = null; ui.pick = []; ui.pickTouched = false; ui.pickClosed = false; closeOv();
    ui.msg = ''; resetSel(); tip('Effect cancelled. Nothing was paid or changed.'); step();
  }
  /* Pengaturan konfirmasi window Counter (riwayat #79, pilihan pemilik; rujukan: Activation Confirmation di Master Duel).
     on   = selalu ditanya di Counter Step / Counter Phase;
     auto = Pass otomatis bila tidak ada COUNTER CALL / ACTI yang bisa dipakai (lawan bisa menebak dari Pass yang cepat);
     off  = selalu Pass otomatis (tidak pernah ditanya).
     Bawaan: lawan bot = auto (perilaku lama), online = on (perilaku lama). Dua pemain satu perangkat selalu on. */
  const KEY_CONF = 'mhrsim.confirm.v1';
  /* o2.66 — Layout Arena (mockup pemilik 27 Nov 2026, kanvas "MHR Battle Sim – Layout Arena"): satu mat per pemain, susunan
     berhadapan (sisi lawan dicerminkan), jalur Rush Point di tepi mat; kolom kiri = pelat pemain + HAND kipas; kolom kanan =
     HAND lawan (punggung kartu), kapsul giliran, panel keputusan, Play-by-play; bar aksi cepat di garis tengah. Desktop saja. */
  const KEY_LAYOUT = 'mhrsim.layout.v1';
  // o2.89 (keputusan pemilik 11 Des 2026): Arena = bawaan desktop (≥ 821 px); HP tetap Classic (arenaOn butuh !narrow()).
  // Tidak ada tombol; ?layout=classic / #layout=classic membuka Classic desktop (uji/cadangan). KEY_LAYOUT dipakai lagi bila
  // tombol ▦ diaktifkan kembali.
  function readLayout() {
    try { const m = (location.search + location.hash).match(/layout=(arena|classic)/); return m ? m[1] : 'arena'; }
    catch (e) { return 'arena'; }
  }
  const arenaOn = () => (ui.layout || (ui.layout = readLayout())) === 'arena' && !narrow();
  const CONF_NEXT = { on: 'auto', auto: 'off', off: 'on' };
  const CONF_TIP = { on: 'Counter prompts ON: you are always asked in the Counter Step and Counter Phase.',
    auto: 'Counter prompts AUTO: you pass automatically when you have no COUNTER CALL or ACTI to use.',
    off: 'Counter prompts OFF: you always pass automatically. Switch back to ON or AUTO to answer attacks.' };
  function confMode() {
    if (!net.on && humans().length !== 1) return 'on';
    let v = null; try { v = localStorage.getItem(KEY_CONF + (net.on ? '.online' : '.bot')); } catch (e) { v = null; }
    return CONF_NEXT[v] ? v : net.on ? 'on' : 'auto';
  }
  /* Laporan #2 (13 Nov 2026): petunjuk bisa dimatikan. OFF = pratinjau hasil serangan, kalimat panduan di baki dan di area
     lawan disembunyikan; tombol, sorotan kartu yang bisa dipakai, dan pesan "tidak boleh" tetap tampil. Disimpan per perangkat. */
  const KEY_HINTS = 'mhrsim.hints.v1';
  function hintsOn() { let v = null; try { v = localStorage.getItem(KEY_HINTS); } catch (e) { v = null; } return v !== 'off'; }
  function hintsToggle() {
    const on = !hintsOn();
    try { localStorage.setItem(KEY_HINTS, on ? 'on' : 'off'); } catch (e) { /* abaikan */ }
    tip(on ? 'Hints ON: outcome previews and step-by-step guidance are shown.' : 'Hints OFF: previews and guidance are hidden. Buttons and glowing cards stay.');
    if (G) render();
  }
  /* o2.73 (laporan #112, 2 Des 2026): pemain online melaporkan Counter "tiba-tiba ter-skip". Log menunjukkan semua window Counter
     di-pass padahal ada COUNTER CALL yang bisa dipakai — cocok dengan Counter prompts OFF (tombol berputar ON → AUTO → OFF dengan
     satu ketukan, tersimpan di perangkat). Kini pemain diberi tahu setiap kali Counter di-pass otomatis padahal ada yang bisa
     dipakai, dan tombol Pass di window Counter mengabaikan ketukan yang terlalu cepat (ghost touch / tombol bergeser). */
  const PASS_GUARD = 600;
  function counterOffTip() {
    tip('Counter auto-passed: Counter prompts are OFF, but you had a COUNTER CALL / ACTI. Tap "Counter prompts" to switch it back ON.');
    const b = $('btnConf'); if (b) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); }
  }
  function confCycle() {
    if (!G || ui.replay || (!net.on && humans().length !== 1)) return;
    const v = CONF_NEXT[confMode()];
    try { localStorage.setItem(KEY_CONF + (net.on ? '.online' : '.bot'), v); } catch (e) { /* abaikan */ }
    tip(CONF_TIP[v]);
    if (net.on) { render(); if (net.last) netAutoPass(net.last); } else step();
  }
  /* Menyerah (riwayat #74, permintaan pemilik): pemain yang menyerah kalah dan permainan berhenti. Selalu ditanya dulu.
     Online: server yang mencatat ({type:'concede'}); offline: aksi bebas {t:'concede', p} di mesin. */
  function concede() {
    if (!G || G.result || ui.replay || ui.sandbox) return;
    const h = humans(); if (!h.length) return;
    const p = net.on ? net.seat : h.length === 1 ? h[0] : (ui.viewer != null ? ui.viewer : G.prompt ? G.prompt.p : G.tp);
    const two = !net.on && h.length === 2;
    if (!confirm(two ? 'Concede this game as ' + G.names[p] + '? ' + G.names[p] + ' loses and the game ends now. This cannot be undone.'
      : 'Concede this game? You will lose and the game ends now. This cannot be undone.')) return;
    if (net.on) { net.send({ type: 'concede' }); return; }
    clearTimeout(ui.botTimer);
    const r = S.apply(G, { t: 'concede', p });
    if (!r.ok) { ui.msg = r.err; render(); return; }
    ui.hist.push({ p, auto: true });
    ui.msg = ''; resetSel(); closeOv();
    step();
  }
  function copyLog() {
    if (!G) return;
    if (net.on && !net.replay) { ui.msg = 'The full log code of an online game is available when the game is over.'; render(); return; }
    const code = net.on ? net.replay : S.exportLog(G);
    const done = () => { ui.msg = 'Log code copied. Paste it in the Claude chat to report a bug, or in "Load log code" on the menu to resume.'; render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => showCode(code));
    else showCode(code);
  }
  function showCode(code, title) {
    openOv('<h3>' + esc(title || 'Log code') + '</h3><p class="small muted">Copy all of the text below.</p><textarea id="codeBox" style="min-height:140px">' + esc(code) + '</textarea><div class="row"><button data-act="closeov">Close</button></div>');
    const t = $('codeBox'); t.focus(); t.select();
  }

  /* ---------------- mode online (O2, riwayat #63) ----------------
     sim-online.js memegang koneksi; berkas ini hanya menggambar status bayangan dari tampilan server dan mengirim aksi.
     Server yang memeriksa dan menjalankan aksi; check() di sini hanya untuk pesan cepat sebelum terkirim. */
  const net = { on: false, seat: null, send: null, last: null, recvAt: 0, pending: false, replay: null, matchId: null, rank: null, ask: null, waitUndo: false, clock: 'standard' };
  function netEnter(o) {
    clearTimeout(ui.botTimer);
    Object.assign(net, { on: true, seat: o.seat, send: o.send, last: null, recvAt: 0, pending: false, replay: null, matchId: null, ask: null, waitUndo: false, clock: o.clock || 'standard', overAt: 0 });
    ui.ctrl = o.seat === 0 ? ['human', 'remote'] : ['remote', 'human'];
    track('sim_online');
    ui.sandbox = false; ui.replay = null; ui.gmode = 'online'; ui.timer = net.clock; ui.mleft = null; ui.hist = []; ui.recorded = true; ui.lastLaunch = null;
    ui.youIdx = o.seat; ui.deckNames = (o.deckNames || []).slice(); ui.msg = ''; ui.overClosed = false; ui.arts = [{}, {}];
    G = null;
  }
  const promptKey = () => G && G.prompt ? G.actions.length + ':' + G.prompt.type + ':' + G.prompt.p : '';
  function netState(msg) {
    if (!net.on) return;
    const first = !G, key = promptKey();
    net.last = msg; net.recvAt = Date.now(); net.pending = false;
    if (msg.replay) net.replay = msg.replay;
    if (Array.isArray(msg.arts)) ui.arts = msg.arts;   // #137: versi kartu kedua pemain dari server
    if (!msg.undoPending) { net.ask = null; net.waitUndo = false; }
    G = Shadow.shadow(msg.view);
    if (G.prompt && G.prompt.type === 'rps') G.prompt.p = msg.rps && msg.rps.mine == null ? net.seat : 1 - net.seat;   // jankenpon serentak
    if (msg.ended && !G.result) G.result = msg.ended;                     // klaim kursi kosong: hasil di luar mesin
    // Riwayat #76: bila hasil belum tersimpan beberapa detik setelah selesai, layar hasil mengatakannya (server mencoba ulang, #71).
    if (G.result && !net.overAt) { net.overAt = Date.now(); setTimeout(() => { if (net.on && G && G.result && !net.matchId) render(); }, 7500); }
    if (first) {
      $('setup').style.display = 'none'; document.querySelector('.wrap').style.display = 'none'; $('game').classList.add('on');
      ui.viewer = null; resetSel();
      ui.sndN = logEnd(); ui.logPrevN = logEnd(); ui.seenN = {}; ui.flashN = logEnd(); ui.toastN = logEnd(); ui.peek = false; ui.clk = null;
      $('replayBar').classList.remove('on'); $('sbBadge').style.display = 'none'; $('btnCopyPos').style.display = 'none';
      hostGame(true);
    }
    // o2.51 (laporan #64): keterangan kartu yang sedang dibuka tetap terbuka saat lawan beraksi (hanya mode pilihan yang direset).
    if (promptKey() !== key) { const keep = !ui.mode && ui.sel && G.inst[ui.sel] && S.locate(G, ui.sel) ? ui.sel : null; resetSel(); if (keep) ui.sel = keep; ui.pickClosed = false; ui.msg = ''; }
    // Laporan #28 (o2.32): setelah sambung ulang, server hanya mengirim state (undoPending) tanpa undo_ask lagi → tanya lagi di sini.
    if (msg.undoPending && msg.undoPending.from !== net.seat && !net.ask && !G.result) { netUndoAsk(); netAutoPass(msg); return; }
    render();
    netAutoPass(msg);
  }
  // Riwayat #79: pengaturan konfirmasi di window Counter (Auto / Off) — klien mengirim Pass sendiri setelah jeda singkat.
  function netAutoPass(msg) {
    clearTimeout(net.autoT);
    const pr = G && G.prompt;
    if (!pr || pr.type !== 'counter' || pr.p !== net.seat || G.result || msg.undoPending) return;
    const cm = confMode(), L = Array.isArray(msg.legal) ? msg.legal : [];
    const only = L.length > 0 && L.every(x => x && x.a && x.a.t === 'pass');
    if (!(cm === 'off' || (cm === 'auto' && only))) return;
    const k = promptKey();
    net.autoT = setTimeout(() => {
      if (net.on && G && !G.result && promptKey() === k && !net.pending && confMode() !== 'on' && netAct({ t: 'pass' }) && cm === 'off' && !only && L.length) counterOffTip();
    }, 350);
  }
  function netError(m) { net.pending = false; net.waitUndo = false; ui.msg = String(m || 'Not allowed.'); if (window.MHRSound) MHRSound.play('error'); if (G) render(); }
  function netAct(a) {
    if (!G || !G.prompt || G.result || net.pending) return false;
    if (a.t !== 'arm' && a.t !== 'rps') {
      let r = null; try { r = S.check(G, a); } catch (e) { r = null; }
      if (r) { netError(r); return false; }
    }
    net.send({ type: 'act', action: a });
    if (a.t !== 'arm') net.pending = true;
    ui.seenN[annKey(viewer())] = logEnd();
    ui.msg = ''; resetSel(); ui.pickClosed = false;
    render();
    return true;
  }
  function netUndo() {
    const me = net.last && net.last.seats ? net.last.seats[net.seat] : null;
    if (!G || G.result) return;
    if (G.tu) { ui.msg = 'Match time is up: moves can no longer be undone.'; render(); return; }
    if (me && me.undoLeft <= 0) { ui.msg = 'You have used all 3 undos in this game.'; render(); return; }
    net.send({ type: 'undo_request' }); net.waitUndo = true; ui.msg = ''; render();
  }
  function netUndoAsk() {
    if (!G) return;
    net.ask = '<h3>Undo request</h3><p>' + esc(G.names[1 - net.seat]) + ' asks to undo their last move. Allow it?</p>' +
      '<p class="small muted">Each player can undo at most 3 times per game, and can ask only once per move: if you decline, they cannot ask again for this move. No answer within 20 seconds counts as "no". The clock is paused while you decide.</p>' +
      '<div class="row"><button class="pri" data-act="undoYes">Allow</button><button data-act="undoNo">Decline</button></div>';
    render();
  }
  function netUndoResult(m) {
    net.ask = null; net.waitUndo = false;
    const mine = m.from === net.seat;
    if (m.free) {                                    // o2.60 (laporan #83): batal efek tanpa izin lawan
      net.note = { text: mine ? 'Effect cancelled. Nothing was paid or changed.' : (G ? G.names[m.from] : 'Opponent') + ' decided not to use ' + (m.label || 'an effect') + ' (cancelled before it changed anything).', at: Date.now() };
      if (mine) { ui.actiMark = null; resetSel(); }
      closeOv(); if (G) render(); return;
    }
    const t = m.cancelled ? (mine ? 'Undo request cancelled.' : (G ? G.names[m.from] : 'Opponent') + ' cancelled the undo request.') :
      mine ? (m.accepted ? 'Undo accepted: your last move was taken back.' : 'Your opponent declined the undo.') : (m.accepted ? 'You allowed the undo.' : '');
    net.note = t ? { text: t, at: Date.now() } : null;
    closeOv(); if (G) render();
  }
  function netSaved(id) {
    net.matchId = id; net.rank = null; if (G && G.result) render();
    // o2.12 (riwayat #87): perubahan poin ranked (Find a match) dari Supabase; room privat → tidak ada baris → tidak tampil
    if (window.MHRSimStats) window.MHRSimStats.reload();   // o2.33: tab Stats memuat ulang pertandingan sesudah game online selesai
    if (window.MHRSimRanked) window.MHRSimRanked.result(id).then(x => { if (x && net.matchId === id) { net.rank = x; if (G && G.result && !ui.overClosed) render(); } }).catch(() => {});
  }
  function netChips(p) {
    const s = net.last.seats && net.last.seats[p]; if (!s) return '';
    let h = '<span class="chipc" title="Undos left (opponent must agree)">↶ <b>' + s.undoLeft + '/3</b></span>';
    if (G.toLimit) h += '<span class="chipc' + (s.timeouts ? ' dk' : '') + '" title="Timeouts (the 3rd loses the game)">⏱ <b>' + s.timeouts + '/' + G.toLimit + '</b></span>';
    if (!s.connected) h += '<span class="chipc off" title="Disconnected">⚠ <b>offline</b></span>';
    return h;
  }
  function netBarHTML() {
    const m = net.last; if (!m || G.result) return '';
    const o = 1 - net.seat, so = m.seats && m.seats[o], out = [];
    if (net.note && Date.now() - net.note.at < 6000) out.push(esc(net.note.text));
    if (net.waitUndo || (m.undoPending && m.undoPending.from === net.seat)) out.push('Undo request sent · waiting for ' + esc(G.names[o]) + ' to answer… <button class="sm" data-act="undoCancel">Cancel</button>');
    if (so && !so.connected) {
      const left = Math.max(0, 120 - (so.away || 0));
      out.push('⚠ ' + esc(G.names[o]) + ' is disconnected (' + (so.away || 0) + 's).' + (left > 0 ? ' Their clock keeps running; you can claim the win after 2:00.' : '') +
        (left <= 0 ? ' <button class="pri sm" data-act="claimWin">Claim the win</button>' : ''));
    }
    return out.length ? '<div class="netbar">' + out.join('<br>') + '</div>' : '';
  }
  function netClockView(el, bar) {
    const m = net.last, c = m && m.clock;
    if (!c || !G || G.result) { el.textContent = ''; el.className = 'paused'; bar.style.width = '0'; ring(null, null, false); return; }
    const stop = !!m.undoPending, el2 = stop ? 0 : Math.floor((Date.now() - net.recvAt) / 1000);
    if (c.mode === 'match30') {
      const left = Math.max(0, (c.left || 0) - el2);
      el.textContent = G.tu ? '⏱ Time up' + (G.prompt && G.prompt.type === 'rps' ? ' · rock-paper-scissors' : '') : (stop ? '⏸ ' : '⏱ ') + 'Match ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      el.className = (left <= 300 ? ' warn' : '') + (stop ? ' paused' : '');
      bar.className = stop ? 'paused' : ''; bar.style.width = Math.max(0, Math.min(100, left / 1800 * 100)) + '%';
      ring(G.prompt ? G.prompt.p : null, null, false); return;
    }
    const pre = CLOCK[c.mode];
    if (!pre || c.left == null || !G.prompt) { el.textContent = 'No clock'; el.className = 'paused'; bar.style.width = '0'; ring(G.prompt ? c.p : null, null, false); return; }
    const main = Math.max(0, c.left - el2), kind = c.kind;
    // o2.45: setelah jam utama habis, sisa cadangan waktu (c.bank) yang berjalan.
    const inBank = main <= 0 && c.bank != null && c.bank - Math.max(0, el2 - c.left) > 0;
    const left = main > 0 ? main : inBank ? Math.max(0, c.bank - Math.max(0, el2 - c.left)) : 0;
    const total = inBank ? (BANK[c.mode] || 60) : kind === 'turn' ? pre[0] : (G.prompt.type === 'mulligan' ? pre[1] * 2 : pre[1]);
    el.textContent = (stop ? '⏸ ' : inBank ? '⏳ ' : '⏱ ') + mmss(left) + (inBank ? ' bank' : '') + (narrow() ? '' : ' · ' + G.names[c.p] + (kind === 'turn' ? '\'s turn' : ' responding')) + (stop ? ' · paused' : '');
    el.className = (kind === 'resp' ? 'resp' : '') + (left <= 10 ? ' warn' : left <= 30 || inBank ? ' low' : '') + (inBank ? ' bank' : '') + (stop ? ' paused' : '');
    bar.className = (kind === 'resp' ? 'resp' : '') + (inBank ? ' bank' : '') + (stop ? ' paused' : '');
    bar.style.width = Math.max(0, Math.min(100, left / total * 100)) + '%';
    ring(c.p, left / total, kind === 'resp');
    clkAlert(!stop && c.p === net.seat && G.prompt.type !== 'rps', left, inBank, kind, 'n' + c.p + ':' + (m.seq || 0) + ':' + kind + (inBank ? 'b' : ''));
  }

  /* ---------------- replay ---------------- */
  function replayTo(n) {
    if (!ui.replay) return;
    n = Math.max(0, Math.min(ui.replay.max, n));
    ui.replay.n = n;
    G = S.replay(ui.replay.o, n);
    $('rpRange').max = ui.replay.max; $('rpRange').value = n;
    $('rpInfo').textContent = 'Step ' + n + '/' + ui.replay.max;
    render();
  }
  function playFromReplay() {
    if (!ui.replay) return;
    ui.replay = null; $('replayBar').classList.remove('on');
    rebuildHist(); ui.viewer = null; step();
  }

  /* ---------------- sudut pandang ---------------- */
  function humans() { return [0, 1].filter(p => ui.ctrl[p] === 'human'); }
  function viewer() {
    if (ui.replay || ui.sandbox) return 'all';
    const h = humans();
    if (h.length === 0) return 'all';
    if (h.length === 1) return h[0];
    return ui.viewer;
  }
  function needHandover() {
    if (ui.replay || ui.sandbox || !G || !G.prompt) return false;
    const h = humans();
    if (h.length !== 2) return false;
    return ui.viewer !== G.prompt.p;
  }
  function canSee(iid) {
    const v = viewer(); const x = G.inst[iid];
    if (!x || x.hidden) return false;                // o2.47 (laporan #55/#56): kartu sendiri yang tertutup di BASE lawan tidak terlihat
    return v === 'all' || v === x.owner;
  }
  function myTurnPrompt(type) {
    const v = viewer();
    return G && G.prompt && !ui.replay && (v === G.prompt.p || (v === 'all' && ui.sandbox)) && (!type || G.prompt.type === type) && ui.ctrl[G.prompt.p] === 'human';
  }
  // Riwayat #74: dengan susunan Reposition yang sedang tampil, adakah Karakter yang bisa menyerang? (peringatan sebelum Skip/Confirm)
  const ARR_WARN = '⚠ No Character can attack from these positions (no target within Attack Range): the Battle Phase will end without an attack.';
  function arrNoAtk() {
    if (!G || !G.prompt || G.prompt.type !== 'arrange' || !S.noAttackWhy || !myTurnPrompt('arrange')) return false;
    const P = G.P[G.prompt.p], keep = Object.assign({}, P.bat);
    try { if (ui.arr) S.SLOTS.forEach(s => { P.bat[s] = ui.arr[s] || null; }); return !!S.noAttackWhy(G); }
    catch (e) { return false; }
    finally { S.SLOTS.forEach(s => { P.bat[s] = keep[s] || null; }); }
  }
  // Pemain yang sedang bertindak di sisi bawah papan (Sandbox: siapa pun yang sedang diberi prompt).
  function actor() {
    if (ui.sandbox) return G && G.prompt ? G.prompt.p : (G ? G.tp : 0);
    return viewer();
  }

  /* ---------------- tampilan kartu ---------------- */
  /* Gambar cetakan INGGRIS dulu (images/en/), lalu images/ (kartu yang belum punya cetakan
     Inggris, mis. SD05/SD06/PB02 fan:2), lalu ekstensi lain. Sama dengan artDir() situs. */
  /* #137: versi kartu (rarity) pilihan pemain dari kode deck (ui.arts[pemilik][nomor]) dipakai dulu
     (images/en/<no>_<RAR>.jpg, lalu images/), baru versi utama bila berkasnya tidak ada. */
  function artFor(no, owner) {
    const a = ui.arts && owner != null && ui.arts[owner], r = a && a[no], c = S.card(no);
    return r && c && Array.isArray(c.ra) && c.ra.indexOf(r) > 0 ? r : '';
  }
  function imgSources(no, rar) {
    const c = S.card(no), out = [];
    const dirs = c && c.fan === 2 ? ['images/'] : ['images/en/', 'images/'];
    const files = rar ? [no + '_' + rar, no] : [no];
    files.forEach(fn => ['jpg', 'png', 'webp'].forEach(ext => dirs.forEach(d => out.push(BASE + d + fn + '.' + ext))));
    return out;
  }
  function imgTag(no, owner) {
    const rar = artFor(no, owner);
    return '<img alt="" draggable="false" src="' + imgSources(no, rar)[0] + '" data-no="' + no + '"' + (rar ? ' data-rar="' + rar + '"' : '') + ' data-i="0" onerror="window.__simImgErr(this)">';
  }
  window.__simImgErr = function (img) {
    const src = imgSources(img.dataset.no, img.dataset.rar || ''), i = (+img.dataset.i) + 1;
    if (i < src.length) { img.dataset.i = i; img.src = src[i]; } else { img.remove(); }
  };
  const COLOR_EN = { Merah: 'Red', Kuning: 'Yellow', Biru: 'Blue', Hijau: 'Green', Orange: 'Orange', Purple: 'Purple' };
  function cardHTML(iid, opts) {
    opts = opts || {};
    const x = G.inst[iid], c = S.card(x.no);
    const cls = ['card'];
    if (opts.cls) cls.push(opts.cls);
    if (ui.sel === iid || ui.atk === iid) cls.push('sel');
    if (ui.cost.includes(iid)) cls.push('cost');
    if (boardPick() && G.prompt.from.includes(iid)) cls.push(ui.pick.includes(iid) ? 'cost' : 'pickable');   // o2.51 (#63)
    if (x.fd && !canSee(iid)) {
      return '<div class="' + cls.concat('fd').join(' ') + '" data-iid="' + iid + '"><div class="fdl">Face-down</div></div>';
    }
    let tag = '';
    if (x.fd) tag = '<div class="fdv" aria-label="Face-down" title="Face-down (only you can see it)"><span>SET</span></div>';   // o2.37 (feedback pemain 19 Nov): art tetap terlihat, label kecil di sudut   // #65: kartu sendiri yang tertutup digelapkan + label (juga di pelat HP)
    else if (opts.onField && x.enT === G.turn && x.bbmOk !== G.turn) tag = '<span class="tag new" title="Just placed this turn (cannot BATTLE-BASE MOVE)"></span>';   // o2.37: titik kecil, tidak menutupi art
    else if (opts.onField && x.dclT === G.turn) tag = '<span class="tag done" title="Already attacked this turn">⚔</span>';
    // o2.51 (laporan #63): Lv yang berubah karena efek (mis. Venom Lv-1) selalu terlihat di papan, juga di HP.
    { const lvNow = S.getLv(G, iid); if (opts.onField && !x.fd && lvNow !== c.l) tag += '<span class="lvmod ' + (lvNow < c.l ? 'down' : 'up') + '" title="Lv changed by an effect (printed Lv' + c.l + ')">Lv' + lvNow + (lvNow < c.l ? '▼' : '▲') + '</span>'; }
    if (!G.vanilla && !S.hasResolver(x.no) && !/no effect text/i.test(S.textEn(c))) cls.push('nores');
    const lent = opts.onField || opts.att ? lentHTML(iid) : '';
    if (lent) cls.push('lent');
    return '<div class="' + cls.concat(x.fd ? ['fd'] : []).join(' ') + '" data-iid="' + iid + '" title="' + esc(S.nameEn(c)) + '">' +
      '<div class="ph">' + esc(S.nameEn(c)) + '</div>' + imgTag(x.no, x.owner) +
      '<div class="cbar" style="background:' + (COLOR[c.c] || '#888') + '"></div>' + tag +
      (x.att && x.att.length ? '<span class="tag att">+' + x.att.length + ' att</span>' : '') + lent +
      '<div class="st"><b class="' + cmpCls(S.getLv(G, iid), c.l) + '">Lv' + S.getLv(G, iid) + '</b><i class="' + cmpCls(S.getR(G, iid), c.r) + '">R' + S.getR(G, iid) + '</i><span class="' + cmpCls(S.getPower(G, iid), c.p) + '">' + S.getPower(G, iid) + '</span></div></div>';
  }
  /* Masukan pemain 16 Nov 2026 (o2.25): kartu di FIELD yang dikendalikan pemain lain dari pemiliknya (mis. 「Spider-Archenemy」Green
     Goblin pindah ke BASE lawan) diberi penanda. Sudut pandang pemain: YOURS / OPP'S; tayangan ulang & dua manusia: nama pemilik. */
  function ownerOf(iid) { const x = G.inst[iid], L = S.locate(G, iid); return x && L && (L.zone === 'bat' || L.zone === 'base' || L.zone === 'att') && x.owner != null && L.p !== x.owner ? { owner: x.owner, ctrl: L.p } : null; }
  function lentHTML(iid) {
    const o = ownerOf(iid);
    if (!o) return '';
    const v = viewer(), lab = v === 0 || v === 1 ? (o.owner === v ? 'YOURS' : "OPP'S") : String(G.names[o.owner] || 'P' + (o.owner + 1)).slice(0, 8).toUpperCase();
    return '<div class="own" title="Owner: ' + esc(G.names[o.owner]) + ' · controlled by ' + esc(G.names[o.ctrl]) + '"><i>⇄</i><span>' + esc(lab) + '</span></div>';
  }
  function cmpCls(v, base) { return v > base ? 'up' : v < base ? 'down' : ''; }
  function backHTML() { return '<div class="card fd" style="cursor:default"><div class="fdl">MHR</div></div>'; }

  /* ---------------- render (UI v5 · Broadcast) ---------------- */
  const narrow = () => innerWidth <= 820;
  function render() {
    if (!G) return;
    { const pk = promptKey(); if (pk !== ui.pkSeen) { ui.pkSeen = pk; ui.pkAt = Date.now(); } }   // o2.73: waktu prompt muncul (PASS_GUARD)
    // o2.44: lanjutan tombol "Skip" di prompt urutan efek — begitu efek itu menanyakan "pakai?", jawab No.
    if (ui.autoNo != null) {
      const pr = G.prompt, j = ui.autoNo;
      if (pr && pr.type === 'opt' && pr.job === j && myTurnPrompt('opt')) { ui.autoNo = null; setTimeout(() => { if (G.prompt && G.prompt.type === 'opt' && G.prompt.job === j) act({ t: 'opt', yes: false }); }, 0); }
      else if (!pr || pr.type !== 'order') ui.autoNo = null;
    }
    const v = viewer();
    const bottom = ui.sandbox && !ui.replay ? actor() : (v === 'all' || v == null ? 0 : v);
    const top = 1 - bottom;
    ui.bottomP = bottom;
    ui.cIds = counterIds();                           // o2.38: kartu yang bisa merespons di Counter Step / Phase
    renderScore(v, bottom, top);
    $('btnUndo').style.display = ui.replay ? 'none' : '';
    $('btnConcede').style.display = ui.replay || ui.sandbox || G.result || !humans().length ? 'none' : '';
    { const cb = $('btnConf'), showC = !ui.replay && !ui.sandbox && !G.result && !G.vanilla && (net.on || humans().length === 1), cm = confMode();
      cb.style.display = showC ? '' : 'none';
      if (showC && cb.dataset.m !== cm) { cb.dataset.m = cm; cb.innerHTML = '<i>' + cm.toUpperCase() + '</i> <span>Counter prompts</span>'; } }
    $('btnEditPos').style.display = ui.replay || G.result || net.on ? 'none' : '';
    { const hb = $('btnHints'), hon = hintsOn(); $('game').classList.toggle('nohint', !hon);
      if (hb && hb.dataset.m !== (hon ? 'on' : 'off')) { hb.dataset.m = hon ? 'on' : 'off'; hb.innerHTML = '<i>💡</i> <span>Hints ' + (hon ? 'ON' : 'OFF') + '</span>'; hb.title = 'Hints ' + (hon ? 'ON' : 'OFF') + ': outcome previews and step-by-step guidance. Click to turn ' + (hon ? 'off' : 'on') + '.'; } }
    autoAttacker();
    $('btnSiaga').style.display = G.siaga && !ui.replay && !G.result ? '' : 'none';
    playEvents(v);
    if (needHandover()) {
      // Siaga (Trigger Hand): sebelum perangkat diserahkan, pemain yang memegangnya memilih kartu yang disiagakan.
      if (G.siaga && ui.viewer != null && ui.siagaAsked !== ui.viewer && S.handTriggerCards(G, ui.viewer).length) { openSiaga(true); return; }
      parkMid();
      $('board').innerHTML = '<p class="muted" style="text-align:center;padding:40px">The board is hidden during the handover.</p>';
      trayEl().innerHTML = ''; $('handRow').innerHTML = '';
      $('sideBody').innerHTML = ''; closePop();
      showHandover();
      return;
    }
    const both = v === 'all';
    $('game').classList.toggle('both', both);
    // Riwayat #52 (permintaan pemilik): baki keputusan pindah ke tengah papan (di antara FIELD kedua pemain) dan ticker
    // LIVE di atas diganti Timeline gaya Alternatif A (3 kejadian terakhir, di kanan tengah papan).
    const tr = trayEl();
    const AR = ui.arenaNow = arenaOn();
    $('game').classList.toggle('arena', AR);
    if ($('btnLayout')) $('btnLayout').innerHTML = '▦ ' + (AR ? 'Arena' : 'Classic');
    parkMid();
    $('board').innerHTML = (both ? ohandHTML(top) : '') +
      halfHTML(top, true) + '<div class="midzone" id="midzone"></div>' + halfHTML(bottom, false);
    $('midzone').appendChild(pillEl());
    $('midzone').insertAdjacentHTML('beforeend', phStepHTML());   // o2.37: penanda fase Draw › Action › Battle › Counter › End
    $('midzone').appendChild(tr);
    $('midzone').insertAdjacentHTML('beforeend', timelineHTML(v));
    tr.innerHTML = abarHTML();
    // Laporan #26 (o2.29): panel berisi pilihan → .dock (di layar desktop pendek menempel di kolom kanan, lewat CSS).
    const dockable = !!tr.querySelector('.acts > *') && (!tr.querySelector('.cpay') || (!narrow() && innerHeight <= 900));   // o2.39: panel biaya ikut menempel di kolom kanan di laptop
    // o2.60 (laporan pemain, permintaan pemilik): pertanyaan EFEK milik pemain ini (pakai efek? / pilih target / urutan efek)
    // tidak lagi menempel di pojok kanan atas laptop & monitor kecil — muncul di TENGAH layar (CSS .dock.eff) dengan sorotan.
    // Prompt efek yang baru selalu terbuka walau panel sebelumnya disembunyikan (▾ Hide).
    const epr = G.prompt, effp = !!(dockable && epr && !G.result && !ui.replay && ['opt', 'yesno', 'pick', 'choose', 'order'].includes(epr.type) &&
      (net.on ? epr.p === net.seat : ui.ctrl[epr.p] === 'human') && !tr.querySelector('.cpay'));
    if (effp) { const ek = promptKey() + ':' + (epr.key || epr.job || ''); if (ui.effKey !== ek) { ui.effKey = ek; ui.trayMin = false; } }
    // o2.64 (permintaan pemilik): desktop → panel di KANAN papan (antara kedua BASE), lihat placeSide(); bila tidak muat, perilaku lama.
    const hasActs = !!tr.querySelector('.acts > *');
    const sideGeo = !AR && !narrow() && hasActs ? sideGeometry() : null;
    if (AR) {
      const mine = !!(epr && !G.result && !ui.replay && (net.on ? epr.p === net.seat : ui.ctrl[epr.p] === 'human'));
      tr.className = 'abar arenatray' + (ui.msg ? ' err' : '') + (mine && hasActs ? ' seff' : '');
      tr.style.cssText = '';
      placeArena(tr, top);
    } else if (sideGeo) {
      const seff = effp || !!(epr && ['opt', 'yesno', 'pick', 'choose', 'order'].includes(epr.type) && (net.on ? epr.p === net.seat : ui.ctrl[epr.p] === 'human') && !G.result && !ui.replay);
      if (seff && !effp) { const ek = promptKey() + ':' + (epr.key || epr.job || ''); if (ui.effKey !== ek) { ui.effKey = ek; ui.trayMin = false; } }
      tr.className = 'abar side' + (ui.msg ? ' err' : '') + (seff ? ' seff' : '') + (ui.trayMin ? ' min' : '');
    } else {
      tr.className = 'abar' + (ui.msg ? ' err' : '') + (dockable ? ' dock' : '') + (effp ? ' eff' : '') + (dockable && ui.trayMin ? ' min' : '');
      tr.style.cssText = '';
    }
    $('game').classList.toggle('trayside', !!sideGeo);
    if (sideGeo) $('game').style.setProperty('--sidew', Math.round($('board').getBoundingClientRect().right - sideGeo.left + 6) + 'px');
    if (!AR && (dockable || sideGeo)) tr.insertAdjacentHTML('beforeend', '<button class="sm tmin" data-act="trayMin">' + (ui.trayMin ? '▸ Show' : '▾ Hide') + '</button>');
    if (net.on) { const nb = netBarHTML(); if (nb) tr.insertAdjacentHTML('afterbegin', nb); }
    mobileArena();
    mobileBoard();
    $('handRow').innerHTML = handHTML(bottom);
    renderSide(v);
    fitHand();
    if (sideGeo) placeSide(tr, 'abar' + (ui.msg ? ' err' : '') + (dockable ? ' dock' : '') + (effp ? ' eff' : '') + (dockable && ui.trayMin ? ' min' : ''));
    // o2.87: arenaOrderCount diukur setelah kolom kanan (renderSide) selesai, karena panel bisa menyusut agar Undo/Menu tetap terlihat.
    if (AR) { arenaQuick(tr); arenaHand(); arenaOrderCount(tr, epr); arenaDetail(); } else { const qb = document.querySelector('#midzone .qbar'); if (qb) qb.remove(); restoreClassic(); arenaDetail(); }
    // o2.56 (laporan #67/#68): di panel yang menempel, tombol "Confirm cost" / tujuan CALL selalu digulir ke dalam pandangan.
    if ((dockable || sideGeo) && !ui.trayMin) { const cd = tr.querySelector('.cpdest:not(.dim)'); if (cd && cd.scrollIntoView) cd.scrollIntoView({ block: 'nearest' }); }
    drawArrows();
    placePop();                                      // riwayat #54: info + aksi kartu = popover di semua layar
    flashCheck(v);
    revealCheck(v);
    oppToast(v);
    turnBanner(v);
    modals();
    updateClockView();
    if (window.MHRSimLearn) window.MHRSimLearn.after(G, ui);     // o2.35: panel pelatih Learn to Play
  }
  /* Laporan #8 (13 Nov 2026, alur seperti RushDee): penyerang dipilih otomatis berurutan FRONT → WING 1 → WING 2 → BACK,
     jadi pemain cukup mengetuk target. "Other attacker" tetap bisa dipakai; pilihan manual tidak ditimpa. */
  function autoAttacker() {
    if (!myTurnPrompt('attack') || ui.atk || net.on && net.seat !== G.prompt.p) return;
    const key = G.turn + ':' + G.prompt.stage + ':' + logEnd();
    if (ui.atkManual === key) return;
    const atk = S.attackersNow(G); if (!atk.length) return;
    const bat = G.P[G.prompt.p].bat, order = S.SLOTS.map(s => bat[s]).filter(i => i && atk.includes(i));
    ui.atk = order[0] || atk[0]; ui.tg = null; ui.atkAuto = key;
  }
  /* Riwayat #66 (paket B, masukan pemilik dari HP): spanduk singkat tiap pergantian giliran, supaya jelas kapan giliran kita
     mulai. Tidak menghalangi ketukan (pointer-events:none), hilang sendiri. Tidak tampil di replay / mode dua pemain satu layar. */
  function turnBanner(v) {
    const el = $('turnban'); if (!el) return;
    if (ui.replay || G.result || !G.prompt || G.prompt.type === 'mulligan' || G.prompt.type === 'rps' || v === 'all' || v == null || !(G.turn >= 1)) { el.classList.remove('on'); return; }
    const key = G.turn + ':' + G.tp + ':' + v;
    const busy = ['flash', 'otoast'].some(id => { const x = $(id); return x && x.classList.contains('on'); });   // jangan menumpuk dengan kilasan pertarungan / toast lawan
    if (ui.tbKey === key) { if (busy) el.classList.remove('on'); return; }
    if (myTurnPrompt('counter')) { ui.tbKey = key; el.classList.remove('on'); return; }   // o2.38: banner giliran tidak menutupi keputusan Counter
    ui.tbKey = key;
    const mine = G.tp === v;
    if (busy) return;
    el.className = 'turnban on ' + (mine ? 'me' : 'opp');
    el.innerHTML = '<b>' + (mine ? 'YOUR TURN' : esc(G.names[G.tp]) + "'s turn") + '</b><span>' + (mine ? (G.turn === 1 ? 'First turn: 1 CALL, no Battle Phase' : 'Play your cards, then START BATTLE') : 'You can respond when they attack') + '</span>';
    clearTimeout(ui.tbT); ui.tbT = setTimeout(() => el.classList.remove('on'), 1500);
  }
  /* Riwayat #66: alasan singkat saat mengetuk sesuatu yang tidak bisa dipakai (tanpa menggambar ulang papan). */
  function tip(text) {
    const el = $('tip'); if (!el) return;
    el.textContent = text; el.classList.add('on');
    clearTimeout(ui.tipT); ui.tipT = setTimeout(() => el.classList.remove('on'), 2400);
  }
  // Kalau tangan tidak muat satu baris, kartu ditumpuk sedikit (bukan dibungkus ke baris baru).
  // HP (riwayat #57, studi RushDee): HAND satu baris lurus; kartu dilebarkan semaksimal mungkin tanpa tumpuk (min 44 px),
  // baru ditumpuk bila tetap tidak muat. Desktop: tumpuk sedikit bila tidak muat.
  function fitHand() {
    document.querySelectorAll('#handRow .handcards, #board .ohand .handcards').forEach(hc => {
      const cards = hc.querySelectorAll('.card'); if (!cards.length) return;
      if (narrow() && hc.closest('#handRow')) {
        // o2.37 (feedback pemain): kartu HAND besar dan bertumpuk seperti dipegang (kipas); tidak perlu digeser ke samping,
        // jadi kartu bisa langsung diseret ke atas tanpa ditahan lama.
        hc.style.removeProperty('--cw');
        const n = cards.length, w = cards[0].offsetWidth, avail = hc.clientWidth - 4;
        const step = n > 1 ? Math.min(w + 4, Math.floor((avail - w) / (n - 1))) : 0;
        cards.forEach((c, i) => { c.style.marginRight = i === n - 1 ? '0' : (step - w) + 'px'; c.style.zIndex = String(i + 1); });
        return;
      }
      if (cards.length < 2) return;
      const cw = cards[0].offsetWidth, avail = hc.clientWidth - 10;
      const gap = Math.min(6, Math.floor((avail - cards.length * cw) / (cards.length - 1)));
      cards.forEach((c, i) => { c.style.marginRight = i === cards.length - 1 ? '0' : gap + 'px'; });
    });
  }
  /* ---------- HP · M1 Arena Portrait (riwayat #55, pilihan pemilik) ----------
     Satu tombol utama bulat di zona ibu jari (kanan garis tengah) yang labelnya berganti: END ACTION / PASS / ATTACK! /
     CONFIRM / NO ATTACK. Pilihan lain muncul sebagai lembar pendek dari bawah (menutupi HAND sementara); bila tidak ada
     pilihan lain, lembar tidak muncul. Judul momen (ACTION PHASE, CHOOSE ATTACKER, …) tampil kecil di garis tengah. */
  const FAB_LABEL = { endAction: 'END ACTION', arrSave: 'CONFIRM', doAtk: 'ATTACK!', noAtk: 'NO ATTACK', pass: 'PASS' };
  // o2.37 (feedback pemain): tombol akhir Action Phase = "START BATTLE" (atau "END TURN" bila Battle Phase dilewati)
  const battleNext = () => !!G && G.turn !== 1 && !(G.cnt && G.cnt.skipBattle);
  Object.defineProperty(FAB_LABEL, 'endAction', { get: () => battleNext() ? '⚔ START BATTLE' : 'END TURN', enumerable: true });
  /* Riwayat #94 (Tahap 1, keputusan pemilik 14 Nov 2026): di HP keputusan dibuat DI PAPAN seperti RushDee, bukan di lembar bawah.
     Saat memilih biaya CALL, tujuan, atau target serangan, baki menjadi satu baris ramping di garis tengah (penghitung Lv +
     tombol kecil); HAND dan BASE tetap terlihat. Lembar bawah hanya untuk keputusan yang memang butuh daftar (Counter, efek). */
  function slimMode() {
    if (!narrow() || !G || !G.prompt || ui.replay || G.result || ui.msg || !myTurnPrompt()) return false;
    if (ui.mode === 'call-cost' || ui.mode === 'call-dest' || ui.mode === 'move-dest') return true;
    if (G.prompt.type === 'attack' && ui.atk && !ui.tg) return true;
    if (counterSlim()) return true;
    return false;
  }
  /* o2.38 (feedback pemain 19 Nov 2026, Tahap C): Counter Step / Counter Phase berpusat di HAND. Papan tetap terlihat; kartu yang
     bisa merespons (COUNTER CALL dari HAND, COUNTER·ACTI di FIELD / BASE / HAND) naik dan menyala merah-oranye; ketuk kartu = pilihan
     di panel kartu. Garis tengah hanya satu baris + tombol bulat PASS. Daftar teks lama tetap ada lewat "Show list". */
  function counterSlim() { return !!(narrow() && G && G.prompt && G.prompt.type === 'counter' && !ui.mode && !ui.msg && myTurnPrompt() && !ui.cList); }
  function counterIds() {
    if (!G || G.vanilla || !myTurnPrompt('counter')) return null;
    const p = G.prompt.p, ids = new Set();
    try { S.actiOptions(G, p, true).forEach(o => { ids.add(o.c); const h = G.inst[o.c] && G.inst[o.c].host; if (h) ids.add(h); }); } catch (e) { /* abaikan */ }
    G.P[p].hand.forEach(i => { if (S.hasCounterAbility(G, i) && !ccallReason(i)) ids.add(i); });
    return ids;
  }
  function mobileArena() {
    const tr = trayEl(), mz = $('midzone'); if (!mz) return;
    mz.insertAdjacentHTML('afterbegin', '<div class="mtitle">' + esc(trayTitle()) + '</div>');
    if (!narrow()) return;
    let b = null;
    // Riwayat #95 (Tahap 2, alur RushDee): Counter dengan pilihan (COUNTER CALL / ACTI) = panel kecil di tengah papan yang juga
    // memuat Pass, supaya HAND dan BASE tetap terlihat. Tanpa pilihan lain, cukup tombol bulat PASS seperti biasa.
    const cp = !counterSlim() && !!(G.prompt && G.prompt.type === 'counter' && !ui.mode && !ui.msg && myTurnPrompt() && tr.querySelector('.acts > button:not([data-act="pass"])'));
    tr.classList.toggle('cslim', counterSlim());
    tr.classList.toggle('cpanel', cp);
    if (!cp) for (const k of ['doAtk', 'pass', 'endAction', 'arrSave', 'noAtk']) { b = tr.querySelector('.acts [data-act="' + k + '"]:not([disabled])'); if (b) break; }
    if (b) {
      b.classList.add('infab');
      const attrs = Array.from(b.attributes).filter(x => x.name.startsWith('data-')).map(x => x.name + '="' + esc(x.value) + '"').join(' ');
      mz.insertAdjacentHTML('beforeend', '<button class="fab' + (b.dataset.act === 'noAtk' ? ' warn' : b.dataset.act === 'pass' || b.dataset.act === 'endAction' ? ' next' : '') + '" id="fab" ' + attrs + '>' + FAB_LABEL[b.dataset.act] + '</button>');
    }
    const others = tr.querySelectorAll('.acts > :not(.infab)').length;
    const slim = slimMode();
    const sheet = !slim && (others > 0 || !!ui.msg);
    tr.classList.toggle('slim', slim);
    tr.classList.toggle('sheet', sheet);
    $('game').classList.toggle('sheetOn', sheet && !ui.peek);
    // Riwayat #57 (studi RushDee): "Lihat papan" — lembar disembunyikan sebentar; kembali otomatis saat keputusan berganti.
    const key = G.actions.length + ':' + (G.prompt ? G.prompt.type + G.prompt.p : '');
    if (ui.peekKey !== key) { ui.peekKey = key; ui.peek = false; ui.cList = false; }
    // o2.38: Counter di HP = satu baris + PASS; daftar teks lama tetap bisa dibuka
    if (counterSlim() && ui.cIds && ui.cIds.size) { const ac = tr.querySelector('.acts'); if (ac) ac.insertAdjacentHTML('afterbegin', '<button class="sm clist" data-act="cList">≡ List</button>'); }
    else if (ui.cList && G.prompt && G.prompt.type === 'counter' && myTurnPrompt()) tr.insertAdjacentHTML('afterbegin', '<button class="peek" data-act="cList">▾ Back to the board</button>');
    if (sheet) tr.insertAdjacentHTML('afterbegin', '<button class="peek" data-act="peek">' + (ui.peek ? '▲ Show choices' : '👁 Look at the board') + '</button>');
    tr.classList.toggle('peeked', sheet && !!ui.peek);
  }
  /* HP (riwayat #57, studi RushDee): BASE menjadi satu baris kecil di pelat pemain (lawan di atas, Anda di bawah), jadi
     BATTLE memakai seluruh lebar layar; petunjuk satu kalimat ditulis di area FIELD lawan. */
  function mobileBoard() {
    if (!narrow()) { const br0 = $('baseRow'); if (br0 && br0.firstChild) br0.innerHTML = ''; return; }
    const ob = document.querySelector('#board .side-opp .basecol'), mb = document.querySelector('#board .side-me .basecol');
    if (ob) $('teamR').appendChild(ob);
    // Riwayat #94 (Tahap 1 alur RushDee di HP): BASE sendiri = baris 6 kartu yang bisa diketuk, di antara FIELD dan HAND
    // (dulu kotak kecil di pelat pemain). BASE lawan tetap kecil di pelat atas.
    const br = $('baseRow');
    if (mb && br) { br.innerHTML = ''; br.appendChild(mb); } else if (mb) $('teamL').appendChild(mb);
    // Petunjuk: saat baki ramping tampil (biaya / tujuan / target), kalimatnya sudah ada di garis tengah.
    // Riwayat #95 (Tahap 2): petunjuk tidak lagi menutupi area lawan. Saat Anda yang memutuskan, petunjuk menggantikan baris
    // kejadian terakhir di garis tengah; saat menunggu lawan, baris kejadian terakhir yang tampil.
    const mz = $('midzone'), waiting = !G.prompt || ui.ctrl[G.prompt.p] === 'bot' || !myTurnPrompt();
    const t = slimMode() || waiting || document.querySelector('#tray.cpanel') ? '' : ohintText();
    if (t && mz) { mz.classList.add('hasHint'); mz.insertAdjacentHTML('beforeend', '<div class="mhint">' + t + '</div>'); }
  }
  function ohintText() {
    if (!G || G.result || !G.prompt || ui.replay) return '';
    const pr = G.prompt, who = esc(G.names[pr.p]);
    if (ui.ctrl[pr.p] === 'bot' || !myTurnPrompt()) return '<b>Waiting for ' + who + '…</b>';
    if (ui.msg) return '';
    const T = (a, b) => '<b>' + a + '</b>' + (b ? '<span>' + b + '</span>' : '');
    if (ui.mode === 'call-cost') {
      const need = S.getLv(G, ui.sel), have = ui.cost.reduce((n, i) => n + S.costLv(G, i), 0);
      return T('Pick the cost: total Lv ' + have + '/' + need, have === need ? 'Tap a glowing area, or a button below' : 'Tap cards in the panel below (face-down = Lv1)');
    }
    if (ui.mode === 'call-dest' || ui.mode === 'move-dest') return T('Choose a zone', 'Tap a glowing area');
    if (ui.mode === 'drop-base') return T('CALL face-up or set face-down?', 'Choose in the sheet below');
    switch (pr.type) {
      case 'main': {
        const pz = !G.vanilla && narrow() ? S.actiOptions(G, pr.p, false).map(o => (S.locate(G, o.c) || {}).zone).filter(z => z === 'ret' || z === 'void') : [];
        return T('Your turn · CALL ' + G.cnt.call + '/' + S.callLimit(G), 'Tap a glowing HAND card to play it · ' + (pz.length ? '⚡ ' + (pz.includes('ret') ? 'RETREAT' : 'VOID') + ' has an ACTI · ' : '') + (battleNext() ? 'START BATTLE when ready' : 'END TURN when done'));
      }
      case 'arrange': return T('Reposition (optional)', arrNoAtk() ? '⚠ No Character can attack from these positions' : 'Tap two areas to swap, then CONFIRM');
      case 'attack': {
        if (!ui.atk) return T('Choose an attacker', 'Tap a glowing Character');
        if (!ui.tg) return T(esc(S.nameOf(G, ui.atk)) + ' attacks', 'Tap a glowing target · an empty area (Weakness) = +1 Rush Point');
        return T('Ready to attack', 'Press ATTACK! or tap another target');
      }
      case 'retarget': return T('Your target is gone · choose a new one', 'Tap a red target or a button below');
      case 'counter': {
        const b = G.bt && G.bt.cur;
        if (b && pr.kind === 'step') {
          const pl = attackPlan(b.a, true)[b.slot];
          const mineAtk = pr.p === G.tp;
          return T(esc(S.nameOf(G, b.a)) + ' (' + S.getPower(G, b.a) + ') attacks ' + (mineAtk ? 'their ' : 'your ') + S.SLOT_NAME[b.slot], esc(passOutcome(pl, mineAtk)));
        }
        return T('Counter Phase', 'Last chance for COUNTER cards this turn');
      }
      case 'mulligan': return '';
      case 'rps': return T('Time up · jankenpon', 'Choose Rock, Paper or Scissors');
      case 'discard': return T('Discard ' + pr.n + ' card(s)', 'HAND limit 9');
      case 'order': return T('Order the effects', 'Choose which resolves first');
      default: return T(esc(pr.label || 'Effect'), esc(pr.text || ''));
    }
  }
  /* Langkah lawan sebagai toast kecil bergambar kartu (riwayat #57, studi RushDee): tanpa tombol, hilang sendiri. */
  const TOAST_K = { call: 'CALL', move: 'MOVE', deploy: 'SET IN BASE', place: 'PLACE', swap: 'SWAP', attach: 'ATTACH', acti: 'EFFECT', trig: 'EFFECT', eff: 'EFFECT' };
  function findCard(nm, p) {
    let best = null;
    for (const i in G.inst) {
      if (G.inst[i].owner !== p || S.nameOf(G, i) !== nm) continue;
      const L = S.locate(G, i);
      if (L && (L.zone === 'bat' || L.zone === 'base')) return i;
      if (!best) best = i;
    }
    return best;
  }
  function oppToast(v) {
    if (ui.toastN == null || ui.replay || ui.sandbox || v == null || v === 'all') { ui.toastN = logEnd(); return; }
    const opp = 1 - v, on = G.names[opp];
    const ev = S.logFor(G, v).filter(e => e.n >= ui.toastN && TOAST_K[e.k] && (e.txt.startsWith(on + ':') || e.txt.startsWith(on + ' ')));
    ui.toastN = logEnd();
    if (!ev.length) return;
    // Satu toast per giliran render: langkah utama (CALL, MOVE, SET) didahulukan dari efek yang mengikutinya.
    const PRI = ['call', 'move', 'deploy', 'place', 'swap', 'attach', 'acti', 'trig', 'eff'];
    const e = ev.slice().sort((x, y) => PRI.indexOf(x.k) - PRI.indexOf(y.k) || y.n - x.n)[0], el = $('otoast'); if (!el) return;
    const fl = $('flash'); if (fl && fl.classList.contains('on')) return;      // kilasan Rush Point / pertarungan didahulukan
    const nm = e.k === 'deploy' ? null : (e.txt.match(NAME_RE) || [])[0];
    const iid = nm ? findCard(nm, opp) : null;
    const dm = e.txt.match(/ to (?:the )?(FRONT|BACK|WING 1|WING 2|BASE)\b/);
    el.innerHTML = '<div class="tc">' + (iid ? cardHTML(iid, {}) : backHTML()) + '</div><div class="tt"><small>' + esc(on) + '</small><b>' +
      TOAST_K[e.k] + (dm ? ' → ' + dm[1] : '') + '</b>' + (nm ? '<span>' + esc(nm) + '</span>' : '') + '</div>';
    el.className = 'otoast';
    void el.offsetWidth; el.classList.add('on');
    clearTimeout(ui.toastT); ui.toastT = setTimeout(() => el.classList.remove('on'), 1800);
  }

  /* ---------- papan skor: tim kiri = pemain di sisi bawah (biru), kanan = lawan (merah) ---------- */
  const PHASE_NAME = { mulligan: 'STARTING HAND', start: 'START', draw: 'DRAW', action: 'ACTION', battle: 'BATTLE', counterPhase: 'COUNTER PHASE', end: 'END', rps: 'TIME UP' };
  function teamHTML(p, side) {
    const P = G.P[p], v = viewer();
    const rt = '<span class="rt">' + Array.from({ length: 9 }, (_, k) => '<i class="' + (k < P.rp ? 'on' : '') + '"></i>').join('') + '</span>';
    const acting = G.prompt && !G.result && G.prompt.p === p;
    // Riwayat #50 (permintaan pemilik): urutan jalan 1ST / 2ND selalu terlihat, juga di HP.
    const ord = '<span class="ord' + (G.first === p ? ' f' : '') + '" title="' + (G.first === p ? 'Goes first' : 'Goes second') + '">' + (G.first === p ? '1ST' : '2ND') + '</span>';
    const tags = (v === p ? '<span class="you">YOU</span>' : '') + (ui.ctrl[p] === 'bot' ? '<span class="you" style="background:#5d6876;color:#fff">BOT</span>' : '') + ord + (acting ? '<span class="act" title="Acting now"></span>' : '');
    let chips = rt + '<span class="chipc">✋ <b>' + P.hand.length + '</b></span><span class="chipc dk">Deck <b>' + P.deck.length + '</b></span>';
    if (G.cnt && G.tp === p && !G.result) chips += '<span class="chipc">CALL <b>' + G.cnt.call + '/' + S.callLimit(G) + '</b></span>';
    if (G.cnt && G.win && !G.vanilla) { const k = G.win.kind === 'step' ? 'cc' : 'ccp'; chips += '<span class="chipc">C-CALL <b>' + G.cnt[k][p] + '/1</b></span>'; }
    if (net.on && net.last) chips += netChips(p);
    // Riwayat #54 (Alternatif A · Tabletop): pelat pemain — lawan di atas papan, Anda di bawah (di samping HAND).
    // Avatar bulat dengan cincin jam (sisa waktu pemain yang sedang bertindak).
    const init = (String(G.names[p] || '?').replace(/^Bot · /, '').trim().charAt(0) || '?').toUpperCase();
    return '<div class="avw" data-p="' + p + '"><div class="av">' + esc(init) + '</div></div>' +
      '<div class="info"><div class="nm">' + esc(G.names[p]).toUpperCase() + tags + '</div>' +
      '<div class="sub"><span class="score" title="Rush Points: the first to 9 wins">' + P.rp + '<small>/9</small></span>' + chips + '</div></div>';
  }
  function renderScore(v, bottom, top) {
    $('teamL').innerHTML = teamHTML(bottom, 'l');
    $('teamR').innerHTML = teamHTML(top, 'r');
    $('teamL').classList.toggle('acting', !!(G.prompt && !G.result && G.prompt.p === bottom));
    $('teamR').classList.toggle('acting', !!(G.prompt && !G.result && G.prompt.p === top));
    $('turnInfo').textContent = G.result ? 'GAME OVER' : G.cnt ? ('TURN ' + G.turn + ' · ' + G.names[G.tp].toUpperCase()) : 'SETUP';
    $('stages').innerHTML = stagesHTML();
  }
  // Elemen baki keputusan tetap sama (dipindah ke dalam papan setiap render, bukan dibuat ulang).
  function annKey(v) { return v === 'all' ? 'all' : String(v); }   // kunci per penonton (Timeline)
  // Kapsul & baki tetap elemen yang sama: diparkir di luar papan sebelum papan digambar ulang, supaya tidak pernah lepas dari dokumen.
  function parkMid() { const pk = $('parking'); if (pk) { pk.appendChild(pillEl()); pk.appendChild(trayEl()); } }
  function trayEl() { if (!ui.trayEl) ui.trayEl = $('tray'); return ui.trayEl; }
  // Kapsul giliran · fase · jam (riwayat #54: dari papan skor atas ke tengah papan, di atas baki).
  function pillEl() { if (!ui.pillEl) ui.pillEl = $('pill'); return ui.pillEl; }
  /* ---------- Timeline (riwayat #52, Alternatif A): 3 kejadian terakhir, yang terjadi sejak langkah terakhir Anda
     ditandai baru. Menggantikan ticker LIVE dan kotak "What happened". Teks kejadian = game log (Inggris, O-16). ---------- */
  const TL_SKIP = ['phase', 'step', 'start', 'first', 'siaga'];
  const TL_LABEL = { call: 'CALL', callcost: 'CALL COST', attack: 'ATTACK', judge: 'FIGHT', rp: '★ RUSH POINT', retreat: 'RETREAT', prune: 'RETREAT',
    trig: 'EFFECT', acti: 'EFFECT', eff: 'EFFECT', mod: 'EFFECT', move: 'MOVE', swap: 'SWAP', place: 'PLACE', deploy: 'BASE DEPLOYMENT', timeout: 'TIME',
    timeup: 'TIME UP', rps: 'JANKENPON', reveal: 'REVEAL', flip: 'FLIP', discard: 'DISCARD', battle: 'BATTLE', attach: 'ATTACH', turn: 'TURN', draw: 'DRAW',
    pass: 'PASS', mulligan: 'STARTING HAND', arrange: 'REPOSITION', noattack: 'NO ATTACK', concede: 'CONCEDE', over: 'GAME OVER', manual: 'MANUAL' };
  function timelineHTML(v) {
    const k = annKey(v);
    if (ui.seenN[k] == null) ui.seenN[k] = logEnd();
    const seen = ui.seenN[k], all = S.logFor(G, v === null ? -1 : v).filter(e => !TL_SKIP.includes(e.k));
    const lg = all.slice(-3), fresh = ui.replay ? 0 : all.filter(e => e.n >= seen).length, more = Math.max(0, fresh - lg.length);
    const wf = waitForText(v), lim = limitsHTML();
    return '<div class="tl" id="timeline" data-act="tab" data-tab="log"><div class="tlh"><b>TIMELINE</b>' + (fresh ? '<span class="nw">' + fresh + ' new</span>' : '') +
      '<button class="sm" data-act="tab" data-tab="log" title="Play-by-play">All ⤢</button></div>' +
      (more ? '<div class="tlm" data-act="tab" data-tab="log">+' + more + ' earlier since your last move</div>' : '') +
      lg.map((e, i) => '<div class="tli ' + povCls(e.txt) + (!ui.replay && e.n >= seen ? ' new' : '') + (i === lg.length - 1 ? ' last' : '') + ' k-' + e.k + '"><span class="lbl">' + (TL_LABEL[e.k] || String(e.k).toUpperCase()) +
        (!ui.replay && e.n >= seen ? '<i class="nwt">NEW</i>' : '') + '</span><span class="tx" data-noi18n>' + esc(e.txt).replace(NAME_RE, m => '<span class="q">' + m + '</span>') + '</span></div>').join('') +
      (wf || lim ? '<div class="tlf"><span id="waitFor">' + wf + '</span> <span id="limits">' + lim + '</span></div>' : '') + '</div>';
  }
  /* ---------- panel kanan: Card / Play-by-play / Piles ---------- */
  function infoHTML(iid, withActs) {
    const x = G.inst[iid], c = S.card(x.no), L = S.locate(G, iid);
    if (!canSee(iid) && (x.fd || (L && L.zone === 'hand'))) return '<div class="nm">Face-Down Card</div><div class="small muted">' + (L ? (L.zone === 'hand' ? 'HAND' : 'BASE') + ' · ' + esc(G.names[L.p]) : '') + '</div>';
    if (withActs) { const h = popHTML(); if (h) return h; }
    const loc = L ? ({ hand: 'HAND', bat: S.SLOT_NAME[L.slot], base: 'BASE', ret: 'RETREAT', void: 'VOID', deck: 'Deck', att: 'attached' })[L.zone] + ' · ' + esc(G.names[L.p]) : '';
    return '<div class="cardinfo"><div class="big">' + cardHTML(iid).replace(/data-iid=/g, 'data-x=') + '</div><div><div class="nm">' + esc(S.nameEn(c)) + '</div><div class="small muted">' + esc(c.no) + ' · ' + loc + '</div>' +
      '<div class="small" style="margin-top:4px">Lv <b>' + S.getLv(G, iid) + '</b> · R <b>' + S.getR(G, iid) + '</b> · Power <b>' + S.getPower(G, iid) + '</b></div><div class="small muted">' + esc(c.f || '') + '</div></div></div>' +
      ownerLineHTML(iid) + attPeekHTML(iid) + breakdownHTML(iid) + '<div class="eff">' + esc(cardText(c)) + (c.fan === 2 ? '\n⚠ This English text is a fan translation of the Chinese text (no official English text yet).' : '') +
      (c.fan === 3 ? '\n⚠ This English text is a fan translation of the official Indonesian text (no official English text yet).' : '') +   // o2.86: TB02-002
      (S.textEn(c) && !/no effect text/i.test(S.textEn(c)) && !S.hasResolver(x.no) ? '\n(No resolver yet: this effect is not applied.)' : '') +
      '</div>' + stateHTML(iid);
  }
  function ownerLineHTML(iid) {
    const o = ownerOf(iid);
    return o ? '<div class="ownl"><i>⇄</i> <span>Owner: ' + esc(G.names[o.owner]) + ' · controlled by ' + esc(G.names[o.ctrl]) + '</span></div>' : '';
  }
  /* Masukan pemain 16 Nov 2026 (o2.25): ketuk karakter → kartu yang ter-attach tampil sebagai gambar kecil; ketuk salah satunya untuk membaca
     teksnya (popover pindah ke kartu itu, tombol kembali ke karakternya). Tidak perlu membuka Play-by-play. */
  function attPeekHTML(iid) {
    const x = G.inst[iid], att = (x.att || []).filter(a => G.inst[a]);
    let h = '';
    if (att.length) h += '<div class="attpk"><div class="attpkh">ATTACHED · ' + att.length + '</div><div class="attrow">' +
      att.map(a => '<button class="attc" data-act="attPeek" data-c="' + a + '" title="' + esc(S.nameOf(G, a)) + '">' + cardHTML(a, { att: true }).replace(/data-iid=/g, 'data-x=') +
        '<span>' + esc(S.nameOf(G, a).replace(/^「[^」]*」\s*/, '') || S.nameOf(G, a)) + '</span></button>').join('') + '</div></div>';
    if (x.host && G.inst[x.host]) h += '<div class="attpk"><button class="sm" data-act="attPeek" data-c="' + x.host + '">← Attached to ' + esc(S.nameOf(G, x.host)) + '</button></div>';
    return h;
  }
  // Tahap 5: keadaan yang berasal dari efek lain (kehilangan efek, efek pinjaman, kemampuan, larangan biaya CALL).
  function stateHTML(iid) {
    if (G.vanilla) return '';
    const x = G.inst[iid], L = S.locate(G, iid), out = [];
    if (!L || x.fd) return '';
    if (S.lostEffects(G, iid)) out.push('Loses its effects (an attached card, e.g. Anti-Venom)');
    if (x.gr && x.gr.borrow && x.gr.borrowT === G.turn) out.push('Has the effects of ' + S.nameEn(S.card(x.gr.borrow)) + ' this turn');
    const ab = [['block', 'BLOCK'], ['double', 'DOUBLE ATTACK'], ['assault', 'ASSAULT'], ['air', 'AIR STRIKE']].filter(([k]) => S.hasAbility(G, iid, k)).map(([, n]) => n);
    if (ab.length && (L.zone === 'bat' || L.zone === 'base')) out.push('Abilities now: ' + ab.join(', '));
    if ((L.zone === 'bat' || L.zone === 'base') && S.costBanned(G, iid, L.p)) out.push('Cannot be retreated to call a Character this turn');
    return out.length ? '<div class="small" style="margin-top:6px;color:var(--gold,#E8B931)">' + out.map(t => '• ' + esc(t)).join('<br>') + '</div>' : '';
  }
  // Riwayat #50: tampilan Bahasa Indonesia memakai teks kartu Indonesia resmi (cards.js `e`); efek tetap dijalankan
  // menurut teks Inggris (acuan simulator, riwayat #13).
  function cardText(c) {
    if (!(window.MHRSimI18N && window.MHRSimI18N.lang === 'id' && c.e)) return S.textEn(c);
    return c.e + '\n\n(Teks Indonesia' + (c.fan === 1 ? ' terjemahan penggemar' : ' resmi') + '. Simulator menjalankan efek menurut teks Inggris kartu ini; bila berbeda, lihat Errata & Text Differences di mhrdecklab.com.)';
  }
  /* Riwayat #54 (permintaan pemilik): panel kanan hanya Play-by-play. Info & aksi kartu tampil sebagai popover saat kartu
     diketuk/diklik; isi RETREAT/VOID dibuka dari tumpukan di papan. */
  function renderSide(v) {
    $('game').classList.toggle('sideOn', ui.sideOn);
    if (!$('log') || !document.querySelector('#sideBody .logbar')) $('sideBody').innerHTML = '<div class="lhead" id="logHead"></div><div class="lfil" id="logFil"></div><div class="log" id="log"></div>' +
      '<div class="logbar"><button class="sm" data-act="copyLog">⧉ Copy log code</button><button class="sm" data-rep="open" data-v="bug">🐞 Report a bug / feedback</button></div>';
    renderLog(v);
  }

  function ohandHTML(p) {
    return '<div class="ohand"><span class="zl">HAND · ' + esc(G.names[p]).toUpperCase() + '</span><div class="handcards">' + G.P[p].hand.map(i => cardHTML(i)).join('') + '</div></div>';
  }
  function railHTML(p, isTop) {
    const P = G.P[p];
    // o2.37 (feedback pemain): urutan seperti playmat resmi — VOID di atas, RETREAT di tengah, DECK di bawah (sisi lawan dicerminkan)
    const deck = '<div class="pile deck" title="Deck"><span class="stk">' + P.deck.length + '</span>DECK</div>';
    // o2.43: tumpukan yang punya ACTI yang bisa dipakai sekarang menyala (⚡)
    let az = {};
    try { if (!G.vanilla && G.prompt && G.prompt.p === p && (myTurnPrompt('main') || myTurnPrompt('counter'))) S.actiOptions(G, p, myTurnPrompt('counter')).forEach(o => { const L = S.locate(G, o.c); if (L && (L.zone === 'ret' || L.zone === 'void')) az[L.zone] = 1; }); } catch (e) { az = {}; }
    const ret = '<div class="pile click ret' + (az.ret ? ' hasacti' : '') + '" data-act="pile" data-p="' + p + '" data-z="ret" title="Open RETREAT"><span class="stk">' + P.ret.length + '</span>RETREAT</div>';
    const vd = '<div class="pile click void' + (az.void ? ' hasacti' : '') + '" data-act="pile" data-p="' + p + '" data-z="void" title="Open VOID"><span class="stk v">' + P.void.length + '</span>VOID</div>';
    return '<div class="rail">' + (isTop ? deck + ret + vd : vd + ret + deck) + '</div>';   // laporan #2: jumlah HAND lawan cukup di pelat pemain (✋), tidak diulang di sini
  }

  function halfHTML(p, isTop) {
    const P = G.P[p];
    const atkMode = myTurnPrompt('attack');
    const rtMode = myTurnPrompt('retarget');
    const tgSlots = isTop ? ((atkMode && ui.atk) ? S.targetsFor(G, ui.atk).map(t => t.slot) : rtMode ? S.targetsFor(G, G.prompt.a).map(t => t.slot) : []) : [];
    const destMode = (ui.mode === 'call-dest' || ui.mode === 'move-dest' || costReady()) && !isTop && p === actor();
    const arrMode = myTurnPrompt('arrange') && !isTop && p === actor();
    const bat = arrMode && ui.arr ? ui.arr : P.bat;
    const side = isTop ? 'top' : 'bottom';
    // Perencana serangan (UI v3 #3): hasil setiap area lawan untuk penyerang terpilih.
    const planA = isTop ? (atkMode && ui.atk ? ui.atk : rtMode ? G.prompt.a : null) : null;
    const plan = planA ? attackPlan(planA) : null;
    const cur = G.bt && G.bt.cur && G.win && G.win.kind === 'step' && p !== G.tp ? G.bt.cur : null;
    const ps = pickSlots();
    const slots = S.SLOTS.map(s => {
      const iid = bat[s];
      let cls = 'slot';
      if (ps && p === ps.p && ps.vals.includes(s)) cls += ' hl pickhl';
      if (tgSlots.includes(s)) cls += ' tg' + (ui.tg === s ? ' pick' : '');
      if (G.bt && G.bt.cur && p !== G.tp && G.bt.cur.slot === s) cls += ' under';
      if (destMode && destOk(s)) { cls += ' hl'; if (ui.mode !== 'move-dest' && zeroWarn(ui.callType, ui.sel, s, ui.cost)) cls += ' zw'; }   // o2.67: ⚠ langsung Retreat (Power 0)
      if (plan && plan[s] && plan[s].cls === 'out') cls += ' outr';
      else if (plan && plan[s]) cls += ' pl-' + plan[s].cls;
      if (arrMode && ui.arrPick === s) cls += ' hl';
      let inner = '';
      if (iid) {
        const can = atkMode && !isTop && S.attackersNow(G).includes(iid);
        const isAtk = (ui.atk === iid) || (G.bt && G.bt.cur && G.bt.cur.a === iid && G.phase === 'battle');
        const cr = !isTop && ui.cIds && ui.cIds.has(iid);   // o2.38: kartu FIELD dengan COUNTER·ACTI menyala
        inner = cardHTML(iid, { onField: true, cls: isAtk ? 'atk' : can ? 'can' : cr ? 'can hcounter' : '' });
      } else if (tgSlots.includes(s)) inner = '<div class="weak">WEAKNESS</div>';
      // o2.37 (feedback pemain): hasil serangan = label pendek di tepi bawah kartu + warna bingkai; rincian di judul (title)
      if (plan && plan[s] && plan[s].cls !== 'out') inner += '<div class="oc sm ' + plan[s].cls + '" title="' + esc(plan[s].a + ' · ' + plan[s].b) + '">' + esc(({ win: 'WIN', lose: 'LOSE', both: 'BOTH LOSE', rush: '+1 ★ RUSH' })[plan[s].cls] || plan[s].a) + '</div>';
      else if (cur && cur.slot === s) { const pl = attackPlan(cur.a, true)[s]; inner += '<div class="oc sm under" title="' + esc(pl ? 'If both pass: ' + pl.a : '') + '">⚔ UNDER ATTACK</div>'; }   // o2.38: label pendek; akibatnya ada di garis tengah
      return '<div class="' + cls + '" data-slot="' + s + '" data-side="' + side + '"><span class="sl">' + S.SLOT_NAME[s] + '</span>' + inner + '</div>';
    }).join('');
    const baseHl = (destMode && destOk('BASE')) || (pickSlots() && p === pickSlots().p && pickSlots().vals.includes('BASE'));
    const base = [];
    for (let k = 0; k < S.BASE_MAX; k++) {
      const iid = P.base[k];
      // Laporan #31 (o2.32): BASE penuh tetapi kartu biaya ada di BASE → kartu biaya itu ikut menyala; ketuk = kartu baru ke BASE.
      const costSpot = !!iid && baseHl && ui.mode === 'call-cost' && ui.cost.includes(iid);
      const crB = !!iid && !isTop && ui.cIds && ui.cIds.has(iid);
      base.push('<div class="slot' + (baseHl && (!iid || costSpot) ? ' hl' : '') + '" data-slot="BASE" data-side="' + side + '">' + (iid ? cardHTML(iid, { onField: true, cls: crB ? 'can hcounter' : '' }) : '') + '</div>');
    }
    return '<div class="half field side-' + (isTop ? 'opp' : 'me') + ' side ' + (isTop ? 'opp' : 'me') + '">' + railHTML(p, isTop) +
      '<div class="battle">' + slots + '</div>' +
      '<div class="basecol"><div class="zl">' + esc(G.names[p]).toUpperCase() + '\'S BASE · ' + P.base.length + '/' + S.BASE_MAX + '</div><div class="basebox"' + (isTop ? '' : ' data-own="1"') + '>' + base.join('') + '</div></div>' +
      (ui.arenaNow ? rpStripHTML(p) : '') + '</div>';
  }

  // o2.66 Arena: jalur Rush Point 9 bulatan di tepi mat (seperti "Life").
  function rpStripHTML(p) {
    const rp = G.P[p].rp || 0; let pips = '';
    for (let k = 0; k < 9; k++) pips += '<i class="' + (k < rp ? 'on' : '') + '"></i>';
    return '<div class="rpstrip" title="Rush Point ' + rp + '/9" aria-label="Rush Point ' + rp + ' of 9"><b>RP</b>' + pips + '<b>' + rp + '/9</b></div>';
  }
  function handHTML(p) {
    const v = viewer();
    if (v !== 'all' && v !== p) return '';
    return '<span class="zl">HAND · ' + esc(G.names[p]).toUpperCase() + '</span><div class="handcards">' +
      G.P[p].hand.map(i => cardHTML(i, { cls: handCls(i) })).join('') + '</div>';
  }
  /* o2.37 (feedback pemain 19 Nov 2026): kartu HAND yang bisa langsung di-CALL (emas), yang butuh biaya dan biayanya tersedia
     (ungu), dan yang punya ACTI dari HAND (biru) naik dan menyala; kartu lain tetap bisa di-Base Deployment tetapi tidak menyala. */
  function handCls(i) {
    if (myTurnPrompt('counter')) { const ids = ui.cIds || counterIds(); return ids && ids.has(i) ? 'can hcounter' : ''; }
    if (!myTurnPrompt('main') || G.inst[i].owner !== G.prompt.p) return '';
    if (!callReason(i)) return S.getLv(G, i) >= 4 ? 'can hcost' : 'can hcall';
    if (!G.vanilla && S.actiOptions(G, G.prompt.p, false).some(o => o.c === i)) return 'can hacti';
    return deployReason(i) ? '' : 'hdep';
  }

  /* ---------------- bar aksi (petunjuk + tombol utama) ---------------- */
  /* Baki keputusan (UI v5): judul + petunjuk di kiri, semua pilihan berjajar di kanan. */
  function trayTitle() {
    if (ui.msg) return 'NOT ALLOWED';
    if (ui.replay) return 'REPLAY';
    if (G.result) return 'GAME OVER';
    const pr = G.prompt; if (!pr) return '';
    if (ui.ctrl[pr.p] === 'bot') return 'BOT IS ACTING';
    if (!myTurnPrompt()) return 'WAITING';
    if (ui.mode === 'call-cost') return 'CHOOSE THE COST';
    if (ui.mode === 'call-dest' || ui.mode === 'move-dest') return 'CHOOSE WHERE';
    return ({ mulligan: 'STARTING HAND', main: 'ACTION PHASE', arrange: 'REPOSITION', attack: ui.atk ? 'CHOOSE TARGET' : 'CHOOSE ATTACKER',
      counter: pr.kind === 'step' ? 'YOUR RESPONSE' : 'COUNTER PHASE', opt: 'OPTIONAL EFFECT', yesno: 'EFFECT QUESTION', order: 'ORDER EFFECTS',
      choose: 'CHOOSE CARDS', pick: 'CHOOSE ONE', retarget: 'NEW TARGET', discard: 'DISCARD', rps: 'TIME UP · JANKENPON' })[pr.type] || 'DECIDE';
  }
  function abarHTML() {
    const acts = abarActs();
    return '<div class="hint" id="hint"><span class="ttl">' + esc(trayTitle()) + '</span><span>' + (ui.msg ? esc(ui.msg) : ((narrow() && hintShort()) || hintText())) + '</span></div>' +
      '<div class="acts">' + acts + '</div>';
  }
  function abarActs() {
    if (ui.replay || G.result || !G.prompt) return '';
    const pr = G.prompt;
    if (ui.ctrl[pr.p] === 'bot' || !myTurnPrompt()) return '';
    return abarCore(pr);
  }
  function abarCore(pr) {
    switch (pr.type) {
      case 'main':
        return callModeActs() || (pileActis(false) + '<button class="next" data-act="endAction">' + (battleNext() ? '⚔ Start Battle' : 'End Turn') + '</button>');
      case 'arrange':
        return '<button class="pri" data-act="arrSave">Confirm positions</button><button data-act="arrSkip">Skip</button>' + (ui.arr ? '<button data-act="arrReset">Reset</button>' : '');
      case 'attack': {
        if (!ui.atk) return '';
        if (!ui.tg) {
          const pl = attackPlan(ui.atk), order = S.SLOTS.filter(s => pl[s] && pl[s].cls !== 'out').sort((a, b) => pl[a].rank - pl[b].rank);
          const atks0 = S.attackersNow(G);
          if (narrow()) return '<button class="warn" data-act="noAtk">No attack</button>' + (S.attackersNow(G).length > 1 ? '<button data-act="unpickAtk">Other attacker</button>' : '');   // #94: target diketuk di papan
          const hon = hintsOn(), opp = G.P[1 - pr.p].bat;   // Hints OFF: tanpa pratinjau hasil (laporan #2)
          return order.map(s => hon ? '<button class="' + ({ rush: 'rush', win: 'go', both: '', lose: 'bad' })[pl[s].cls] + '" data-act="pickTg" data-slot="' + s + '">' + (pl[s].rank === 0 ? '★ ' : '') + S.SLOT_NAME[s] + ' · ' + esc(pl[s].a) + '<small>' + esc(pl[s].b) + '</small></button>'
            : '<button data-act="pickTg" data-slot="' + s + '">' + S.SLOT_NAME[s] + '<small>' + (opp[s] ? esc(S.nameOf(G, opp[s])) : 'Weakness') + '</small></button>').join('') +
            '<button class="warn" data-act="noAtk">No attack</button>' + (atks0.length > 1 ? '<button data-act="unpickAtk">Other attacker</button>' : '');
        }
        const atks = S.attackersNow(G);
        const air = airButtons(ui.atk);
        return (ui.tg ? (air || '<button class="pri" data-act="doAtk">Attack!</button>') + '<button data-act="clearTg">Change target</button>' : '') +
          '<button class="warn" data-act="noAtk">No attack</button>' + (atks.length > 1 ? '<button data-act="unpickAtk">Other attacker</button>' : '');
      }
      case 'counter': return callModeActs() || counterActs(pr);
      case 'opt': case 'yesno':
        return (pr.warn ? '<div class="pwarn optwarn">⚠ ' + esc(pr.warn) + '</div>' : '') +     // o2.40 (laporan #33): akibat efek, tidak terpotong
          '<button class="pri" data-act="yes">Yes</button><button data-act="no">No</button>' +
          (pr.type === 'opt' && pr.same ? '<button class="warn" data-act="noAll" title="Also decline the other ' + pr.same + ' identical effect(s) waiting">No to all (' + (pr.same + 1) + ')</button>' : '') +   // o2.61 (laporan #89)
          (canCancelEff() ? '<button class="warn" data-act="cancelEff">Cancel effect</button>' : '');
      case 'order':
        // o2.44 (laporan #37): efek opsional punya tombol "Skip" (= pilih efeknya lalu jawab No otomatis); efek yang saat ini
        // tidak punya target/syarat ditandai.
        // o2.61 (laporan #89): banyak efek opsional sekaligus (mis. Silk tiap kali Karakter [Web] masuk VOID) → satu tombol di ATAS daftar
        return (pr.jobs.filter(j => j.opt).length >= 2 ? '<button class="warn" data-act="skipAll" title="Do not use any of the optional effects in this list">Skip all optional (' + pr.jobs.filter(j => j.opt).length + ')</button>' : '') +
          pr.jobs.map(j => '<span class="ordj"><button data-act="order" data-job="' + j.id + '"' + (j.older ? ' title="Triggered earlier and still waiting (RS-016)"' : '') + '>' + esc(j.label) + (j.older ? ' (earlier)' : '') +
          (j.from ? '<small class="ordfrom">from ' + esc(j.from) + '</small>' : '') +   // o2.47: asal efek (mis. HAND, WING 1)
          (j.dead ? '<small>No valid target now: it will be skipped</small>' : '') + '</button>' +
          (j.opt && !j.dead ? '<button class="sm warn" data-act="orderSkip" data-job="' + j.id + '" title="Do not use this effect">Skip</button>' : '') + '</span>').join('');
      case 'choose':
        if (boardPick()) {
          if (pr.forced && !ui.pick.length && !ui.pickTouched) ui.pick = pr.from.slice();
          const okN = ui.pick.length >= pr.min && ui.pick.length <= pr.max;
          return '<span class="badge' + (okN ? ' ok' : '') + '">' + ui.pick.length + '/' + (pr.min === pr.max ? pr.max : pr.min + '–' + pr.max) + '</span>' +
            '<button class="pri" data-act="pickDone" ' + (okN ? '' : 'disabled') + '>Confirm ' + ui.pick.length + '</button><button data-act="pickList">☰ List</button>' + (canCancelEff() ? '<button class="warn" data-act="cancelEff">Cancel effect</button>' : '');
        }
        return '<button class="pri" data-act="openPick">Choose cards…</button>' + (canCancelEff() ? '<button class="warn" data-act="cancelEff">Cancel effect</button>' : '');
      case 'pick':
        return pr.options.map(o => {
          // Laporan #27 (o2.30): area yang sekarang masih terisi kartu yang akan keluar karena efek ini → keterangan.
          const occ = (S.SLOTS.includes(o.v) && G.P[pr.p].bat[o.v]) || null;
          // o2.40 (laporan #33): akibat yang mengejutkan di area ini (mis. langsung Retreat karena Power 0).
          const wn = o.warn ? [/Retreat at once/.test(o.warn) ? 'Retreats at once (Power 0)' : '', /cannot be attached/.test(o.warn) ? 'cannot attach (UNIQUE)' : '', /cannot be placed/.test(o.warn) ? 'cannot be placed (UNIQUE)' : ''].filter(Boolean).join(' · ') : '';
          return '<button data-act="pickOpt" data-v="' + esc(o.v) + '"' + (o.warn ? ' class="haswarn" title="' + esc(o.warn) + '"' : '') + '>' + esc(o.label) + (occ ? '<small>' + esc(S.nameOf(G, occ)) + ' leaves first</small>' : '') + (wn ? '<small class="pwarn">⚠ ' + esc(wn) + '</small>' : '') + '</button>';
        }).join('') + (canCancelEff() ? '<button class="warn" data-act="cancelEff">Cancel effect</button>' : '');
      case 'retarget': return airButtons(pr.a) || retargetButtons(pr.a);
      case 'rps':
        return [['rock', '✊ Rock'], ['paper', '✋ Paper'], ['scissors', '✌ Scissors']].map(([v, l]) => '<button class="pri rpsb" data-act="rps" data-v="' + v + '">' + l + '</button>').join('');
    }
    return '';
  }
  // Tahap 4 (PB01-011): ACTI dari RETREAT/VOID tidak terlihat di papan, jadi ditawarkan di baki keputusan.
  function pileActis(inC) {
    if (G.vanilla || !G.prompt) return '';
    const opts = S.actiOptions(G, G.prompt.p, inC).filter(o => { const L = S.locate(G, o.c); return L && (L.zone === 'ret' || L.zone === 'void'); });
    // o2.43 (laporan pemain 20 Nov 2026): di HP, kartu ACTI dari RETREAT/VOID membuat baki Action Phase muncul dan menutupi
    // HAND. Di HP baki tidak dipakai untuk itu: tumpukan RETREAT/VOID menyala ⚡ dan petunjuk tengah menyebutnya; ketuk
    // tumpukannya → tombol Activate di bawah kartu.
    if (!inC && narrow()) return '';
    return opts
      .map(o => '<button class="go" data-act="acti" data-c="' + o.c + '" data-eff="' + o.eff + '">' + esc(S.nameOf(G, o.c)) + ' (' + (S.locate(G, o.c).zone === 'ret' ? 'RETREAT' : 'VOID') + ')<small>ACTI: ' + esc(o.label) + '</small></button>').join('');
  }
  // AIR STRIKE (305.5): area lawan yang terisi boleh diserang sebagai Weakness.
  // Laporan #8 (alur battle lebih cepat, seperti RushDee): mengetuk target yang menyala langsung menyerang. Hanya AIR STRIKE
  // ke area terisi yang masih bertanya dulu (serang karakternya atau sebagai Weakness).
  function quickAttack() {
    if (!myTurnPrompt('attack') || !ui.atk || !ui.tg) { render(); return; }
    if (airButtons(ui.atk)) { render(); return; }
    act({ t: 'attack', a: ui.atk, tg: ui.tg });
  }
  // Laporan #18/#20 (14 Nov 2026): target hilang karena COUNTER CALL → tombol target baru di panel, bukan hanya ketuk papan.
  function retargetButtons(a) {
    const plan = attackPlan(a, true), O = G.P[1 - G.prompt.p];
    return S.targetsFor(G, a).map(t => {
      const d = O.bat[t.slot], pl = plan[t.slot];
      const txt = d ? 'Attack ' + esc(S.nameOf(G, d)) + ' · ' + S.SLOT_NAME[t.slot] : 'Weakness · ' + S.SLOT_NAME[t.slot];
      return '<button class="pri" data-act="rtPick" data-slot="' + t.slot + '">' + txt + (pl ? '<small>' + esc(pl.a) + '</small>' : '') + '</button>';
    }).join('');
  }
  function airButtons(a) {
    if (!ui.tg || !a || !S.hasAbility(G, a, 'air')) return '';
    const d = G.P[1 - G.prompt.p].bat[ui.tg];
    if (!d) return '';
    const t = G.prompt.type === 'retarget' ? 'retarget' : 'attack';
    return '<button class="pri" data-act="airAtk" data-air="0" data-t="' + t + '">Attack ' + esc(S.nameOf(G, d)) + '</button><button class="pri" data-act="airAtk" data-air="1" data-t="' + t + '">AIR STRIKE: attack as Weakness</button>';
  }
  function callModeActs() {
    if (ui.mode === 'drop-base') return '<button class="pri" data-act="dropCallBase">CALL to BASE</button><button data-act="deploy">Base Deployment (face-down, draw 1)</button><button data-act="cancel">Cancel</button>';
    if (ui.mode === 'call-cost' && narrow()) {
      const need = costNeed(), sum = costSum();
      return '<span class="badge' + (sum === need ? ' ok' : sum > need ? ' bad' : '') + '">Lv ' + sum + '/' + need + '</span>' +
        (sum === need && !ui.costOk ? '<button class="pri" data-act="costOk">✓ Confirm cost</button>' : '') +
        (sum === need && ui.costOk ? '<button data-act="costEdit">Change cost</button>' : ui.cost.length ? '<button data-act="costClear">Clear</button>' : '') + '<button data-act="cancel">Cancel</button>';
    }
    if (ui.mode === 'call-cost') return costPanelHTML();
    if (ui.mode === 'call-dest' || ui.mode === 'move-dest') return '<button data-act="cancel">Cancel</button>';
    return '';
  }

  /* Riwayat #91 (permintaan pemilik): bayar biaya CALL / COUNTER CALL Lv4+ langsung di baki, tanpa melihat papan dulu.
     (1) kartu FIELD yang boleh jadi biaya tampil sebagai chip (Lv, BATTLE/BASE, face-down = Lv1), ketuk untuk memilih;
     (2) "Quick picks": kombinasi sah dari S.costOptions sebagai pilihan opsional — TIDAK PERNAH dipilih otomatis (pemilik:
         pemain bisa punya strategi lain); (3) begitu total Lv pas, tombol tujuan muncul di baki yang sama (tanpa "Next"),
         area di papan juga menyala dan bisa diketuk; (4) bila kartu di-drag ke area lebih dulu, tujuan itu sudah terkunci. */
  function costNeed() { return ui.sel ? S.getLv(G, ui.sel) : 0; }
  function costSum() { return ui.cost.reduce((n, i) => n + S.costLv(G, i), 0); }
  // o2.51 (laporan #65): biaya pas → pemain menekan "Confirm cost" dulu; baru setelah itu area tujuan menyala. Sebelum itu,
  // mengetuk kartu biaya yang sudah dipilih selalu melepasnya (dulu: langsung CALL ke area kartu itu, #17).
  function costFull() { return ui.mode === 'call-cost' && !!ui.sel && costSum() === costNeed(); }
  function costReady() { return costFull() && !!ui.costOk; }
  function costPool() { const p = G.prompt.p; return S.fieldCards(G, p).filter(i => !S.costBanned(G, i, p)); }
  const shortNm = i => S.nameOf(G, i).replace(/^「[^」]*」\s*/, '');
  function costWhere(i) { const L = S.locate(G, i); return L && L.zone === 'bat' ? S.SLOT_NAME[L.slot] : 'BASE'; }
  const DESTS = S.SLOTS.concat('BASE');
  function costDestName(d) { return d === 'BASE' ? 'BASE' : S.SLOT_NAME[d]; }
  // Kombinasi sah (ada minimal satu tujuan yang boleh). Urutan netral: kartu BASE & face-down lebih dulu, lalu Power
  // terendah, lalu jumlah kartu paling sedikit. Hanya saran; pemain memilih sendiri.
  function costSuggestions() {
    const p = G.prompt.p, lv = costNeed();
    const okFor = c => (ui.dropDest ? [ui.dropDest] : DESTS).some(d => !S.check(G, { t: ui.callType, c: ui.sel, to: d, cost: c }));
    const score = c => {
      const bat = c.filter(i => S.locate(G, i).zone === 'bat').length, fu = c.filter(i => !G.inst[i].fd).length;
      const pw = c.reduce((n, i) => n + (S.locate(G, i).zone === 'bat' ? S.getPower(G, i) : 0), 0);
      return [bat, pw, fu, c.length];
    };
    const cmp = (a, b) => { for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return a[k] - b[k]; return 0; };
    return S.costOptions(G, p, lv).filter(okFor).map(c => ({ c, k: score(c) })).sort((x, y) => cmp(x.k, y.k)).slice(0, 3).map(x => x.c);
  }
  function costChip(i) {
    const on = ui.cost.includes(i), fd = !!G.inst[i].fd, lv = S.costLv(G, i);
    const over = !on && costSum() + lv > costNeed();
    return '<button class="cpchip' + (on ? ' on' : '') + (over ? ' over' : '') + (fd ? ' fd' : '') + '" data-act="costTog" data-c="' + i + '">' +
      '<b>Lv' + lv + '</b><span class="nm">' + esc(fd ? 'Face-down' : shortNm(i)) + '</span><small>' + esc(costWhere(i)) + (fd ? ' · ' + esc(shortNm(i)) : '') + '</small></button>';
  }
  function costPanelHTML() {
    const need = costNeed(), sum = costSum(), ready = sum === need;
    const pool = costPool(), sug = costSuggestions();
    ui.costSug = sug;
    const same = c => c.length === ui.cost.length && c.every(i => ui.cost.includes(i));
    let h = '<div class="cpay"><div class="cphead"><span class="badge' + (ready ? ' ok' : sum > need ? ' bad' : '') + '">Lv ' + sum + '/' + need + '</span>' +
      (ready || sum > need ? '<span class="cpl">' + esc(ready ? 'Cost ready' : 'Too high: remove a card') + '</span>' : '') +
      (ui.cost.length ? '<button class="cplink" data-act="costClear">Clear</button>' : '') + '<button class="cpcancel" data-act="cancel">Cancel</button></div>';
    h += '<div class="cpcards">' + pool.map(costChip).join('') + '</div>';
    if (sug.length) h += '<div class="cpsug"><span class="cpl">Quick picks (optional)</span>' + sug.map((c, k) =>
      '<button class="cpq' + (same(c) ? ' on' : '') + '" data-act="costSet" data-k="' + k + '">' + esc(c.map(i => (G.inst[i].fd ? 'Face-down' : shortNm(i)) + ' Lv' + S.costLv(G, i)).join(' + ')) + '</button>').join('') + '</div>';
    if (ready && !ui.costOk) h += '<div class="cpdest"><button class="pri" data-act="costOk">✓ Confirm cost</button><span class="cpl">Then choose where to place it</span></div>';
    if (ready && ui.costOk) {
      const dests = ui.dropDest && destOkWith(ui.dropDest) ? [ui.dropDest] : DESTS.filter(d => destOkWith(d));
      h += '<div class="cpdest"><span class="cpl">' + esc(ui.callType === 'ccall' ? 'COUNTER CALL to' : 'CALL to') + '</span>' +
        (dests.length ? dests.map(d => { const zw = zeroWarn(ui.callType, ui.sel, d, ui.cost); return '<button class="' + (zw ? 'warn zw' : 'pri') + '" data-act="callTo" data-to="' + d + '"' + (zw ? ' title="' + esc(zw) + '"' : '') + '>' + esc(costDestName(d)) + (zw ? '<small>⚠ Power 0: retreats at once</small>' : '') + '</button>'; }).join('')
          : '<span class="cpl warn">' + esc('No area is free with this cost. Choose other cards.') + '</span>') + '</div>';
    } else h += '<div class="cpdest dim"><span class="cpl">' + esc('Where to place it appears when the total is exactly Lv' + need + '.') + '</span></div>';
    return h + '</div>';
  }

  /* ---------------- kartu terpilih: aksi (desktop: tab Card; HP: popover bawah) ---------------- */
  function closePop() { const p = $('pop'); if (p) p.classList.remove('on'); }
  function popHTML() {
    const iid = ui.sel;
    if (!iid || !G.inst[iid] || ui.mode) return '';
    const x = G.inst[iid], L = S.locate(G, iid);
    if (!canSee(iid) && (x.fd || (L && L.zone === 'hand'))) return '';
    let acts = '';
    const mine = L && G.prompt && L.p === G.prompt.p;
    if (!G.vanilla && mine && (myTurnPrompt('main') || myTurnPrompt('counter'))) {
      const inC = myTurnPrompt('counter');
      const att = (x.att || []);
      S.actiOptions(G, G.prompt.p, inC).filter(o => o.c === iid || att.includes(o.c)).forEach(o => {
        acts += '<button class="pri" data-act="acti" data-c="' + o.c + '" data-eff="' + o.eff + '">Activate' + (o.c !== iid ? ' (attached ' + esc(S.nameOf(G, o.c)) + ')' : '') + ': ' + esc(o.label) + '</button>';
      });
      // o2.40 (laporan #34): ACTI yang tidak bisa dipakai sekarang tetap ditampilkan (redup) beserta alasannya.
      if (S.actiBlocked) S.actiBlocked(G, G.prompt.p, iid, inC).forEach(o => {
        acts += '<button disabled>Activate: ' + esc(o.label) + '</button><div class="reason">' + esc(o.short || o.why || '') + '</div>';
      });
      if (inC && L.zone === 'hand' && S.hasCounterAbility(G, iid)) {
        const cr = ccallReason(iid);
        acts += '<button class="pri" data-act="ccall" ' + (cr ? 'disabled' : '') + '>COUNTER CALL' + (S.getLv(G, iid) >= 4 ? ' (choose Lv' + S.getLv(G, iid) + ' cost)' : '') + '</button>' + (cr ? '<div class="reason">' + esc(cr) + '</div>' : '');
      }
    }
    if (myTurnPrompt('main') && L && L.p === G.prompt.p) {
      if (L.zone === 'hand') {
        const cr = callReason(iid), dr = deployReason(iid);
        acts += '<button class="pri" data-act="call" ' + (cr ? 'disabled' : '') + '>CALL' + (S.getLv(G, iid) >= 4 ? ' (choose Lv' + S.getLv(G, iid) + ' cost)' : '') + '</button>' + (cr ? '<div class="reason">' + esc(cr) + '</div>' : '');
        acts += '<button data-act="deploy" ' + (dr ? 'disabled' : '') + '>Base Deployment (face-down, draw 1)</button>' + (dr ? '<div class="reason">' + esc(dr) + '</div>' : '');
      } else if (L.zone === 'bat' || L.zone === 'base') {
        const mr = moveReason(iid);
        acts += '<button data-act="move" ' + (mr ? 'disabled' : '') + '>' + (L.zone === 'bat' ? 'Move to BASE' : 'Move to BATTLE') + '</button>' + (mr ? '<div class="reason">' + esc(mr) + '</div>' : '');
      }
    }
    return infoHTML(iid, false) + (acts ? '<div class="acts">' + acts + '</div>' : '') +
      '<div style="text-align:right;margin-top:6px"><button class="sm" data-act="cancel">Close</button></div>';
  }

  /* ---------------- Siaga (Trigger Hand, pass-and-play) ----------------
     Pemain diam-diam memilih kartu [TRIG](HAND) di HAND-nya yang boleh terpicu. Hanya kartu yang disiagakan
     yang bisa terpicu, jadi jeda tidak pernah membocorkan isi HAND (rencana, "Trigger Hand: mode Siaga"). */
  function openSiaga(handover) {
    if (!G || !G.siaga) return;
    const p = handover ? ui.viewer : (ui.viewer != null ? ui.viewer : G.prompt && G.prompt.p);
    if (p == null) return;
    const cards = S.handTriggerCards(G, p), armed = G.P[p].armed || [];
    ui.pileOpen = true;
    openOv('<h3>Siaga · ' + esc(G.names[p]) + '</h3>' +
      '<p class="small muted">' + (handover ? 'Before you pass the device: ' : '') + 'tick the [TRIG](HAND) cards you want ready. Only ticked cards can trigger during your opponent\'s actions; you will be asked before one is used. Your opponent never sees this list.</p>' +
      (cards.length ? '<div class="handcards">' + cards.map(i => '<label style="text-align:center;cursor:pointer">' + cardHTML(i).replace('data-iid', 'data-x') + '<div class="small"><input type="checkbox" data-siaga="' + i + '"' + (armed.includes(i) ? ' checked' : '') + '> Siaga</div></label>').join('') + '</div>'
        : '<p class="small">You have no [TRIG](HAND) cards in your HAND.</p>') +
      '<div class="row"><button class="pri" data-act="siagaSave" data-p="' + p + '" data-handover="' + (handover ? 1 : 0) + '">' + (handover ? 'Done, pass the device' : 'Save') + '</button>' + (handover ? '' : '<button data-act="closeov">Cancel</button>') + '</div>', handover);
  }

  function placePop() {
    const pop = $('pop'), h = popHTML();
    if (!h) { closePop(); return; }
    pop.innerHTML = h; pop.classList.add('on');
    if (narrow()) { pop.style.left = ''; pop.style.top = ''; return; }    // HP: lembar bawah (CSS)
    const hostI = G.inst[ui.sel] && G.inst[ui.sel].host;
    const el = document.querySelector('#board .card.sel,#handRow .card.sel,#baseRow .card.sel') || (hostI && document.querySelector('#board .card[data-iid="' + hostI + '"]'));
    const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, right: innerWidth / 2, top: innerHeight / 2, bottom: innerHeight / 2 };
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = r.right + 10; if (x + pw > innerWidth - 8) x = r.left - pw - 10; if (x < 8) x = Math.max(8, Math.min(innerWidth - pw - 8, r.left));
    let y = r.top; if (y + ph > innerHeight - 8) y = Math.max(8, innerHeight - ph - 8);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  /* ---------------- alasan (pola UX: alasan tertulis) ---------------- */
  function ccallReason(iid) {
    const p = G.prompt.p, lv = S.getLv(G, iid);
    const nc = S.noCallWhy && S.noCallWhy(G, iid); if (nc) return nc;    // o2.41 (laporan #36)
    if (S.counterCallUsed(G, p) >= 1) return 'COUNTER CALL was already used this turn here.';
    if (lv >= 4 && !S.costOptions(G, p, lv).length) return 'A Lv' + lv + ' COUNTER CALL needs cards on your FIELD with a combined Lv of exactly ' + lv + '.';
    return null;
  }
  function uniqueReason(iid, p, lv) {
    if (!S.uniqueBlocked(G, iid, p)) return null;
    if (lv >= 4 && S.costOptions(G, p, lv).some(c => !S.uniqueBlocked(G, iid, p, c))) return null;   // RS-029: salinan lama boleh jadi biaya
    return 'Another card with the same name is already on your FIELD (UNIQUE, 305.6.a).';
  }
  function callReason(iid) {
    const p = G.prompt.p, lv = S.getLv(G, iid);
    const nc = S.noCallWhy && S.noCallWhy(G, iid); if (nc) return nc;    // o2.41 (laporan #36): dulu menyala ungu & tombol CALL aktif
    if (G.cnt.call >= S.callLimit(G)) return 'Action CALL limit reached for this turn (' + G.cnt.call + '/' + S.callLimit(G) + ').';
    const ur = uniqueReason(iid, p, lv); if (ur) return ur;
    if (lv >= 4) {
      const opts = S.costOptions(G, p, lv);
      if (!opts.length) return 'A Lv' + lv + ' CALL needs cards on your FIELD with a combined Lv of exactly ' + lv + ' (each Face-Down Card counts as Lv1); you do not have such a combination yet.';
      return null;
    }
    const P = G.P[p];
    if (S.SLOTS.every(s => P.bat[s]) && P.base.length >= S.BASE_MAX) return 'There is no empty area on your FIELD.';
    return null;
  }
  function deployReason(iid) {
    return S.check(G, { t: 'deploy', c: iid });
  }
  function moveReason(iid) {
    const L = S.locate(G, iid);
    if (L.zone === 'bat') return S.check(G, { t: 'bbmove', c: iid, to: 'BASE' });
    const empty = S.SLOTS.filter(s => !G.P[L.p].bat[s]);
    const r = S.check(G, { t: 'bbmove', c: iid, to: empty[0] || 'F' });
    if (r && !empty.length && !/303|Face-Down/.test(r)) return 'All BATTLE areas are occupied.';
    return r;
  }
  function destOk(dest) {
    if (ui.mode === 'call-cost') return costReady() && destOkWith(dest);
    if (ui.mode === 'call-dest') return !S.check(G, { t: ui.callType, c: ui.sel, to: dest, cost: ui.cost });
    if (ui.mode === 'move-dest') return !S.check(G, { t: 'bbmove', c: ui.sel, to: dest });
    return false;
  }

  function attackHint(who, pr) {
    if (!ui.atk) return esc(who) + ' · Battle Phase, ' + ({ F: 'FRONT', W: 'WING', B: 'BACK' })[pr.stage] + ' stage: click a Character highlighted in yellow (or drag it onto a target).';
    if (!ui.tg) return '<b>' + esc(S.nameOf(G, ui.atk)) + '</b> (Power ' + S.getPower(G, ui.atk) + ', R' + S.getR(G, ui.atk) + ') — tap a target to attack at once. Every reachable area shows what would happen; an empty area is a <b>Weakness</b> (+1 Rush Point). Previews use the board as it is now: your opponent can still respond in the Counter Step.' +
      (S.hasAbility(G, ui.atk, 'air') ? ' AIR STRIKE: an occupied area can also be attacked as a Weakness (305.5).' : '');
    let h = '<b>' + esc(S.nameOf(G, ui.atk)) + '</b> (Power ' + S.getPower(G, ui.atk) + ', R' + S.getR(G, ui.atk) + ') — ';
    if (!ui.tg) return h + "choose a red target: an opponent's Character or a Weakness." + (S.hasAbility(G, ui.atk, 'air') ? ' AIR STRIKE: an occupied area can also be attacked as a Weakness (305.5).' : '');
    const d = G.P[1 - pr.p].bat[ui.tg], pa = S.getPower(G, ui.atk);
    if (!d) return h + '<span class="pv"><b class="w">Weakness → +1 Rush Point</b></span>';
    const pd = S.getPower(G, d);
    return h + '<span class="pv">vs ' + esc(S.nameOf(G, d)) + ' (' + pd + '): ' + (pa > pd ? '<b class="w">Win the Fight</b>' : pa < pd ? '<b class="l">Lose the Fight, your attacker Retreats</b>' : '<b class="d">BOTH LOSE</b>') + '</span> · locked in once declared (303.2.a.4.5)';
  }
  function callModeHint() {
    if (ui.mode === 'call-cost') return esc(costReady() ? 'Cost confirmed. Choose where to place it below, or tap a glowing area.' : costFull() ? 'Cost ready. Press "Confirm cost", or tap a chosen card to remove it.' : 'Choose cards on your FIELD to Retreat for this ' + (ui.callType === 'ccall' ? 'COUNTER CALL' : 'CALL') + ' until the combined Lv is exactly ' + S.getLv(G, ui.sel) + '. Each Face-Down Card counts as Lv1.');
    return esc('Choose a highlighted destination (a BATTLE area or the BASE).');
  }
  /* Riwayat #66 (paket B): di HP petunjuk hanya muat dua baris, jadi kalimat panjang terpotong. Untuk Action Phase dan
     jendela Counter (dua momen yang paling membingungkan menurut pemilik) dipakai satu-dua kalimat tindakan.
     Mengembalikan '' bila tidak ada versi pendek → hintText() biasa. Tiap kalimat = satu simpul teks (untuk terjemahan ID). */
  function hintShort() {
    if (ui.replay || G.result || !G.prompt) return '';
    const pr = G.prompt;
    if (ui.ctrl[pr.p] === 'bot' || !myTurnPrompt() || (net.on && (pr.p !== net.seat || net.pending))) return '';
    const sp = s => '<span>' + esc(s) + '</span>';
    if (ui.mode === 'call-cost') return costReady() ? sp('Tap a glowing area to place it.') : costFull() ? sp('Press Confirm cost, or tap a chosen card to remove it.') : costSum() > costNeed() ? sp('Too high: tap a chosen card to remove it.') : sp('Tap your FIELD or BASE cards to pay the cost.');
    if (ui.mode === 'call-dest' || ui.mode === 'move-dest') return sp('Tap a glowing area to place the card.');
    switch (pr.type) {
      case 'main':
        if (ui.mode) return '';
        return sp('Tap a card in your HAND to play it.') + ' ' + sp(battleNext() ? 'Press START BATTLE when you are ready.' : 'Press END TURN when you are done.');
      case 'arrange': return sp('Optional: tap two of your areas to swap them, then CONFIRM.') + (arrNoAtk() ? '<span class="arrwarn">' + esc(ARR_WARN) + '</span>' : '');
      case 'attack':
        if (!ui.atk) return sp('Tap one of your glowing Characters to attack with it.');
        if (!ui.tg) return sp('Tap a glowing target.');
        return '';
      case 'counter': {
        const b = G.bt && G.bt.cur;
        const n = ui.cIds ? ui.cIds.size : 0, nx = n ? sp('Tap a glowing card to respond, or PASS.') : sp('No COUNTER to play. PASS when ready.');   // o2.38
        if (!b || pr.kind !== 'step') return sp('Counter Phase: last chance this turn.') + ' ' + nx;
        const out = passOutcome(attackPlan(b.a, true)[b.slot], pr.p === G.tp);   // siapa menyerang apa sudah tampil di petunjuk atas & penanda UNDER ATTACK
        return (out ? '<b>' + esc(out) + '</b> ' : '') + nx;
      }
      case 'order': return sp('Several effects triggered together.') + ' ' + sp('Tap the one to resolve first.');
    }
    return '';
  }
  /* Akibat bila tidak ada yang merespons, dari sudut pandang pemain yang melihat (bukan "WIN/LOSE" milik penyerang). */
  function passOutcome(pl, viewerAttacks) {
    if (!pl) return '';
    const x = ({ rush: viewerAttacks ? 'you score 1 Rush Point' : 'your opponent scores 1 Rush Point',
      win: (viewerAttacks ? 'you win the Fight and their Character Retreats' : 'your Character loses the Fight and Retreats') + (/ASSAULT/.test(pl.b || '') ? ' (ASSAULT: +1 Rush Point)' : ''),
      lose: viewerAttacks ? 'your attacker loses the Fight and Retreats' : 'the attacker loses the Fight and Retreats',
      both: 'both Characters Retreat' })[pl.cls];
    return x ? 'If nobody responds: ' + x + '.' : '';
  }
  function hintText() {
    if (ui.replay) return esc('Replay mode: all cards are visible. Use the slider to step through the game.');
    if (G.result) return esc(G.result.winner < 0 ? 'The game is a draw.' : G.names[G.result.winner] + ' wins — ' + G.result.cause + '.');
    const pr = G.prompt; if (!pr) return '';
    const who = G.names[pr.p];
    if (ui.ctrl[pr.p] === 'bot') return esc('Test bot (' + who + ') is thinking…');
    if (net.on && pr.p !== net.seat) return esc('Waiting for ' + who + ' to ' + (WHAT[pr.type] || 'continue') + '…');
    if (net.on && net.pending) return esc('Sending your move…');
    switch (pr.type) {
      case 'mulligan': return esc(who + ': choose starting HAND cards to put on the bottom of the Deck (or keep them all).');
      case 'main':
        if (ui.mode === 'call-cost' || ui.mode === 'call-dest') return callModeHint();
        if (ui.mode === 'move-dest') return esc('Choose a highlighted empty BATTLE area.');
        if (ui.mode === 'drop-base') return esc('Dropped on the BASE: CALL it face-up into the BASE, or use Base Deployment (face-down, draw 1)?');
        return esc(who + ' · Action Phase: hold a card and drag it onto an area (or click it) to CALL, use Base Deployment, or BATTLE-BASE MOVE; then end the Action Phase.');
      case 'arrange': return esc(who + ' · Battle Phase, Reposition: hold a Character and drag it onto another BATTLE area (FRONT, WING or BACK) to swap or move it — or click two areas. Repeat as needed, then Confirm positions (or Skip).') + (arrNoAtk() ? ' <b class="arrwarn">' + esc(ARR_WARN) + '</b>' : '');
      case 'attack': return attackHint(who, pr);
      case 'counter': {
        const b = G.bt && G.bt.cur;
        if (ui.mode === 'call-cost' || ui.mode === 'call-dest') return callModeHint();
        const ifPass = b && pr.kind === 'step' ? (attackPlan(b.a, true)[b.slot] || null) : null;
        return '<b>' + esc(who) + ' · ' + (pr.kind === 'step' ? 'Counter Step' : 'Counter Phase') + '</b>' + (b && pr.kind === 'step' ? ': ' + q(S.nameOf(G, b.a)) + ' (Power ' + S.getPower(G, b.a) + ') attacks ' + (b.tg ? q(S.nameOf(G, b.tg)) + ' at ' : 'the Weakness at ') + esc(G.names[1 - G.tp]) + "'s " + S.SLOT_NAME[b.slot] : pr.kind === 'phase' ? ': last chance this turn for COUNTER cards and COUNTER·ACTI effects' : '') +
          (ifPass ? '. If both pass: <b>' + esc(ifPass.a) + '</b> (' + esc(ifPass.b) + ')' : '') + '.' +
          '<span class="ord">Order: <b>' + esc(who) + '</b> ▸ ' + esc(G.names[1 - pr.p]) + ' ▸ … · two passes in a row close the window' + (G.win && G.win.passes ? ' · ' + esc(G.names[1 - pr.p]) + ' just passed' : '') + (G.vanilla ? ' · vanilla mode: only Pass' : '') + '</span>';
      }
      case 'opt': return '<b>' + esc(pr.label) + '</b> · ' + esc(who) + ': ' + esc(pr.text) +
        (pr.hand && G.siaga ? ' <span class="small">(Siaga card. If you decline, your opponent may guess you had a card ready.)</span>' : '');
      case 'yesno': return '<b>' + esc(pr.label) + '</b> · ' + esc(pr.text);
      case 'order': return pr.rs016
        ? esc(who) + ': new effects triggered while an earlier effect of yours is still waiting. Resolve the new group first, or choose the earlier one now (304.1.f, RS-016).'
        : esc(who) + ': several effects triggered at the same time. Choose which resolves first (304.1.f).';
      case 'choose': return '<b>' + esc(pr.label) + '</b> · ' + esc(pr.text) + ' (' + (pr.min === pr.max ? pr.min : pr.min + '–' + pr.max) + ')';
      case 'pick': return '<b>' + esc(pr.label) + '</b> · ' + esc(pr.text) + (pickSlots() ? '. Tap a glowing area on the board, or a button.' : '');
      case 'retarget': return esc(who) + ': the original Attack Target is no longer valid. Choose a new red target for ' + esc(S.nameOf(G, pr.a)) + ' (303.2.a.4.3.2.2).' + (S.hasAbility(G, pr.a, 'air') ? ' It has AIR STRIKE: an occupied area can be attacked as a Weakness.' : '');
      case 'discard': return esc(who + ': discard ' + pr.n + ' card(s) (HAND limit 9).');
      case 'rps': return '<b>' + esc(who) + '</b>: ' + esc('match time is up and Rush Points and Deck are tied. Choose Rock, Paper or Scissors' + (pr.round > 1 ? ' (round ' + pr.round + ')' : '') + '. Your choice is shown only after both players have chosen.');
    }
    return '';
  }

  const WHAT = { mulligan: 'decide on the starting HAND', main: 'play the Action Phase', arrange: 'play the Battle Phase', attack: 'play the Battle Phase', retarget: 'choose a new Attack Target',
    counter: 'respond in the Counter window', discard: 'discard cards', opt: 'decide on an effect', yesno: 'answer an effect question', choose: 'choose cards for an effect', pick: 'choose an option for an effect', order: 'order effects', rps: 'choose rock, paper or scissors' };
  /* ---------------- modal ---------------- */
  function openOv(html, solid, cls) { $('ovBody').className = 'modal' + (cls ? ' ' + cls : ''); $('ovBody').innerHTML = html; $('ov').classList.add('on'); $('ov').style.background = solid ? '#0E1216' : ''; }
  function closeOv() { $('ov').classList.remove('on'); }
  function showHandover() {
    const p = G.prompt.p;
    const what = WHAT[G.prompt.type] || 'continue';
    openOv('<div class="handover"><p class="muted small" style="letter-spacing:.14em;font-weight:700">HANDOVER · CLOCKS PAUSED</p><h2>Pass the device to ' + esc(G.names[p]) + '</h2><p>' + esc(G.names[p]) + ' will ' + esc(what) + '.</p>' +
      '<p class="small muted">The other player should not look at the screen after the button is pressed. Your side is always shown at the bottom, in blue.</p><button class="pri" data-act="iam" style="font-size:15px;padding:10px 20px">I am ' + esc(G.names[p]) + ', show my view</button></div>', true);
  }
  function modals() {
    const pr = G.prompt;
    if (net.on && net.ask && !G.result) { openOv(net.ask); return; }
    if (net.on && G.result && !ui.overClosed) {
      const w = G.result.winner, me = net.seat;
      openOv('<h2>' + (w < 0 ? 'Draw' : w === me ? 'You win!' : esc(G.names[w]) + ' wins') + '</h2><p>' + esc(G.result.cause) + '</p>' +
        '<p class="small muted"><span>' + G.turn + ' turns · online game</span> · <span' + (net.matchId || !net.overAt || Date.now() - net.overAt < 7000 ? '' : ' style="color:#ffb4a8"') + '>' + (net.matchId ? 'saved to your account' : !net.overAt || Date.now() - net.overAt < 7000 ? 'saving…' : 'not saved yet: the server keeps trying, check Match history later') + '</span></p>' +
        (net.rank && window.MHRSimRanked ? window.MHRSimRanked.resultHTML(net.rank) : '') +
        '<div class="row">' + (net.replay ? '<button data-act="netReplay">Replay</button><button data-act="shareReplay">🔗 Share replay</button><button data-act="copy">Copy log code</button>' : '') + '<button data-act="closeOverModal">View board</button><button class="pri" data-act="netMenu">Menu</button><button data-rep="open" data-v="bug">🐞 Report a bug</button></div>');
      return;
    }
    if (G.result && !ui.replay && !ui.overClosed && !ui.lesson) {
      openOv('<h2>' + (G.result.winner < 0 ? 'Draw' : esc(G.names[G.result.winner]) + ' wins') + '</h2><p>' + esc(G.result.cause) + '</p>' +
        '<p class="small muted">' + G.turn + ' turns · ' + G.actions.length + ' actions · seed ' + G.seed + '</p>' +
        '<div class="row"><button class="pri" data-act="copy">Copy log code</button><button data-act="toReplay">Replay</button>' + (window.MHRSimOnline && window.MHRSimOnline.host() ? '<button data-act="shareReplay">🔗 Share replay</button>' : '') + '<button data-act="closeOverModal">View board</button>' + (ui.lastLaunch && !ui.sandbox ? '<button class="pri" data-act="rematch">Rematch</button>' : '') + '<button data-act="menu">Menu</button><button data-rep="open" data-v="bug">🐞 Report a bug</button></div>');
      return;
    }
    if (pr && myTurnPrompt('mulligan')) {
      const P = G.P[pr.p];
      openOv('<div class="orderbig' + (pr.p === G.first ? ' f' : '') + '"><b>' + (pr.p === G.first ? '1ST' : '2ND') + '</b><span>' + (pr.p === G.first ? 'GOING FIRST' : 'ON THE DRAW') + '</span>' +
        '<small>' + esc(G.names[G.first]) + ' goes 1st · ' + esc(G.names[1 - G.first]) + ' goes 2nd</small></div><div class="hintb"><b>' + esc(G.names[pr.p]) + '</b>: tap the cards you want to put back (tap again to keep), then confirm. They go to the bottom of your Deck, you draw the same number and shuffle (303.1.e). ' +
        (pr.p === G.first ? 'You decide first. First turn: only 1 CALL and no Battle Phase.' : 'Your opponent goes first.') + '</div><div class="handcards">' +
        P.hand.map(i => cardHTML(i, { cls: ui.mullSel.includes(i) ? 'cost' : '' }).replace('data-iid', 'data-mull')).join('') + '</div>' +
        '<div class="row"><button class="pri" data-act="mullDone" style="font-size:15px;padding:10px 22px">' + (ui.mullSel.length ? '↻ Put back ' + ui.mullSel.length + ' · draw ' + ui.mullSel.length : '✓ Keep this hand') + '</button></div>', false, 'mull');
      return;
    }
    if (pr && myTurnPrompt('choose') && !ui.pickClosed && !boardPick()) {
      const lab = i => { const L = S.locate(G, i); return L ? ({ hand: 'HAND', bat: S.SLOT_NAME[L.slot], base: 'BASE', att: 'attached', ret: 'RETREAT', void: 'VOID', deck: 'Deck' })[L.zone] + (L.p !== pr.p ? ' · opponent' : '') : ''; };
      if (pr.forced && !ui.pick.length && !ui.pickTouched) ui.pick = pr.from.slice();   // satu-satunya pilihan: sudah terisi, tinggal Confirm
      const okN = ui.pick.length >= pr.min && ui.pick.length <= pr.max;
      // Laporan #24 (15 Nov 2026): lokasi tiap kartu pilihan ditulis sebagai lencana yang jelas (HAND / BATTLE / BASE …),
      // dan bila semua pilihan dari satu tempat, tempat itu ditulis di depan kalimat petunjuk.
      const zs = [...new Set(pr.from.map(i => { const L = S.locate(G, i); return L ? ({ hand: 'HAND', bat: 'BATTLE', base: 'BASE', att: 'attached', ret: 'RETREAT', void: 'VOID', deck: 'Deck' })[L.zone] + (L.p !== pr.p ? ' · opponent' : '') : ''; }))];
      const zHead = zs.length === 1 && zs[0] ? '<b class="pkzone">' + esc(zs[0]) + '</b> ' : '';
      // Laporan #7 (Knull): tampilkan teks efek kartu sumber dan teks setiap kartu pilihan, seperti panel pilihan RushDee.
      const srcI = G.job && G.job.c, srcC = srcI && G.inst[srcI] && S.card(G.inst[srcI].no);
      const srcBox = srcC && (canSee(srcI) || !G.inst[srcI].fd) ? '<div class="pksrc">' + cardHTML(srcI, { reveal: true }).replace('data-iid', 'data-x') + '<div><b>' + esc(S.nameOf(G, srcI)) + '</b><p>' + esc(S.textEn(srcC)) + '</p></div></div>' : '';
      // o2.27: efek yang memperlihatkan kartu (mis. 3 kartu teratas Deck) menampilkan SEMUA kartu itu; yang tidak memenuhi syarat
      // diredupkan dengan keterangan (pr.why). Kartu yang sudah dilihat di sini tidak ditampilkan lagi di panel "Revealed".
      const list = pr.show && pr.show.length ? pr.show.filter(i => G.inst[i]) : pr.from;
      if (pr.show) ui.shownKey = list.map(i => G.inst[i].no).join(',');
      const txt = list.map(i => { const c = S.card(G.inst[i].no); return c && S.textEn(c) ? '<li><b>' + esc(S.nameOf(G, i)) + '</b> — ' + esc(S.textEn(c)) + '</li>' : ''; }).join('');
      openOv('<h3>' + esc(pr.label) + '</h3>' + srcBox + '<p class="small">' + zHead + esc(pr.text) + '</p><p class="small muted">' + (pr.forced ? 'This is the only possible choice. It is already selected: press Confirm.' : 'Choose ' + (pr.min === pr.max ? pr.min : pr.min + '–' + pr.max) + ' card(s).') + '</p><div class="handcards">' +
        list.map(i => pr.from.includes(i)
          ? '<div style="text-align:center">' + cardHTML(i, { cls: ui.pick.includes(i) ? 'cost' : '', reveal: true }).replace('data-iid', 'data-pick') + '<div class="pkzone">' + esc(pr.show ? 'can choose' : lab(i)) + '</div></div>'
          : '<div class="pkno" style="text-align:center">' + cardHTML(i, { reveal: true }).replace('data-iid', 'data-x') + '<div class="pkzone no">' + esc(pr.why || 'cannot be chosen') + '</div></div>').join('') + '</div>' +
        (txt ? '<details class="pktxt"' + (/effect/i.test((pr.text || '') + ' ' + (pr.label || '')) ? ' open' : '') + '><summary>Read the card texts</summary><ul>' + txt + '</ul></details>' : '') +
        '<div class="row"><button class="pri" data-act="pickDone" ' + (okN ? '' : 'disabled') + '>Confirm ' + ui.pick.length + '</button><button data-act="pickHide">👁 Look at the board</button>' + (canCancelEff() ? '<button class="warn" data-act="cancelEff">Cancel effect</button>' : '') + '</div>');
      return;
    }
    if (pr && myTurnPrompt('discard')) {
      const P = G.P[pr.p];
      openOv('<h3>HAND limit 9</h3><p class="small muted">Choose ' + pr.n + ' card(s) to discard to RETREAT (303.2.a.6.1.3).</p><div class="handcards">' +
        P.hand.map(i => cardHTML(i, { cls: ui.discSel.includes(i) ? 'cost' : '' }).replace('data-iid', 'data-disc')).join('') + '</div>' +
        '<div class="row"><button class="pri" data-act="discDone" ' + (ui.discSel.length === pr.n ? '' : 'disabled') + '>Discard ' + ui.discSel.length + '/' + pr.n + '</button></div>');
      return;
    }
    if (!ui.pileOpen) closeOv();
  }

  /* ---------------- klik ---------------- */
  function onClick(e) {
    if (!G) return;
    if (ui.justDragged && Date.now() - ui.justDragged < 80) { ui.justDragged = 0; return; }
    if (e.target.id === 'pop' && narrow() && ui.sel && !ui.mode) { ui.sel = null; render(); return; }   // #95: ketuk di luar kartu = tutup
    const lf = e.target.closest('[data-logf]');
    if (lf) { ui.logF = lf.dataset.logf; renderLog(viewer()); return; }
    const t = e.target.closest('[data-act],[data-iid],[data-slot],[data-mull],[data-disc],[data-pick]');
    if (!t) { if (ui.sel && !ui.mode && !e.target.closest('#pop,#drawer')) { ui.sel = null; render(); } return; }
    if (t.dataset.pick) {
      const i = t.dataset.pick, pr = G.prompt;
      ui.pickTouched = true;
      if (ui.pick.includes(i)) ui.pick = ui.pick.filter(x => x !== i);
      else if (pickSameName(pr, i)) { tip('Choose cards with different names.'); return; }
      else if (ui.pick.length < pr.max) ui.pick = ui.pick.concat(i);
      else if (pr.max === 1) ui.pick = [i];
      render(); return;
    }
    if (t.dataset.mull) { const i = t.dataset.mull; ui.mullSel = ui.mullSel.includes(i) ? ui.mullSel.filter(x => x !== i) : ui.mullSel.concat(i); render(); return; }
    if (t.dataset.disc) {
      const i = t.dataset.disc, n = G.prompt.n;
      if (ui.discSel.includes(i)) ui.discSel = ui.discSel.filter(x => x !== i); else if (ui.discSel.length < n) ui.discSel = ui.discSel.concat(i);
      render(); return;
    }
    const a = t.dataset.act;
    if (a && t.tagName === 'A') e.preventDefault();
    if (a) return onAct(a, t);
    if (t.dataset.iid && !t.closest('#pop,#drawer')) return onCard(t.dataset.iid, e);
    if (t.dataset.slot) return onSlot(t.dataset.slot, t.dataset.side);
  }
  function onAct(a, t) {
    switch (a) {
      case 'iam': ui.viewer = G.prompt.p; ui.siagaAsked = null; closeOv(); render(); return;
      case 'siagaSave': {
        const p = +t.dataset.p, cards = Array.from(document.querySelectorAll('#ovBody input[data-siaga]:checked')).map(x => x.dataset.siaga);
        const handover = t.dataset.handover === '1';
        ui.pileOpen = false;
        if (handover) ui.siagaAsked = p;
        closeOv();
        const same = JSON.stringify((G.P[p].armed || []).filter(i => G.P[p].hand.includes(i)).sort()) === JSON.stringify(cards.slice().sort());
        if (!same) act({ t: 'arm', p, cards }); else render();
        return;
      }
      case 'closeov': ui.pileOpen = false; closeOv(); render(); return;
      case 'closeOverModal': ui.overClosed = true; closeOv(); render(); return;
      case 'undoCancel': net.waitUndo = false; net.send({ type: 'undo_cancel' }); render(); return;
      case 'undoYes': case 'undoNo': net.ask = null; closeOv(); net.send({ type: 'undo_answer', accept: a === 'undoYes' }); render(); return;
      case 'claimWin': if (confirm('Claim the win? Your opponent has been disconnected for more than 2 minutes.')) net.send({ type: 'claim_win' }); return;
      case 'netMenu': window.MHRSimOnline.leaveGame(true); return;
      case 'shareReplay': { const code = net.on ? net.replay : G && S.exportLog(G); if (code && window.MHRSimOnline) window.MHRSimOnline.shareReplay(code, t); return; }
      case 'netReplay': { const code = net.replay; window.MHRSimOnline.leaveGame(true, true); if (code) window.MHRSimUI.replayCode(code); return; }
      case 'copy': copyLog(); return;
      case 'copyLog': copyLog(); return;
      case 'menu': toMenu(); return;
      case 'rematch': if (ui.lastLaunch) { closeOv(); launch(ui.lastLaunch); } return;
      case 'toReplay': { const o = S.parseLog(S.exportLog(G)); ui.replay = { o, n: 0, max: o.a.length }; $('replayBar').classList.add('on'); closeOv(); replayTo(o.a.length); return; }
      case 'pile': {
        const p = +t.dataset.p, z = t.dataset.z, list = G.P[p][z];
        ui.pileOpen = true;
        openOv('<h3>' + (z === 'ret' ? 'RETREAT · can come back' : 'VOID · gone for good') + ' · ' + esc(G.names[p]) + ' (' + list.length + ')</h3><p class="small muted">Public area, cards are face-up (302.8, 302.9).</p><div class="handcards">' +
          (list.length ? list.map(i => {
            const opts = (myTurnPrompt('main') || myTurnPrompt('counter')) && !G.vanilla ? S.actiOptions(G, G.prompt.p, myTurnPrompt('counter')).filter(o => o.c === i) : [];
            const ch = cardHTML(i).replace('data-iid', 'data-zoom="' + i + '" data-x');   // o2.37: ketuk kartu = lihat detail
            return opts.length ? '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;max-width:120px">' + ch + opts.map(o => '<button class="sm pri" data-act="acti" data-c="' + o.c + '" data-eff="' + o.eff + '" title="' + esc(o.label) + '">Activate</button>').join('') + '</div>' : ch;
          }).join('') : '<p class="small muted">Empty.</p>') + '</div><div class="row"><button data-act="closeov">Close</button></div>');
        return;
      }
      case 'endAction': act({ t: 'endAction' }); return;
      case 'tab': {
        const tb = t.dataset.tab;
        if (narrow()) ui.sideOn = !ui.sideOn;
        ui.tab = 'log';
        render(); return;
      }
      case 'closeSide': ui.sideOn = false; render(); return;
      case 'pickTg': ui.tg = t.dataset.slot; quickAttack(); return;
      case 'ccallCard': {
        ui.sel = t.dataset.c; ui.callType = 'ccall'; ui.cost = [];
        ui.mode = S.getLv(G, ui.sel) >= 4 ? 'call-cost' : 'call-dest'; render(); return;
      }
      case 'dropCallBase': act({ t: 'call', c: ui.sel, to: 'BASE', cost: [] }); return;
      case 'cancel': resetSel(); render(); return;
      case 'trayMin': ui.trayMin = !ui.trayMin; render(); return;
      case 'revClose': { const r = $('reveal'); if (r) r.classList.remove('on'); return; }
      // Laporan #31 (o2.32): dulu 'peek' — bentrok dengan tombol "Lihat papan" (case 'peek' di bawah tidak pernah tercapai sejak o2.25).
      case 'attPeek': if (G.inst[t.dataset.c]) { ui.sel = t.dataset.c; ui.mode = null; ui.cost = []; render(); } return;
      case 'call': case 'ccall': {
        const lv = S.getLv(G, ui.sel);
        ui.callType = a; ui.cost = []; ui.mode = lv >= 4 ? 'call-cost' : 'call-dest'; render(); return;
      }
      case 'acti': { ui.pileOpen = false; closeOv(); ui.actiMark = net.on ? null : { n: ui.hist.length, jid: G.jid + 1 }; if (!act({ t: 'acti', c: t.dataset.c || ui.sel, eff: t.dataset.eff })) ui.actiMark = null; return; }
      case 'cancelEff': cancelEffect(); return;
      case 'yes': act({ t: G.prompt.type === 'opt' ? 'opt' : 'yesno', yes: true }); return;
      case 'no': act({ t: G.prompt.type === 'opt' ? 'opt' : 'yesno', yes: false }); return;
      case 'order': act({ t: 'order', job: +t.dataset.job }); return;
      case 'skipAll': act({ t: 'skip', jobs: G.prompt.jobs.filter(j => j.opt).map(j => j.id) }); return;
      case 'noAll': act({ t: 'opt', yes: false, all: true }); return;
      case 'orderSkip': ui.autoNo = +t.dataset.job; if (!act({ t: 'order', job: ui.autoNo })) ui.autoNo = null; return;
      case 'openPick': ui.pickClosed = false; render(); return;
      case 'pickHide': ui.pickClosed = true; ui.pickList = false; closeOv(); render(); return;
      case 'pickList': ui.pickList = true; ui.pickClosed = false; render(); return;
      case 'pickDone': { const cs = ui.pick.slice(); ui.pick = []; ui.pickTouched = false; ui.pickClosed = false; act({ t: 'choose', cards: cs }); return; }
      case 'costTog': {
        const i = t.dataset.c;
        ui.cost = ui.cost.includes(i) ? ui.cost.filter(x => x !== i) : ui.cost.concat(i); ui.costOk = false; render(); return;
      }
      case 'costSet': { const c = (ui.costSug || [])[+t.dataset.k]; if (c) { ui.cost = c.slice(); ui.costOk = false; render(); } return; }
      case 'costClear': ui.cost = []; ui.costOk = false; render(); return;
      case 'costOk': if (costFull()) { ui.costOk = true; render(); } return;
      case 'costEdit': ui.costOk = false; render(); return;
      case 'callTo': if (costReady() && destOkWith(t.dataset.to)) callAct({ t: ui.callType, c: ui.sel, to: t.dataset.to, cost: ui.cost.slice() }); return;
      case 'costDone':
        if (ui.dropDest && destOkWith(ui.dropDest)) { callAct({ t: ui.callType, c: ui.sel, to: ui.dropDest, cost: ui.cost.slice() }); return; }
        ui.dropDest = null; ui.mode = 'call-dest'; render(); return;
      case 'deploy': act({ t: 'deploy', c: ui.sel }); return;
      case 'move': {
        const L = S.locate(G, ui.sel);
        if (L.zone === 'bat') act({ t: 'bbmove', c: ui.sel, to: 'BASE' }); else { ui.mode = 'move-dest'; render(); }
        return;
      }
      case 'arrSave': act({ t: 'arrange', map: ui.arr || null }); return;
      case 'arrSkip': act({ t: 'arrange', map: null }); return;
      case 'arrReset': ui.arr = null; ui.arrPick = null; render(); return;
      case 'pickAtk': ui.atk = t.dataset.iid; ui.tg = null; render(); return;
      case 'unpickAtk': ui.atkManual = G.turn + ':' + G.prompt.stage + ':' + logEnd(); ui.atk = null; ui.tg = null; render(); return;
      case 'clearTg': ui.tg = null; render(); return;
      case 'doAtk': act({ t: 'attack', a: ui.atk, tg: ui.tg }); return;
      case 'airAtk': {
        const air = t.dataset.air === '1';
        if (t.dataset.t === 'retarget') act(air ? { t: 'retarget', tg: ui.tg, air: true } : { t: 'retarget', tg: ui.tg });
        else act(air ? { t: 'attack', a: ui.atk, tg: ui.tg, air: true } : { t: 'attack', a: ui.atk, tg: ui.tg });
        return;
      }
      case 'pickOpt': act({ t: 'pick', v: t.dataset.v }); return;
      case 'rtPick': {
        const s = t.dataset.slot;
        if (S.hasAbility(G, G.prompt.a, 'air') && G.P[1 - G.prompt.p].bat[s]) { ui.tg = s; render(); return; }
        act({ t: 'retarget', tg: s }); return;
      }
      case 'rps': act({ t: 'rps', v: t.dataset.v }); return;
      case 'peek': ui.peek = !ui.peek; render(); return;
      case 'cList': ui.cList = !ui.cList; render(); return;
      case 'noAtk': act({ t: 'noAttack', a: ui.atk }); return;
      case 'pass':
        // o2.73 (laporan #112, ghost touch): ketukan Pass < PASS_GUARD ms sesudah window Counter muncul diabaikan — tombol bulat
        // PASS di HP berada di tempat yang sama dengan tombol sebelumnya, jadi ketukan yang ditujukan ke langkah lain tidak ikut
        // melewatkan Counter.
        if (G && G.prompt && G.prompt.type === 'counter' && Date.now() - (ui.pkAt || 0) < PASS_GUARD) return;
        act({ t: 'pass' }); return;
      case 'mullDone': act({ t: 'mulligan', cards: ui.mullSel.slice() }); return;
      case 'discDone': act({ t: 'discard', cards: ui.discSel.slice() }); return;
    }
  }
  /* o2.51 (laporan #63): efek yang memilih kartu yang SEMUANYA ada di papan (BATTLE / BASE, kedua pihak) dipilih langsung di
     papan — kartu pilihan menyala, ketuk untuk memilih/melepas, Confirm di baki. Pilihan dari HAND, RETREAT, Deck, dan kartu
     yang diperlihatkan tetap memakai jendela pilihan. "List" membuka jendela yang sama bila pemain lebih suka. */
  function boardPick() {
    if (!G || !myTurnPrompt('choose') || ui.pickList) return false;
    const pr = G.prompt;
    if (pr.show && pr.show.length) return false;
    return pr.from.length > 0 && pr.from.every(i => { const L = S.locate(G, i); return L && (L.zone === 'bat' || L.zone === 'base'); });
  }
  /* ---------- o2.66 Layout Arena: penempatan elemen ---------- */
  // Kolom kanan: HAND lawan → kapsul giliran + fase → panel keputusan → tab/Play-by-play → tombol.
  function placeArena(tr, top) {
    const dr = $('drawer'), tabs = $('tabs'); if (!dr || !tabs) return;
    let opp = $('arenaOpp');
    if (!opp) { opp = document.createElement('div'); opp.id = 'arenaOpp'; opp.className = 'aropp'; }
    const n = G.P[top] ? (Array.isArray(G.P[top].hand) ? G.P[top].hand.length : +G.P[top].hand || 0) : 0;
    let backs = ''; for (let k = 0; k < Math.min(n, 12); k++) backs += '<i style="--k:' + k + ';--n:' + Math.min(n, 12) + '"></i>';
    opp.innerHTML = '<div class="aroppb" aria-hidden="true">' + backs + '</div><div class="aroppn"><b>' + n + '</b><span>in ' + esc(G.names[top]) + '\'s HAND</span></div>';
    dr.insertBefore(opp, dr.firstChild);
    dr.querySelectorAll(':scope > .phstep').forEach(e => e.remove());
    const ph = $('midzone') && $('midzone').querySelector('.phstep');
    dr.insertBefore(pillEl(), tabs);
    if (ph) dr.insertBefore(ph, tabs);
    dr.insertBefore(tr, tabs);
  }
  // Kembali ke Classic: kembalikan elemen kolom kanan yang dipindah.
  function restoreClassic() { const o = $('arenaOpp'); if (o) o.remove(); document.querySelectorAll('#drawer > .phstep').forEach(e => e.remove()); }
  // o2.87: panel "Order effects" di kolom kanan Arena menampilkan jumlah efek dan petunjuk "scroll" bila daftar lebih panjang dari panel.
  // Bila kolom kanan meluap (Undo/Menu terdorong keluar layar), panel dipendekkan sebesar luapan itu (min. 140 px) dan isinya digulir.
  function arenaOrderCount(tr, pr) {
    tr.querySelectorAll('.ordn').forEach(e => e.remove());
    tr.classList.remove('scrl');
    if (!pr || pr.type !== 'order' || !pr.jobs || !tr.classList.contains('seff')) { ui.ordScroll = null; return; }
    const ttl = tr.querySelector('.hint .ttl'); if (!ttl) return;
    const col = tr.parentElement, spill = col ? col.scrollHeight - col.clientHeight : 0;
    if (spill > 0) tr.style.maxHeight = Math.max(140, tr.offsetHeight - spill) + 'px';
    const n = pr.jobs.length, over = tr.scrollHeight > tr.clientHeight + 2;
    ttl.insertAdjacentHTML('beforeend', ' <span class="ordn">' + n + ' effect' + (n === 1 ? '' : 's') + (over ? ' · scroll ▾' : '') + '</span>');
    tr.classList.toggle('scrl', over);
    // o2.89 (riwayat #201): render() mengganti isi panel sehingga posisi gulir kembali ke atas (mis. sesudah Skip satu efek, pesan
    // server, atau ubah ukuran jendela). Selama daftar yang sama (ada id efek yang sama), posisi gulir dipulihkan.
    const s = ui.ordScroll;
    if (s && over && pr.jobs.some(j => s.ids.includes(j.id))) tr.scrollTop = s.top;
    ui.ordScroll = { ids: pr.jobs.map(j => j.id), top: tr.scrollTop };
    if (!tr.dataset.ordl) {
      tr.dataset.ordl = '1';
      tr.addEventListener('scroll', () => { if (ui.ordScroll && tr.classList.contains('scrl')) ui.ordScroll.top = tr.scrollTop; }, { passive: true });
    }
  }
  // Bar aksi cepat di garis tengah: judul momen + salinan tombol utama panel (klik = data-act yang sama).
  function arenaQuick(tr) {
    const mz = $('midzone'); if (!mz) return;
    // tombol utama = sama dengan tombol bulat HP (mobileArena): Attack / Pass / Start Battle / Confirm / No attack, lalu Yes / Confirm pilihan
    let pb = null;
    for (const k of ['doAtk', 'pass', 'endAction', 'arrSave', 'noAtk', 'yes', 'pickDone', 'openPick']) { pb = tr.querySelector('.acts [data-act="' + k + '"]:not([disabled])'); if (pb) break; }
    const t = trayTitle();
    let btn = '';
    if (pb) {
      const attrs = Array.from(pb.attributes).filter(x => x.name.startsWith('data-')).map(x => x.name + '="' + esc(x.value) + '"').join(' ');
      const lbl = FAB_LABEL[pb.dataset.act] || pb.textContent.trim();
      btn = '<button class="' + (pb.dataset.act === 'noAtk' ? 'warn' : pb.dataset.act === 'endAction' ? 'next' : 'pri') + '" ' + attrs + '>' + esc(lbl) + '</button>';
    }
    mz.insertAdjacentHTML('beforeend', '<div class="qbar' + (pb ? ' on' : '') + '"><span class="qt">' + esc(t || '') + '</span>' + btn + '</div>');
  }
  // o2.87: HAND 2 tingkat di kolom kiri (ganti kipas). >= 4 kartu dibagi dua baris (atas = ceil(n/2)), <= 3 kartu satu baris; kartu lurus
  // rata kiri. Bila tidak muat kartu saling menutup (minimal 45% lebar terlihat), lalu dikecilkan (minimum 52 px).
  function arenaHand() {
    const hc = document.querySelector('#handRow .handcards'); if (!hc) return;
    const cards = [...hc.querySelectorAll('.card')], n = cards.length;
    if (!n) { hc.style.height = ''; return; }
    const W = hc.clientWidth || 260, GAP = 6, RGAP = 10, MINR = 0.45;
    const cols = n >= 4 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / cols);
    // o2.91 (riwayat #202): layar besar → kartu HAND boleh lebih besar (≥ 1700 px maks. 130, ≥ 2300 px maks. 152; di bawahnya tetap 124).
    const WMAX = innerWidth >= 2300 ? 152 : innerWidth >= 1700 ? 130 : 124;
    let w = Math.max(76, Math.min(WMAX, Math.round(W * 0.36)));
    let step = w + GAP;
    if (cols > 1 && (cols - 1) * step + w > W) {
      step = (W - w) / (cols - 1);
      if (step < w * MINR) { w = Math.max(52, Math.floor(W / (1 + MINR * (cols - 1)))); step = cols > 1 ? Math.min(w + GAP, (W - w) / (cols - 1)) : 0; }
    }
    const h = Math.round(w * 1.4);
    hc.style.setProperty('--cw', w + 'px');
    hc.style.height = (rows * h + (rows - 1) * RGAP + 14) + 'px';
    cards.forEach((c, i) => {
      const r = Math.floor(i / cols), j = i % cols;
      c.style.marginRight = '0';
      c.style.left = Math.round(j * step) + 'px';
      c.style.top = (r * (h + RGAP) + 10) + 'px';
      c.style.zIndex = String(i + 1);
    });
  }
  /* o2.91 (riwayat #204, usulan 4 disetujui pemilik): panel "Card detail" di kolom kiri Arena, di celah antara pelat lawan dan
     pelat Anda. Menampilkan kartu yang terakhir disorot kursor (gambar besar, Lv/R/Power saat ini, teks efek, keadaan). Hanya
     kartu yang boleh dilihat pemain ini (canSee): kartu tertutup lawan / HAND lawan tidak pernah tampil. Panel hanya dipasang
     bila Arena aktif dan celahnya ≥ 170 px; tampilan saja (pointer-events:none), klik kartu tetap membuka popover seperti biasa. */
  function cdOk(iid) {
    const x = G && G.inst[iid]; if (!x) return false;
    const L = S.locate(G, iid); if (!L || L.zone === 'deck') return false;
    return canSee(iid) || !(x.fd || x.hidden || L.zone === 'hand');
  }
  function arenaDetail() {
    let p = $('cdPanel');
    const lc = document.querySelector('#game .lcol'), tm = $('teamR'), me = document.querySelector('#game .handbar .plate.me');
    if (!ui.arenaNow || !lc || !tm || !me) { if (p) p.remove(); return; }
    const lr = lc.getBoundingClientRect(), tb = tm.getBoundingClientRect(), mr = me.getBoundingClientRect();
    const top = tb.bottom - lr.top + 12, h = mr.top - lr.top - 12 - top;
    if (h < 170) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('div'); p.id = 'cdPanel'; lc.appendChild(p); }
    p.className = 'cdpanel' + (h < 300 ? ' short' : '');   // celah pendek: gambar disembunyikan (sudah terlihat di papan), teks efek diutamakan
    p.style.cssText = 'left:' + Math.round(tb.left - lr.left) + 'px;top:' + Math.round(top) + 'px;width:' + Math.round(tb.width) + 'px;height:' + Math.round(h) + 'px;--cdw:' + Math.round(Math.max(70, Math.min(150, tb.width * 0.3, (h - 44) / 1.4))) + 'px';
    if (ui.cdIid != null && !cdOk(ui.cdIid)) ui.cdIid = null;
    const key = ui.cdIid == null ? '' : ui.cdIid + '|' + G.log.length + '|' + (window.MHRSimI18N ? window.MHRSimI18N.lang : '');
    if (p.dataset.k === key && p.firstChild) return;
    p.dataset.k = key;
    p.innerHTML = '<div class="cdh">CARD DETAIL</div>' + (ui.cdIid == null ? '<div class="cde">Hover over a card to read it here.</div>' : '<div class="cdb">' + infoHTML(ui.cdIid, false).replace(/data-act=/g, 'data-x-act=') + '</div>');
    if (window.MHRSimI18N) window.MHRSimI18N.apply();
  }
  document.addEventListener('mouseover', e => {
    if (!G || !ui.arenaNow || !$('cdPanel') || !e.target.closest) return;
    const c = e.target.closest(CARD_SEL); if (!c) return;
    const iid = c.dataset.iid;
    if (iid === ui.cdIid || !cdOk(iid)) return;
    ui.cdIid = iid; arenaDetail();
  });
  /* o2.64 (permintaan pemilik 27 Nov 2026): panel keputusan di kanan papan desktop, di antara BASE lawan (atas) dan BASE sendiri (bawah).
     sideGeometry() = ruang yang tersedia (null bila < 200 px tinggi / < 300 px lebar → perilaku lama); placeSide() menaruh panel di tengah
     ruang itu secara vertikal, rata kanan dengan papan. */
  function sideGeometry() {
    const bd = $('board'); if (!bd) return null;
    const cols = [...bd.querySelectorAll('.basecol')]; if (cols.length < 2) return null;
    const rs = cols.map(c => c.getBoundingClientRect()).filter(r => r.height > 0); if (rs.length < 2) return null;
    const topR = rs.reduce((a, r) => (r.top < a.top ? r : a)), botR = rs.reduce((a, r) => (r.top > a.top ? r : a));
    const b = bd.getBoundingClientRect(), right = b.right - 14;
    // jangan menutupi area BATTLE (FRONT/WING/BACK): panel mulai di kanan kolom BATTLE paling kanan
    // o2.67 (laporan #105, tangkapan layar pemilik 1920 px): tombol target serangan di panel ini sendiri juga ber-data-slot → dulu
    // ikut dihitung sebagai kolom BATTLE, ruang dianggap sempit, panel kehilangan posisi dan melebar keluar layar. Hanya area papan.
    const slots = [...bd.querySelectorAll('[data-slot]')].filter(e => ['F', 'W1', 'W2', 'B'].includes(e.dataset.slot) && !e.closest('.abar')).map(e => e.getBoundingClientRect().right);
    // … dan mulai sedikit di kiri kolom BASE (seperti kotak merah pemilik). Kapsul fase di garis tengah digeser ke kiri lewat
    // #game.trayside (padding kanan garis tengah = lebar panel), jadi tidak tertutup. Hanya bergantung pada ukuran layar → stabil.
    const minLeft = Math.max(b.left + 200, (slots.length ? Math.max.apply(null, slots) : b.left) + 14, Math.min(topR.left, botR.left) - 40);
    const top = topR.bottom + 10, bottom = botR.top - 10, width = Math.min(520, right - minLeft);
    if (bottom - top < 200 || width < 300) return null;
    return { top, bottom, left: right - width, width };
  }
  function placeSide(tr, fallback) {
    const g = sideGeometry();
    // o2.67: bila setelah panel keluar dari alur ruangnya ternyata tidak cukup, kembali ke perilaku lama (bukan panel tanpa posisi
    // yang melebar ke luar layar).
    if (!g) { tr.className = fallback; tr.style.cssText = ''; $('game').classList.remove('trayside'); return false; }
    const avail = g.bottom - g.top;
    tr.style.cssText = 'left:' + Math.round(g.left) + 'px;width:' + Math.round(g.width) + 'px;top:' + Math.round(g.top) + 'px;max-height:' + Math.round(avail) + 'px';
    const h = tr.offsetHeight;
    if (h < avail) tr.style.top = Math.round(g.top + (avail - h) / 2) + 'px';
  }
  // o2.61 (laporan #90/#92): prompt distinct:'name' (mis. BP01-040 Death And Rebirth) — kartu bernama sama tidak bisa dipilih dua kali.
  function pickSameName(pr, i) {
    if (!pr || pr.distinct !== 'name' || (pr.max === 1)) return false;
    const n = S.nameOf(G, i);
    return ui.pick.some(x => x !== i && S.nameOf(G, x) === n);
  }
  function onCard(iid, e) {
    const L = S.locate(G, iid);
    if (boardPick()) {
      const pr = G.prompt;
      if (pr.from.includes(iid)) {
        ui.pickTouched = true;
        if (ui.pick.includes(iid)) ui.pick = ui.pick.filter(x => x !== iid);
        else if (pickSameName(pr, iid)) { tip('Choose cards with different names.'); return; }
        else if (ui.pick.length < pr.max) ui.pick = ui.pick.concat(iid);
        else if (pr.max === 1) ui.pick = [iid];
        render();
      } else tip('Tap a glowing card, or press List.');
      return;
    }
    // mode korban CALL
    if (ui.mode === 'call-cost') {
      if (L && (L.zone === 'bat' || L.zone === 'base') && L.p === G.prompt.p) {
        // Laporan #17 (alur RushDee, 14 Nov 2026): biaya sudah pas dan kartu biaya di BATTLE diketuk → kartu baru langsung
        // menempati area kartu itu (kartu biaya Retreat dulu). Untuk melepas kartu biaya, pakai chip di panel atau Clear.
        if (costReady() && ui.cost.includes(iid) && L.zone === 'bat' && destOkWith(L.slot)) { callAct({ t: ui.callType, c: ui.sel, to: L.slot, cost: ui.cost.slice() }); return; }
        if (costReady() && ui.cost.includes(iid) && L.zone === 'base' && destOkWith('BASE')) { act({ t: ui.callType, c: ui.sel, to: 'BASE', cost: ui.cost.slice() }); return; }
        ui.cost = ui.cost.includes(iid) ? ui.cost.filter(x => x !== iid) : ui.cost.concat(iid);
        ui.costOk = false;
        render();
      }
      return;
    }
    // klik kartu di dalam slot saat memilih tujuan/target/atur → teruskan ke slot
    const slotEl = e.target.closest('[data-slot]');
    if (slotEl && (pickSlots() || ui.mode === 'call-dest' || ui.mode === 'move-dest' || (myTurnPrompt('attack') && ui.atk && slotEl.dataset.side === 'top') || (myTurnPrompt('retarget') && slotEl.dataset.side === 'top') || myTurnPrompt('arrange'))) {
      return onSlot(slotEl.dataset.slot, slotEl.dataset.side);
    }
    if (myTurnPrompt('attack') && S.attackersNow(G).includes(iid)) { ui.atk = iid; ui.tg = null; ui.sel = null; render(); return; }
    if (myTurnPrompt('attack') && !ui.atk && L && L.zone === 'bat' && L.p === G.prompt.p) tip('This Character cannot attack right now. Tap a glowing one.');
    if (!canSee(iid) && (G.inst[iid].fd || (L && L.zone === 'hand'))) return;
    ui.sel = ui.sel === iid ? null : iid; ui.mode = null; ui.cost = [];
    render();
  }
  /* Laporan #27 (o2.30): efek yang menanyakan AREA (mis. 「Spider-Archenemy」Morbius: "Choose an empty area in your BATTLE")
     — area pilihannya menyala di papan dan bisa diketuk, sama seperti CALL. Tombol di panel tetap ada. */
  function pickSlots() {
    if (!G || !myTurnPrompt('pick')) return null;
    const pr = G.prompt, vals = (pr.options || []).map(o => o.v).filter(v => S.SLOTS.includes(v) || v === 'BASE');
    return vals.length && vals.length === pr.options.length ? { p: pr.p, vals } : null;
  }
  function onSlot(slot, side) {
    const ps = pickSlots();
    if (ps) {
      const mine = (side === 'bottom') === (ui.bottomP === ps.p);
      if (mine && ps.vals.includes(slot)) { act({ t: 'pick', v: slot }); return; }
      tip('Tap a glowing area, or use the buttons in the panel.'); return;
    }
    if (ui.mode === 'call-cost') {
      if (side !== 'bottom') { tip("That is your opponent's side. Tap a glowing area on your side."); return; }
      if (costFull() && !ui.costOk) { tip('Press "Confirm cost" first.'); return; }
      if (!costReady()) { tip('First choose the cost: total Lv ' + costSum() + '/' + costNeed() + '.'); return; }
      if (destOk(slot)) callAct({ t: ui.callType, c: ui.sel, to: slot, cost: ui.cost.slice() });
      else tip('This card cannot go there. Tap a glowing area.');
      return;
    }
    if (ui.mode === 'call-dest' && side === 'bottom') {
      if (destOk(slot)) callAct({ t: ui.callType, c: ui.sel, to: slot, cost: ui.cost.slice() });
      else tip('This card cannot go there. Tap a glowing area.');
      return;
    }
    if ((ui.mode === 'call-dest' || ui.mode === 'move-dest') && side === 'top') { tip("That is your opponent's side. Tap a glowing area on your side."); return; }
    if (myTurnPrompt('retarget') && side === 'top') {
      if (!S.targetsFor(G, G.prompt.a).some(x => x.slot === slot)) return;
      if (S.hasAbility(G, G.prompt.a, 'air') && G.P[1 - G.prompt.p].bat[slot]) { ui.tg = slot; render(); return; }
      act({ t: 'retarget', tg: slot });
      return;
    }
    if (ui.mode === 'move-dest' && side === 'bottom') {
      if (destOk(slot)) act({ t: 'bbmove', c: ui.sel, to: slot });
      else tip('This card cannot move there. Tap a glowing area.');
      return;
    }
    if (myTurnPrompt('attack') && ui.atk && side === 'top') {
      if (S.targetsFor(G, ui.atk).some(t => t.slot === slot)) { ui.tg = slot; quickAttack(); }
      else tip('This attacker cannot reach that area. Tap a glowing target.');
      return;
    }
    if (myTurnPrompt('attack') && !ui.atk && side === 'top') { tip('First tap one of your glowing Characters to choose the attacker.'); return; }
    if (myTurnPrompt('main') && !ui.mode && !ui.sel && side === 'bottom' && slot !== 'BASE' && !G.P[G.prompt.p].bat[slot]) { tip('Tap a card in your HAND first, then choose where it goes.'); return; }
    if (myTurnPrompt('arrange') && side === 'bottom' && slot !== 'BASE') {
      if (!ui.arr) ui.arr = Object.assign({}, G.P[G.prompt.p].bat);
      if (!ui.arrPick) { ui.arrPick = slot; }
      else { const x = ui.arr[ui.arrPick]; ui.arr[ui.arrPick] = ui.arr[slot]; ui.arr[slot] = x; ui.arrPick = null; }
      render();
    }
  }

  /* =====================================================================
     UI v3 (riwayat #32) — bar sekarang, perencana serangan, panel Counter, rincian stat, log,
     suara, jam giliran/respons, drag & drop (pengumuman Continue dihapus di riwayat #54).
     ===================================================================== */
  const q = s => '<span class="q">' + esc(s) + '</span>';
  const kfmt = n => (n >= 1000 && n % 100 === 0 ? (n / 1000) + 'k' : String(n));

  /* ---------- bar sekarang (#1, #2, #10) ---------- */
  function phStepHTML() {
    if (!G || G.result || !G.phase || G.phase === 'mulligan' || G.phase === 'setup') return '';
    const cur = ({ start: 'draw', draw: 'draw', action: 'action', battle: 'battle', counterPhase: 'counter', end: 'end' })[G.phase] || '';
    const step = G.phase === 'battle' && G.win && G.win.kind === 'step';
    return '<div class="phstep" id="phStep" data-noi18n>' + [['draw', 'Draw'], ['action', 'Action'], ['battle', 'Battle'], ['counter', 'Counter'], ['end', 'End']].map(([k, l]) =>
      '<span class="' + (k === cur ? 'on' : '') + (k === 'battle' && G.turn === 1 ? ' skip' : '') + '">' + l + (k === 'battle' && step ? '<small>counter step</small>' : '') + '</span>').join('<i>›</i>') + '</div>';
  }
  function stagesHTML() {
    if (!G) return '';
    if (G.result) return 'GAME OVER';
    let h = esc(PHASE_NAME[G.phase] || String(G.phase).toUpperCase());
    if (G.phase === 'battle' && G.bt) {
      const cur = !G.cnt.arranged ? 'arr' : G.bt.stage;
      const lab = { arr: 'REPOSITION', F: 'FRONT', W: 'WING', B: 'BACK', done: 'DONE' };
      h += ' <i>›</i> ' + (lab[cur] || '');
      if (G.win && G.win.kind === 'step') h += ' <i>›</i> <span class="cs">COUNTER STEP</span>';
    }
    return h;
  }
  function limitsHTML() {
    if (!G.cnt) return '';
    let h = 'CALL ' + G.cnt.call + '/' + S.callLimit(G) + ' · Deploy ' + G.cnt.deploy + '/1';
    if (G.win && !G.vanilla) {
      const k = G.win.kind === 'step' ? 'cc' : 'ccp';
      h += ' · COUNTER CALL (' + (G.win.kind === 'step' ? 'Step' : 'Phase') + ') ' + esc(G.names[0]) + ' ' + G.cnt[k][0] + '/1 · ' + esc(G.names[1]) + ' ' + G.cnt[k][1] + '/1';
    }
    return h;
  }
  function waitForText(v) {
    if (!G || G.result || !G.prompt || ui.replay) return '';
    const p = G.prompt.p, bot = ui.ctrl[p] === 'bot';
    if (needHandover()) return '● Waiting for ' + esc(G.names[p]);
    const dev = humans().length === 2 && !ui.sandbox && v != null && v !== 'all' ? ' · 📱 ' + esc(G.names[v]) + ' holds the device' : '';
    if (bot) return '● ' + esc(G.names[p]) + ' (bot) is acting' + dev + ' ·';
    return '● ' + esc(G.names[p]) + ' to act' + dev + ' ·';
  }

  /* ---------- perencana serangan (#3) ---------- */
  function attackPlan(a, current) {
    const out = {}, L = S.locate(G, a);
    if (!L || L.zone !== 'bat') return out;
    const R = S.getR(G, a), pa = S.getPower(G, a), O = G.P[1 - L.p], me = G.P[L.p];
    const tgs = S.targetsFor(G, a), assault = S.hasAbility(G, a, 'assault'), air = S.hasAbility(G, a, 'air');
    const cur = current && G.bt && G.bt.cur;
    S.SLOTS.forEach(s => {
      const t = tgs.find(x => x.slot === s), d = O.bat[s];
      const rush = { cls: 'rush', a: 'WEAKNESS · +1 RUSH', b: G.names[L.p] + ' ' + me.rp + ' → ' + (me.rp + 1) + '/9', rank: 0 };
      if (!t && !(cur && cur.slot === s)) { out[s] = { cls: 'out', a: 'out of range', b: 'distance ' + S.distance(L.slot, s) + ' > R' + R, rank: 9 }; return; }
      if (!d || (cur && cur.slot === s && cur.air)) { out[s] = rush; return; }
      const pd = S.getPower(G, d), nm = S.nameOf(G, d);
      if (pa > pd) out[s] = { cls: 'win', a: 'WIN · ' + kfmt(pa) + ' vs ' + kfmt(pd), b: nm + ' retreats' + (assault ? ' · ASSAULT +1 Rush' : ''), rank: assault ? 0.5 : 1 };
      else if (pa < pd) out[s] = { cls: 'lose', a: 'LOSE · ' + kfmt(pa) + ' vs ' + kfmt(pd), b: 'the attacker retreats', rank: 3 };
      else out[s] = { cls: 'both', a: 'BOTH LOSE · ' + kfmt(pa), b: 'both retreat (unless an effect says otherwise)', rank: 2 };
      if (air && !current) out[s].b += ' · or AIR STRIKE: +1 Rush';
    });
    return out;
  }

  /* ---------- panel Counter (#6): opsi sah & tidak sah dengan alasan ---------- */
  function counterActs(pr) {
    const p = pr.p, P = G.P[p];
    let h = '';
    if (!G.vanilla) {
      P.hand.filter(i => S.hasCounterAbility(G, i)).forEach(i => {
        const r = ccallReason(i), lv = S.getLv(G, i);
        h += '<button class="go" data-act="ccallCard" data-c="' + i + '"' + (r ? ' disabled' : '') + '>COUNTER CALL ' + esc(S.nameOf(G, i)) + '<small>' + esc(r || ('Lv' + lv + ' · Power ' + S.getPower(G, i) + (lv >= 4 ? ' · choose the cost next' : ' · no cost'))) + '</small></button>';
      });
      S.actiOptions(G, p, true).forEach(o => {
        h += '<button class="go" data-act="acti" data-c="' + o.c + '" data-eff="' + o.eff + '">' + esc(S.nameOf(G, o.c)) + '<small>COUNTER·ACTI: ' + esc(o.label) + '</small></button>';
      });
    }
    const passNote = G.win && G.win.passes ? G.names[1 - p] + ' already passed: passing closes the window' : G.names[1 - p] + ' may still respond after you';
    return h + '<button class="next" data-act="pass">' + (h ? 'Pass' : 'Pass · let it through') + '<small>' + esc(passNote) + '</small></button>';
  }
  function destOkWith(dest) { return !S.check(G, { t: ui.callType, c: ui.sel, to: dest, cost: ui.cost }); }
  /* o2.67 (laporan #95, #96, #106–#108): Karakter yang di-CALL ke area tempat Power-nya menjadi 0 (mis. FRONT saat
     「Ancestral Plane」New Black Panther lawan di WING) langsung Retreat (RS-081). Area itu diberi tanda ⚠ dan CALL ke sana harus
     ditekan dua kali. Hasil pratinjau disimpan per keadaan supaya tidak dihitung ulang tiap render. */
  const zwCache = { k: null, v: {} };
  function zeroWarn(type, c, dest, cost) {
    if (!G || !c || G.vanilla || ui.replay) return null;
    const k = G.actions.length + ':' + type + ':' + c + ':' + (cost || []).join(',');
    if (zwCache.k !== k) { zwCache.k = k; zwCache.v = {}; }
    if (!(dest in zwCache.v)) { let w = null; try { w = S.previewCall ? S.previewCall(G, { t: type, c, to: dest, cost: (cost || []).slice() }) : null; } catch (e) { w = null; } zwCache.v[dest] = w; }
    return zwCache.v[dest];
  }
  // CALL dengan konfirmasi bila kartunya akan langsung Retreat.
  function callAct(a) {
    const w = zeroWarn(a.t, a.c, a.to, a.cost);
    const key = G.actions.length + ':' + a.c + ':' + a.to;
    if (w && ui.zwOk !== key) {
      ui.zwOk = key;
      tip('⚠ ' + shortNm(a.c) + ': Power 0 in ' + costDestName(a.to) + ', so it Retreats at once (RS-081). Tap ' + costDestName(a.to) + ' again to CALL anyway.');
      render(); return false;
    }
    ui.zwOk = null;
    return act(a);
  }

  /* ---------- rincian stat (#4, CR 301.41) ---------- */
  function srcVisible(src) {
    if (!src || !G.inst[src]) return false;
    const L = S.locate(G, src);
    return canSee(src) || !(G.inst[src].fd || (L && L.zone === 'hand'));
  }
  function breakdownHTML(iid) {
    let h = '';
    [['p', 'Power'], ['r', 'R'], ['lv', 'Lv']].forEach(([st, lab]) => {
      const b = S.statBreakdown(G, iid, st);
      const blk = b.blocked || [];
      if (!b.rows.length && !blk.length && b.value === b.base) return;
      h += '<table class="bd"><tr><td>Printed ' + lab + '</td><td>' + b.base + '</td></tr>' + b.rows.map(r => {
        const who = r.kind === 'manual' ? 'Manual effect' : r.srcName && srcVisible(r.src) ? r.srcName : 'Effect';
        const how = r.kind === 'auto' ? 'AUTO, while it applies' : 'this turn';
        const val = r.set != null ? '→ ' + r.set : (r.d > 0 ? '+' : '') + r.d;
        return '<tr class="' + (r.on ? '' : 'off') + '" title="' + (r.on ? '' : 'Overridden by a later “changes to” (301.41)') + '"><td>' + esc(who) + ' <span class="muted">(' + how + ')</span></td><td class="' + (r.set != null ? '' : r.d < 0 ? 'neg' : 'pos') + '">' + val + '</td></tr>';
      }).join('') + blk.map(r => {
        // o2.94 (laporan #130): aura yang tidak berlaku karena kartu ini kebal terhadap sumbernya.
        const who = r.srcName && srcVisible(r.src) ? r.srcName : 'Effect';
        const val = r.set != null ? '→ ' + r.set : (r.d > 0 ? '+' : '') + r.d;
        return '<tr class="off blk" title="Not applied: this card is immune to effects of that card"><td>' + esc(who) + ' <span class="muted">(AUTO, blocked: immune)</span></td><td>' + val + '</td></tr>';
      }).join('') + '<tr class="tot"><td>' + lab + ' now</td><td>' + b.value + '</td></tr></table>';
    });
    return h;
  }

  /* ---------- log (#8): filter, entri baru, nama kartu ---------- */
  // Warna entri mengikuti sudut pandang: pemain di sisi bawah = biru (me), lawan = merah (op).
  function povCls(txt) {
    const me = G.names[ui.bottomP], op = G.names[1 - ui.bottomP];
    return txt.startsWith(me) ? 'me' : txt.startsWith(op) ? 'op' : '';
  }
  const NAME_RE = /「[^」]+」[A-Z][\w'’.\-]*(?: [A-Z][\w'’.\-]*)*/g;
  /* o2.72 (laporan #116, permintaan pemilik 2 Des 2026): nama kartu di Play-by-play bisa diketuk untuk melihat kartunya (teks efek),
     juga bila kartu itu sudah kembali ke HAND / Deck. Yang tampil = kartu cetakan (gambar, Lv/R/Power tercetak, trait, teks),
     bukan keadaan di meja, jadi tidak membuka info tersembunyi. Nama dicocokkan dengan kartu di kedua deck pertandingan ini. */
  // Pola dibangun dari nama lengkap kartu di pertandingan ini (yang terpanjang dulu), jadi nama berhuruf kecil ("Kraven the
  // Hunter") dan nama yang diikuti titik / kata kerja ("…Falcon Retreats") tetap cocok persis. Nama lain tetap disorot emas.
  const LOG_NAMES = new WeakMap();
  function logNames() {
    let L = LOG_NAMES.get(G);
    if (!L) {
      const map = new Map();
      for (const i in G.inst) { const no = G.inst[i].no, c = S.card(no); if (c && !map.has(esc(S.nameEn(c)))) map.set(esc(S.nameEn(c)), no); }
      const alt = [...map.keys()].sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      L = { map, re: new RegExp((alt.length ? '(' + alt.join('|') + ')|' : '') + NAME_RE.source, 'g') };
      LOG_NAMES.set(G, L);
    }
    return L;
  }
  function logNamesHTML(t) {
    const L = logNames();
    return t.replace(L.re, (m, g) => g && L.map.has(g) ? '<span class="q ql" data-cn="' + esc(L.map.get(g)) + '" role="button" tabindex="0" title="Show card">' + g + '</span>' : '<span class="q">' + m + '</span>');
  }
  function cardNoHTML(no) {
    const c = S.card(no); if (!c) return '';
    return '<div class="cardinfo"><div class="big"><div class="card" style="cursor:default" title="' + esc(S.nameEn(c)) + '"><div class="ph">' + esc(S.nameEn(c)) + '</div>' + imgTag(no, null) +
      '<div class="cbar" style="background:' + (COLOR[c.c] || '#888') + '"></div></div></div><div><div class="nm">' + esc(S.nameEn(c)) + '</div><div class="small muted">' + esc(c.no) + ' · printed card</div>' +
      '<div class="small" style="margin-top:4px">Lv <b>' + c.l + '</b> · R <b>' + c.r + '</b> · Power <b>' + c.p + '</b></div><div class="small muted">' + esc(c.f || '') + '</div></div></div>' +
      '<div class="eff">' + esc(cardText(c)) + (c.fan === 2 ? '<br>⚠ This English text is a fan translation of the Chinese text (no official English text yet).' : '') +
      (c.fan === 3 ? '<br>⚠ This English text is a fan translation of the official Indonesian text (no official English text yet).' : '') + '</div>';   // o2.86: TB02-002
  }
  function renderLog(v) {
    const lg = S.logFor(G, v === null ? -1 : v), f = ui.logF, fresh = ui.logPrevN;
    ui.logPrevN = logEnd();
    const fil = [['all', 'All'], ['p0', G.names[0]], ['p1', G.names[1]], ['battle', 'Battle'], ['rush', '★ Rush']];
    const lg0 = $('log'); if (!lg0) return;
    // Riwayat #74: daftar ikut turun ke kejadian terbaru, kecuali pemain sedang menggulir ke atas untuk membaca.
    // o2.92 (riwayat #205): "sedang membaca ke atas" dicatat dari gulir pemain (lg0._away), bukan dihitung ulang dari ukuran kotak.
    // Dulu, bila kotak log memendek (panel keputusan di atasnya membesar), jarak ke bawah > 48 px dan log berhenti ikut turun.
    if (!lg0._stk) {
      lg0._stk = 1; lg0._away = false;
      lg0.addEventListener('scroll', () => { lg0._away = lg0.scrollHeight - lg0.scrollTop - lg0.clientHeight > 48; }, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(() => { if (!lg0._away) lg0.scrollTop = lg0.scrollHeight; }).observe(lg0);
    }
    const top0 = lg0.scrollTop, stick = !lg0.childElementCount || !lg0._away || ui.logStickF !== f || ui.logHid !== false;
    ui.logStickF = f;
    $('logFil').innerHTML = fil.map(([k, l]) => '<span data-logf="' + k + '" class="' + (f === k ? 'on' : '') + '">' + esc(l) + '</span>').join('');
    const BAT = ['attack', 'judge', 'rp', 'battle', 'step', 'retreat', 'timeout'];
    const keep = e => f === 'all' || e.k === 'turn' || (f === 'p0' && e.txt.startsWith(G.names[0])) || (f === 'p1' && e.txt.startsWith(G.names[1])) ||
      (f === 'battle' && BAT.includes(e.k)) || (f === 'rush' && (e.k === 'rp' || e.k === 'over'));
    // o2.29 (keputusan pemilik: gabung Timeline ke Play-by-play, desktop): penanda NEW sejak langkah terakhir Anda, label jenis kejadian,
    // jumlah kejadian baru, dan baris "siapa yang beraksi · batas CALL" (dulu di kaki Timeline).
    const sk = annKey(v); if (ui.seenN[sk] == null) ui.seenN[sk] = logEnd();
    const seen = ui.replay ? Infinity : ui.seenN[sk];
    const nNew = lg.filter(e => e.n >= seen && !TL_SKIP.includes(e.k)).length;
    const lh = $('logHead');
    if (lh) { const wf = waitForText(v), lim = limitsHTML();
      lh.innerHTML = (nNew ? '<div class="lht"><span class="nw">' + nNew + ' new since your last move</span></div>' : '') +
        (wf || lim ? '<div class="lhs">' + wf + ' ' + lim + '</div>' : ''); }
    $('log').innerHTML = lg.filter(keep).slice(-250).map(e => {
      const pcls = povCls(e.txt), isNew = e.n >= seen && !TL_SKIP.includes(e.k);
      const lab = TL_SKIP.includes(e.k) || e.k === 'turn' ? '' : '<i class="lk">' + (TL_LABEL[e.k] || String(e.k).toUpperCase()) + (isNew ? '<em>NEW</em>' : '') + '</i>';
      return '<div class="k-' + e.k + ' ' + pcls + (isNew ? ' nw' : '') + (e.n >= fresh && fresh > 0 ? ' fresh' : '') + '">' + lab + logNamesHTML(esc(e.txt)) + '</div>';
    }).join('');
    lg0.scrollTop = stick ? lg0.scrollHeight : top0;
    if (stick) lg0._away = false;
    ui.logHid = !lg0.clientHeight;                     // lembar Log di HP tertutup: saat dibuka lagi mulai dari kejadian terbaru
  }

  /* ---------- efek suara (permintaan pemilik 6 Nov 2026) ---------- */
  const SND_PRI = ['over', 'rp', 'win', 'lose', 'both', 'timeout', 'ccall', 'attack', 'call', 'prune', 'retreat', 'eff', 'mod', 'deploy', 'move', 'draw', 'turn', 'pass', 'phase'];
  function sndKind(e) {
    switch (e.k) {
      case 'call': return / COUNTER CALL /.test(e.txt) ? 'ccall' : 'call';
      case 'deploy': case 'set': return 'deploy';
      case 'move': case 'swap': case 'arrange': case 'place': case 'attach': return 'move';
      case 'draw': return 'draw';
      case 'attack': return 'attack';
      case 'judge': return /WINS THE FIGHT/.test(e.txt) ? 'win' : /LOSES THE FIGHT/.test(e.txt) ? 'lose' : 'both';
      case 'retreat': case 'discard': case 'callcost': return 'retreat';
      case 'prune': return 'prune';
      case 'rp': return 'rp';
      case 'trig': case 'acti': case 'eff': case 'reveal': case 'flip': case 'manual': return 'eff';
      case 'mod': return 'mod';
      case 'pass': return 'pass';
      case 'turn': return 'turn';
      case 'phase': case 'step': return 'phase';
      case 'timeout': return 'timeout';
      case 'over': return 'over';
    }
    return null;
  }
  function playEvents(v) {
    if (!G) return;
    const from = ui.sndN; ui.sndN = logEnd();
    if (ui.replay || from >= logEnd() || !window.MHRSound) return;
    const kinds = S.logFor(G, v == null ? -1 : v).filter(e => e.n >= from).map(sndKind).filter(Boolean);
    kinds.sort((a, b) => SND_PRI.indexOf(a) - SND_PRI.indexOf(b));
    MHRSound.playSeq(kinds);
  }

  /* ---------- kilasan Rush Point / waktu habis (riwayat #54: semua kotak Continue dihapus) ----------
     Tidak menghentikan permainan: spanduk singkat di tengah papan yang hilang sendiri (±2,4 dtk); rincian di Timeline. */
  // Kilasan hasil pertarungan "kartu vs kartu" (riwayat #57, studi RushDee): hilang sendiri.
  function fightFlash(e, el) {
    let a, d, pa, pd, res;
    let m = e.txt.match(/^(.+?) \((\d+)\) (WINS|LOSES) THE FIGHT against (.+?) \((\d+)\)\.$/);
    if (m) { a = m[1]; pa = m[2]; res = m[3] === 'WINS' ? 'win' : 'lose'; d = m[4]; pd = m[5]; }
    else if ((m = e.txt.match(/^(.+?) and (.+?) both have (\d+) Attack Power: BOTH LOSE\.$/))) { a = m[1]; d = m[2]; pa = pd = m[3]; res = 'both'; }
    else return;
    const ap = G.tp, ia = findCard(a, ap), id = findCard(d, 1 - ap);
    const side = x => (x === ui.bottomP ? 'me' : 'op');
    const one = (iid, nm, pw, p, lost) => '<div class="fc ' + side(p) + (lost ? ' lost' : '') + '">' + (iid ? cardHTML(iid, {}) : '') + '<small>' + esc(nm) + '</small><b>' + pw + '</b></div>';
    const head = res === 'both' ? 'BOTH LOSE' : (res === 'win' ? G.names[ap] : G.names[1 - ap]).toUpperCase() + ' WINS THE FIGHT';
    el.className = 'flash fight ' + (res === 'both' ? 'to' : side(res === 'win' ? ap : 1 - ap));
    el.innerHTML = '<div class="vs">' + one(ia, a, pa, ap, res !== 'win') + '<i>×</i>' + one(id, d, pd, 1 - ap, res !== 'lose') + '</div><b>' + esc(head) + '</b>';
    void el.offsetWidth; el.classList.add('on');
    clearTimeout(ui.flashT); ui.flashT = setTimeout(() => el.classList.remove('on'), 2400);
  }
  /* o2.27: panel "Revealed" — kartu yang diperlihatkan efek (Thunder Caller Thor, Genius Burden Iron Man, Rebirth of Einherjar,
     Gunfire Negotiation) tampil untuk kedua pemain, juga bila tidak ada yang bisa dipilih. Hanya tampilan: tombol Continue
     menutup panel di perangkat ini dan tidak mengirim aksi. Pemain yang sudah melihat kartu itu di jendela pilihan tidak
     ditampilkan panel lagi. */
  function noCardHTML(no) {
    const c = S.card(no); if (!c) return '';
    return '<div class="card" style="cursor:default" title="' + esc(S.nameEn(c)) + '"><div class="ph">' + esc(S.nameEn(c)) + '</div>' + imgTag(no) +
      '<div class="cbar" style="background:' + (COLOR[c.c] || '#888') + '"></div><div class="st"><b>Lv' + c.l + '</b><i>R' + c.r + '</i><span>' + c.p + '</span></div></div>';
  }
  /* o2.44 (laporan #37): di permainan online G.log adalah log yang sudah disaring untuk pemain ini (entri rahasia lawan tidak
     dikirim), jadi panjangnya < nomor entri (e.n). Penanda "sudah dilihat" dulu memakai G.log.length → kilasan RUSH POINT /
     pertarungan terakhir dan bunyi muncul lagi di setiap aksi. Sekarang memakai nomor entri terakhir + 1. */
  function logEnd() { const L = G && G.log; return L && L.length ? (L[L.length - 1].n == null ? L.length : L[L.length - 1].n + 1) : 0; }
  function revealCheck(v) {
    const el = $('reveal'); if (!el) return;
    if (ui.revN == null || ui.replay || ui.revN > logEnd()) { ui.revN = logEnd(); if (ui.replay) el.classList.remove('on'); return; }
    const ev = S.logFor(G, v == null ? -1 : v).filter(e => e.n >= ui.revN && e.k === 'reveal' && e.nos && e.nos.length);
    ui.revN = logEnd();
    if (!ev.length) return;
    const e = ev[ev.length - 1], key = e.nos.join(',');
    if (ui.shownKey === key) { ui.shownKey = null; return; }
    const who = e.pp === ui.bottomP && v !== 'all' ? 'You show' : (G.names[e.pp] || '') + ' shows';
    el.className = 'rvl ' + (e.pp === ui.bottomP ? 'me' : 'op');
    el.innerHTML = '<div class="rvh"><b>REVEALED</b><span>' + esc(who) + (e.src ? ' · ' + esc(e.src) : '') + '</span></div>' +
      '<div class="rvc">' + e.nos.map(noCardHTML).join('') + '</div><div class="small muted rvt">Top ' + e.nos.length + ' card' + (e.nos.length > 1 ? 's' : '') + ' of the Deck. Full details in the Play-by-play.</div>' +
      '<div class="row"><button class="pri sm" data-act="revClose">Continue</button></div>';
    void el.offsetWidth; el.classList.add('on');
  }
  function flashCheck(v) {
    if (ui.flashN == null || ui.replay) { ui.flashN = logEnd(); return; }
    const ev = S.logFor(G, v == null ? -1 : v).filter(e => e.n >= ui.flashN && (e.k === 'rp' || e.k === 'timeout' || e.k === 'timeup' || e.k === 'judge'));
    ui.flashN = logEnd();
    if (!ev.length) return;
    const e = ev[ev.length - 1], el = $('flash'); if (!el) return;
    if (e.k === 'judge') { fightFlash(e, el); return; }
    const p = e.k === 'rp' ? (e.txt.startsWith(G.names[ui.bottomP]) ? ui.bottomP : 1 - ui.bottomP) : null;
    el.className = 'flash ' + (p == null ? 'to' : p === ui.bottomP ? 'me' : 'op');
    el.innerHTML = e.k === 'rp' ? '<b>★ RUSH POINT</b><small>' + esc(G.names[p]) + ' ' + G.P[p].rp + '/9</small>'
      : '<b>' + (e.k === 'timeup' ? 'TIME UP' : 'TIME RAN OUT') + '</b><small>' + esc(e.k === 'timeup' ? 'Match time is up' : 'The simulator acted for the player') + '</small>';
    void el.offsetWidth; el.classList.add('on');
    clearTimeout(ui.flashT); ui.flashT = setTimeout(() => el.classList.remove('on'), 2400);
  }


  /* ---------- panah serangan ---------- */
  function drawArrows() {
    const bd = $('board'); if (!bd) return;
    let from = null, slot = null, side = null;
    if (myTurnPrompt('attack') && ui.atk && ui.tg) { from = ui.atk; slot = ui.tg; side = 'top'; }
    else if (G.bt && G.bt.cur && G.inst[G.bt.cur.a] && G.phase === 'battle') { from = G.bt.cur.a; slot = G.bt.cur.slot; side = (1 - G.tp) === ui.bottomP ? 'bottom' : 'top'; }
    if (!from) return;
    const a = bd.querySelector('.card[data-iid="' + from + '"]'), b = bd.querySelector('.slot[data-slot="' + slot + '"][data-side="' + side + '"]');
    if (!a || !b) return;
    const box = bd.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const x1 = ra.left + ra.width / 2 - box.left, y1 = ra.top + ra.height / 2 - box.top + bd.scrollTop;
    const x2 = rb.left + rb.width / 2 - box.left, y2 = rb.top + rb.height / 2 - box.top + bd.scrollTop;
    // UI v5: panah kuning melengkung (kuning = aksi yang sedang berlangsung).
    const ang = Math.atan2(y2 - y1, x2 - x1), trim = Math.min(rb.height / 2 - 4, 34);
    const ex = x2 - Math.cos(ang) * trim, ey = y2 - Math.sin(ang) * trim, sx = x1 + Math.cos(ang) * 22, sy = y1 + Math.sin(ang) * 22;
    const mx = (sx + ex) / 2 + Math.sin(ang) * 28, my = (sy + ey) / 2 - Math.cos(ang) * 28, a2 = Math.atan2(ey - my, ex - mx);
    const p1 = [ex - Math.cos(a2 - .42) * 13, ey - Math.sin(a2 - .42) * 13], p2 = [ex - Math.cos(a2 + .42) * 13, ey - Math.sin(a2 + .42) * 13];
    bd.insertAdjacentHTML('beforeend', '<svg class="arrow"><path d="M' + sx + ',' + sy + ' Q' + mx + ',' + my + ' ' + ex + ',' + ey + '" fill="none" stroke="#F2B01E" stroke-width="3.5" stroke-dasharray="8 7" stroke-linecap="round"/><polygon points="' + ex + ',' + ey + ' ' + p1.join(',') + ' ' + p2.join(',') + '" fill="#F2B01E"/></svg>');
  }

  /* ---------- jam giliran & respons (keputusan pemilik 6 Nov 2026: jam giliran + respons; waktu habis =
     simulator bertindak, tanpa kalah) ---------- */
  // Riwayat #50: durasi standar (riwayat #39) + pilihan fleksibel untuk latihan (lawan bot / dengan teman). off = tanpa jam.
  // o2.45 (keputusan pemilik 23 Nov 2026, opsi B): Standar 2:30 / 0:45 + cadangan 1:00 per pemain per game (sama dengan sim-server.js).
  const CLOCK = { standard: [150, 45], relaxed: [300, 60], long: [600, 120], off: null };
  const BANK = { standard: 60 };
  const CHOICE_BONUS = 5, TURN_CAP = 180, BATTLE_GRACE = 45, CHOICE_T = ['choose', 'opt', 'order', 'pick'];   // o2.74 (laporan #121), sama dengan server
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.max(0, s) % 60).padStart(2, '0');
  // o2.45 (laporan #50): peringatan jam yang lebih terlihat — kuning ≤30 dtk, merah berdenyut ≤10 dtk, getar sekali di 10 dtk,
  // dan pita besar di bawah layar saat giliran/respons Anda hampir habis atau cadangan waktu sedang dipakai.
  let clkVib = null;
  // o2.67 (laporan #102): pemberitahuan "memakai cadangan waktu" hanya muncul 5 detik saat cadangan mulai dipakai (lalu cukup jam
  // di atas yang berwarna kuning) — dulu tampil terus selama cadangan berjalan dan menutupi papan di HP. Peringatan ≤ 10 detik tetap.
  let bankSince = 0;
  function clkAlert(mine, sec, inBank, kind, key) {
    let el = $('clkWarn');
    if (!(mine && inBank)) bankSince = 0; else if (!bankSince) bankSince = Date.now();
    const bankFresh = !!bankSince && Date.now() - bankSince < 5000;
    const show = mine && ((inBank && (bankFresh || sec <= 10)) || sec <= 10);
    if (!show) { if (el) el.classList.remove('on'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'clkWarn'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.classList.add('on'); el.classList.toggle('bank', !!inBank && sec > 10);
    const id = !!(window.MHRSimI18N && window.MHRSimI18N.lang === 'id');
    el.setAttribute('data-noi18n', '');
    // o2.74 (laporan #121): teks dipersingkat untuk pita satu baris di tepi atas
    el.textContent = inBank && sec > 10 ? (id ? '⏳ Cadangan waktu · sisa ' + mmss(sec) : '⏳ Time bank · ' + mmss(sec) + ' left')
      : '⚠ ' + sec + (id ? ' dtk' : 's') + (inBank ? (id ? ' (cadangan)' : ' (bank)') : '') +
        (kind === 'turn' ? (id ? ' · lalu giliran berakhir otomatis' : ' · then your turn ends') : (id ? ' · lalu jawaban bawaan' : ' · then the default answer'));
    if (sec <= 10 && sec > 0 && clkVib !== key) { clkVib = key; try { if (navigator.vibrate) navigator.vibrate(200); } catch (e) { /* abaikan */ } }
  }
  // O-14 (keputusan pemilik 7 Nov 2026): satu jam pertandingan bersama 30 menit, tanpa batas waktu per giliran/respons.
  // Berjalan terus (juga saat bot berpikir); berhenti hanya saat halaman tersembunyi atau layar serah-terima perangkat.
  // Habis → aksi {t:'timeup'} di mesin: Rush Point terbanyak, lalu sisa Deck terbanyak, lalu jankenpon.
  const MATCH = { match30: 1800 };
  function matchActive() { return !!(G && MATCH[ui.timer] && ui.mleft != null && !ui.sandbox && !ui.replay && !G.result && !G.tu && G.prompt); }
  function matchTick() {
    const now = Date.now(), dt = (now - (ui.mlast || now)) / 1000; ui.mlast = now;
    if (!matchActive()) return;
    if (document.hidden || needHandover() || dt >= 5) return;
    const before = Math.ceil(ui.mleft);
    ui.mleft = Math.max(0, ui.mleft - dt);
    const sec = Math.ceil(ui.mleft);
    if (sec !== before && (sec === 300 || sec === 60 || (sec <= 10 && sec > 0)) && window.MHRSound) MHRSound.play('tick');
    if (ui.mleft <= 0) timeUp();
  }
  function timeUp() {
    if (!G || G.result || G.tu) return;
    clearTimeout(ui.botTimer);
    const r = S.apply(G, { t: 'timeup', min: Math.round(MATCH[ui.timer] / 60) });
    if (!r.ok) return;
    ui.hist.push({ p: G.prompt ? G.prompt.p : 0, auto: true });
    ui.mleft = 0; resetSel(); closePop();
    if (ui.pileOpen) { ui.pileOpen = false; closeOv(); }
    step();
  }
  function clockKind(pr) { return pr.type === 'counter' || pr.type === 'mulligan' || pr.p !== G.tp ? 'resp' : 'turn'; }
  function clockActive() {
    return !!(G && CLOCK[ui.timer] && !ui.sandbox && !ui.replay && !G.result && G.prompt && ui.ctrl[G.prompt.p] === 'human');
  }
  function clockPaused() {
    return needHandover() || document.hidden || (ui.pileOpen && G.siaga && $('ov').classList.contains('on') && /Siaga/.test($('ovBody').textContent));
  }
  function clockSync() {
    if (!clockActive()) return null;
    const pr = G.prompt, pre = CLOCK[ui.timer];
    if (!ui.clk) ui.clk = { turnKey: null, turnLeft: 0, respKey: null, respLeft: 0, last: Date.now(), hurry: null, warnS: null, bank: BANK[ui.timer] ? [BANK[ui.timer], BANK[ui.timer]] : null };
    const c = ui.clk, tk = G.turn + ':' + G.tp, rk = G.actions.length + ':' + pr.type + ':' + pr.p;
    if (c.turnKey !== tk) { c.turnKey = tk; c.turnLeft = pre[0]; }
    if (c.respKey !== rk) { c.respKey = rk; c.respLeft = pr.type === 'mulligan' ? pre[1] * 2 : pre[1]; }
    return c;
  }
  function tickClock() {
    if (net.on) { updateClockView(); return; }
    if (MATCH[ui.timer]) { matchTick(); updateClockView(); return; }
    const c = clockSync();
    if (!c) { if (ui.clk) ui.clk.last = Date.now(); updateClockView(); return; }
    const now = Date.now(), dt = (now - c.last) / 1000; c.last = now;
    if (!clockPaused() && dt < 5) {
      const kind = clockKind(G.prompt), key = kind === 'turn' ? 'turnLeft' : 'respLeft', bp = G.prompt.p;
      // o2.45: jam utama dulu, lalu cadangan waktu pemain itu; timeout baru setelah keduanya habis.
      if (c[key] > 0) c[key] -= dt; else if (c.bank && c.bank[bp] > 0) c.bank[bp] -= dt;
      if (c[key] < 0) { if (c.bank && c.bank[bp] > 0) c.bank[bp] += c[key]; c[key] = 0; }
      const left = c[key] > 0 ? c[key] : (c.bank ? c.bank[bp] : 0);
      const sec = Math.ceil(left);
      if (sec <= 10 && sec > 0 && c.warnS !== sec) { c.warnS = sec; if (window.MHRSound) MHRSound.play('tick'); }
      if (left <= 0) { if (c.bank) c.bank[bp] = Math.max(0, c.bank[bp]); timeoutNow(kind); return; }
    }
    updateClockView();
  }
  function updateClockView() {
    const el = $('clock'), bar = $('clockBar'); if (!el) return;
    clkAlert(false);
    if (net.on) { netClockView(el, bar); return; }
    if (G && MATCH[ui.timer] && !ui.sandbox && !ui.replay) {
      const total = MATCH[ui.timer], left = Math.max(0, ui.mleft || 0), sec = Math.ceil(left);
      const paused = !G.result && !G.tu && (document.hidden || needHandover());
      el.textContent = G.result && !G.result.time ? '' : G.tu ? '⏱ Time up' + (G.prompt && G.prompt.type === 'rps' ? ' · rock-paper-scissors' : '') :
        (paused ? '⏸ ' : '⏱ ') + 'Match ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + (paused ? ' · paused' : '');
      el.className = (sec <= 300 ? ' warn' : '') + (paused || G.result ? ' paused' : '');
      bar.className = paused ? 'paused' : '';
      bar.style.width = Math.max(0, Math.min(100, left / total * 100)) + '%';
      ring(G.prompt && !G.result ? G.prompt.p : null, null, false);
      return;
    }
    const c = clockActive() ? clockSync() : null;
    if (!c) {
      ring(G && G.prompt && !G.result ? G.prompt.p : null, null, false);
      el.className = 'paused'; bar.style.width = '0';
      el.textContent = !G || G.result ? '' : ui.sandbox ? 'Sandbox · no clock' : ui.replay ? 'Replay' : G.prompt && ui.ctrl[G.prompt.p] === 'bot' ? 'Bot is acting' : !CLOCK[ui.timer] ? 'No clock' : '';
      return;
    }
    const kind = clockKind(G.prompt), bp = G.prompt.p, main = Math.max(0, kind === 'turn' ? c.turnLeft : c.respLeft);
    const inBank = main <= 0 && !!c.bank && c.bank[bp] > 0;
    const left = main > 0 ? main : inBank ? c.bank[bp] : 0, sec = Math.ceil(left);
    const pre = CLOCK[ui.timer] || CLOCK.standard;
    const total = inBank ? (BANK[ui.timer] || 60) : kind === 'turn' ? pre[0] : (G.prompt.type === 'mulligan' ? pre[1] * 2 : pre[1]);
    const paused = clockPaused();
    el.textContent = (paused ? '⏸ ' : inBank ? '⏳ ' : '⏱ ') + mmss(sec) + (inBank ? ' bank' : '') + (narrow() ? '' : ' · ' + G.names[bp] + (kind === 'turn' ? '\'s turn' : ' responding')) + (paused ? ' · paused' : '');
    el.className = (kind === 'resp' ? 'resp' : '') + (sec <= 10 ? ' warn' : sec <= 30 || inBank ? ' low' : '') + (inBank ? ' bank' : '') + (paused ? ' paused' : '');
    bar.className = (kind === 'resp' ? 'resp' : '') + (inBank ? ' bank' : '') + (paused ? ' paused' : '');
    bar.style.width = Math.max(0, Math.min(100, left / total * 100)) + '%';
    ring(bp, left / total, kind === 'resp');
    clkAlert(!paused && ui.ctrl[bp] === 'human', sec, inBank, kind, 'o' + bp + ':' + G.actions.length + ':' + kind + (inBank ? 'b' : ''));
  }
  // Cincin jam di avatar pemain yang sedang bertindak (Alternatif A). frac null = tanpa jam (cincin penuh).
  function ring(p, frac, resp) {
    document.querySelectorAll('.plate .avw').forEach(w => {
      const on = p != null && +w.dataset.p === p;
      w.style.setProperty('--pct', on && frac != null ? Math.max(0, Math.min(100, frac * 100)).toFixed(1) : 100);
      w.classList.toggle('run', on); w.classList.toggle('resp', on && !!resp);
    });
  }
  function defaultAction() {
    const pr = G.prompt; if (!pr) return null;
    switch (pr.type) {
      case 'main': return { t: 'endAction' };
      case 'arrange': return { t: 'arrange', map: null };
      case 'attack': { const a = S.attackersNow(G)[0]; return a ? { t: 'noAttack', a } : null; }
      case 'counter': return { t: 'pass' };
      case 'opt': return { t: 'opt', yes: false };
      case 'mulligan': return { t: 'mulligan', cards: [] };
    }
    const L = S.legalActions(G, { limit: 20 });
    return L && L.length ? L[0] : null;
  }
  function timeoutNow(kind) {
    if (!G || !G.prompt) return;
    const p = G.prompt.p;
    const r = S.apply(G, { t: 'timeout', p, kind });
    if (!r.ok) return;
    ui.hist.push({ p, auto: true });
    if (kind === 'turn') { ui.clk.hurry = G.turn; ui.clk.hurryPh = G.phase === 'action' ? 'action' : null; }
    resetSel(); closePop();
    if (ui.pileOpen) { ui.pileOpen = false; closeOv(); }
    const a = defaultAction();
    if (a) act(Object.assign({}, a, { auto: 1 }), true); else render();
  }

  /* ---------- drag & drop (permintaan pemilik 6 Nov 2026): klik/tap lalu tahan, seret ke BATTLE/BASE ---------- */
  function dragSpec(iid) {
    if (!G || !G.prompt || ui.replay || !G.inst[iid]) return null;
    const pr = G.prompt, L = S.locate(G, iid);
    if (!L || L.p !== pr.p || !myTurnPrompt()) return null;
    const lv = S.getLv(G, iid), slots = [], spec = { iid, slots, base: false, side: 'bottom' };
    const callOk = (t, to) => lv >= 4 ? S.costOptions(G, pr.p, lv).some(cost => !S.check(G, { t, c: iid, to, cost })) : !S.check(G, { t, c: iid, to, cost: [] });
    if (pr.type === 'main' && !ui.mode) {
      if (L.zone === 'hand') {
        spec.kind = 'call';
        S.SLOTS.forEach(s => { if (callOk('call', s)) slots.push(s); });
        spec.base = callOk('call', 'BASE') || !deployReason(iid);
      } else if (L.zone === 'bat') { spec.kind = 'move'; spec.base = !S.check(G, { t: 'bbmove', c: iid, to: 'BASE' }); }
      else if (L.zone === 'base') { spec.kind = 'move'; S.SLOTS.forEach(s => { if (!S.check(G, { t: 'bbmove', c: iid, to: s })) slots.push(s); }); }
    } else if (pr.type === 'counter' && !ui.mode && L.zone === 'hand' && !G.vanilla && S.hasCounterAbility(G, iid) && !ccallReason(iid)) {
      spec.kind = 'ccall';
      S.SLOTS.forEach(s => { if (callOk('ccall', s)) slots.push(s); });
      spec.base = callOk('ccall', 'BASE');
    } else if (pr.type === 'arrange' && L.zone === 'bat') {
      // Reposition: posisi yang tampil = susunan sementara (ui.arr) bila sudah ada pertukaran sebelumnya.
      const cur = ui.arr || G.P[pr.p].bat, from = S.SLOTS.find(s => cur[s] === iid);
      if (from) { spec.kind = 'arr'; spec.from = from; S.SLOTS.forEach(s => { if (s !== from) slots.push(s); }); }
    } else if (pr.type === 'attack' && S.attackersNow(G).includes(iid)) {
      spec.kind = 'atk'; spec.side = 'top'; S.targetsFor(G, iid).forEach(t => slots.push(t.slot));
    }
    return spec.kind && (slots.length || spec.base) ? spec : null;
  }
  const CARD_SEL = '#board .card[data-iid],#handRow .card[data-iid],.plate .card[data-iid],#baseRow .card[data-iid]';
  // o2.37 (feedback pemain): kartu di RETREAT / VOID bisa diketuk untuk melihat detailnya (lapisan di atas jendela tumpukan)
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-cn]'), z = n ? null : e.target.closest('[data-zoom]');
    if (n ? !S.card(n.dataset.cn) : (!z || !G || !G.inst[z.dataset.zoom])) return;
    e.stopPropagation();
    const el = document.createElement('div'); el.className = 'czoom';
    el.innerHTML = '<div class="czin">' + (n ? cardNoHTML(n.dataset.cn) : infoHTML(z.dataset.zoom, false)) + '<div class="row"><button class="pri" data-czclose>Close</button></div></div>';
    el.addEventListener('click', ev => { if (ev.target === el || ev.target.closest('[data-czclose]')) el.remove(); });
    document.body.appendChild(el);
    if (window.MHRSimI18N) window.MHRSimI18N.apply();
  }, true);
  function initDrag() {
    document.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !G) return;
      const c = e.target.closest(CARD_SEL);
      if (!c) return;
      const spec = dragSpec(c.dataset.iid);
      if (!spec) return;
      const d = ui.drag = { spec, el: c, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', started: false, over: null };
      d.timer = setTimeout(() => { if (ui.drag === d && !d.started) startDrag(d, d.x, d.y); }, d.touch ? 260 : 200);
    });
    document.addEventListener('pointermove', e => {
      const d = ui.drag; if (!d) return;
      const dist = Math.hypot(e.clientX - d.x, e.clientY - d.y);
      if (!d.started) {
        // Laporan #2 (13 Nov 2026): di HP, kartu di papan (Reposition / serangan / pindah) langsung bisa diseret tanpa tahan lama;
        // papan HP tidak bisa digulir (satu layar), jadi gerakan jari di atas kartu papan selalu berarti seret.
        if (d.touch && dist > 10) {
          // o2.37: dari HAND (kipas, tidak bergulir) gerakan ke atas langsung men-drag kartu; geser ke samping dibiarkan.
          const up = d.el.closest('#handRow') && (d.y - e.clientY) > Math.abs(e.clientX - d.x) * 0.8;
          if ((narrow() && d.el.closest('#board,#baseRow') && d.spec.kind !== 'call') || up) startDrag(d, e.clientX, e.clientY); else { clearTimeout(d.timer); ui.drag = null; return; }
        }
        else if (d.touch) return;
        if (!d.touch && dist > 6) startDrag(d, e.clientX, e.clientY); else return;
      }
      e.preventDefault();
      moveDrag(d, e.clientX, e.clientY);
    });
    const end = e => {
      const d = ui.drag; if (!d) return;
      clearTimeout(d.timer); ui.drag = null;
      if (!d.started) return;
      ui.justDragged = Date.now();
      const g = $('dragGhost'); if (g) g.remove();
      document.querySelectorAll('.drop,.drag-src').forEach(x => x.classList.remove('drop', 'over', 'drag-src'));
      if (e.type === 'pointerup' && d.over) doDrop(d.spec, d.over);
    };
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('touchmove', e => { if (ui.drag && ui.drag.started) e.preventDefault(); }, { passive: false });
    document.addEventListener('contextmenu', e => { if (e.target.closest(CARD_SEL)) e.preventDefault(); });
    // Gambar kartu jangan memulai drag bawaan browser (memicu pointercancel).
    document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest(CARD_SEL)) e.preventDefault(); });
  }
  function startDrag(d, x, y) {
    d.started = true; closePop();
    const g = d.el.cloneNode(true); g.id = 'dragGhost'; g.classList.remove('sel', 'can');
    g.style.width = d.el.offsetWidth + 'px'; g.style.height = d.el.offsetHeight + 'px';
    document.body.appendChild(g);
    d.el.classList.add('drag-src');
    const sp = d.spec;
    sp.slots.forEach(s => { const el = document.querySelector('#board .slot[data-slot="' + s + '"][data-side="' + sp.side + '"]'); if (el) el.classList.add('drop'); });
    if (sp.base) { const b = document.querySelector('.basebox[data-own="1"]'); if (b) b.classList.add('drop'); }
    if (navigator.vibrate && d.touch) { try { navigator.vibrate(15); } catch (er) { /* abaikan */ } }
    if (window.MHRSound) MHRSound.play('ui');
    moveDrag(d, x, y);
  }
  function moveDrag(d, x, y) {
    const g = $('dragGhost'); if (g) { g.style.left = x + 'px'; g.style.top = y + 'px'; }
    const el = document.elementFromPoint(x, y);
    let over = null;
    const sl = el && el.closest('.slot.drop[data-slot]:not([data-slot=BASE])');
    if (sl) over = { slot: sl.dataset.slot, el: sl };
    else { const b = el && el.closest('.basebox.drop'); if (b) over = { slot: 'BASE', el: b }; }
    if ((d.over && d.over.el) !== (over && over.el)) {
      if (d.over) d.over.el.classList.remove('over');
      if (over) over.el.classList.add('over');
    }
    d.over = over;
  }
  function doDrop(sp, over) {
    const iid = sp.iid, dest = over.slot, keepArr = ui.arr;
    resetSel();
    if (sp.kind === 'arr') ui.arr = keepArr;          // susunan Reposition yang sudah ada jangan hilang
    switch (sp.kind) {
      case 'call': case 'ccall': {
        if (dest === 'BASE' && sp.kind === 'call') {
          const canCall = S.getLv(G, iid) >= 4 ? S.costOptions(G, G.prompt.p, S.getLv(G, iid)).some(cost => !S.check(G, { t: 'call', c: iid, to: 'BASE', cost })) : !S.check(G, { t: 'call', c: iid, to: 'BASE', cost: [] });
          const canDep = !deployReason(iid);
          if (canCall && canDep) { ui.sel = iid; ui.mode = 'drop-base'; render(); return; }
          if (canDep) { act({ t: 'deploy', c: iid }); return; }
        }
        if (S.getLv(G, iid) >= 4) { ui.sel = iid; ui.callType = sp.kind; ui.cost = []; ui.mode = 'call-cost'; ui.dropDest = dest; render(); return; }
        callAct({ t: sp.kind, c: iid, to: dest, cost: [] }); return;
      }
      case 'move': act({ t: 'bbmove', c: iid, to: dest }); return;
      case 'arr': {
        if (dest === 'BASE') return;
        const arr = Object.assign({}, ui.arr || G.P[G.prompt.p].bat), from = sp.from;
        const x = arr[from]; arr[from] = arr[dest]; arr[dest] = x;
        ui.arr = arr; ui.arrPick = null;
        if (window.MHRSound) MHRSound.play('move');
        render(); return;
      }
      case 'atk': ui.atk = iid; ui.tg = dest; render(); return;
    }
  }

  // Kait untuk uji otomatis Claude (Playwright). Hanya membaca status.
  window.MHRSimUI = { state: () => G, ui: () => ui, startSandbox, startLesson, resumeGame, timeoutNow, attackPlan: a => attackPlan(a), render: () => render(),
    // Riwayat #50 (mode, simpan otomatis, riwayat offline)
    launch, deckFrom, resumeSaved, savedGame, clearSaved, history, histDel, histSet, toMenu, CLOCK, MATCH, timeUp, act: a => act(a),
    online: { enter: netEnter, state: netState, error: netError, undoAsk: netUndoAsk, undoResult: netUndoResult, saved: netSaved, active: () => net.on, seat: () => net.seat, last: () => net.last },
    replayCode: code => { const o = S.parseLog(code); if (!o) return false; track('sim_replay'); readSetupSafe(o); ui.replay = { o, n: 0, max: (o.a || []).length }; G = S.replay(o, 0); ui.hist = []; begin(); replayTo(ui.replay.max); return true; } };
  function readSetupSafe(o) { ui.ctrl = ['human', 'human']; ui.sandbox = !!o.q; ui.timer = 'off'; }
  boot();
})();
