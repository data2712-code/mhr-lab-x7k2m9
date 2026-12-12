/* ===================================================================
   MHR BATTLE SIM — RESOLVER EB02 + PB03 (sim-cards-pb03.js)      v0.14 · riwayat #210 · o2.97 · mesin 0.14.26
   ===================================================================
   EB02-001…006 dan PB03-001…014 (20 kartu). Dibuat dari e_en di cards.js situs (v8.39-pb03). SEMUA kartu fan:2 = terjemahan
   penggemar dari poster China, BELUM RESMI: cek ulang resolver bila teks resmi terbit (catatan cards.js: EB02-006 kata
   【Machine】 dan subjek AUTO-nya, EB02-005 "prune", EB02-004 angka Power-2000, label UNIQUE dibaca dari ikon).
   Format sama dengan sim-cards-bp02.js. Tidak bergantung pada berkas resolver lain (urutan muat bebas sesudah sim.js).

   Hook mesin baru (sim.js 0.14.26): def.muteOwn(A, src, tgt) — dipakai EB02-006 (lostEffects → mutedOwn).

   BACAAN CLAUDE (RS-104, belum ruling pemilik; pertanyaan K-58…K-66 di pertanyaan-konfirmasi-ruling.md bagian R):
     EB02-001  "show 1 card": boleh kartu apa pun di HAND. Bila [Avengers]: taruh ke BASE (terbuka) bila bisa, lalu kartu ini Retreat —
               Retreat tetap terjadi walau BASE penuh / UNIQUE menghalangi penempatan (keduanya akibat dari "if you do and ...") [K-58].
     EB02-002  Membuang kartu ini selalu boleh (RS-022). Karakter 【Web】 dipilih SESUDAH membuang, jadi kartu ini sendiri boleh dipilih
               (sama dengan BP02-073). "1 character on the field" = Karakter siapa pun (milik Anda atau lawan), seperti BP02-034.
               "Lv1 in BASE" = Karakter terbuka di BASE Anda dengan Lv saat ini 1 (kartu tertutup tidak punya Lv, RS-049).
     EB02-003  BATTLE-BASE MOVE lewat aksi maupun efek (RS-054). Wajib Retreat; Karakter 【Human】 dipilih sesudahnya, kartu ini sendiri
               boleh dipilih (sudah di RETREAT).
     EB02-004  TRIG【HAND】 hanya bila FRONT Anda kosong (Weakness FRONT diserang), seperti RS-102. "placed onto the field" = masuk FIELD
               dengan cara apa pun (CALL, ditaruh, ditukar, dipasang), sama dengan BP02-096.
     EB02-005  Pola BP02-041 (RS-094 Q2): di BASE lawan dikendalikan lawan, "you/your" = pengendali. "6 or more cards in HAND" dihitung
               SESUDAH membuang. Prune min(3, isi RETREAT) Karakter pilihan lawan pengendali [K-59].
     EB02-006  "All your characters ... on the field" = Karakter terbuka di BATTLE/BASE yang dikendalikan pemain yang sama (kartu
               terpasang bukan Karakter). UNIQUE tetap (tidak bisa hilang). ACTI: membuang tetap boleh walau tidak ada Karakter
               【Machine】 di RETREAT (RS-022); Karakter dipilih sesudah membuang (kartu yang dibuang boleh dipilih) [K-60].
     PB03-001  Pola BP02-041: "your" = pengendali (pemain yang BASE-nya ditempati). TRIG juga berlaku bila Red Goblin masuk FIELD
               sendiri (CALL dll.). "total Lv" = Lv saat ini Karakter terbuka di BASE (termasuk Red Goblin).
     PB03-002  Membuang selalu boleh (RS-022); Karakter 【Buster】 dipilih sesudah membuang.
     PB03-003  "opponent's cards ... on the field" = kartu terbuka di FIELD lawan termasuk kartu terpasang (RS-049); "an ACTI effect" =
               teks kartu memuat ACTI (COUNTER·ACTI juga) dan kartu itu tidak sedang kehilangan efek. "character whose owner is you"
               = Karakter terbuka (BATTLE/BASE, bukan kartu terpasang) milik Anda di FIELD lawan, wajib bila ada. Kartu ini Retreat
               walau tidak ada Karakter yang bisa dikembalikan [K-61].
     PB03-005  "different name" = nama karakter tanpa 「judul」 (pola TB03-011, RS-095). Karakter siapa pun di FIELD (BATTLE/BASE).
     PB03-006  Pola BP02-034 (RS-093): "your opponent" = lawan dari pengendali Ghost (terpasang di Karakter lawan → pemilik Ghost).
     PB03-008  "discarded by you" = dibuang dari HAND oleh efek yang diselesaikan pemilik kartu ini (termasuk biaya efek). Buang karena
               batas HAND 9 di End Phase tidak dihitung (mesin tidak memancarkan event untuk itu, sama seperti BP02-038) [K-62].
     PB03-011  "place it onto your BATTLE": hanya ke area BATTLE kosong; tidak ada area / UNIQUE → kartu tetap di atas Deck. "Lv4 or
               above" = Lv saat ini setelah ditaruh [K-63].
     PB03-012  "Weakness" = area BATTLE Anda yang kosong (CR 301.20). Lv-1 untuk Karakter siapa pun di FIELD.
     PB03-013  X = Lv TERCETAK Karakter yang di-Retreat + 1 (RS-087); Karakter di HAND dengan Lv tercetak tepat X.
     PB03-014  "When this card battles" = saat kartu ini menyerang ATAU menjadi Attack Target (event ATTACK) [K-64].
   =================================================================== */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const S = isNode ? require('./sim.js') : root.MHRSim;

  const traits = (A, i) => A.trait(i).split('/').map(x => x.trim());
  const hasTrait = (A, i, t) => traits(A, i).includes(t);
  const charName = (A, i) => A.name(i).replace(/^「[^」]*」\s*/, '');
  const nameHas = (A, i, n) => charName(A, i).includes(n);
  const ev = A => (A.job && A.job.ev) || {};
  const slotOpts = (A, spots) => spots.map(v => ({ v, label: A.spotLabel(v) }));
  const askSpot = (A, key, i, spots) => A.pick(key, 'Choose where to place ' + A.name(i), slotOpts(A, spots));
  const oppBattle = A => A.battleChars(A.opp(A.p));
  const enterSelf = (e, self) => e.k === 'ENTER' && e.c === self;
  const bbmSelf = (e, self) => e.k === 'BBMOVE' && e.c === self;
  const inBat = (A, i) => { const L = A.loc(i); return !!L && L.zone === 'bat'; };
  const baseChars = (A, p) => A.chars(p).filter(i => A.loc(i).zone === 'base');
  const upCards = (A, p) => A.chars(p).reduce((a, h) => a.concat([h], A.attached(h).filter(x => !A.isFd(x))), []);
  const isMachine = (A, i) => hasTrait(A, i, 'Machine');
  const isHuman = (A, i) => hasTrait(A, i, 'Human');
  const isMutant = (A, i) => hasTrait(A, i, 'Mutant');
  const isBOC = (A, i) => hasTrait(A, i, 'Black Order') || hasTrait(A, i, 'The Cabal');
  const hasActi = (A, i) => /ACTI/.test(A.text(i)) && !A.lost(i);

  const DEFS = {
    /* ============================ EB02 ============================ */
    /* 「Reassemble」Black Widow */
    'EB02-001': {
      acti: [{
        id: 'reassemble', zone: 'FIELD', once: true, label: 'Reassemble: show 1 card in your HAND; if it is [Avengers], place it into your BASE and retreat this card',
        can: A => A.hand(A.p).length > 0,
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 card in your HAND to show (if it is [Avengers], it is placed into your BASE and this card retreats)', from: A.hand(A.p), prefer: 'high' });
          if (!s.length) return;
          A.reveal(s[0]);
          if (!hasTrait(A, s[0], 'Avengers')) { A.log('Reassemble: the shown card is not [Avengers], so nothing else happens.'); return; }
          if (A.zone(s[0]) === 'HAND' && A.baseRoom(A.p) > 0) A.place(s[0], 'BASE', 'Reassemble');
          else A.log('Reassemble: your BASE is full, so the shown card stays in your HAND.');
          if (A.loc(A.self) && ['BATTLE', 'BASE', 'ATTACHED'].includes(A.zone(A.self))) A.retreat(A.self, 'Reassemble');
        }
      }]
    },
    /* 「Swift Web」Spider-Man */
    'EB02-002': {
      acti: [{
        id: 'swift', zone: 'HAND', counter: true, label: 'Swift Web: discard this card (with no Lv1 Character in your BASE, attach 1 of your [Web] Characters from RETREAT or VOID to 1 Character on the field)',
        can: () => true,
        run: A => {
          if (A.discard(A.self, 'Swift Web') === false) return;
          if (baseChars(A, A.p).some(i => A.lv(i) === 1)) { A.log('Swift Web: you have a Lv1 Character in your BASE, so nothing else happens.'); return; }
          A.job.step2 = true;
        },
        after: A => {
          const cand = A.ret(A.p).concat(A.voidOf(A.p)).filter(i => hasTrait(A, i, 'Web'));
          const hosts = A.allChars();
          if (!cand.length || !hosts.length) { A.log('Swift Web: no [Web] Character in your RETREAT or VOID, or no Character on the field.'); return; }
          const c = A.ask('c', { text: 'Choose 1 of your [Web] Characters in RETREAT or VOID to attach', from: cand, prefer: 'high' });
          const h = A.ask('h', { text: "Choose 1 Character on the field (yours or your opponent's) to attach it to", from: hosts, prefer: 'high' });
          if (c.length && h.length) A.attach(c[0], h[0]);
        }
      }]
    },
    /* 「Battlefield Rescue」Winter Soldier */
    'EB02-003': {
      trig: [{
        id: 'bbm', zone: 'FIELD', label: 'Battlefield Rescue',
        when: bbmSelf,
        run: A => { if (A.loc(A.self) && A.retreat(A.self, 'Battlefield Rescue') !== false && A.zone(A.self) === 'RETREAT') A.job.step2 = true; },
        after: A => {
          const cand = A.ret(A.p).filter(i => isHuman(A, i) && A.canPlace(i, A.p));
          if (!cand.length) return;
          const c = A.ask('c', { text: 'You may place 1 of your [Human] Characters from RETREAT onto your FIELD (choose none to skip)', from: cand, min: 0, max: 1, prefer: 'high' });
          const to = c.length ? askSpot(A, 'to', c[0], A.spots(A.p)) : null;
          if (c.length && to) A.place(c[0], to, 'Battlefield Rescue');
        }
      }]
    },
    /* 「Storm Descends」Mighty Thor */
    'EB02-004': {
      trig: [{
        id: 'hand', zone: 'HAND', optional: true, label: 'Storm Descends',
        text: 'Storm Descends: your FRONT is attacked. Place this card from your HAND into your FRONT?',
        when: (e, self, A) => e.k === 'ATTACK' && A.ctrl(e.a) === A.opp(A.p) && e.slot === 'F',
        can: A => A.zone(A.self) === 'HAND' && !A.at(A.p, 'F') && A.canPlace(A.self, A.p),
        run: A => { if (!A.at(A.p, 'F')) A.place(A.self, 'F', 'Storm Descends'); }
      }, {
        id: 'enter', zone: 'FIELD', optional: true, label: 'Storm Descends',
        text: "Storm Descends: discard 1 card from your HAND (1 of your opponent's Characters in BATTLE gets Power-2000 this turn)?",
        when: enterSelf,
        can: A => A.hand(A.p).length > 0,
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 card in your HAND to discard', from: A.hand(A.p), prefer: 'low' });
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-2000 this turn)", from: oppBattle(A), prefer: 'high' });
          if (!d.length || A.discard(d[0], 'Storm Descends') === false) return;
          t.forEach(i => { if (A.loc(i)) A.mod(i, 'p', -2000, 'Storm Descends'); });
        }
      }]
    },
    /* 「Annihilation Storm」Sentry — UNIQUE; pola BP02-041 (A.p = pengendali). */
    'EB02-005': {
      unique: true,
      acti: [{
        id: 'storm', zone: 'HAND', counter: true, label: "Annihilation Storm: place this card from your HAND into your opponent's BASE",
        can: A => { const op = A.opp(A.p); return A.setCount(op) === 0 && A.baseRoom(op) > 0 && A.canPlace(A.self, op); },
        why: A => 'your opponent must have 0 Face-Down Cards in BASE and room in BASE (and no card with the same name on their FIELD).',
        run: A => { A.placeOnto(A.self, 'BASE', A.opp(A.p), 'Annihilation Storm'); }
      }],
      trig: [{
        id: 'start', zone: 'FIELD', label: 'Annihilation Storm',
        when: (e, self, A) => e.k === 'TURN_START' && e.p === A.opp(A.p),
        can: A => A.hand(A.p).length > 0,
        run: A => {
          const h = A.hand(A.p);
          if (!h.length) return;
          const c = h[A.rand(h.length)];
          if (A.discard(c, 'Annihilation Storm, at random') === false) return;
          if (A.handCount(A.p) >= 6 && A.ret(A.p).length) A.job.step2 = true;
        },
        after: A => {
          const r = A.ret(A.p), n = Math.min(3, r.length);
          const c = A.ask('c', { text: 'Annihilation Storm: choose ' + n + " of your opponent's Characters in their RETREAT to prune", from: r, min: n, max: n, p: A.opp(A.p), prefer: 'high' });
          c.forEach(i => A.prune(i, 'Annihilation Storm'));
        }
      }]
    },
    /* 「Curse of Wisdom」Bruce Banner — UNIQUE; Karakter [Machine] Anda di FIELD kehilangan efek (hook def.muteOwn). */
    'EB02-006': {
      unique: true,
      muteOwn: (A, src, tgt) => isMachine(A, tgt),
      acti: [{
        id: 'curse', zone: 'FIELD', counter: true, once: true, label: 'Curse of Wisdom: discard 1 card from your HAND, then place 1 [Machine] Character from your RETREAT onto your FIELD (needs another Hulk Character on your FIELD)',
        can: A => A.chars(A.p).some(i => i !== A.self && nameHas(A, i, 'Hulk')) && A.hand(A.p).length > 0,
        why: A => 'you need another Character with Hulk in its name on your FIELD and 1 card in your HAND.',
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 card in your HAND to discard', from: A.hand(A.p), prefer: 'low' });
          if (d.length && A.discard(d[0], 'Curse of Wisdom') !== false) A.job.step2 = true;
        },
        after: A => {
          const cand = A.ret(A.p).filter(i => isMachine(A, i) && A.canPlace(i, A.p));
          if (!cand.length) { A.log('Curse of Wisdom: no [Machine] Character in your RETREAT can be placed.'); return; }
          const c = A.ask('c', { text: 'Choose 1 [Machine] Character in your RETREAT to place onto your FIELD', from: cand, prefer: 'high' });
          const to = c.length ? askSpot(A, 'to', c[0], A.spots(A.p)) : null;
          if (c.length && to) A.place(c[0], to, 'Curse of Wisdom');
        }
      }]
    },

    /* ============================ PB03 ============================ */
    /* 「Hellbound」Red Goblin — pola BP02-041: di BASE lawan, "your" = pengendali. */
    'PB03-001': {
      acti: [{
        id: 'hell', zone: 'HAND', label: "Hellbound: place this card from your HAND into your opponent's BASE",
        can: A => { const op = A.opp(A.p); return A.baseRoom(op) > 0 && A.canPlace(A.self, op); },
        why: A => 'your opponent needs room in BASE.',
        run: A => { A.placeOnto(A.self, 'BASE', A.opp(A.p), 'Hellbound'); }
      }],
      trig: [{
        id: 'enter', zone: 'FIELD', label: 'Hellbound',
        when: enterSelf,
        can: A => baseChars(A, A.p).reduce((s, i) => s + A.lv(i), 0) >= 4 && baseChars(A, A.p).some(i => A.lv(i) >= 4),
        run: A => {
          const t = A.ask('t', { text: "Hellbound: choose 1 of your opponent's Lv4-or-higher Characters in their BASE to retreat", from: baseChars(A, A.p).filter(i => A.lv(i) >= 4), p: A.opp(A.p), prefer: 'high' });
          t.forEach(i => A.retreat(i, 'Hellbound'));
        }
      }]
    },
    /* 「Space Deployment Combat System」Veronica */
    'PB03-002': {
      acti: [{
        id: 'deploy', zone: 'HAND', label: 'Space Deployment: discard this card, then place 1 Character with Buster in its name from your RETREAT onto your FIELD',
        can: () => true,
        run: A => { if (A.discard(A.self, 'Space Deployment Combat System') !== false) A.job.step2 = true; },
        after: A => {
          const cand = A.ret(A.p).filter(i => nameHas(A, i, 'Buster') && A.canPlace(i, A.p));
          if (!cand.length) { A.log('Space Deployment Combat System: no Character with Buster in its name in your RETREAT can be placed.'); return; }
          const c = A.ask('c', { text: 'Choose 1 Character with Buster in its name in your RETREAT to place onto your FIELD', from: cand, prefer: 'high' });
          const to = c.length ? askSpot(A, 'to', c[0], A.spots(A.p)) : null;
          if (c.length && to) A.place(c[0], to, 'Space Deployment Combat System');
        }
      }]
    },
    /* 「American Rescue」U.S. Agent */
    'PB03-003': {
      acti: [{
        id: 'rescue', zone: 'BATTLE', once: true, label: "American Rescue: retreat 1 of your opponent's Lv3-or-lower cards with an ACTI effect, return 1 Character you own from their FIELD to your HAND, then retreat this card",
        can: A => upCards(A, A.opp(A.p)).some(i => A.lv(i) <= 3 && hasActi(A, i)),
        why: A => "your opponent needs a face-up card with Lv3 or lower and an ACTI effect on their FIELD.",
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's cards with Lv3 or lower and an ACTI effect on the field to retreat", from: upCards(A, A.opp(A.p)).filter(i => A.lv(i) <= 3 && hasActi(A, i)), prefer: 'high' });
          if (t.length && A.retreat(t[0], 'American Rescue') !== false) A.job.step2 = true;
        },
        after: A => {
          const mine = A.chars(A.opp(A.p)).filter(i => A.owner(i) === A.p);
          const r = mine.length ? A.ask('r', { text: "Choose 1 Character you own on your opponent's FIELD to return to your HAND", from: mine, prefer: 'high' }) : [];
          r.forEach(i => A.toHand(i, 'American Rescue'));
          if (!mine.length) A.log('American Rescue: you own no Character on your opponent\'s FIELD.');
          if (A.loc(A.self) && A.zone(A.self) === 'BATTLE') A.retreat(A.self, 'American Rescue');
        }
      }]
    },
    /* 「Mechanical Frenzy」Ultron — UNIQUE */
    'PB03-004': {
      unique: true,
      acti: [{
        id: 'frenzy', zone: 'FIELD', once: true, label: 'Mechanical Frenzy: attach 1 of your Lv1 [Machine] Characters from RETREAT to this card',
        can: A => !A.host(A.self) && A.ret(A.p).some(i => A.origLv(i) === 1 && isMachine(A, i)),
        why: A => 'you need a Lv1 [Machine] Character in your RETREAT (and this card must not be attached to another card).',
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Lv1 [Machine] Characters in RETREAT to attach to this card', from: A.ret(A.p).filter(i => A.origLv(i) === 1 && isMachine(A, i)), prefer: 'high' });
          if (c.length && A.loc(A.self)) A.attach(c[0], A.self);
        }
      }]
    },
    /* 「Perfect Disguise」Mystique */
    'PB03-005': {
      acti: [{
        id: 'disguise', zone: 'BATTLE', counter: true, once: true, label: "Perfect Disguise: this card's Power becomes X this turn (X = Power of 1 Lv4-or-lower Character with a different name on the field)",
        can: A => A.allChars().some(i => i !== A.self && A.lv(i) <= 4 && charName(A, i) !== charName(A, A.self)),
        run: A => {
          const t = A.ask('t', { text: "Choose 1 Character with Lv4 or lower and a different name on the field (this card's Power becomes its Power)", from: A.allChars().filter(i => i !== A.self && A.lv(i) <= 4 && charName(A, i) !== charName(A, A.self)), prefer: 'high' });
          if (!t.length || !inBat(A, A.self)) return;
          A.setStat(A.self, 'p', A.pw(t[0]), 'Perfect Disguise');
        }
      }]
    },
    /* 「Phase Ambush」Ghost — pola BP02-034: "your opponent" = lawan pengendali Ghost. */
    'PB03-006': {
      acti: [{
        id: 'ambush', zone: 'HAND', label: "Phase Ambush: attach this card to 1 of your opponent's [Human] Characters",
        can: A => A.chars(A.opp(A.p)).some(i => isHuman(A, i)),
        run: A => {
          const h = A.ask('h', { text: "Choose 1 of your opponent's [Human] Characters on the field to attach this card to", from: A.chars(A.opp(A.p)).filter(i => isHuman(A, i)), prefer: 'high' });
          if (h.length) A.attach(A.self, h[0]);
        }
      }],
      trig: [{
        id: 'atk', zone: 'FIELD', label: 'Phase Ambush',
        when: (e, self, A) => e.k === 'ATTACK' && !!A.host(self) && A.ctrl(e.a) === A.opp(A.p),
        can: A => !!A.host(A.self),
        run: A => { const h = A.host(A.self); if (h && A.loc(h)) A.mod(h, 'p', -1000, 'Phase Ambush'); }
      }]
    },
    /* 「War Blessing」New Valkyrie */
    'PB03-007': {
      acti: [{
        id: 'blessing', zone: 'BATTLE', counter: true, once: true, label: 'War Blessing: show 1 card in your HAND; if it is [Asgard], 1 of your Characters in BATTLE gets Power+1500 this turn',
        can: A => A.hand(A.p).length > 0 && A.battleChars(A.p).length > 0,
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 card in your HAND to show', from: A.hand(A.p), prefer: 'high' });
          const ok = s.length && hasTrait(A, s[0], 'Asgard');
          const t = ok ? A.ask('t', { text: 'Choose 1 of your Characters in BATTLE (Power+1500 this turn)', from: A.battleChars(A.p), prefer: 'high' }) : [];
          if (!s.length) return;
          A.reveal(s[0]);
          if (!ok) { A.log('War Blessing: the shown card is not [Asgard], so nothing else happens.'); return; }
          t.forEach(i => { if (A.loc(i)) A.mod(i, 'p', 1500, 'War Blessing'); });
        }
      }]
    },
    /* 「Deadly Grenade」Winter Soldier — TRIG【HAND】; kartu sudah di RETREAT saat event dipancarkan (pola BP02-038). */
    'PB03-008': {
      trig: [{
        id: 'grenade', zone: 'RETREAT', label: 'Deadly Grenade',
        when: (e, self, A) => e.k === 'RETREATED' && e.c === self && e.from === 'hand' && e.cause === 'discard' && e.eff && (e.jp == null || e.jp === A.owner(self)),
        can: A => oppBattle(A).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-2000 this turn)", from: oppBattle(A), prefer: 'high' });
          t.forEach(i => A.mod(i, 'p', -2000, 'Deadly Grenade'));
        }
      }]
    },
    /* 「Battlefield Swap」New Falcon */
    'PB03-009': {
      trig: [{
        id: 'swap', zone: 'FIELD', once: true, optional: true, label: 'Battlefield Swap',
        text: 'Battlefield Swap: return 1 of your Face-Down Cards in BASE to your HAND, then place the top card of your Deck face-down into your BASE?',
        when: bbmSelf,
        can: A => A.set(A.p).length > 0,
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 of your Face-Down Cards in BASE to return to your HAND', from: A.set(A.p), prefer: 'high' });
          if (s.length && A.setToHand(s[0], 'Battlefield Swap')) A.setTop(A.p, 1, 'Battlefield Swap');
        }
      }]
    },
    /* 「Power of the Vishanti」Doctor Strange — terpasang: Lv+1, Power+1000 untuk yang ditempeli. */
    'PB03-010': {
      auto: [
        { stat: 'lv', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt ? 1 : 0) },
        { stat: 'p', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt ? 1000 : 0) }
      ],
      acti: [{
        id: 'vishanti', zone: 'HAND', label: 'Power of the Vishanti: attach this card to 1 of your Characters (draw 1 card if it is [Kamar-Taj])',
        can: A => A.chars(A.p).length > 0,
        run: A => {
          const h = A.ask('h', { text: 'Choose 1 of your Characters on the FIELD to attach 「Power of the Vishanti」Doctor Strange to', from: A.chars(A.p), prefer: 'high' });
          if (!h.length) return;
          if (A.attach(A.self, h[0]) !== false && A.host(A.self) === h[0] && hasTrait(A, h[0], 'Kamar-Taj')) A.draw(A.p, 1);
        }
      }]
    },
    /* 「Arcana Journey」Gambit */
    'PB03-011': {
      trig: [{
        id: 'arcana', zone: 'FIELD', label: 'Arcana Journey',
        when: enterSelf,
        can: A => A.deck(A.p).length > 0,
        run: A => {
          const top = A.deck(A.p)[0];
          if (!top) return;
          A.showCards([top], 'Arcana Journey');
          if (!A.emptySlots(A.p).length) { A.log('Arcana Journey: no empty area in your BATTLE, so ' + A.name(top) + ' stays on top of your Deck.'); return; }
          if (S.uniqueBlocked(A.st, top, A.p)) { A.log('Arcana Journey: ' + A.name(top) + ' cannot be placed (UNIQUE), so it stays on top of your Deck.'); return; }
          A.job.top = top; A.job.step2 = true;
        },
        after: A => {
          const top = A.job.top;
          const to = A.pick('to', 'Choose an empty area in your BATTLE for ' + A.name(top), slotOpts(A, A.emptySlots(A.p)));
          if (!to || A.zone(top) !== 'DECK' || !A.place(top, to, 'Arcana Journey')) return;
          if (A.lv(top) >= 4 && A.loc(A.self) && ['BATTLE', 'BASE', 'ATTACHED'].includes(A.zone(A.self))) A.retreat(A.self, 'Arcana Journey');
        }
      }]
    },
    /* 「Rekindled War」Thanos — UNIQUE */
    'PB03-012': {
      unique: true,
      auto: [{ stat: 'lv', zone: 'FIELD', value: (A, src, tgt) => (tgt === src && A.emptySlots(A.ctrl(src)).length > 0 ? 1 : 0) }],
      acti: [{
        id: 'rekindle', zone: 'FIELD', counter: true, once: true, label: 'Rekindled War: discard 1 [Black Order] / [The Cabal] Character from your HAND, 1 Character on the field gets Lv-1 this turn',
        can: A => A.hand(A.p).some(i => isBOC(A, i)),
        why: A => 'you need a Character with [Black Order] or [The Cabal] in your HAND.',
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 [Black Order] or [The Cabal] Character in your HAND to discard', from: A.hand(A.p).filter(i => isBOC(A, i)), prefer: 'low' });
          const t = A.ask('t', { text: 'Choose 1 Character on the field (Lv-1 this turn)', from: A.allChars(), prefer: 'high' });
          if (!d.length || A.discard(d[0], 'Rekindled War') === false) return;
          t.forEach(i => { if (A.loc(i)) A.mod(i, 'lv', -1, 'Rekindled War'); });
        }
      }]
    },
    /* 「Secondary Mutation」Beast — X = Lv tercetak Karakter yang di-Retreat + 1 (RS-087). */
    'PB03-013': {
      acti: [{
        id: 'mutation', zone: 'BATTLE', once: true, label: 'Secondary Mutation: retreat 1 of your [Mutant] Characters, then you may place 1 [Mutant] Character with Lv X+1 from your HAND',
        can: A => A.chars(A.p).some(i => isMutant(A, i)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your [Mutant] Characters on the FIELD to retreat', from: A.chars(A.p).filter(i => isMutant(A, i)), prefer: 'low' });
          if (!c.length) return;
          const X = A.origLv(c[0]) + 1;
          if (A.retreat(c[0], 'Secondary Mutation') !== false) { A.job.X = X; A.job.step2 = true; }
        },
        after: A => {
          const X = A.job.X;
          const cand = A.hand(A.p).filter(i => isMutant(A, i) && A.origLv(i) === X && A.canPlace(i, A.p));
          if (!cand.length) { A.log('Secondary Mutation: no Lv' + X + ' [Mutant] Character in your HAND can be placed.'); return; }
          const h = A.ask('h', { text: 'You may place 1 Lv' + X + ' [Mutant] Character from your HAND onto your FIELD (choose none to skip)', from: cand, min: 0, max: 1, prefer: 'high' });
          const to = h.length ? askSpot(A, 'to', h[0], A.spots(A.p)) : null;
          if (h.length && to) A.place(h[0], to, 'Secondary Mutation');
        }
      }]
    },
    /* 「Shadow Leap」Nightcrawler — "battles" = menyerang atau menjadi Attack Target (K-64). */
    'PB03-014': {
      trig: [{
        id: 'leap', zone: 'BATTLE', once: true, optional: true, label: 'Shadow Leap',
        text: "Shadow Leap: discard the top card of your Deck (1 of your opponent's Characters in BATTLE gets R-1 this turn)?",
        when: (e, self) => e.k === 'ATTACK' && (e.a === self || e.tg === self),
        can: A => A.deck(A.p).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (R-1 this turn)", from: oppBattle(A), prefer: 'high' });
          const got = A.mill(A.p, 1, 'Shadow Leap');
          if (got.length) t.forEach(i => { if (A.loc(i)) A.mod(i, 'r', -1, 'Shadow Leap'); });
        }
      }]
    }
  };

  S.registerCards(DEFS);
  if (isNode) module.exports = DEFS;
  else root.MHRCardDefsPB03 = DEFS;
})(typeof window !== 'undefined' ? window : this);
