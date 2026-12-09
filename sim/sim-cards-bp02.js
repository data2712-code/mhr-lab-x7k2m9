/* ===================================================================
   MHR BATTLE SIM — RESOLVER BP02 Doomsday (sim-cards-bp02.js)      v0.14 · riwayat #133 (cicilan 1)
   ===================================================================
   STATUS: DISIMPAN. BP02 ada di HIDDEN_SETS (sim.js), jadi kartu-kartu ini belum dimuat di Battle Sim. Berkas ini
   dicicil sampai semua kartu BP02 punya efek, lalu set dibuka (keputusan pemilik 24 Nov 2026; rilis Indonesia 16 Des 2026).
   Dibuat dari TEKS INGGRIS (e_en) di cards.js situs: teks Inggris resmi bila sudah ada (fan:1), selain itu terjemahan
   tidak resmi spoiler China (fan:2: BP02-008…010, 018…020, 084…088). Teks fan:2 bisa berubah saat teks resmi terbit —
   cek ulang resolvernya bila cards.js berubah.
   Cicilan 1 (24 Nov 2026) — 13 kartu:
     BP02-007 Ultron, 019 Sentinel, 030 H.E.R.B.I.E., 036 Doombot, 037 New Black Panther, 040 M'Baku, 065 Cyclops,
     066 Gambit, 067 X-23, 068 Mystique, 088 Iceman, 098 Captain Marvel, 100 Agatha Harkness.
   Bacaan yang dipakai (belum ruling resmi, tandai bila pemilik memutuskan lain):
     - "Weakness" lawan (X-23) = area BATTLE lawan yang kosong.
     - "If you do" (Gambit "top 2 cards"): hanya bisa diaktifkan bila 2 kartu bisa ditaruh (Deck ≥ 2, BASE muat 2).
     - Efek AUTO kartu terpasang (Ultron, H.E.R.B.I.E.) berlaku untuk Karakter yang ditempeli selama kartu itu di FIELD.
   Format sama dengan sim-cards-t6.js.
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
  const oppBattle = A => A.battleChars(A.opp(A.p));
  const enterSelf = (e, self) => e.k === 'ENTER' && e.c === self;
  const attackSelf = (e, self) => e.k === 'ATTACK' && e.a === self;
  const isMachine = (A, i) => hasTrait(A, i, 'Machine');
  const isHuman = (A, i) => hasTrait(A, i, 'Human');
  const isFF = (A, i) => hasTrait(A, i, 'Fantastic Four');
  const isWakanda = (A, i) => hasTrait(A, i, 'Wakanda');
  const slotOf = (A, i) => A.slot(i);

  const DEFS = {
    /* ============================ MERAH ============================ */
    /* 「Overload Processor」Ultron — UNIQUE; terpasang: Karakter yang ditempeli Power+X000 (X = Karakter 【Ultron】 Anda di BATTLE). */
    'BP02-007': {
      unique: true,
      auto: [{ stat: 'p', zone: 'FIELD', value: (A, src, tgt) => {
        if (A.host(src) !== tgt) return 0;
        return 1000 * A.battleChars(A.ctrl(src)).filter(i => nameHas(A, i, 'Ultron')).length;
      } }],
      acti: [{
        id: 'attach', zone: 'HAND', label: 'Attach this card to 1 of your [Machine] Characters on the FIELD',
        can: A => A.chars(A.p).some(i => isMachine(A, i)),
        run: A => {
          const h = A.ask('h', { text: 'Choose 1 of your [Machine] Characters on the FIELD to attach this card to', from: A.chars(A.p).filter(i => isMachine(A, i)), prefer: 'high' });
          if (h.length) A.attach(A.self, h[0]);
        }
      }]
    },

    /* ============================ KUNING ============================ */
    /* 「Ability Processor」Sentinels — AUTO【BATTLE】: Karakter Lv4+ 【Machine】 Anda di BATTLE R+X (X = jumlah Karakter Anda di BATTLE). */
    'BP02-019': {
      auto: [{ stat: 'r', zone: 'BATTLE', value: (A, src, tgt) => {
        const p = A.ctrl(src);
        if (A.ctrl(tgt) !== p || slotOf(A, tgt) == null || A.isFd(tgt) || !isMachine(A, tgt) || A.lv(tgt) < 4) return 0;
        return A.battleChars(p).length;
      } }]
    },

    /* ============================ BIRU ============================ */
    /* 「Fantastic Bot」H.E.R.B.I.E. — terpasang: Lv+4 untuk yang ditempeli; COUNTER·ACTI: perlihatkan 1 kartu HAND, bila
       【Fantastic Four】 pindahkan tempelan kartu ini ke 1 Karakter Anda di FIELD. */
    'BP02-030': {
      auto: [{ stat: 'lv', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt ? 4 : 0) }],
      acti: [{
        id: 'move', zone: 'FIELD', counter: true, once: true, label: 'Show 1 card in your HAND: if it is [Fantastic Four], attach this card to 1 of your Characters',
        can: A => A.hand(A.p).length > 0 && A.chars(A.p).some(i => i !== A.self && i !== A.host(A.self)),
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 card in your HAND to show', from: A.hand(A.p), prefer: 'high' });
          const ok = s.length && isFF(A, s[0]);
          const h = ok ? A.ask('h', { text: 'Choose 1 of your Characters on the FIELD to attach H.E.R.B.I.E. to', from: A.chars(A.p).filter(i => i !== A.self && i !== A.host(A.self)), prefer: 'high' }) : [];
          if (!s.length) return;
          A.reveal(s[0]);
          if (!ok) { A.log('Fantastic Bot: the shown card is not [Fantastic Four], so nothing else happens.'); return; }
          if (h.length) A.attach(A.self, h[0]);
        }
      }]
    },

    /* ============================ HIJAU ============================ */
    /* 「Cluster Burst」Doombot */
    'BP02-036': {
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Cluster Burst',
        text: "Place the top card of your Deck face-down into your BASE (1 opponent Character in BATTLE gets Power-2000 this turn)?",
        when: enterSelf,
        can: A => A.deck(A.p).length > 0 && A.baseRoom(A.p) > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-2000)", from: oppBattle(A), prefer: 'high' });
          const got = A.setTop(A.p, 1, 'Cluster Burst');
          if (got.length) t.forEach(i => { if (A.loc(i)) A.mod(i, 'p', -2000, 'Cluster Burst'); });
        }
      }]
    },
    /* 「Ancestral Totem」New Black Panther — AUTO【WING】 FRONT Anda +1000; AUTO【BACK】 semua WING Anda +500. */
    'BP02-037': {
      auto: [
        { stat: 'p', zone: 'WING', value: (A, src, tgt) => (A.ctrl(tgt) === A.ctrl(src) && slotOf(A, tgt) === 'F' && !A.isFd(tgt) ? 1000 : 0) },
        { stat: 'p', zone: 'BACK', value: (A, src, tgt) => (A.ctrl(tgt) === A.ctrl(src) && (slotOf(A, tgt) === 'W1' || slotOf(A, tgt) === 'W2') && !A.isFd(tgt) ? 500 : 0) }
      ]
    },
    /* 「Totemic Possession」M'Baku */
    'BP02-040': {
      acti: [{
        id: 'attach', zone: 'FIELD', once: true, label: 'Attach 1 [Wakanda] Character from your HAND to 1 of your Characters (it gets Power+1000)',
        can: A => A.hand(A.p).some(i => isWakanda(A, i)) && A.chars(A.p).length > 0,
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 [Wakanda] Character in your HAND to attach', from: A.hand(A.p).filter(i => isWakanda(A, i)), prefer: 'low' });
          const h = A.ask('h', { text: 'Choose 1 of your Characters on the FIELD (gets Power+1000 this turn)', from: A.chars(A.p), prefer: 'high' });
          if (!c.length || !h.length) return;
          A.attach(c[0], h[0]);
          if (A.loc(h[0])) A.mod(h[0], 'p', 1000, 'Totemic Possession');
        }
      }]
    },

    /* ============================ ORANGE ============================ */
    /* 「Barrier Annihilation」Cyclops */
    'BP02-065': {
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Barrier Annihilation',
        text: "Discard the top card of your Deck to retreat 1 opponent Character with Lv4 or lower and R0 in BATTLE?",
        when: enterSelf,
        can: A => A.deck(A.p).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv4-or-lower R0 Characters in BATTLE to retreat", from: oppBattle(A).filter(i => A.lv(i) <= 4 && A.r(i) === 0), prefer: 'high' });
          const got = A.mill(A.p, 1, 'Barrier Annihilation');
          if (got.length) t.forEach(i => { if (A.loc(i)) A.retreat(i, 'Barrier Annihilation'); });
        }
      }]
    },
    /* 「Sleight of Hand」Gambit */
    'BP02-066': {
      acti: [{
        id: 'set', zone: 'FIELD', once: true, label: 'Place the top 2 cards of your Deck face-down into your BASE, then return this card to your HAND',
        can: A => A.deck(A.p).length >= 2 && A.baseRoom(A.p) >= 2,
        run: A => {
          const got = A.setTop(A.p, 2, 'Sleight of Hand');
          if (got.length === 2 && A.loc(A.self)) A.toHand(A.self, 'Sleight of Hand');
        }
      }]
    },
    /* 「Guerrilla Strike」X-23 — UNIQUE, DOUBLE ATTACK; Power+2000 bila lawan punya Weakness (area BATTLE kosong). */
    'BP02-067': {
      unique: true, double: true,
      auto: [{ stat: 'p', zone: 'BATTLE', value: (A, src, tgt) => (tgt === src && A.emptySlots(A.opp(A.ctrl(src))).length > 0 ? 2000 : 0) }]
    },
    /* 「Combat Mimicry」Mystique */
    'BP02-068': {
      trig: [{
        id: 'atk', zone: 'BATTLE', optional: true, label: 'Combat Mimicry',
        text: 'Discard 1 Lv3-or-lower Character from your HAND (this card gets Power+X this turn, X = its Power)?',
        when: attackSelf,
        can: A => A.hand(A.p).some(i => A.origLv(i) <= 3),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 Lv3-or-lower Character in your HAND to discard', from: A.hand(A.p).filter(i => A.origLv(i) <= 3), prefer: 'high' });
          if (!d.length) return;
          const X = A.origP(d[0]) || 0;
          if (A.discard(d[0], 'Combat Mimicry') && A.loc(A.self) && X) A.mod(A.self, 'p', X, 'Combat Mimicry');
        }
      }]
    },

    /* ============================ PURPLE ============================ */
    /* BP02-084..088: 5 kartu X-Men terjemahan penggemar disembunyikan di situs v7.60 (nomor resmi belum diketahui; 084 = Storm,
       086 = Jean Grey resmi). Resolver 「Absolute Zero」Iceman (dulu 'BP02-088') ada di riwayat git (#133); pasang lagi dengan nomor resminya. */
    /* 「Flight in Space」Captain Marvel */
    'BP02-088': {
      trig: [{
        id: 'atk', zone: 'BATTLE', once: true, optional: true, label: 'Flight in Space',
        text: "Prune 1 Character in your RETREAT (1 opponent Character in BATTLE gets Power-X this turn, X = this card's Power)?",
        when: attackSelf,
        can: A => A.ret(A.p).length > 0 && oppBattle(A).length > 0,
        run: A => {
          const pr = A.ask('pr', { text: 'Choose 1 Character in your RETREAT to Prune', from: A.ret(A.p), prefer: 'low' });
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-X)", from: oppBattle(A), prefer: 'high' });
          if (!pr.length) return;
          const X = A.loc(A.self) ? A.pw(A.self) : 0;
          if (A.prune(pr[0], 'Flight in Space') !== false) t.forEach(i => { if (A.loc(i) && X) A.mod(i, 'p', -X, 'Flight in Space'); });
        }
      }]
    },
    /* 「Wail of Death」Agatha Harkness — AUTO【BACK】: BACK lawan Power-500 per Karakter 【Human】 di RETREAT Anda. */
    'BP02-100': {
      auto: [{ stat: 'p', zone: 'BACK', value: (A, src, tgt) => {
        if (A.ctrl(tgt) !== A.opp(A.ctrl(src)) || slotOf(A, tgt) !== 'B' || A.isFd(tgt)) return 0;
        return -500 * A.ret(A.ctrl(src)).filter(i => isHuman(A, i)).length;
      } }]
    }
  };

  /* ===================================================================
     CICILAN 2 (5 Des 2026, riwayat #178) — 58 kartu, tanpa perubahan mesin. Dibuat dari e_en cards.js v7.94-bp02i.
     ⚠ fan:2 (teks terjemahan penggemar dari spoiler China, BELUM RESMI — cek ulang saat teks Inggris resmi terbit):
       BP02-008 Red Guardian, 009 U.S. Agent, 010 Shang-Chi, 018 Bruce Banner (juga 019 Sentinel di cicilan 1).
     Sisa kartu dari cicilan 2: 003, 025, 041, 048, 058 (cicilan 3, RS-094); 011, 020, 026, 031, 044, 081, 083, 086, 097 (cicilan 4, RS-095) — butuh tambahan mesin
     atau keputusan aturan pemilik.
     Bacaan yang dipakai (RS-093):
       - "different name" = nama kartu lengkap termasuk julukan 「」 (CR 101.1.d, sama seperti RS Rocket Raccoon).
       - TRIG tanpa "may" wajib dijalankan bila bisa (mis. 059 Doctor Strange mem-prune 3 kartu RETREAT).
       - "Power of the attached card" (005) = Power cetak kartu itu.
       - 051 Heimdall: "may place … and cover this card" = keduanya satu pilihan; tidak menaruh → tidak ditutup.
       - 082 Doombot: Karakter lawan hanya bisa dipindah ke BACK bila BACK kosong; serangan tetap ke area semula (aturan mesin).
     =================================================================== */
  const slotOpts = (A, spots) => spots.map(v => ({ v, label: A.spotLabel(v) }));
  const YELLOW = 'Kuning', ORANGE = 'Orange';
  const weak = A => A.emptySlots(A.p).length > 0;                       // "If you have any Weaknesses" (CR 301.20)
  const isMutant = (A, i) => hasTrait(A, i, 'Mutant');
  const isAsgard = (A, i) => hasTrait(A, i, 'Asgard');
  const diffName = (A, a, b) => A.name(a) !== A.name(b);
  const calledEnter = (e, self) => e.k === 'ENTER' && e.c === self && (e.how === 'call' || e.how === 'ccall');
  const fromFieldToRet = (e, self) => e.k === 'RETREATED' && e.c === self && e.from === 'field' && !e.fd;
  const discardedSelf = (e, self) => e.k === 'RETREATED' && e.c === self && e.cause === 'discard' && e.eff;
  const lostFightRet = (e, self) => e.k === 'RETREATED' && e.c === self && e.fromZone === 'bat' && (e.cause === 'lost the fight' || e.cause === 'BOTH LOSE');
  const bbmSelf = (e, self) => e.k === 'BBMOVE' && e.c === self;
  const hostAttacks = (e, self, A) => e.k === 'ATTACK' && !!A.host(self) && e.a === A.host(self);
  const inBat = (A, i) => { const L = A.loc(i); return !!L && L.zone === 'bat'; };
  const baseChars = (A, p) => A.chars(p).filter(i => A.loc(i).zone === 'base');
  const attachedOf = (A, p) => A.chars(p).reduce((a, h) => a.concat(A.attached(h)), []);
  // Semua kartu terbuka di FIELD (Karakter di BATTLE/BASE + kartu terpasang) — "your cards … on the field".
  const upCards = (A, p) => A.chars(p).reduce((a, h) => a.concat([h], A.attached(h)), []);
  // Kartu terbuka di BATTLE (Karakter + kartu terpasangnya) — "your cards … on BATTLE".
  const batCards = (A, p) => A.battleChars(p).reduce((a, h) => a.concat([h], A.attached(h)), []);
  const lvSum = (A, p) => A.battleChars(p).reduce((s, i) => s + A.lv(i), 0);
  const doomOrBuster = (A, i) => nameHas(A, i, 'Doombot') || nameHas(A, i, 'Buster');
  const oppBattleLv = (A, n) => oppBattle(A).filter(i => A.lv(i) <= n);
  const askSpot = (A, key, i, spots) => A.pick(key, 'Choose where to place ' + A.name(i), slotOpts(A, spots));

  Object.assign(DEFS, {
    /* ============================ MERAH ============================ */
    /* 「Lord of the Nine Realms」Odin — UNIQUE; ACTI: dapat efek 1 Karakter 【Asgard】 bernama lain di RETREAT (pola SP01-047). */
    'BP02-002': {
      unique: true, borrows: true,
      acti: [{
        id: 'nine', zone: 'FIELD', once: true, label: 'Lord of the Nine Realms: get the effects of 1 [Asgard] Character with a different name in your RETREAT this turn',
        can: A => A.ret(A.p).some(i => isAsgard(A, i) && diffName(A, i, A.self)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 [Asgard] Character with a different name in your RETREAT (this card gets its effects this turn)', from: A.ret(A.p).filter(i => isAsgard(A, i) && diffName(A, i, A.self)), prefer: 'high' });
          if (c.length && A.loc(A.self)) A.borrow(A.self, A.no(c[0]), 'Lord of the Nine Realms');
        }
      }]
    },
    /* 「The Storm Descends」Thor — UNIQUE; TRIG【BATTLE/ONCE PER TURN】: saat Power Karakter lawan di FIELD berkurang (event
       STAT_DOWN, RS-001: efek siapa pun, termasuk yang membuat Karakter itu Retreat), kartu ini Power+1000 giliran ini; "if you
       do" dan Power Karakter itu lebih rendah dari kartu ini (dibandingkan SESUDAH +1000) → Prune Karakter itu.
       Keputusan pemilik 8 Des 2026 (K-53, riwayat #187): Karakter yang sudah Retreat (mis. karena Power-nya 0 akibat pengurangan
       itu) sebelum TRIG ini diselesaikan tetap di-Prune dari RETREAT. Karakter yang pindah ke zona lain (HAND, Deck, VOID) tidak.
       Bacaan Claude: kartu ini harus masih di BATTLE agar +1000 dianggap "dilakukan". */
    'BP02-001': {
      unique: true,
      trig: [{
        id: 'storm', zone: 'BATTLE', once: true, label: 'The Storm Descends',
        when: (e, self, A) => e.k === 'STAT_DOWN' && e.stat === 'p' && e.p === A.opp(A.ctrl(self)),
        run: A => {
          const c = ev(A).c, me = A.loc(A.self);
          if (!me || me.zone !== 'bat') return;
          A.mod(A.self, 'p', 1000, 'The Storm Descends');
          const L = A.loc(c);
          if (L && L.zone === 'ret' && L.p !== A.p) { A.prune(c, 'The Storm Descends'); return; }   // K-53: sudah Retreat → Prune dari RETREAT
          if (!L || (L.zone !== 'bat' && L.zone !== 'base') || L.p === A.p) { A.log('The Storm Descends: that Character is no longer on the field or in RETREAT, so it is not pruned.'); return; }
          if (A.pw(c) < A.pw(A.self)) A.prune(c, 'The Storm Descends');
          else A.log('The Storm Descends: that Character\'s Power is not lower than Thor\'s, so it is not pruned.');
        }
      }]
    },
    /* 「Phoenix Host」Marvel Girl */
    'BP02-004': {
      acti: [{
        id: 'host', zone: 'HAND', counter: true, label: 'Phoenix Host: discard 1 [Mutant] Character with a different name from your HAND, then place this card onto your FIELD',
        can: A => weak(A) && A.canPlace(A.self, A.p) && A.hand(A.p).some(i => i !== A.self && isMutant(A, i) && diffName(A, i, A.self)),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 [Mutant] Character with a different name in your HAND to discard', from: A.hand(A.p).filter(i => i !== A.self && isMutant(A, i) && diffName(A, i, A.self)), prefer: 'low' });
          const to = askSpot(A, 'to', A.self, A.spots(A.p));
          if (!d.length || A.discard(d[0], 'Phoenix Host') === false) return;
          if (to) A.place(A.self, to, 'Phoenix Host');
        }
      }],
      trig: [{
        id: 'enter', zone: 'BATTLE', label: 'Phoenix Host',
        when: (e, self) => e.k === 'ENTER' && e.c === self && e.jsrc === self,       // "enters the field by its own effect"
        can: A => A.wings(A.opp(A.p)).some(i => !A.isFd(i) && A.lv(i) <= 3),
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv3-or-lower Characters on WING to Prune", from: A.wings(A.opp(A.p)).filter(i => !A.isFd(i) && A.lv(i) <= 3), prefer: 'high' });
          t.forEach(i => A.prune(i, 'Phoenix Host'));
        }
      }]
    },
    /* 「Red Iron Curtain」Red Guardian — X = Power cetak kartu terpasang yang di-prune. */
    'BP02-005': {
      acti: [{
        id: 'curtain', zone: 'FIELD', once: true, label: 'Red Iron Curtain: prune 1 of your attached cards, 1 of your Characters gets Power+X (X = its Power)',
        can: A => attachedOf(A, A.p).length > 0,
        run: A => {
          const a = A.ask('a', { text: 'Choose 1 of your attached cards on the FIELD to Prune', from: attachedOf(A, A.p), prefer: 'low' });
          const h = A.ask('h', { text: 'Choose 1 of your Characters on the FIELD (Power+X this turn)', from: A.chars(A.p), prefer: 'high' });
          if (!a.length) return;
          const X = A.origP(a[0]) || 0;
          if (A.prune(a[0], 'Red Iron Curtain') !== false) h.forEach(i => { if (A.loc(i) && X) A.mod(i, 'p', X, 'Red Iron Curtain'); });
        }
      }]
    },
    /* 「Ability Drain」Sentinels */
    'BP02-006': {
      trig: [{
        id: 'drain', zone: 'BATTLE', once: true, label: 'Ability Drain',
        when: (e, self, A) => e.k === 'ENTER' && !e.att && e.p === A.opp(A.ctrl(self)),
        run: A => {
          const c = ev(A).c;
          if (!A.loc(c) || A.zone(c) === 'ATTACHED' || A.immune(c)) return;
          A.mod(c, 'p', -1000, 'Ability Drain');
          if (A.loc(A.self)) A.mod(A.self, 'p', 1000, 'Ability Drain');
        }
      }]
    },
    /* ⚠ fan:2 (belum resmi) 「Spinning Pile Driver」Red Guardian */
    'BP02-008': {
      acti: [{
        id: 'pile', zone: 'BATTLE', once: true, label: "Spinning Pile Driver: move 1 opponent Character with [BLOCK] from BATTLE to your opponent's BASE",
        can: A => A.baseRoom(A.opp(A.p)) > 0 && oppBattle(A).some(i => A.hasAb(i, 'block')),
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters with [BLOCK] in BATTLE to move to their BASE", from: oppBattle(A).filter(i => A.hasAb(i, 'block')), prefer: 'high' });
          if (!t.length || !A.moveTo(t[0], A.opp(A.p), 'BASE', 'Spinning Pile Driver')) return;
          if (A.loc(t[0]) && A.loc(A.self) && A.lv(t[0]) < A.lv(A.self)) A.cover(t[0], 'Spinning Pile Driver');
        }
      }]
    },
    /* ⚠ fan:2 (belum resmi) 「American Defense」U.S. Agent — TWICE PER TURN (e.times). */
    'BP02-009': {
      acti: [{
        id: 'defense', zone: 'BATTLE', times: 2, label: 'American Defense: attach this card to 1 of your [Captain America] / [Thunderbolts] Characters in BATTLE',
        can: A => inBat(A, A.self) && A.battleChars(A.p).some(i => i !== A.self && (nameHas(A, i, 'Captain America') || hasTrait(A, i, 'Thunderbolts'))),
        run: A => {
          const h = A.ask('h', { text: 'Choose 1 of your Characters in BATTLE with [Captain America] in its name or [Thunderbolts] to attach this card to', from: A.battleChars(A.p).filter(i => i !== A.self && (nameHas(A, i, 'Captain America') || hasTrait(A, i, 'Thunderbolts'))), prefer: 'high' });
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-1000 this turn)", from: oppBattle(A), prefer: 'high' });
          if (!h.length) return;
          A.attach(A.self, h[0]);
          if (A.host(A.self) === h[0]) t.forEach(i => { if (A.loc(i)) A.mod(i, 'p', -1000, 'American Defense'); });
        }
      }]
    },
    /* ⚠ fan:2 (belum resmi) 「Counter Strike」Shang-Chi — UNIQUE, BLOCK. */
    'BP02-010': {
      unique: true, block: true,
      auto: [
        { stat: 'lv', zone: 'BATTLE', value: (A, src, tgt) => (A.ctrl(tgt) === A.opp(A.ctrl(src)) && slotOf(A, tgt) === 'B' && !A.isFd(tgt) && isHuman(A, tgt) ? -3 : 0) },
        { stat: 'p', zone: 'BATTLE', value: (A, src, tgt) => (A.ctrl(tgt) === A.opp(A.ctrl(src)) && slotOf(A, tgt) === 'B' && !A.isFd(tgt) && isHuman(A, tgt) ? 2500 : 0) }
      ],
      trig: [{
        id: 'won', zone: 'BATTLE', once: true, label: 'Counter Strike',
        when: (e, self) => e.k === 'FIGHT_WON' && e.c === self,
        can: A => A.ret(A.p).length > 0 && A.baseRoom(A.p) > 0,
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Characters in RETREAT to place face-down into your BASE', from: A.ret(A.p), prefer: 'high' });
          c.forEach(i => A.toBaseFd(i, 'RETREAT'));
        }
      }]
    },

    /* ============================ KUNING ============================ */
    /* 「Genesis Awakening」Ultron — UNIQUE */
    'BP02-012': {
      unique: true,
      trig: [{
        id: 'enter', zone: 'BATTLE', optional: true, label: 'Genesis Awakening',
        text: 'Flip 1 of your Face-Down Cards in BASE face-up (if you then have 0 cards in HAND, draw 2)?',
        when: enterSelf,
        can: A => A.set(A.p).length > 0,
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 of your Face-Down Cards in BASE to flip face-up', from: A.set(A.p), prefer: 'high' });
          if (s.length && A.flip(s[0], 'Genesis Awakening') && A.handCount(A.p) === 0) A.draw(A.p, 2);
        }
      }]
    },
    /* 「Ultron Reconstructed」Jocasta — UNIQUE; TWICE PER TURN (e.times). */
    'BP02-013': {
      unique: true,
      auto: [{ stat: 'p', zone: 'FRONT', value: (A, src, tgt) => (tgt === src ? 1000 * upCards(A, A.ctrl(src)).filter(i => isMachine(A, i)).length : 0) }],
      acti: [{
        id: 'rebuild', zone: 'FIELD', times: 2, label: 'Ultron Reconstructed: move 1 of your Characters from RETREAT to the bottom of your Deck (this card gets R+1)',
        can: A => A.ret(A.p).length > 0,
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Characters in RETREAT to move to the bottom of your Deck', from: A.ret(A.p), prefer: 'low' });
          if (!c.length) return;
          A.toDeckBottom(c[0], 'Ultron Reconstructed');
          if (A.loc(A.self)) A.mod(A.self, 'r', 1, 'Ultron Reconstructed');
        }
      }]
    },
    /* 「Web-Lock」Spider-Man — membuang tetap boleh walau syarat 5 [Web] belum terpenuhi (RS-022). */
    'BP02-014': {
      acti: [{
        id: 'lock', zone: 'HAND', counter: true, label: "Web-Lock: prune this card (with 5+ [Web] Characters on your FIELD, move 1 opponent Character in BATTLE to the bottom of their Deck)",
        can: () => true,
        run: A => {
          const ok = A.chars(A.p).filter(i => hasTrait(A, i, 'Web')).length >= 5;
          const t = ok ? A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE to move to the bottom of their Deck", from: oppBattle(A), prefer: 'high' }) : [];
          if (A.prune(A.self, 'Web-Lock') === false) return;
          if (!ok) { A.log('Web-Lock: you have fewer than 5 [Web] Characters on your FIELD, so nothing else happens.'); return; }
          t.forEach(i => { if (A.loc(i)) A.toDeckBottom(i, 'Web-Lock'); });
        }
      }]
    },
    /* 「Gamma Overload」Hulk — UNIQUE */
    'BP02-015': {
      unique: true,
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Gamma Overload',
        text: 'Place 1 Character with [Hulk] in its name and [Human] from your RETREAT onto your FIELD, then retreat this card?',
        when: enterSelf,
        can: A => A.ret(A.p).some(i => nameHas(A, i, 'Hulk') && isHuman(A, i) && A.canPlace(i, A.p)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 Character with [Hulk] in its name and [Human] in your RETREAT', from: A.ret(A.p).filter(i => nameHas(A, i, 'Hulk') && isHuman(A, i) && A.canPlace(i, A.p)), prefer: 'high' });
          const to = c.length ? askSpot(A, 'to', c[0], A.spots(A.p)) : null;
          if (!c.length || !to) return;
          if (A.placeOnto(c[0], to, A.p, 'Gamma Overload') && A.loc(A.self)) A.retreat(A.self, 'Gamma Overload');
        }
      }, {
        id: 'void', zone: 'FIELD', once: true, optional: true, label: 'Gamma Overload',
        text: "Prune 1 of your opponent's Lv3-or-lower Characters in BATTLE?",
        when: (e, self, A) => e.k === 'VOIDED' && e.from === 'field' && e.fromZone !== 'att' && !e.fd && e.ctrl === A.ctrl(self),
        can: A => oppBattleLv(A, 3).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv3-or-lower Characters in BATTLE to Prune", from: oppBattleLv(A, 3), prefer: 'high' });
          t.forEach(i => A.prune(i, 'Gamma Overload'));
        }
      }]
    },
    /* 「Tactical Transmission」Blink — UNIQUE */
    'BP02-016': {
      unique: true,
      acti: [{
        id: 'blink', zone: 'BATTLE', once: true, label: 'Tactical Transmission: discard 1 [Mutant] Character from your HAND, return 1 of your yellow Lv3 Characters on the FIELD to your HAND',
        can: A => A.hand(A.p).some(i => isMutant(A, i)) && A.chars(A.p).some(i => A.color(i) === YELLOW && A.lv(i) === 3),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 [Mutant] Character in your HAND to discard', from: A.hand(A.p).filter(i => isMutant(A, i)), prefer: 'low' });
          const r = A.ask('r', { text: 'Choose 1 of your yellow Lv3 Characters on the FIELD to return to your HAND', from: A.chars(A.p).filter(i => A.color(i) === YELLOW && A.lv(i) === 3), prefer: 'high' });
          if (!d.length || A.discard(d[0], 'Tactical Transmission') === false) return;
          r.forEach(i => { if (A.loc(i)) A.toHand(i, 'Tactical Transmission'); });
        }
      }]
    },
    /* 「Cybernetic Compact」White Vision — UNIQUE; X = kartu kuning terbuka di FIELD Anda (termasuk kartu terpasang). */
    'BP02-017': {
      unique: true,
      acti: [{
        id: 'compact', zone: 'BATTLE', once: true, label: 'Cybernetic Compact: place 1 [Machine] Character with LvX or lower from your HAND onto your FIELD (X = your yellow cards on the FIELD), then retreat your lowest-Lv yellow card',
        can: A => { const X = upCards(A, A.p).filter(i => A.color(i) === YELLOW).length; return A.hand(A.p).some(i => isMachine(A, i) && A.origLv(i) <= X && A.canPlace(i, A.p)); },
        run: A => {
          const X = upCards(A, A.p).filter(i => A.color(i) === YELLOW).length;
          const c = A.ask('c', { text: 'Choose 1 [Machine] Character with Lv' + X + ' or lower in your HAND to place', from: A.hand(A.p).filter(i => isMachine(A, i) && A.origLv(i) <= X && A.canPlace(i, A.p)), prefer: 'high' });
          const to = c.length ? askSpot(A, 'to', c[0], A.spots(A.p)) : null;
          if (c.length && to && A.place(c[0], to, 'Cybernetic Compact')) A.job.step2 = true;
        },
        after: A => {
          const ys = upCards(A, A.p).filter(i => A.color(i) === YELLOW);
          if (!ys.length) return;
          const m = Math.min.apply(null, ys.map(i => A.lv(i)));
          const r = A.ask('r', { text: 'Choose 1 of your yellow cards with the lowest Lv (Lv' + m + ') on the FIELD to retreat', from: ys.filter(i => A.lv(i) === m), prefer: 'low' });
          r.forEach(i => A.retreat(i, 'Cybernetic Compact'));
        }
      }]
    },
    /* ⚠ fan:2 (belum resmi) 「Master and Integrate」Bruce Banner */
    'BP02-018': {
      auto: [
        { stat: 'r', zone: 'FIELD', value: (A, src, tgt) => { const p = A.ctrl(src); return A.ctrl(tgt) === p && slotOf(A, tgt) && !A.isFd(tgt) && nameHas(A, tgt, 'Hulk') && A.handCount(p) < A.handCount(A.opp(p)) ? 1 : 0; } },
        { stat: 'p', zone: 'FIELD', value: (A, src, tgt) => { const p = A.ctrl(src); return A.ctrl(tgt) === p && slotOf(A, tgt) && !A.isFd(tgt) && nameHas(A, tgt, 'Hulk') && A.handCount(p) < A.handCount(A.opp(p)) ? 1000 : 0; } }
      ],
      acti: [{
        id: 'means', zone: 'FIELD', counter: true, once: true, label: 'Master and Integrate: discard 1 [Hulk] Character from your HAND (you may draw 1 card)',
        can: A => A.hand(A.p).some(i => nameHas(A, i, 'Hulk')),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 Character with [Hulk] in its name in your HAND to discard', from: A.hand(A.p).filter(i => nameHas(A, i, 'Hulk')), prefer: 'low' });
          const y = d.length ? A.yes('draw', 'Master and Integrate: draw 1 card?') : false;
          if (!d.length || A.discard(d[0], 'Master and Integrate') === false) return;
          if (y) A.draw(A.p, 1);
        }
      }]
    },

    /* ============================ BIRU ============================ */
    /* 「Polarity Inversion」Magneto — UNIQUE (riwayat #188). Pola: SP01-054 Lasher (BBMOVE Karakter lawan, termasuk oleh efek — FAQ-06),
       BP01-032 Black Panther (TRIG【HAND】 ke area BATTLE yang kosong), SP01-020 Tarantula / SP01-044 Electro (cover). */
    'BP02-021': {
      unique: true,
      trig: [{
        id: 'hand', zone: 'HAND', optional: true, label: 'Polarity Inversion',
        text: "Polarity Inversion: your opponent's Character took BATTLE-BASE MOVE. Place this card from your HAND onto your BATTLE?",
        when: (e, self, A) => e.k === 'BBMOVE' && A.ctrl(e.c) === A.opp(A.p),
        can: A => A.zone(A.self) === 'HAND' && A.emptySlots(A.p).length > 0 && A.canPlace(A.self, A.p),
        run: A => {
          const to = A.pick('to', 'Choose an empty area in your BATTLE for 「Polarity Inversion」Magneto', slotOpts(A, A.emptySlots(A.p)));
          if (to) A.place(A.self, to, 'Polarity Inversion');
        }
      }, {
        id: 'enter', zone: 'BATTLE', optional: true, label: 'Polarity Inversion',
        text: "Polarity Inversion: cover (turn face-down) 1 of your opponent's Characters in BASE?",
        when: enterSelf,
        can: A => A.base(A.opp(A.p)).some(i => !A.isFd(i)),
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BASE to cover (turn face-down)", from: A.base(A.opp(A.p)).filter(i => !A.isFd(i)), prefer: 'high' });
          t.forEach(i => A.cover(i, 'Polarity Inversion'));
        }
      }]
    },
    /* 「Force Field Smash」Invisible Woman (riwayat #188). Pola: BP02-007 Ultron (ACTI【HAND】 tempel, AUTO untuk yang ditempeli),
       SP01-018 Kraven ("In Battle Phase" = Battle Phase siapa pun, TD-09).
       KEPUTUSAN PEMILIK 9 Des 2026 (K-54, RS-100): "the characters with Lv4" = Karakter terbuka MILIK ANDA dengan Lv TEPAT 4 (Lv saat
       ini) di FIELD (BATTLE atau BASE). Revisi pemilik 9 Des 2026 (riwayat #190, dari teks resmi versi Indonesia): kartu ini boleh
       ditempel ke Karakter MANA PUN milik Anda di FIELD, asalkan ada Karakter Lv4 milik Anda di FIELD (syarat, bukan target). */
    'BP02-022': {
      auto: [
        { stat: 'r', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt && A.phase === 'battle' ? 1 : 0) },
        { stat: 'p', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt && A.phase === 'battle' ? 2000 : 0) }
      ],
      acti: [{
        id: 'attach', zone: 'HAND', label: 'Force Field Smash: attach this card to 1 of your Characters on the FIELD (you need a Lv4 Character on your FIELD)',
        can: A => A.chars(A.p).some(i => A.lv(i) === 4),
        run: A => {
          const h = A.ask('h', { text: 'Choose 1 of your Characters on the FIELD to attach 「Force Field Smash」Invisible Woman to', from: A.chars(A.p), prefer: 'high' });
          if (h.length) A.attach(A.self, h[0]);
        }
      }]
    },
    /* 「Time Traveler」Captain America — UNIQUE */
    'BP02-023': {
      unique: true,
      trig: [{
        id: 'hand', zone: 'HAND', optional: true, label: 'Time Traveler',
        text: "Place this card from your HAND onto your FRONT (the R of all your opponent's Characters on WING changes to 2 this turn)?",
        when: (e, self, A) => e.k === 'ATTACK' && A.ctrl(e.a) === A.opp(A.p) && ['W1', 'W2'].includes(A.slot(e.a)),
        can: A => A.zone(A.self) === 'HAND' && !A.at(A.p, 'F') && A.canPlace(A.self, A.p),
        run: A => {
          if (!A.place(A.self, 'F', 'Time Traveler')) return;
          A.wings(A.opp(A.p)).forEach(i => { if (!A.isFd(i) && !A.immune(i)) A.setStat(i, 'r', 2, 'Time Traveler'); });
        }
      }, {
        id: 'enter', zone: 'FIELD', label: 'Time Traveler',
        when: enterSelf,
        can: A => A.hand(A.p).length > 0,
        run: A => {
          const n = Math.min(2, A.hand(A.p).length);
          const d = A.ask('d', { text: 'Choose ' + n + ' card(s) in your HAND to discard', from: A.hand(A.p), min: n, max: n });
          d.forEach(i => A.discard(i, 'Time Traveler'));
        }
      }]
    },
    /* 「Boulder Bash」The Thing — UNIQUE */
    'BP02-024': {
      unique: true,
      acti: [{
        id: 'bash', zone: 'HAND', counter: true, label: 'Boulder Bash: place this card onto your FIELD (exactly 4 cards in your HAND), then return 1 of your other Lv4 [Fantastic Four] Characters to your HAND',
        can: A => A.handCount(A.p) === 4 && A.canPlace(A.self, A.p),
        run: A => {
          const to = askSpot(A, 'to', A.self, A.spots(A.p));
          const r = A.ask('r', { text: 'Choose 1 of your Lv4 [Fantastic Four] Characters on the FIELD to return to your HAND', from: A.chars(A.p).filter(i => A.lv(i) === 4 && isFF(A, i)), prefer: 'low' });
          if (!to || !A.place(A.self, to, 'Boulder Bash')) return;
          r.forEach(i => { if (A.loc(i) && i !== A.self) A.toHand(i, 'Boulder Bash'); });
        }
      }],
      trig: [{
        id: 'enter', zone: 'FIELD', label: 'Boulder Bash',
        when: enterSelf,
        can: A => oppBattleLv(A, 4).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv4-or-lower Characters in BATTLE (Power-2000 this turn)", from: oppBattleLv(A, 4), prefer: 'high' });
          t.forEach(i => A.mod(i, 'p', -2000, 'Boulder Bash'));
        }
      }]
    },
    /* 「Multiversal Calculation」Mr.Fantastic — "only 4 cards in BASE" = tepat 4 kartu (terbuka + tertutup). */
    'BP02-027': {
      acti: [{
        id: 'calc', zone: 'BACK', counter: true, once: true, label: 'Multiversal Calculation: reveal 1 Lv4 Character in your HAND (with exactly 4 cards in your BASE, place it onto your BATTLE)',
        can: A => A.hand(A.p).some(i => A.origLv(i) === 4),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 Lv4 Character in your HAND to reveal', from: A.hand(A.p).filter(i => A.origLv(i) === 4), prefer: 'high' });
          const ok = A.base(A.p).length === 4;
          const to = c.length && ok && A.canPlace(c[0], A.p) ? A.pick('to', 'Choose an empty area in your BATTLE for ' + A.name(c[0]), slotOpts(A, A.emptySlots(A.p))) : null;
          if (!c.length) return;
          A.reveal(c[0]);
          if (!ok) { A.log('Multiversal Calculation: you do not have exactly 4 cards in your BASE, so nothing else happens.'); return; }
          if (to) A.place(c[0], to, 'Multiversal Calculation');
        }
      }]
    },
    /* 「Quantum Shield」Ant-Man — BLOCK */
    'BP02-028': {
      block: true,
      trig: [{
        id: 'bbm', zone: 'FIELD', once: true, label: 'Quantum Shield',
        when: bbmSelf,
        can: A => A.voidOf(A.p).some(i => A.origLv(i) === 1),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Lv1 Characters in VOID (this card gets Power+X, X = its Power)', from: A.voidOf(A.p).filter(i => A.origLv(i) === 1), prefer: 'high' });
          if (c.length && A.loc(A.self) && A.origP(c[0])) A.mod(A.self, 'p', A.origP(c[0]), 'Quantum Shield');
        }
      }]
    },
    /* 「Back in Time」Fantasti-Car — UNIQUE */
    'BP02-029': {
      unique: true,
      acti: [{
        id: 'back', zone: 'BASE', once: true, label: 'Back in Time: return 1 of your [Fantastic Four] cards in BATTLE to your HAND (you may place 1 Lv4 [Fantastic Four] Character from your HAND onto your FIELD)',
        can: A => batCards(A, A.p).some(i => isFF(A, i)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your [Fantastic Four] cards in BATTLE to return to your HAND', from: batCards(A, A.p).filter(i => isFF(A, i)), prefer: 'low' });
          if (c.length && A.toHand(c[0], 'Back in Time')) A.job.step2 = true;
        },
        after: A => {
          const cand = A.hand(A.p).filter(i => A.origLv(i) === 4 && isFF(A, i) && A.canPlace(i, A.p));
          if (!cand.length) return;
          const c = A.ask('pl', { text: 'You may place 1 Lv4 [Fantastic Four] Character from your HAND onto your FIELD (choose none to skip)', from: cand, min: 0, prefer: 'high' });
          const to = c.length ? askSpot(A, 'to', c[0], A.spots(A.p)) : null;
          if (c.length && to) A.place(c[0], to, 'Back in Time');
        }
      }]
    },

    /* ============================ HIJAU ============================ */
    /* 「End of Time」Sylvie — UNIQUE */
    'BP02-033': {
      unique: true,
      acti: [{
        id: 'end', zone: 'BATTLE', once: true, label: "End of Time: move 1 of your Characters from VOID to the bottom of your Deck, then prune 1 opponent Lv3-or-lower Character in BATTLE",
        can: A => A.voidOf(A.p).length > 0,
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Characters in VOID to move to the bottom of your Deck', from: A.voidOf(A.p), prefer: 'low' });
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv3-or-lower Characters in BATTLE to Prune", from: oppBattleLv(A, 3), prefer: 'high' });
          if (!c.length) return;
          A.toDeckBottom(c[0], 'End of Time');
          t.forEach(i => { if (A.loc(i)) A.prune(i, 'End of Time'); });
        }
      }],
      trig: [{
        id: 'turnend', zone: 'BATTLE', label: 'End of Time',
        when: e => e.k === 'TURN_END',
        run: A => { if (A.zone(A.self) === 'BATTLE') A.toHand(A.self, 'End of Time'); }
      }]
    },
    /* 「Behind Enemy Lines」Ghost — "your opponent" = lawan pengendali Ghost (terpasang di Karakter lawan → lawannya adalah Anda). */
    'BP02-034': {
      auto: [{ stat: 'p', zone: 'FIELD', value: (A, src, tgt) => (A.ctrl(tgt) === A.opp(A.ctrl(src)) && slotOf(A, tgt) === 'F' && !A.isFd(tgt) ? 2000 : 0) }],
      acti: [{
        id: 'ghost', zone: 'HAND', counter: true, label: 'Behind Enemy Lines: attach this card to 1 Character with Lv4 or lower on the FIELD',
        can: A => A.allChars().some(i => A.lv(i) <= 4),
        run: A => {
          const h = A.ask('h', { text: "Choose 1 Character with Lv4 or lower on the FIELD (yours or your opponent's) to attach this card to", from: A.allChars().filter(i => A.lv(i) <= 4), prefer: 'low' });
          if (h.length) A.attach(A.self, h[0]);
        }
      }]
    },
    /* 「Grapple Arrow」Hawkeye — UNIQUE */
    'BP02-035': {
      unique: true,
      acti: [{
        id: 'grapple', zone: 'FIELD', counter: true, once: true, label: 'Grapple Arrow: discard the top card of your Deck, 1 of your Characters takes BATTLE-BASE MOVE',
        can: A => A.deck(A.p).length > 0 && A.chars(A.p).some(i => A.bbmDests(i).length > 0),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Characters on the FIELD to take BATTLE-BASE MOVE', from: A.chars(A.p).filter(i => A.bbmDests(i).length > 0), prefer: 'high' });
          const to = c.length ? A.pick('to', 'Move ' + A.name(c[0]) + ' to', slotOpts(A, A.bbmDests(c[0]))) : null;
          const got = A.mill(A.p, 1, 'Grapple Arrow');
          if (got.length && c.length && to && A.loc(c[0])) A.bbm(c[0], to, 'Grapple Arrow');
        }
      }]
    },
    /* 「Base Dismantlement」Winter Soldier */
    'BP02-038': {
      trig: [{
        id: 'disc', zone: 'RETREAT', optional: true, label: 'Base Dismantlement',
        text: "Retreat 2 of your opponent's Face-Down Cards in BASE at random?",
        when: discardedSelf,
        can: A => A.set(A.opp(A.p)).length > 0,
        run: A => {
          const o = A.opp(A.p);
          for (let k = 0; k < 2; k++) { const s = A.set(o); if (!s.length) break; A.retreat(s[A.rand(s.length)], 'Base Dismantlement'); }
        }
      }]
    },
    /* 「Base Evacuation」New Falcon */
    'BP02-039': {
      trig: [{
        id: 'bbm', zone: 'FIELD', once: true, optional: true, label: 'Base Evacuation',
        text: 'Discard 1 card from your HAND to return 1 of your Lv3-or-lower [Human] Characters from RETREAT to your HAND?',
        when: bbmSelf,
        can: A => A.hand(A.p).length > 0,
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 card in your HAND to discard', from: A.hand(A.p), prefer: 'low' });
          if (d.length && A.discard(d[0], 'Base Evacuation') !== false) A.job.step2 = true;
        },
        after: A => {
          const r = A.ask('r', { text: 'Choose 1 of your Lv3-or-lower [Human] Characters in RETREAT to return to your HAND', from: A.ret(A.p).filter(i => A.origLv(i) <= 3 && isHuman(A, i)), prefer: 'high' });
          r.forEach(i => A.toHand(i, 'Base Evacuation'));
        }
      }]
    },

    /* ============================ ORANGE ============================ */
    /* 「Sniper Beam」Cyclops — "enters BATTLE" = masuk FIELD ke area BATTLE atau BATTLE-BASE MOVE dari BASE ke BATTLE. */
    'BP02-042': {
      trig: [{
        id: 'snipe', zone: 'BATTLE', once: true, optional: true, label: 'Sniper Beam',
        text: 'Discard the top 2 cards of your Deck (that Character gets Power-2000 this turn)?',
        when: (e, self, A) => {
          if (e.k !== 'ENTER' && e.k !== 'BBMOVE') return false;
          const c = e.c;
          if (!c || A.ctrl(c) !== A.opp(A.ctrl(self)) || !A.slot(c) || A.isFd(c) || !A.slot(self)) return false;
          return S.distance(A.slot(self), A.slot(c)) >= 4;
        },
        can: A => A.deck(A.p).length >= 2,
        run: A => {
          const c = ev(A).c;
          const got = A.mill(A.p, 2, 'Sniper Beam');
          if (got.length === 2 && A.loc(c) && A.slot(c)) A.mod(c, 'p', -2000, 'Sniper Beam');
        }
      }]
    },
    /* 「Sorcerer Supreme」Wong — UNIQUE */
    'BP02-043': {
      unique: true,
      trig: [{
        id: 'atk', zone: 'BATTLE', once: true, optional: true, label: 'Sorcerer Supreme',
        text: 'Move 1 of your other Characters from BATTLE to the bottom of your Deck (reveal the top card of your Deck; if its name differs from all your Characters in BATTLE, place it onto your BATTLE)?',
        when: attackSelf,
        can: A => A.battleChars(A.p).some(i => i !== A.self),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your other Characters in BATTLE to move to the bottom of your Deck', from: A.battleChars(A.p).filter(i => i !== A.self), prefer: 'low' });
          if (!c.length) return;
          A.toDeckBottom(c[0], 'Sorcerer Supreme');
          const top = A.deck(A.p)[0];
          if (!top) return;
          A.showCards([top], 'Sorcerer Supreme');
          if (A.battleChars(A.p).some(i => !diffName(A, i, top))) { A.log('Sorcerer Supreme: ' + A.name(top) + ' has the same name as one of your Characters in BATTLE, so it stays on top of your Deck.'); return; }
          if (!A.emptySlots(A.p).length) { A.log('Sorcerer Supreme: no empty area in your BATTLE, so ' + A.name(top) + ' stays on top of your Deck.'); return; }
          A.job.top = top; A.job.step2 = true;
        },
        after: A => {
          const top = A.job.top;
          const to = A.pick('to', 'Choose an empty area in your BATTLE for ' + A.name(top), slotOpts(A, A.emptySlots(A.p)));
          if (to) A.place(top, to, 'Sorcerer Supreme');
        }
      }]
    },
    /* 「Asgardian Lineage」Angela */
    'BP02-045': {
      trig: [{
        id: 'call', zone: 'BATTLE', optional: true, label: 'Asgardian Lineage',
        text: 'Prune 1 card from your HAND to attach 1 [Asgard] Character from your RETREAT to this card?',
        when: calledEnter,
        can: A => A.hand(A.p).length > 0 && A.ret(A.p).some(i => isAsgard(A, i)),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 card in your HAND to Prune', from: A.hand(A.p), prefer: 'low' });
          const c = A.ask('c', { text: 'Choose 1 [Asgard] Character in your RETREAT to attach to this card', from: A.ret(A.p).filter(i => isAsgard(A, i)), prefer: 'high' });
          if (!d.length || A.prune(d[0], 'Asgardian Lineage') === false) return;
          if (c.length && A.loc(A.self)) A.attach(c[0], A.self);
        }
      }]
    },
    /* 「Chaos Surge」Wiccan — UNIQUE; AIR STRIKE bersyarat lewat def.abil. */
    'BP02-046': {
      unique: true,
      auto: [{ stat: 'p', zone: 'BATTLE', value: (A, src, tgt) => {
        if (tgt !== src) return 0;
        const p = A.ctrl(src);
        if (!A.ret(p).some(i => nameHas(A, i, 'Scarlet Witch'))) return 0;
        return A.chars(p).filter(i => i !== src && isMutant(A, i)).reduce((s, i) => s + A.pw(i), 0);
      } }],
      abil: (A, self) => (A.ret(A.ctrl(self)).some(i => nameHas(A, i, 'Vision')) ? ['air'] : [])
    },
    /* 「Pass The Torch」Professor X — UNIQUE */
    'BP02-047': {
      unique: true,
      acti: [{
        id: 'torch', zone: 'BASE', once: true, label: 'Pass The Torch: attach 1 [Mutant] Character from your RETREAT to this card',
        can: A => !A.host(A.self) && A.attached(A.self).length <= 2 && A.ret(A.p).some(i => isMutant(A, i)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 [Mutant] Character in your RETREAT to attach to this card', from: A.ret(A.p).filter(i => isMutant(A, i)), prefer: 'high' });
          if (c.length) A.attach(c[0], A.self);
        }
      }, {
        id: 'flip', zone: 'BASE', once: true, label: 'Pass The Torch: reveal 1 of your Face-Down Cards in BASE (flip it if its Lv equals the number of your cards in BASE)',
        can: A => A.set(A.p).length > 0,
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 of your Face-Down Cards in BASE to reveal', from: A.set(A.p), prefer: 'high' });
          if (!s.length) return;
          const X = A.base(A.p).length;
          A.showCards(s, 'Pass The Torch');
          if (A.origLv(s[0]) === X) A.flip(s[0], 'Pass The Torch');
          else A.log('Pass The Torch: ' + A.name(s[0]) + ' is Lv' + A.origLv(s[0]) + ', not Lv' + X + ', so it stays face-down.');
        }
      }]
    },
    /* 「Soul Transference Spell」Doctor Strange */
    'BP02-049': {
      trig: [{
        id: 'call', zone: 'FIELD', optional: true, label: 'Soul Transference Spell',
        text: 'Discard 2 cards from your HAND to swap 1 [Human] or [Mutant] Character in your RETREAT with this card?',
        when: calledEnter,
        can: A => A.hand(A.p).length >= 2,
        run: A => {
          const d = A.ask('d', { text: 'Choose 2 cards in your HAND to discard', from: A.hand(A.p), min: 2, max: 2 });
          d.forEach(i => A.discard(i, 'Soul Transference Spell'));
          if (d.length === 2) A.job.step2 = true;
        },
        after: A => {
          if (!['BATTLE', 'BASE'].includes(A.zone(A.self))) return;
          const r = A.ask('r', { text: 'Choose 1 [Human] or [Mutant] Character in your RETREAT to swap with this card', from: A.ret(A.p).filter(i => isHuman(A, i) || isMutant(A, i)), prefer: 'high' });
          if (r.length) A.swap(r[0], A.self, 'Soul Transference Spell');
        }
      }]
    },
    /* 「Lightning of Judgment」Odin — Lv di RETREAT = Lv cetak, Lv di BATTLE = Lv saat ini. */
    'BP02-050': {
      acti: [{
        id: 'judge', zone: 'FIELD', once: true, label: 'Lightning of Judgment: prune this card, then prune 1 [Asgard] Character in your RETREAT and 1 opponent Character in BATTLE with the same Lv',
        can: A => A.ret(A.p).some(i => isAsgard(A, i) && oppBattle(A).some(o => !A.immune(o) && A.lv(o) === A.origLv(i))),
        run: A => {
          const opps = oppBattle(A);
          const r = A.ask('r', { text: 'Choose 1 [Asgard] Character in your RETREAT to Prune', from: A.ret(A.p).filter(i => isAsgard(A, i) && opps.some(o => !A.immune(o) && A.lv(o) === A.origLv(i))), prefer: 'low' });
          const t = r.length ? A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE with Lv" + A.origLv(r[0]) + ' to Prune', from: opps.filter(o => A.lv(o) === A.origLv(r[0])), prefer: 'high' }) : [];
          if (A.prune(A.self, 'Lightning of Judgment') === false) return;
          if (!r.length || !t.length) return;
          A.prune(r[0], 'Lightning of Judgment');
          if (A.loc(t[0])) A.prune(t[0], 'Lightning of Judgment');
        }
      }]
    },
    /* 「Bifrost Crossing」Heimdall — UNIQUE; tidak menaruh → tidak ditutup (RS-093). */
    'BP02-051': {
      unique: true,
      acti: [{
        id: 'bifrost', zone: 'BASE', once: true, label: 'Bifrost Crossing: discard 1 card from your HAND (you may place 1 [Asgard] Character from your HAND into your BASE and turn this card face-down)',
        can: A => A.hand(A.p).length > 0,
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 card in your HAND to discard', from: A.hand(A.p), prefer: 'low' });
          if (d.length && A.discard(d[0], 'Bifrost Crossing') !== false) A.job.step2 = true;
        },
        after: A => {
          if (A.baseRoom(A.p) < 1) return;
          const cand = A.hand(A.p).filter(i => isAsgard(A, i) && !S.uniqueBlocked(A.st, i, A.p));
          if (!cand.length) return;
          const c = A.ask('c', { text: 'You may place 1 [Asgard] Character from your HAND into your BASE (this card is then turned face-down). Choose none to skip.', from: cand, min: 0, prefer: 'high' });
          if (c.length && A.place(c[0], 'BASE', 'Bifrost Crossing') && A.zone(A.self) === 'BASE') A.cover(A.self, 'Bifrost Crossing');
        }
      }]
    },
    /* 「Awaken of Einherjar」Valkyrie — UNIQUE; "characters in BASE" = Karakter terbuka di BASE. */
    'BP02-052': {
      unique: true,
      auto: [{ stat: 'p', zone: 'BATTLE', value: (A, src, tgt) => (tgt === src ? 1000 * baseChars(A, A.ctrl(src)).length : 0) }],
      acti: [{
        id: 'einherjar', zone: 'FIELD', once: true, label: 'Awaken of Einherjar: retreat 1 of your Face-Down Cards in BASE, then place 1 Lv1 Character from your RETREAT into your BASE',
        can: A => A.set(A.p).length > 0,
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 of your Face-Down Cards in BASE to retreat', from: A.set(A.p), prefer: 'low' });
          if (s.length && A.retreat(s[0], 'Awaken of Einherjar') !== false) A.job.step2 = true;
        },
        after: A => {
          if (A.baseRoom(A.p) < 1) return;
          const c = A.ask('c', { text: 'Choose 1 Lv1 Character in your RETREAT to place into your BASE', from: A.ret(A.p).filter(i => A.origLv(i) === 1 && !S.uniqueBlocked(A.st, i, A.p)), prefer: 'high' });
          if (c.length) A.place(c[0], 'BASE', 'Awaken of Einherjar');
        }
      }]
    },
    /* 「Mind Takeover」Phoenix */
    'BP02-053': {
      auto: [
        { stat: 'lv', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt ? 1 : 0) },
        { stat: 'r', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt ? 1 : 0) },
        { stat: 'p', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt ? 1000 : 0) }
      ],
      acti: [{
        id: 'take', zone: 'HAND', label: 'Mind Takeover: prune 1 Character in your RETREAT, then attach this card to 1 of your Characters on the FIELD',
        can: A => A.chars(A.p).length > 0 && A.ret(A.p).length > 0,
        run: A => {
          const pr = A.ask('pr', { text: 'Choose 1 Character in your RETREAT to Prune', from: A.ret(A.p), prefer: 'low' });
          const h = A.ask('h', { text: 'Choose 1 of your Characters on the FIELD to attach this card to', from: A.chars(A.p), prefer: 'high' });
          if (!pr.length || A.prune(pr[0], 'Mind Takeover') === false) return;
          if (h.length && A.loc(h[0])) A.attach(A.self, h[0]);
        }
      }]
    },
    /* 「Veil of Mind」Professor X — UNIQUE; X = Weakness Anda (area BATTLE kosong). */
    'BP02-054': {
      unique: true,
      auto: [{ stat: 'r', zone: 'BATTLE', value: (A, src, tgt) => (A.ctrl(tgt) === A.opp(A.ctrl(src)) && slotOf(A, tgt) === 'F' && !A.isFd(tgt) ? -A.emptySlots(A.ctrl(src)).length : 0) }],
      trig: [{
        id: 'void', zone: 'VOID', optional: true, label: 'Veil of Mind',
        text: 'Prune 1 [Mutant] Character from your HAND to place this card from VOID onto your BATTLE?',
        when: (e, self) => e.k === 'PRUNED' && e.c === self && e.from === 'ret',
        can: A => A.hand(A.p).some(i => isMutant(A, i)) && A.emptySlots(A.p).length > 0 && A.canPlace(A.self, A.p),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 [Mutant] Character in your HAND to Prune', from: A.hand(A.p).filter(i => isMutant(A, i)), prefer: 'low' });
          const to = A.pick('to', 'Choose an empty area in your BATTLE for 「Veil of Mind」Professor X', slotOpts(A, A.emptySlots(A.p)));
          if (!d.length || A.prune(d[0], 'Veil of Mind') === false) return;
          if (to) A.place(A.self, to, 'Veil of Mind');
        }
      }]
    },
    /* 「Sneak Card Steal」Gambit */
    'BP02-055': {
      trig: [{
        id: 'call', zone: 'FIELD', optional: true, label: 'Sneak Card Steal',
        text: 'Return 1 of your orange Lv5-or-higher Characters from RETREAT to your HAND?',
        when: calledEnter,
        can: A => A.ret(A.p).some(i => A.color(i) === ORANGE && A.origLv(i) >= 5),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your orange Lv5-or-higher Characters in RETREAT to return to your HAND', from: A.ret(A.p).filter(i => A.color(i) === ORANGE && A.origLv(i) >= 5), prefer: 'high' });
          c.forEach(i => A.toHand(i, 'Sneak Card Steal'));
        }
      }]
    },
    /* 「Assisted Strike」X-23 — UNIQUE, BLOCK; Lv berubah menjadi 0 di FIELD. */
    'BP02-056': {
      unique: true, block: true,
      auto: [{ stat: 'lv', zone: 'FIELD', value: (A, src, tgt) => (tgt === src ? { set: 0 } : 0) }],
      trig: [{
        id: 'hand', zone: 'HAND', optional: true, label: 'Assisted Strike',
        text: 'Place this card from your HAND onto your BATTLE and return the attacked [X-Men] Character to your HAND?',
        when: (e, self, A) => e.k === 'ATTACK' && !!e.tg && !e.air && A.ctrl(e.a) === A.opp(A.p) && A.ctrl(e.tg) === A.p && hasTrait(A, e.tg, 'X-Men'),
        can: A => A.zone(A.self) === 'HAND' && A.emptySlots(A.p).length > 0 && A.canPlace(A.self, A.p) && A.zone(ev(A).tg) === 'BATTLE',
        run: A => {
          const to = A.pick('to', 'Choose an empty area in your BATTLE for 「Assisted Strike」X-23', slotOpts(A, A.emptySlots(A.p)));
          if (!to || !A.place(A.self, to, 'Assisted Strike')) return;
          const c = ev(A).tg;
          if (A.zone(c) === 'BATTLE') A.toHand(c, 'Assisted Strike');
        }
      }]
    },
    /* 「Hegemony Counter」Shang-Chi — UNIQUE */
    'BP02-057': {
      unique: true,
      auto: [{ stat: 'r', zone: 'BATTLE', value: (A, src, tgt) => (tgt === src && A.battleChars(A.ctrl(src)).length < A.battleChars(A.opp(A.ctrl(src))).length ? 1 : 0) }],
      trig: [{
        id: 'call', zone: 'BATTLE', label: 'Hegemony Counter',
        when: calledEnter,
        can: A => baseChars(A, A.p).some(i => isHuman(A, i)) && oppBattle(A).some(i => A.r(i) >= 4),
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's R4-or-higher Characters in BATTLE to retreat", from: oppBattle(A).filter(i => A.r(i) >= 4), prefer: 'high' });
          if (t.length && A.retreat(t[0], 'Hegemony Counter') !== false && A.loc(A.self)) A.mod(A.self, 'r', -1, 'Hegemony Counter');
        }
      }]
    },
    /* 「Mirror Dimension」Doctor Strange — UNIQUE; tanpa "may" = wajib bila ada 3 kartu di RETREAT (RS-093). */
    'BP02-059': {
      unique: true,
      trig: [{
        id: 'mirror', zone: 'BATTLE', once: true, label: 'Mirror Dimension',
        when: (e, self, A) => e.k === 'ATTACK' && A.ctrl(e.a) === A.opp(A.ctrl(self)),
        can: A => A.ret(A.p).length >= 3,
        run: A => {
          const pr = A.ask('pr', { text: 'Choose 3 Characters in your RETREAT to Prune', from: A.ret(A.p), min: 3, max: 3, prefer: 'low' });
          const a = ev(A).a;
          pr.forEach(i => A.prune(i, 'Mirror Dimension'));
          if (pr.length === 3 && A.loc(a) && !A.immune(a)) A.setStat(a, 'r', 1, 'Mirror Dimension');
        }
      }]
    },
    /* 「Sling Ring Escape」Wong */
    'BP02-060': {
      trig: [{
        id: 'ret', zone: 'RETREAT', optional: true, label: 'Sling Ring Escape',
        text: 'Discard the top card of your Deck to put this card from RETREAT on top of your Deck?',
        when: fromFieldToRet,
        can: A => A.deck(A.p).length > 0,
        run: A => {
          const got = A.mill(A.p, 1, 'Sling Ring Escape');
          if (got.length && A.zone(A.self) === 'RETREAT') A.toDeckTop(A.self, 'Sling Ring Escape');
        }
      }]
    },
    /* 「Sword of Bone」Doctor Strange — UNIQUE */
    'BP02-061': {
      unique: true,
      trig: [{
        id: 'call', zone: 'FIELD', optional: true, label: 'Sword of Bone',
        text: 'Move 6 of your Characters from VOID to the bottom of your Deck (then you may retreat 1 opponent Character on the FIELD)?',
        when: calledEnter,
        can: A => A.voidOf(A.p).length >= 6,
        run: A => {
          const c = A.ask('c', { text: 'Choose 6 Characters in your VOID to move to the bottom of your Deck', from: A.voidOf(A.p), min: 6, max: 6, prefer: 'low' });
          const t = A.ask('t', { text: "You may choose 1 of your opponent's Characters on the FIELD to retreat (choose none to skip)", from: A.chars(A.opp(A.p)), min: 0, prefer: 'high' });
          if (c.length < 6) return;
          c.forEach(i => A.toDeckBottom(i, 'Sword of Bone'));
          t.forEach(i => { if (A.loc(i)) A.retreat(i, 'Sword of Bone'); });
        }
      }]
    },
    /* 「Through The Storm」Mighty Thor — masuk RETREAT dari mana pun. */
    'BP02-062': {
      trig: [{
        id: 'ret', zone: 'RETREAT', label: 'Through The Storm',
        when: (e, self) => e.k === 'RETREATED' && e.c === self && !e.fd,
        can: A => A.chars(A.opp(A.p)).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters on the FIELD (Power-1000 this turn)", from: A.chars(A.opp(A.p)), prefer: 'high' });
          t.forEach(i => A.mod(i, 'p', -1000, 'Through The Storm'));
        }
      }]
    },
    /* 「Undying Blessing」Frigga — UNIQUE */
    'BP02-063': {
      unique: true,
      trig: [{
        id: 'bless', zone: 'BASE', once: true, optional: true, label: 'Undying Blessing',
        text: A => 'Place ' + A.name(ev(A).c) + ' from your RETREAT onto your FIELD, then prune this card?',
        when: (e, self, A) => e.k === 'RETREATED' && e.from === 'field' && e.fromZone !== 'att' && !e.fd && e.c !== self && e.ctrl === A.ctrl(self) &&
          (e.lv != null ? e.lv : A.origLv(e.c)) === 6 && isAsgard(A, e.c) &&
          (e.cause === 'lost the fight' || e.cause === 'BOTH LOSE' || e.by === A.opp(A.ctrl(self))),
        can: A => A.zone(ev(A).c) === 'RETREAT' && A.canPlace(ev(A).c, A.p),
        run: A => {
          const c = ev(A).c;
          const to = askSpot(A, 'to', c, A.spots(A.p));
          if (to && A.placeOnto(c, to, A.p, 'Undying Blessing') && A.zone(A.self) === 'BASE') A.prune(A.self, 'Undying Blessing');
        }
      }]
    },
    /* 「Causality Control」Franklin Richards */
    'BP02-064': {
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Causality Control',
        text: "Prune 1 of your opponent's Lv4-or-lower Characters on the FIELD (then move this card to the bottom of your Deck)?",
        when: enterSelf,
        can: A => batCards(A, A.p).some(i => /Mr\.\s?Fantastic/.test(charName(A, i))) && batCards(A, A.p).some(i => nameHas(A, i, 'Invisible Woman')) &&
          A.chars(A.opp(A.p)).some(i => A.lv(i) <= 4),
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv4-or-lower Characters on the FIELD to Prune", from: A.chars(A.opp(A.p)).filter(i => A.lv(i) <= 4), prefer: 'high' });
          if (t.length && A.prune(t[0], 'Causality Control') !== false && A.loc(A.self) && ['BATTLE', 'BASE'].includes(A.zone(A.self))) A.toDeckBottom(A.self, 'Causality Control');
        }
      }]
    },
    /* 「Pack Hunt」Sabretooth */
    'BP02-069': {
      acti: [{
        id: 'hunt', zone: 'BASE', once: true, label: 'Pack Hunt: prune 1 of your other Characters in BASE, then prune this card and 1 opponent Lv4-or-lower Character on the FIELD',
        can: A => baseChars(A, A.p).some(i => i !== A.self),
        run: A => {
          const b = A.ask('b', { text: 'Choose 1 of your other Characters in BASE to Prune', from: baseChars(A, A.p).filter(i => i !== A.self), prefer: 'low' });
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv4-or-lower Characters on the FIELD to Prune", from: A.chars(A.opp(A.p)).filter(i => A.lv(i) <= 4), prefer: 'high' });
          if (!b.length || A.prune(b[0], 'Pack Hunt') === false) return;
          if (A.zone(A.self) === 'BASE') A.prune(A.self, 'Pack Hunt');
          t.forEach(i => { if (A.loc(i)) A.prune(i, 'Pack Hunt'); });
        }
      }]
    },
    /* 「Time Lover」Sharon Carter — UNIQUE; "your character enters the field" termasuk kartu ini sendiri. */
    'BP02-070': {
      unique: true,
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Time Lover',
        text: 'Return 1 Lv6 Character with [Captain America] in its name from your RETREAT to your HAND, then prune this card?',
        when: (e, self, A) => e.k === 'ENTER' && !e.att && e.p === A.ctrl(self),
        can: A => A.ret(A.p).some(i => A.origLv(i) === 6 && nameHas(A, i, 'Captain America')),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 Lv6 Character with [Captain America] in its name in your RETREAT to return to your HAND', from: A.ret(A.p).filter(i => A.origLv(i) === 6 && nameHas(A, i, 'Captain America')), prefer: 'high' });
          if (c.length && A.toHand(c[0], 'Time Lover') && A.loc(A.self) && ['BATTLE', 'BASE'].includes(A.zone(A.self))) A.prune(A.self, 'Time Lover');
        }
      }]
    },

    /* ============================ PURPLE ============================ */
    /* 「Genius Burden」Doctor Doom — UNIQUE */
    'BP02-071': {
      unique: true,
      auto: [
        { stat: 'lv', zone: 'FIELD', value: (A, src, tgt) => (tgt === src ? A.attached(src).length : 0) },
        { stat: 'r', zone: 'FIELD', value: (A, src, tgt) => (tgt === src ? A.attached(src).length : 0) }
      ],
      acti: [{
        id: 'burden', zone: 'BATTLE', counter: true, once: true, label: 'Genius Burden: attach 1 [Doombot] or [Buster] Character from your HAND to this card',
        can: A => !A.host(A.self) && A.hand(A.p).some(i => doomOrBuster(A, i)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 Character with [Doombot] or [Buster] in its name in your HAND to attach to this card', from: A.hand(A.p).filter(i => doomOrBuster(A, i)), prefer: 'low' });
          if (!c.length) return;
          A.attach(c[0], A.self);
          if (A.host(c[0]) === A.self && upCards(A, A.p).some(i => nameHas(A, i, 'Buster')) && A.hand(A.p).length) A.job.step2 = true;
        },
        after: A => {
          const d = A.ask('d', { text: 'Choose 1 card in your HAND to discard (Genius Burden)', from: A.hand(A.p), prefer: 'low' });
          d.forEach(i => A.discard(i, 'Genius Burden'));
        }
      }]
    },
    /* 「Hidden Strategist」Professor X — UNIQUE */
    'BP02-072': {
      unique: true,
      auto: [{ stat: 'lv', zone: 'BASE', value: (A, src, tgt) => (tgt === src ? 2 : 0) }],
      acti: [{
        id: 'strat', zone: 'BASE', once: true, label: "Hidden Strategist: discard 1 [Mutant] Character from your HAND (if your BATTLE Lv total is lower than your opponent's, you may place it onto your BATTLE)",
        can: A => A.hand(A.p).some(i => isMutant(A, i)),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 [Mutant] Character in your HAND to discard', from: A.hand(A.p).filter(i => isMutant(A, i)), prefer: 'high' });
          if (!d.length || A.discard(d[0], 'Hidden Strategist') === false) return;
          A.job.c0 = d[0]; A.job.step2 = true;
        },
        after: A => {
          const c = A.job.c0;
          if (A.zone(c) !== 'RETREAT') return;
          if (!(lvSum(A, A.p) < lvSum(A, A.opp(A.p)))) { A.log('Hidden Strategist: the total Lv of your Characters in BATTLE is not lower than your opponent\'s, so ' + A.name(c) + ' stays in your RETREAT.'); return; }
          if (!A.emptySlots(A.p).length || S.uniqueBlocked(A.st, c, A.p)) return;
          const to = A.pick('to', 'You may place ' + A.name(c) + ' onto your BATTLE', slotOpts(A, A.emptySlots(A.p)).concat([{ v: 'none', label: 'Do not place it' }]));
          if (to && to !== 'none') A.place(c, to, 'Hidden Strategist');
        }
      }]
    },
    /* 「The Conqueror」Kang — UNIQUE; DOUBLE ATTACK bersyarat lewat def.abil. */
    'BP02-075': {
      unique: true,
      abil: (A, self) => (A.voidOf(A.ctrl(self)).length >= 7 ? ['double'] : []),
      acti: [{
        id: 'conquer', zone: 'HAND', label: 'The Conqueror: place this card from your HAND onto your FIELD (5+ Characters in your VOID)',
        can: A => A.voidOf(A.p).length >= 5 && A.canPlace(A.self, A.p),
        run: A => {
          const to = askSpot(A, 'to', A.self, A.spots(A.p));
          if (to) A.place(A.self, to, 'The Conqueror');
        }
      }]
    },
    /* 「Rend the Mind」Doombot */
    'BP02-076': {
      acti: [{
        id: 'rend', zone: 'HAND', label: 'Rend the Mind: swap this card with 1 of your [Doombot] / [Buster] cards with a different name on the FIELD',
        can: A => upCards(A, A.p).some(i => doomOrBuster(A, i) && diffName(A, i, A.self)),
        run: A => {
          const f = A.ask('f', { text: 'Choose 1 of your cards on the FIELD with [Doombot] or [Buster] in its name (different name) to swap with this card', from: upCards(A, A.p).filter(i => doomOrBuster(A, i) && diffName(A, i, A.self)), prefer: 'low' });
          if (f.length) A.swapHand(A.self, f[0], 'Rend the Mind');
        }
      }],
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Rend the Mind',
        text: "Discard the top card of your Deck to retreat 1 of your opponent's Lv3-or-lower Characters in BATTLE?",
        when: enterSelf,
        can: A => A.deck(A.p).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Lv3-or-lower Characters in BATTLE to retreat", from: oppBattleLv(A, 3), prefer: 'high' });
          const got = A.mill(A.p, 1, 'Rend the Mind');
          if (got.length) t.forEach(i => { if (A.loc(i)) A.retreat(i, 'Rend the Mind'); });
        }
      }]
    },
    /* 「Wreckage Barrier」Doombot */
    'BP02-077': {
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Wreckage Barrier',
        text: 'Place up to 3 Characters with [Doombot] or [Buster] in their names from your RETREAT onto your BATTLE?',
        when: (e, self, A) => enterSelf(e, self) && A.tp === A.opp(A.ctrl(self)),
        can: A => A.emptySlots(A.p).length > 0 && A.ret(A.p).some(i => doomOrBuster(A, i)),
        run: A => {
          const slots = A.emptySlots(A.p), n = Math.min(3, slots.length);
          const c = A.ask('c', { text: 'Choose up to ' + n + ' Characters with [Doombot] or [Buster] in their names in your RETREAT to place onto your BATTLE', from: A.ret(A.p).filter(i => doomOrBuster(A, i)), min: 0, max: n, prefer: 'high' });
          const left = slots.slice();
          const to = c.map((i, k) => { const v = A.pick('s' + k, 'Choose an empty area in your BATTLE for ' + A.name(i), slotOpts(A, left)); if (v) left.splice(left.indexOf(v), 1); return v; });
          c.forEach((i, k) => { if (to[k]) A.place(i, to[k], 'Wreckage Barrier'); });
        }
      }, {
        id: 'end', zone: 'FIELD', label: 'Wreckage Barrier',
        when: e => e.k === 'TURN_END',
        can: A => A.battleChars(A.p).some(i => !nameHas(A, i, 'Doctor Doom')),
        run: A => {
          let did = false;
          A.battleChars(A.p).filter(i => !nameHas(A, i, 'Doctor Doom')).forEach(i => { if (A.loc(i) && A.prune(i, 'Wreckage Barrier') !== false) did = true; });
          if (did) A.voidOf(A.p).filter(i => nameHas(A, i, 'Doombot')).forEach(i => A.toDeckBottom(i, 'Wreckage Barrier'));
        }
      }]
    },
    /* 「Psychic Riposte」Psylocke — X = jumlah Weakness kedua pemain. */
    'BP02-078': {
      auto: [
        { stat: 'r', zone: 'FIELD', value: (A, src, tgt) => (tgt === src ? A.emptySlots(0).length + A.emptySlots(1).length : 0) },
        { stat: 'p', zone: 'FIELD', value: (A, src, tgt) => (tgt === src ? 1000 * (A.emptySlots(0).length + A.emptySlots(1).length) : 0) }
      ],
      trig: [{
        id: 'end', zone: 'FIELD', label: 'Psychic Riposte',
        when: (e, self, A) => e.k === 'TURN_END' && e.p === A.ctrl(self),
        can: A => A.emptySlots(A.p).length > 0 && A.emptySlots(A.opp(A.p)).length > 0 && A.deck(A.p).length > 0 && A.baseRoom(A.p) > 0,
        run: A => { A.setTop(A.p, 1, 'Psychic Riposte'); }
      }]
    },
    /* 「The Nightsword」Hela */
    'BP02-079': {
      trig: [{
        id: 'enter', zone: 'FIELD', label: 'The Nightsword',
        when: enterSelf,
        can: A => baseChars(A, A.p).some(i => isAsgard(A, i)) && oppBattle(A).length > 0,
        run: A => {
          const X = baseChars(A, A.p).filter(i => isAsgard(A, i)).length;
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-" + X * 1000 + ' this turn)', from: oppBattle(A), prefer: 'high' });
          t.forEach(i => A.mod(i, 'p', -1000 * X, 'The Nightsword'));
        }
      }]
    },
    /* 「Heir to Death」Angela */
    'BP02-080': {
      trig: [{
        id: 'enter', zone: 'FIELD', optional: true, label: 'Heir to Death',
        text: 'Discard the top card of your Deck (with a [Hela] Character in your RETREAT, place 1 [Asgard] Character with a different name from your RETREAT onto your FIELD)?',
        when: enterSelf,
        can: A => A.deck(A.p).length > 0,
        run: A => { const got = A.mill(A.p, 1, 'Heir to Death'); if (got.length) A.job.step2 = true; },
        after: A => {
          if (!A.ret(A.p).some(i => nameHas(A, i, 'Hela'))) { A.log('Heir to Death: no Character with [Hela] in its name in your RETREAT, so nothing else happens.'); return; }
          const cand = A.ret(A.p).filter(i => isAsgard(A, i) && diffName(A, i, A.self) && A.canPlace(i, A.p));
          if (!cand.length) return;
          const c = A.ask('c', { text: 'Choose 1 [Asgard] Character with a different name in your RETREAT to place onto your FIELD', from: cand, prefer: 'high' });
          const to = c.length ? askSpot(A, 'to', c[0], A.spots(A.p)) : null;
          if (c.length && to) A.placeOnto(c[0], to, A.p, 'Heir to Death');
        }
      }]
    },
    /* 「Hazareth Blast」Doombot — BACK lawan harus kosong (RS-093). */
    'BP02-082': {
      auto: [{ stat: 'p', zone: 'FIELD', value: (A, src, tgt) => (A.host(src) === tgt ? 2000 : 0) }],
      trig: [{
        id: 'blast', zone: 'BATTLE', once: true, optional: true, label: 'Hazareth Blast',
        text: "Discard the top card of your Deck to move the attacked Character to your opponent's BACK?",
        when: (e, self, A) => hostAttacks(e, self, A) && !!e.tg && !e.air && A.ctrl(e.tg) === A.opp(A.ctrl(self)),
        can: A => { const c = ev(A).tg; return A.deck(A.p).length > 0 && !!A.slot(c) && A.slot(c) !== 'B' && !A.at(A.opp(A.p), 'B') && !A.immune(c); },
        run: A => {
          const c = ev(A).tg;
          const got = A.mill(A.p, 1, 'Hazareth Blast');
          if (got.length && A.slot(c) && !A.immune(c)) A.battleMove(c, 'B', 'Hazareth Blast');
        }
      }]
    },
    /* 「Tempest Unleashed」Storm */
    'BP02-084': {
      trig: [{
        id: 'call', zone: 'FIELD', label: 'Tempest Unleashed',
        when: calledEnter,
        can: A => A.deck(A.p).length > 0,
        run: A => {
          const n0 = A.hand(A.p).length;
          A.draw(A.p, 1);
          if (A.hand(A.p).length <= n0) return;
          const s = A.set(A.opp(A.p));
          if (s.length) A.retreat(s[A.rand(s.length)], 'Tempest Unleashed');
        }
      }]
    },
    /* 「Tempest Surge」Storm */
    'BP02-085': {
      trig: [{
        id: 'lost', zone: 'RETREAT', optional: true, label: 'Tempest Surge',
        text: 'Retreat 1 of your Face-Down Cards in BASE to place this card from RETREAT onto your BATTLE (Power+3000 this turn)?',
        when: (e, self, A) => lostFightRet(e, self) && A.tp === A.owner(self),
        can: A => A.set(A.p).length > 0 && A.emptySlots(A.p).length > 0 && A.canPlace(A.self, A.p),
        run: A => {
          const s = A.ask('s', { text: 'Choose 1 of your Face-Down Cards in BASE to retreat', from: A.set(A.p), prefer: 'low' });
          const to = A.pick('to', 'Choose an empty area in your BATTLE for 「Tempest Surge」Storm', slotOpts(A, A.emptySlots(A.p)));
          if (!s.length || A.retreat(s[0], 'Tempest Surge') === false || !to) return;
          if (A.place(A.self, to, 'Tempest Surge') && A.loc(A.self)) A.mod(A.self, 'p', 3000, 'Tempest Surge');
        }
      }]
    },
  });


  /* ===================================================================
     CICILAN 3 (6 Des 2026, riwayat #179) — mesin 0.14.17 (o2.76). Dibuat dari e_en cards.js v7.96-bp02j (dicocokkan dengan
     PDF "MHR_BP02_Doomsday_English (6 Des siang)": teks, stat, dan fitur 87 kartu bernomor sama).
     Keputusan pemilik 6 Des 2026 (RS-094):
       Q1 003 "activation+1" = batas ONCE/TWICE PER TURN efek ACTI itu +1 giliran ini (COUNTER·ACTI juga; COUNTER CALL tidak).
       Q2 041 Sentry di BASE lawan dikendalikan lawan ("your" = pengendali); keluar FIELD → ke zona pemilik asli (seperti BP01-028).
       Q3 025 per efek pengurangan Power (aura AUTO juga) +1000, untuk Karakter mana pun di FRONT lawan sepanjang giliran itu.
       Q4 048 Counter Step dilewati: tidak ada COUNTER, COUNTER CALL, maupun BLOCK.
       Q5 058 jarak 3 hanya untuk serangan dari FRONT lawan.
     Kartu baru v7.96: 032 Doctor Doom, 073 Captain Marvel, 074 Thanos, 099 Clea. Nomor 099 dulu dibaca Spectrum (resolver lama
     dibuang; Spectrum kini BP02-0?? dan tidak ada di cards.js).
     Cicilan 5 (7 Des 2026, riwayat #182, RS-097): 10 kartu bernomor SEMENTARA BP02-087…096 (situs v7.99, `np:1`), termasuk Spectrum
     (kini BP02-089) dan Iceman (kini BP02-098). Blok tersendiri di akhir berkas; kunci sudah nomor resmi sejak riwayat #190.
     =================================================================== */
  const isTB = (A, i) => hasTrait(A, i, 'Thunderbolts');
  const isBOC = (A, i) => hasTrait(A, i, 'Black Order') || hasTrait(A, i, 'The Cabal');
  const fieldLv = (A, p) => A.chars(p).reduce((n, i) => n + A.lv(i), 0);
  const rebootTargets = A => A.chars(A.p).filter(i => isTB(A, i) && diffName(A, i, A.self) && A.limitedActis(i).length > 0);

  Object.assign(DEFS, {
    /* 「Reboot」New Black Widow — Q1: activation+1 */
    'BP02-003': {
      acti: [{
        id: 'reboot', zone: 'FIELD', once: true, label: 'Reboot: the ACTI effect of 1 of your [Thunderbolts] Characters with a different name gets activation+1 this turn',
        can: A => rebootTargets(A).length > 0,
        why: A => 'you need another [Thunderbolts] Character with a different name on your FIELD that has a ONCE/TWICE PER TURN ACTI effect.',
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your [Thunderbolts] Characters with a different name on the FIELD (its ACTI effect gets activation+1 this turn)', from: rebootTargets(A), prefer: 'high' });
          if (!c.length) return;
          const L = A.limitedActis(c[0]);
          const eff = A.pick('e', 'Choose the ACTI effect of ' + A.name(c[0]) + ' that gets activation+1', L.map(x => ({ v: x.id, label: x.label })));
          if (eff && A.loc(c[0])) A.actiPlus(c[0], eff, 'Reboot');
        }
      }]
    },
    /* 「Chaos Calamity」Scarlet Witch — UNIQUE; Q3 */
    'BP02-025': {
      unique: true,
      acti: [{
        id: 'chaos', zone: 'FIELD', counter: true, once: true, label: "Chaos Calamity: prune 1 Character in your RETREAT; Power-reductions to your opponent's Character on FRONT are increased by 1000 this turn",
        can: A => A.ret(A.p).length > 0,
        why: A => 'your RETREAT has no Character to prune.',
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Characters in RETREAT to prune', from: A.ret(A.p), prefer: 'low' });
          if (!c.length || A.prune(c[0], 'Chaos Calamity') === false) return;
          A.redPlus(A.opp(A.p), 'Chaos Calamity');
        }
      }]
    },
    /* 「Sovereign of Battleworld」Doctor Doom — UNIQUE; AUTO【BASE】 Lv+2 */
    'BP02-032': {
      unique: true,
      auto: [{ stat: 'lv', zone: 'BASE', value: (A, src, tgt) => tgt === src ? 2 : 0 }],
      acti: [{
        id: 'sovereign', zone: 'FIELD', counter: true, once: true, label: 'Sovereign of Battleworld: attach 1 [Doombot] Character from your HAND to 1 of your [Doctor Doom] Characters, then draw 1 card',
        can: A => A.hand(A.p).some(i => nameHas(A, i, 'Doombot')) && A.chars(A.p).some(i => nameHas(A, i, 'Doctor Doom')),
        why: A => 'you need a Character with Doombot in its name in your HAND and a Character with Doctor Doom in its name on your FIELD.',
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 Character with Doombot in its name in your HAND to attach', from: A.hand(A.p).filter(i => nameHas(A, i, 'Doombot')), prefer: 'high' });
          const h = A.ask('h', { text: 'Choose 1 of your Characters with Doctor Doom in its name on the FIELD to attach it to', from: A.chars(A.p).filter(i => nameHas(A, i, 'Doctor Doom')), prefer: 'high' });
          if (!d.length || !h.length) return;
          if (A.attach(d[0], h[0]) !== false && A.host(d[0]) === h[0]) A.draw(A.p, 1);
        }
      }]
    },
    /* 「The Void」Sentry — UNIQUE; Q2 (pola BP01-028: A.p = pengendali, kartu kembali ke pemiliknya saat keluar FIELD) */
    'BP02-041': {
      unique: true,
      acti: [{
        id: 'void', zone: 'HAND', counter: true, label: "The Void: place this card from your HAND into your opponent's BASE",
        can: A => { const op = A.opp(A.p); return A.setCount(op) === 0 && A.baseRoom(op) > 0 && A.canPlace(A.self, op); },
        why: A => 'your opponent must have 0 Face-Down Cards in BASE and room in BASE (and no card with the same name on their FIELD).',
        run: A => { A.placeOnto(A.self, 'BASE', A.opp(A.p), 'The Void'); }
      }],
      trig: [{
        id: 'start', zone: 'FIELD', label: 'The Void',
        when: (e, self, A) => e.k === 'TURN_START' && e.p === A.opp(A.p),
        can: A => fieldLv(A, A.p) > fieldLv(A, A.opp(A.p)),
        run: A => {
          const top = Math.max(...A.chars(A.p).map(i => A.lv(i)));
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters with the highest Lv on their FIELD: it is pruned (The Void)", from: A.chars(A.p).filter(i => A.lv(i) === top), p: A.opp(A.p), prefer: 'high' });
          t.forEach(i => A.prune(i, 'The Void'));
        }
      }]
    },
    /* 「Instant Strike」Wolverine — UNIQUE; Q4 */
    'BP02-048': {
      unique: true,
      noCounter: (A, self) => A.tp === A.ctrl(self)
    },
    /* 「Deflect Counter」Shang-Chi — Q5: jarak 3 hanya untuk serangan dari FRONT lawan */
    'BP02-058': {
      distIn: (A, self, atk, aslot) => A.phase === 'battle' && A.tp === A.opp(A.ctrl(self)) && aslot === 'F' ? 3 : null
    },
    /* 「Binary Form」Captain Marvel */
    'BP02-073': {
      trig: [{
        id: 'binary', zone: 'HAND', optional: true, label: 'Binary Form',
        text: 'Binary Form: discard this card from your HAND to place 1 Character with Captain Marvel in its name from your RETREAT onto your BATTLE?',
        when: (e, self, A) => e.k === 'RETREATED' && e.from === 'field' && e.fromZone === 'bat' && !e.fd && e.ctrl === A.p && A.owner(e.c) === A.p && nameHas(A, e.c, 'Captain Marvel') &&
          (e.cause === 'lost the fight' || e.cause === 'BOTH LOSE' || e.by === A.opp(A.p)),
        // Pilihan dibuat sebelum membuang; kartu ini sendiri ikut dihitung (sesudah dibuang ia ada di RETREAT).
        can: A => A.emptySlots(A.p).length > 0 && A.ret(A.p).concat([A.self]).some(i => nameHas(A, i, 'Captain Marvel')),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 Character with Captain Marvel in its name in your RETREAT to place onto your BATTLE (this card counts: it is discarded first)', from: A.ret(A.p).concat([A.self]).filter(i => nameHas(A, i, 'Captain Marvel')), prefer: 'high' });
          const to = A.pick('to', 'Choose an empty area in your BATTLE', slotOpts(A, A.emptySlots(A.p)));
          if (!c.length || !to || A.discard(A.self, 'Binary Form') === false) return;
          if (A.zone(c[0]) === 'RETREAT') A.place(c[0], to, 'Binary Form');
        }
      }]
    },
    /* 「Legion Commander」Thanos — UNIQUE */
    'BP02-074': {
      unique: true,
      trig: [{
        id: 'legion', zone: 'HAND', optional: true, label: 'Legion Commander',
        text: 'Legion Commander: place this card from your HAND onto your FIELD and draw 1 card?',
        when: (e, self, A) => e.k === 'ENTER' && !e.att && e.p === A.p && e.c !== self && isBOC(A, e.c),
        can: A => A.canPlace(A.self, A.p),
        run: A => {
          const to = askSpot(A, 'to', A.self, A.spots(A.p));
          if (to && A.place(A.self, to, 'Legion Commander')) A.draw(A.p, 1);
        }
      }, {
        id: 'cmd', zone: 'FIELD', once: true, optional: true, label: 'Legion Commander',
        text: 'Legion Commander: place that Character from VOID onto your BATTLE?',
        when: (e, self, A) => e.k === 'VOIDED' && e.c !== self && A.owner(e.c) === A.p && isBOC(A, e.c),
        can: A => A.emptySlots(A.p).length > 0 && A.zone(ev(A).c) === 'VOID',
        run: A => {
          const c = ev(A).c;
          const to = A.pick('to', 'Choose an empty area in your BATTLE for ' + A.name(c), slotOpts(A, A.emptySlots(A.p)));
          if (to && A.zone(c) === 'VOID') A.place(c, to, 'Legion Commander');
        }
      }]
    },
    /* 「Dimensional Interference」Clea */
    'BP02-099': {
      acti: [{
        id: 'dim', zone: 'HAND', label: 'Dimensional Interference: place this card into your BASE, then you may return 1 Lv3 Character from your VOID to your HAND',
        can: A => A.baseRoom(A.p) > 0 && A.canPlace(A.self, A.p),
        run: A => {
          const v = A.ask('v', { text: 'You may choose 1 of your Lv3 Characters in VOID to return to your HAND', from: A.voidOf(A.p).filter(i => A.origLv(i) === 3), min: 0, prefer: 'high' });
          if (A.place(A.self, 'BASE', 'Dimensional Interference') && v.length && A.zone(v[0]) === 'VOID') A.toHand(v[0], 'Dimensional Interference');
        }
      }]
    }
  });

  /* ===================================================================
     CICILAN 4 (6 Des 2026, riwayat #180) — mesin 0.14.18 (o2.77). 9 kartu yang butuh tambahan mesin → 87/87.
     Hook baru (RS-095): def.muteAtt (kartu terpasang kehilangan efek), event REVEALED (kartu HAND diperlihatkan efek),
     event TIMELINE_UP (Rush Point masuk TIMELINE), A.extraAttack (+1 kesempatan menyerang), gr.no_<kemampuan> (kehilangan
     kemampuan giliran ini), def.oppNoCost (aura larangan biaya CALL untuk lawan).
     ⚠ fan:2 (belum resmi): BP02-020 Sentinel.
     Bacaan Claude (RS-095, pemilik boleh mengubah):
       - TIMELINE bertambah = sekali per serangan Weakness yang berhasil (ONSLAUGHT yang menambah 2 kartu tetap 1 kali).
       - 044 "attach 2": hanya bisa diaktifkan bila ada ≥ 2 Karakter [Human] di RETREAT sebelum membuang.
       - 011: Karakter lawan yang dipasang tetap milik lawan; saat keluar FIELD kembali ke zona pemiliknya.
       - 083: X = jumlah kartu terpasang Karakter induk (termasuk 083); Lv sumber = Lv saat itu.
       - 086: Lv6 = Lv saat itu (modifikasi Lv dihitung).
     =================================================================== */
  const timelineUp = (e, A) => e.k === 'TIMELINE_UP' && e.p === A.p;
  const attCountPw = (A, src, tgt) => tgt === src ? 1000 * A.attached(src).length : 0;
  const fightWonBy = (e, c) => e.k === 'FIGHT_WON' && e.c === c;

  Object.assign(DEFS, {
    /* 「Berserker Rage」Wolverine — ASSAULT; kartu terpasang kehilangan efek; Power+X000 */
    'BP02-011': {
      assault: true, muteAtt: true,
      auto: [{ stat: 'p', zone: 'FIELD', value: attCountPw }],
      trig: [{
        id: 'rage', zone: 'BATTLE', optional: true, label: 'Berserker Rage',
        text: "Berserker Rage: attach 1 of your opponent's Characters in RETREAT to this card?",
        when: (e, self) => fightWonBy(e, self),
        can: A => A.ret(A.opp(A.p)).length > 0 && inBat(A, A.self),
        run: A => {
          const c = A.ask('c', { text: "Choose 1 of your opponent's Characters in RETREAT to attach to this card", from: A.ret(A.opp(A.p)), prefer: 'high' });
          if (c.length && inBat(A, A.self)) A.attach(c[0], A.self);
        }
      }]
    },
    /* ⚠ fan:2 (belum resmi) 「Devourer of Mutant」Sentinels */
    'BP02-020': {
      // "same name" = NAMA KARAKTER (tanpa judul 「…」): Sentinels 006/019/020 saling menghitung (keputusan pemilik 9 Des 2026, riwayat #191, RS-095)
      restrict: (A, src, tgt) => tgt === src && inBat(A, src) && A.battleChars(A.ctrl(src)).some(i => i !== src && charName(A, i) === charName(A, src)) ? { atk: true } : null,
      trig: [{
        id: 'devour', zone: 'HAND', optional: true, label: 'Devourer of Mutant',
        text: 'Devourer of Mutant: retreat 1 of your [Mutant] Characters in BATTLE to place this card into your BATTLE?',
        when: (e, self, A) => timelineUp(e, A),
        can: A => A.battleChars(A.p).some(i => isMutant(A, i)) && A.canPlace(A.self, A.p),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your [Mutant] Characters in BATTLE to retreat', from: A.battleChars(A.p).filter(i => isMutant(A, i)), prefer: 'low' });
          if (!c.length) return;
          const opts = A.emptySlots(A.p).concat([A.slot(c[0])]).filter(Boolean);
          const to = A.pick('to', 'Choose the area in your BATTLE for 「Devourer of Mutant」Sentinels', slotOpts(A, opts));
          if (A.retreat(c[0], 'Devourer of Mutant') === false || !to) return;
          A.place(A.self, to, 'Devourer of Mutant');
        }
      }]
    },
    /* 「Flame Burst」Human Torch */
    'BP02-026': {
      trig: [{
        id: 'burst', zone: 'HAND', label: 'Flame Burst',
        when: (e, self) => e.k === 'REVEALED' && e.c === self,
        can: A => oppBattle(A).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters on BATTLE (Power-1000 this turn)", from: oppBattle(A), prefer: 'high' });
          t.forEach(i => A.mod(i, 'p', -1000, 'Flame Burst'));
        }
      }],
      acti: [{
        id: 'flame', zone: 'BATTLE', once: true, label: "Flame Burst: this card and 1 of your opponent's Characters on BATTLE get Power-1000, then this card gets R+1",
        can: A => oppBattle(A).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters on BATTLE (Power-1000 this turn)", from: oppBattle(A), prefer: 'high' });
          if (!t.length) return;
          A.mod(A.self, 'p', -1000, 'Flame Burst'); A.mod(t[0], 'p', -1000, 'Flame Burst');
          if (A.loc(A.self)) A.mod(A.self, 'r', 1, 'Flame Burst');
        }
      }]
    },
    /* 「Time Quest」Loki — UNIQUE */
    'BP02-031': {
      unique: true,
      trig: [{
        id: 'quest', zone: 'BATTLE', optional: true, label: 'Time Quest',
        text: 'Time Quest: attach that [Asgard] Character to this card?',
        when: (e, self, A) => e.k === 'RETREATED' && e.from === 'field' && !e.fd && e.c !== self && e.ctrl === A.p && A.owner(e.c) === A.p && isAsgard(A, e.c),
        can: A => A.attached(A.self).length === 0 && A.zone(ev(A).c) === 'RETREAT',
        run: A => { const c = ev(A).c; if (A.zone(c) === 'RETREAT' && A.attached(A.self).length === 0) A.attach(c, A.self); }
      }, {
        id: 'time', zone: 'BATTLE', optional: true, label: 'Time Quest',
        text: 'Time Quest: prune 1 of the cards attached to this card to get 1 more chance to attack this turn?',
        when: (e, self, A) => timelineUp(e, A),
        can: A => A.attached(A.self).length > 0,
        run: A => {
          const a = A.ask('a', { text: 'Choose 1 of the cards attached to this card to prune', from: A.attached(A.self), prefer: 'low' });
          if (a.length && A.prune(a[0], 'Time Quest') !== false && inBat(A, A.self)) A.extraAttack(A.self, 'Time Quest');
        }
      }]
    },
    /* 「Necromantic Possession Spell」Doctor Strange — kartu terpasang kehilangan efek; Power+X000 */
    'BP02-044': {
      muteAtt: true,
      auto: [{ stat: 'p', zone: 'FIELD', value: attCountPw }],
      acti: [{
        id: 'necro', zone: 'FIELD', once: true, label: 'Necromantic Possession Spell: discard 1 card from your HAND, then attach 2 [Human] Characters from your RETREAT to this card',
        can: A => A.hand(A.p).length > 0 && A.ret(A.p).filter(i => isHuman(A, i)).length >= 2,
        why: A => 'you need 1 card in HAND and 2 [Human] Characters in your RETREAT.',
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 card in your HAND to discard', from: A.hand(A.p), prefer: 'low' });
          const h = A.ask('h', { text: 'Choose 2 [Human] Characters in your RETREAT to attach to this card', from: A.ret(A.p).filter(i => isHuman(A, i)), min: 2, max: 2, prefer: 'high' });
          if (!d.length || A.discard(d[0], 'Necromantic Possession Spell') === false) return;
          h.forEach(i => { if (A.loc(A.self) && A.zone(i) === 'RETREAT') A.attach(i, A.self); });
        }
      }]
    },
    /* 「Conversion Protocol」Doombot — UNIQUE */
    'BP02-081': {
      unique: true,
      acti: [{
        id: 'convert', zone: 'FIELD', once: true, label: 'Conversion Protocol: reveal 1 Character with Doom in its name from your HAND and place it face-down into your BASE',
        can: A => A.baseRoom(A.p) > 0 && A.hand(A.p).some(i => nameHas(A, i, 'Doom')),
        why: A => 'you need a Character with Doom in its name in your HAND and room in your BASE.',
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 Character with Doom in its name in your HAND to reveal', from: A.hand(A.p).filter(i => nameHas(A, i, 'Doom')), prefer: 'high' });
          if (!c.length) return;
          A.reveal(c[0]);
          if (A.zone(c[0]) === 'HAND' && A.baseRoom(A.p) > 0) A.toBaseFd(c[0], 'HAND');
        }
      }],
      trig: [{
        id: 'protocol', zone: 'FIELD', once: true, label: 'Conversion Protocol',
        when: (e, self, A) => e.k === 'REVEALED' && e.p === A.p && e.by === A.p,
        can: A => A.handCount(A.p) < A.handCount(A.opp(A.p)),
        run: A => { A.draw(A.p, 1); }
      }]
    },
    /* 「Dimensional Clone」Doombot — kebal efek kartu LvX lawan; induk menang → +1 kesempatan menyerang */
    'BP02-083': {
      shield: (A, self, src) => {
        const h = A.host(self); if (!h) return false;
        return A.ctrl(src) !== A.ctrl(self) && A.lv(src) === A.attached(h).length;
      },
      trig: [{
        id: 'clone', zone: 'FIELD', once: true, optional: true, label: 'Dimensional Clone',
        text: 'Dimensional Clone: prune 1 of your Characters in RETREAT to give the attached Character 1 more chance to attack this turn?',
        when: (e, self, A) => !!A.host(self) && fightWonBy(e, A.host(self)),
        can: A => A.ret(A.p).length > 0 && !!A.host(A.self) && inBat(A, A.host(A.self)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Characters in RETREAT to prune', from: A.ret(A.p), prefer: 'low' });
          const h = A.host(A.self);
          if (c.length && A.prune(c[0], 'Dimensional Clone') !== false && h && inBat(A, h)) A.extraAttack(h, 'Dimensional Clone');
        }
      }]
    },
    /* 「Limit Break」Jean Grey — UNIQUE */
    'BP02-086': {
      unique: true,
      oppNoCost: (A, src, tgt) => A.lv(tgt) === 6,
      trig: [{
        id: 'limit', zone: 'BASE', optional: true, label: 'Limit Break',
        text: 'Limit Break: put 1 [Mutant] Character from your RETREAT on top of your Deck?',
        when: (e, self, A) => e.k === 'TURN_START' && e.p === A.p,
        can: A => A.ret(A.p).some(i => isMutant(A, i)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 [Mutant] Character in your RETREAT to put on top of your Deck', from: A.ret(A.p).filter(i => isMutant(A, i)), prefer: 'high' });
          if (c.length) A.toDeckTop(c[0], 'Limit Break');
        }
      }]
    },
    /* 「Photon Missiles」Captain Marvel */
    'BP02-087': {
      trig: [{
        id: 'photon', zone: 'BATTLE', once: true, optional: true, label: 'Photon Missiles',
        text: "Photon Missiles: prune 1 of your Characters in RETREAT so 1 of your opponent's Characters loses [BLOCK] this turn?",
        when: (e, self) => attackSelf(e, self),
        can: A => A.ret(A.p).length > 0 && oppBattle(A).length > 0,
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Characters in RETREAT to prune', from: A.ret(A.p), prefer: 'low' });
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters on BATTLE (loses [BLOCK] this turn)", from: oppBattle(A), prefer: 'high' });
          if (!c.length || A.prune(c[0], 'Photon Missiles') === false) return;
          t.forEach(i => { if (A.loc(i)) A.setFlag(i, 'no_block', 'Photon Missiles', 'loses [BLOCK]'); });
        }
      }]
    },

    /* ===================================================================================================================
       Dulu NOMOR SEMENTARA BP02-087…096 (cicilan 5, riwayat #182, 7 Des 2026). Sejak riwayat #190 (9 Des 2026, situs v8.23)
       kunci memakai NOMOR RESMI dari gambar kartu resmi versi Indonesia: 097 Beast (dulu 087), 098 Iceman (088), 094 Professor X
       (089), 095 Gambit (094), 096 Nightcrawler (095), 089 Spectrum (096); 090–093 Doombot tetap. Bacaan Claude: RS-097.
       fan:2 (teks EN terjemahan penggemar dari spoiler China, bisa berubah): 094 Professor X, 095 Gambit, 096 Nightcrawler,
       097 Beast, 098 Iceman. Teks resmi (fan:1): 089 Spectrum, 090–093 Doombot.
       =================================================================================================================== */
    /* 「Forbidden Specimen」Beast (dulu 「Forbidden Experiment」) — UNIQUE · fan:2 · nomor resmi BP02-097 (dulu sementara 087).
       "your character is placed onto the field" = Karakter Anda lain masuk FIELD (CALL dihitung; juga ditaruh efek / swap;
       bukan kartu yang dipasang). Beast sendiri yang masuk FIELD tidak memicu (keputusan pemilik 7 Des 2026, RS-097). */
    'BP02-097': {
      unique: true,
      trig: [{
        id: 'exp', zone: 'FIELD', once: true, optional: true, label: 'Forbidden Specimen',
        text: 'Forbidden Specimen: place the top card of your Deck face-down into your BASE (this card gets Power-2000 this turn)?',
        when: (e, self, A) => e.k === 'ENTER' && !e.att && e.c !== self && e.p === A.ctrl(self),
        can: A => A.deck(A.p).length > 0 && A.baseRoom(A.p) > 0,
        run: A => {
          const got = A.setTop(A.p, 1, 'Forbidden Specimen');
          if (got.length && A.loc(A.self)) A.mod(A.self, 'p', -2000, 'Forbidden Specimen');
        }
      }]
    },
    /* 「Absolute Zero」Iceman — fan:2 · nomor resmi BP02-098 (dulu sementara 088, resolver cicilan 1).
       AUTO【BACK】: R Karakter lawan di FRONT jadi 0, kartu ini Power-1500. */
    'BP02-098': {
      auto: [
        { stat: 'r', zone: 'BACK', value: (A, src, tgt) => (A.ctrl(tgt) === A.opp(A.ctrl(src)) && slotOf(A, tgt) === 'F' && !A.isFd(tgt) ? { set: 0 } : 0) },
        { stat: 'p', zone: 'BACK', value: (A, src, tgt) => (tgt === src ? -1500 : 0) }
      ]
    },
    /* 「Mutant Recruit」Professor X (dulu 「Mutant Recruitment」) — fan:2 · nomor resmi BP02-094 (dulu sementara 089).
       TRIG【BASE】 saat kartu ini masuk FIELD lewat CALL (ke BASE): taruh 1 Karakter Lv3 dari RETREAT lawan ke BASE Anda (Anda
       mengendalikannya, kartu tetap milik lawan dan kembali ke pemiliknya saat keluar FIELD, seperti Sentry — keputusan pemilik
       7 Des 2026, RS-097). Bila berhasil, tutup kartu ini. Wajib bila bisa. */
    'BP02-094': {
      trig: [{
        id: 'recruit', zone: 'BASE', label: 'Mutant Recruit',
        when: (e, self) => e.k === 'ENTER' && e.c === self && (e.how === 'call' || e.how === 'ccall'),
        can: A => A.baseRoom(A.p) > 0 && A.ret(A.opp(A.p)).some(i => A.origLv(i) === 3 && A.canPlace(i, A.p)),
        run: A => {
          const c = A.ask('c', { text: "Choose 1 Lv3 Character in your opponent's RETREAT to place into your BASE", from: A.ret(A.opp(A.p)).filter(i => A.origLv(i) === 3 && A.canPlace(i, A.p)), prefer: 'high' });
          if (c.length && A.placeOnto(c[0], 'BASE', A.p, 'Mutant Recruit') && A.zone(A.self) === 'BASE' && !A.isFd(A.self)) A.cover(A.self, 'Mutant Recruit');
        }
      }]
    },
    /* 「Bot Clone」Doombot — nomor sementara ternyata sudah benar (v8.23).
       AUTO【FIELD】 R+X, Power+X000: X = kartu terbuka Anda di FIELD yang namanya memuat 【Doom】 (termasuk kartu terpasang dan
       kartu ini; bacaan nama sama dengan RS-095). ACTI: "remove this card from the field to your BATTLE" hanya saat kartu ini
       menjadi kartu terpasang (attachment): lepas dari induknya ke area BATTLE kosong (keputusan pemilik 7 Des 2026, RS-097). */
    'BP02-090': {
      auto: [
        { stat: 'r', zone: 'FIELD', value: (A, src, tgt) => (tgt === src ? upCards(A, A.ctrl(src)).filter(i => nameHas(A, i, 'Doom')).length : 0) },
        { stat: 'p', zone: 'FIELD', value: (A, src, tgt) => (tgt === src ? 1000 * upCards(A, A.ctrl(src)).filter(i => nameHas(A, i, 'Doom')).length : 0) }
      ],
      acti: [{
        id: 'clone', zone: 'FIELD', once: true, label: 'Bot Clone: move this attached card from its Character to your BATTLE, then prune 1 of your Characters in RETREAT',
        can: A => { const L = A.loc(A.self); return !!L && L.zone === 'att' && A.emptySlots(A.p).length > 0; },
        why: A => 'this card must be attached to a Character, with an empty area in your BATTLE.',
        run: A => {
          const to = A.pick('to', 'Choose an empty area in your BATTLE for this card', slotOpts(A, A.emptySlots(A.p)));
          const c = A.ask('c', { text: 'Choose 1 of your Characters in RETREAT to prune', from: A.ret(A.p), prefer: 'low' });
          if (!to) return;
          const L = A.loc(A.self);
          if (L && L.zone === 'att' && A.detachToBattle(A.self, to, 'Bot Clone')) c.forEach(i => A.prune(i, 'Bot Clone'));
        }
      }]
    },
    /* 「Mystic Absorption」Doombot — nomor sementara ternyata sudah benar (v8.23).
       "you may place 3": pilih 1 sampai 3, dibatasi sisa slot BASE (keputusan pemilik 7 Des 2026, RS-097). */
    'BP02-091': {
      trig: [{
        id: 'absorb', zone: 'BATTLE', optional: true, label: 'Mystic Absorption',
        text: 'Mystic Absorption: place up to 3 Characters with [Doombot] or [Buster] in their names from your RETREAT face-down into your BASE?',
        when: enterSelf,
        can: A => A.baseRoom(A.p) > 0 && A.ret(A.p).some(i => doomOrBuster(A, i)),
        run: A => {
          const n = Math.min(3, A.baseRoom(A.p));
          const c = A.ask('c', { text: 'Choose up to ' + n + ' Characters with [Doombot] or [Buster] in their names in your RETREAT to place face-down into your BASE', from: A.ret(A.p).filter(i => doomOrBuster(A, i)), min: 1, max: n, prefer: 'high' });
          c.forEach(i => { if (A.baseRoom(A.p) > 0) A.toBaseFd(i, 'RETREAT'); });
        }
      }]
    },
    /* 「Clone Transfer」Doombot — nomor sementara ternyata sudah benar (v8.23).
       Membuang kartu ini selalu boleh (tanpa target pun); pilihan kartu RETREAT dibuat sebelum membuang. */
    'BP02-092': {
      acti: [{
        id: 'transfer', zone: 'HAND', label: 'Clone Transfer: discard this card to return 1 Character with [Doom] in its name (different name) from your RETREAT to your HAND',
        can: A => true,
        run: A => {
          const c = A.ask('c', { text: 'You may choose 1 Character with [Doom] in its name (different name from this card) in your RETREAT to return to your HAND', from: A.ret(A.p).filter(i => nameHas(A, i, 'Doom') && diffName(A, i, A.self)), min: 0, max: 1, prefer: 'high' });
          if (A.discard(A.self, 'Clone Transfer') && c.length) A.toHand(c[0], 'Clone Transfer');
        }
      }]
    },
    /* 「Prototype」Doombot — nomor sementara ternyata sudah benar (v8.23).
       AUTO【BATTLE】 R Karakter 【Doom】 Anda di BATTLE berubah jadi X (X = Karakter Anda di BATTLE dengan R asli 0). */
    'BP02-093': {
      auto: [{ stat: 'r', zone: 'BATTLE', value: (A, src, tgt) => {
        const p = A.ctrl(src);
        if (A.ctrl(tgt) !== p || slotOf(A, tgt) == null || A.isFd(tgt) || !nameHas(A, tgt, 'Doom')) return 0;
        return { set: A.battleChars(p).filter(i => A.origR(i) === 0).length };
      } }]
    },
    /* 「Shape of My Heart」Gambit — BLOCK · fan:2 · nomor resmi BP02-095 (dulu sementara 094). */
    'BP02-095': {
      block: true,
      auto: [
        { stat: 'r', zone: 'BATTLE', value: (A, src, tgt) => { const p = A.ctrl(src), h = A.handCount(p); return tgt === src && A.tp === p && h <= 5 ? h : 0; } },
        { stat: 'p', zone: 'BATTLE', value: (A, src, tgt) => { const p = A.ctrl(src), h = A.handCount(p); return tgt === src && A.tp !== p && h <= 5 ? 1000 * h : 0; } }
      ]
    },
    /* 「Shadow Prowl」Nightcrawler (dulu 「Shadow Strike」) — fan:2 · nomor resmi BP02-096 (dulu sementara 095). X = R tercetak kartu yang di-prune. */
    'BP02-096': {
      trig: [{
        id: 'strike', zone: 'FIELD', optional: true, label: 'Shadow Prowl',
        text: "Shadow Prowl: prune 1 Lv2-or-lower Character from your HAND (1 of your opponent's Characters in BATTLE gets Power-X000 this turn, X = its R)?",
        when: enterSelf,
        can: A => A.hand(A.p).some(i => A.origLv(i) <= 2),
        run: A => {
          const d = A.ask('d', { text: 'Choose 1 Lv2-or-lower Character in your HAND to prune', from: A.hand(A.p).filter(i => A.origLv(i) <= 2), prefer: 'high' });
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-X000, X = R of the pruned card)", from: oppBattle(A), prefer: 'high' });
          if (!d.length) return;
          const X = A.origR(d[0]) || 0;
          if (A.prune(d[0], 'Shadow Prowl') !== false) {
            if (!X) A.log('Shadow Prowl: the pruned card has R0, so no Power is reduced.');
            else t.forEach(i => { if (A.loc(i)) A.mod(i, 'p', -1000 * X, 'Shadow Prowl'); });
          }
        }
      }]
    },
    /* 「Photonic Relay」Spectrum — UNIQUE · nomor resmi BP02-089 (dulu sementara 096; resolver lama 'BP02-099'
       dibuang di v7.97 karena 099 milik Clea). Keputusan pemilik 7 Des 2026 (RS-097):
       - kenaikan Power karena aura / efek AUTO memicu hanya saat efek AUTO itu pertama kali berlaku pada kartu ini (e.na, mesin
         0.14.20); nilai aura yang bertambah kemudian tidak memicu lagi; tanpa batas per giliran;
       - kenaikan Power karena efek lain (TRIG/ACTI) memicu paling banyak 1 kali per giliran (e.nm, ONCE PER TURN);
       - satu kenaikan yang berasal dari aura baru DAN efek lain sekaligus hanya memicu 1 kali, dihitung sebagai pemakaian
         1x per giliran (upM); upA hanya bila upM sudah terpakai giliran ini (keputusan pemilik 7 Des 2026, riwayat #183). */
    'BP02-089': {
      unique: true,
      upSrc: true,
      trig: [{
        id: 'upA', zone: 'BATTLE', label: 'Photonic Relay',
        when: (e, self, A) => e.k === 'STAT_UP' && e.c === self && !!e.p && e.na > 0 && (!(e.nm > 0) || A.st.inst[self].once.upM === A.turn),
        can: A => A.battleChars(A.p).some(i => A.pw(i) >= 3000),
        run: A => { A.battleChars(A.p).filter(i => A.pw(i) >= 3000).forEach(i => A.mod(i, 'r', 1, 'Photonic Relay')); }
      }, {
        id: 'upM', zone: 'BATTLE', once: true, label: 'Photonic Relay',
        when: (e, self) => e.k === 'STAT_UP' && e.c === self && !!e.p && e.nm > 0,
        can: A => A.battleChars(A.p).some(i => A.pw(i) >= 3000),
        run: A => { A.battleChars(A.p).filter(i => A.pw(i) >= 3000).forEach(i => A.mod(i, 'r', 1, 'Photonic Relay')); }
      }]
    }
  });

  S.registerCards(DEFS);
  if (isNode) module.exports = DEFS;
  else root.MHRCardDefsBP02 = DEFS;
})(typeof window !== 'undefined' ? window : this);
