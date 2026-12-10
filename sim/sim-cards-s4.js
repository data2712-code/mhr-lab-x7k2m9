/* ===================================================================
   MHR BATTLE SIM — RESOLVER TAHAP 4: PB01, EB01, TB01, TB02, TB03 (sim-cards-s4.js)      v0.12
   ===================================================================
   Dibuat dari TEKS INGGRIS (e_en) di cards.js, format sama dengan sim-cards.js / sim-cards-bp01.js.
   - PB01-001…011 (promo Guardians of the Galaxy + Avengers), EB01-006…014, TB01-001.
   - o2.86 (riwayat #196): TB02-001…003 (Doctor Doom, promo GSC), TB03-011 (Scarlet Witch, Singapore Comic Con).
   - 4 kartu EB01 adalah cetak ulang dengan teks Inggris sama: EB01-010 (= BP01-016), EB01-011 (= SD02-004,
     teks "[COUNTER]" = kemampuan COUNTER yang sama), EB01-012 (= BP01-066), EB01-013 (= BP01-005).
   Bacaan yang belum pasti ditandai "RS-049…" (ruling-simulator.md, sementara) dan ditanyakan sebagai K-32…
   =================================================================== */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const S = isNode ? require('./sim.js') : root.MHRSim;
  const SD = isNode ? require('./sim-cards.js') : root.MHRCardDefs;
  const BP = isNode ? require('./sim-cards-bp01.js') : root.MHRCardDefsBP01;

  const YELLOW = 'Kuning';
  const traits = (A, i) => A.trait(i).split('/').map(x => x.trim());
  const hasTrait = (A, i, t) => traits(A, i).includes(t);
  const isGotg = (A, i) => hasTrait(A, i, 'GOTG');
  const isAvengers = (A, i) => hasTrait(A, i, 'Avengers');
  const isWeb = (A, i) => hasTrait(A, i, 'Web');
  const ev = A => (A.job && A.job.ev) || {};
  const calledSelf = (e, self) => e.k === 'CALLED' && e.c === self;
  const enterSelf = (e, self) => e.k === 'ENTER' && e.c === self;
  const wonSelf = (e, self) => e.k === 'FIGHT_WON' && e.c === self;
  const slotOpts = (A, spots) => spots.map(v => ({ v, label: A.spotLabel(v) }));
  const oppBattle = A => A.battleChars(A.opp(A.p));
  const oppChars = A => A.chars(A.opp(A.p));
  const inField = (A, i) => { const L = A.loc(i); return !!L && (L.zone === 'bat' || L.zone === 'base' || L.zone === 'att'); };
  // Kartu terbuka di FIELD lawan, termasuk kartu terpasang (RS-049: kartu tertutup tidak punya Lv, CR 301.21.e).
  const oppFieldCards = A => { const out = []; oppChars(A).forEach(i => { out.push(i); A.attached(i).forEach(a => out.push(a)); }); return out.filter(i => !A.isFd(i)); };
  // TB03-011: nama karakter tanpa 「judul」 (RS-095).
  const charName = (A, i) => A.name(i).replace(/^「[^」]*」\s*/, '');
  const chaosCand = A => A.ret(A.p).filter(i => hasTrait(A, i, 'Mutant') && charName(A, i) !== charName(A, A.self) && !S.uniqueBlocked(A.st, i, A.p));

  const DEFS = {
    /* ============================ PB01 ============================ */
    /* 「Destroyer」Drax */
    'PB01-001': {
      trig: [{
        id: 'won', zone: 'BATTLE', label: 'Destroyer', when: wonSelf,
        can: A => A.battleChars(A.p).some(i => i !== A.self && isGotg(A, i)),
        run: A => { A.battleChars(A.p).filter(i => i !== A.self && isGotg(A, i)).forEach(i => A.mod(i, 'r', 1, 'Destroyer')); }
      }]
    },
    /* 「My Rabbit」Rocket Raccoon — "attacked before in this turn" = sudah pernah jadi Attack Target giliran ini (RS-050). */
    'PB01-002': {
      trig: [{
        id: 'atk', zone: 'BATTLE', label: 'My Rabbit',
        when: (e, self) => e.k === 'ATTACK' && e.a === self,
        can: A => { const c = A.cur(); return !!(c && c.a === A.self && c.tg && A.timesTargeted(c.tg) >= 2); },
        run: A => { const c = A.cur(); if (c && c.tg) A.retreat(c.tg, 'My Rabbit'); }
      }]
    },
    /* 「Galaxy Dancer」Star-Lord — "enters the field by effect" = ditempatkan oleh efek, swap dari RETREAT/HAND, atau dipasang
       dari luar FIELD (RS-038, RS-051; K-42 & K-44, riwayat #45). */
    'PB01-003': {
      unique: true,
      trig: [{
        id: 'base', zone: 'BASE', optional: true, label: 'Galaxy Dancer',
        text: "Prune this card in your BASE to put that Character on the bottom of your opponent's Deck?",
        when: (e, self, A) => e.k === 'ENTER' && (e.how === 'place' || e.how === 'swap' || e.how === 'attach') && A.ctrl(e.c) === A.opp(A.p),
        can: A => { const c = ev(A).c; return !!c && inField(A, c) && A.ctrl(c) === A.opp(A.p); },
        run: A => { const c = ev(A).c; if (A.prune(A.self, 'Galaxy Dancer') && inField(A, c)) A.toDeckBottom(c, 'Galaxy Dancer'); }
      }]
    },
    /* 「Dangerous Sisters」Nebula */
    'PB01-004': {
      auto: [
        { stat: 'r', zone: 'BATTLE', value: (A, src, tgt) => tgt === src ? A.battleChars(A.ctrl(src)).filter(i => i !== src && isGotg(A, i)).length : 0 },
        { stat: 'p', zone: 'BATTLE', value: (A, src, tgt) => tgt === src ? A.battleChars(A.ctrl(src)).filter(i => i !== src && isGotg(A, i)).length * 1000 : 0 }
      ]
    },
    /* 「Dangerous Sisters」Gamora */
    'PB01-005': {
      acti: [{
        id: 'place', zone: 'HAND', label: 'Place this card from HAND onto your FIELD (2+ [GOTG] in BATTLE)',
        can: A => A.battleChars(A.p).filter(i => isGotg(A, i)).length >= 2 && A.canPlace(A.self, A.p),
        run: A => {
          const to = A.pick('to', 'Choose where to place 「Dangerous Sisters」Gamora', slotOpts(A, A.spots(A.p)));
          if (to) A.place(A.self, to, 'Dangerous Sisters');
        }
      }]
    },
    /* 「I Am Groot」Groot */
    'PB01-006': {
      auto: [{ stat: 'p', zone: 'BATTLE', value: (A, src, tgt) => tgt === src ? -A.handCount(A.ctrl(src)) * 1000 : 0 }]
    },
    /* 「Preemptive Strike」Iron Man — dibandingkan saat efek diselesaikan. */
    'PB01-007': {
      trig: [{
        id: 'atk', zone: 'BATTLE', label: 'Preemptive Strike',
        when: (e, self) => e.k === 'ATTACK' && e.a === self,
        can: A => { const c = A.cur(); return !!(c && c.a === A.self && c.tg && A.pw(c.tg) > A.pw(A.self)); },
        run: A => { const c = A.cur(); if (c && c.tg) A.mod(c.tg, 'p', -2000, 'Preemptive Strike'); }
      }]
    },
    /* 「Thunder Teleportation」Thor — [COUNTER] hanya bila BATTLE Anda berisi Karakter kuning saja (minimal 1, RS-052). */
    'PB01-008': {
      counter: A => { const b = A.battleChars(A.p); return b.length > 0 && b.every(i => A.color(i) === YELLOW); }
    },
    /* 「Heaven Sent Troops」Hulk — biaya: tepat 6 kartu di BASE (BASE maksimal 6). */
    'PB01-009': {
      acti: [{
        id: 'troops', zone: 'HAND', label: 'Retreat 6 cards in your BASE: place this card onto your FIELD',
        can: A => A.base(A.p).length >= 6,
        run: A => {
          const opts = A.emptySlots(A.p).concat(['BASE']);   // BASE kosong setelah biaya dibayar
          const to = A.pick('to', 'Choose where to place 「Heaven Sent Troops」Hulk', slotOpts(A, opts));
          const b = A.base(A.p).slice(0, 6);
          let n = 0; b.forEach(i => { if (A.retreat(i, 'Heaven Sent Troops')) n++; });
          if (n === 6 && to) A.place(A.self, to, 'Heaven Sent Troops');
          else A.log('Heaven Sent Troops: the cost could not be paid in full, so the card stays in the HAND.');
        }
      }]
    },
    /* 「Blade In The Back」Captain America — masuk BATTLE lawan; lawan menjadi pengendali (RS-041, RS-053). */
    'PB01-010': {
      acti: [{
        id: 'blade', zone: 'HAND', label: "Place this card into your opponent's BATTLE",
        can: A => { const op = A.opp(A.p); return A.setCount(A.p) > A.setCount(op) && A.emptySlots(op).length > 0 && A.canPlace(A.self, op); },
        run: A => {
          const op = A.opp(A.p);
          const to = A.pick('to', "Choose an empty area in your opponent's BATTLE", slotOpts(A, A.emptySlots(op)));
          if (to) A.placeOnto(A.self, to, op, 'Blade In The Back');
        }
      }],
      trig: [{
        // "you" = pengendali (pemain yang BATTLE-nya ditempati kartu ini).
        id: 'enter', zone: 'BATTLE', label: 'Blade In The Back', when: enterSelf,
        can: A => A.battleChars(A.p).some(i => A.pw(i) <= 4500),
        run: A => {
          const t = A.ask('t', { text: 'Choose 1 of your Characters with Power 4500 or lower in BATTLE: it Retreats', from: A.battleChars(A.p).filter(i => A.pw(i) <= 4500), prefer: 'low' });
          t.forEach(i => A.retreat(i, 'Blade In The Back'));
        }
      }]
    },
    /* 「Astral Visitor」Doctor Strange — ACTI dari VOID. */
    'PB01-011': {
      acti: [{
        id: 'astral', zone: 'VOID', once: true, label: 'Prune 1 Lv4+ Character in your RETREAT: place this card from VOID onto your FIELD',
        can: A => A.ret(A.p).some(i => A.lv(i) >= 4) && A.canPlace(A.self, A.p),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Lv4+ Characters in RETREAT to Prune', from: A.ret(A.p).filter(i => A.lv(i) >= 4) });
          const to = A.pick('to', 'Choose where to place 「Astral Visitor」Doctor Strange', slotOpts(A, A.spots(A.p)));
          if (c.length && A.prune(c[0], 'Astral Visitor') && to) A.place(A.self, to, 'Astral Visitor');
        }
      }]
    },

    /* ============================ EB01 ============================ */
    /* 「Super Strike」Hulk — "Lv6" = Lv saat ini (RS-038). */
    'EB01-006': {
      trig: [{
        id: 'six', zone: 'BATTLE', label: 'Super Strike',
        when: (e, self, A) => e.k === 'ENTER' && A.ctrl(e.c) === A.opp(A.p) && A.lv(e.c) === 6,
        can: A => { const c = ev(A).c; return !!c && inField(A, c); },
        run: A => {
          const c = ev(A).c;
          A.mod(A.self, 'p', -1000, 'Super Strike');
          if (inField(A, c)) A.mod(c, 'p', -1000, 'Super Strike');
        }
      }]
    },
    /* 「Spiritual Resonance」Vision — biaya boleh kartu ini sendiri (Lv3 [Avengers]), RS-054. */
    'EB01-007': {
      acti: [{
        id: 'reso', zone: 'BATTLE', once: true, label: 'Retreat 1 Lv3 [Avengers] Character: you may place 1 Lv3 [Avengers] from HAND into BATTLE',
        can: A => A.chars(A.p).some(i => A.lv(i) === 3 && isAvengers(A, i)),
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 of your Lv3 [Avengers] Characters in the field to Retreat', from: A.chars(A.p).filter(i => A.lv(i) === 3 && isAvengers(A, i)) });
          const freed = c.length && A.slot(c[0]) ? [A.slot(c[0])] : [];
          const slots = A.emptySlots(A.p).concat(freed);
          const h = slots.length ? A.ask('h', { text: 'You may choose 1 Lv3 [Avengers] Character in your HAND to place into your BATTLE', from: A.hand(A.p).filter(i => A.lv(i) === 3 && isAvengers(A, i)), min: 0, max: 1 }) : [];
          const to = h.length ? A.pick('to', 'Choose an empty area in your BATTLE', slotOpts(A, ['F', 'W1', 'W2', 'B'].filter(s => slots.includes(s)))) : null;
          if (c.length && A.retreat(c[0], 'Spiritual Resonance') && h.length && to) A.place(h[0], to, 'Spiritual Resonance');
        }
      }]
    },
    /* 「Chaos Origin」Scarlet Witch — BATTLE-BASE MOVE sebagai aksi maupun oleh efek (RS-054). */
    'EB01-008': {
      trig: [{
        id: 'bbm', zone: 'FIELD', once: true, label: 'Chaos Origin',
        when: (e, self) => e.k === 'BBMOVE' && e.c === self,
        can: A => A.voidOf(A.p).length > 0,
        run: A => { A.mod(A.self, 'p', A.voidOf(A.p).length * 1000, 'Chaos Origin'); }
      }]
    },
    /* 「Take on Two」Winter Soldier */
    'EB01-009': {
      trig: [{
        id: 'won', zone: 'BATTLE', optional: true, label: 'Take on Two',
        text: 'Retreat this card and 1 opponent Character with Lv3 or lower in BATTLE?',
        when: wonSelf,
        can: A => oppBattle(A).some(i => A.lv(i) <= 3),
        run: A => {
          const t = A.ask('t', { text: 'Choose 1 opponent Character with Lv3 or lower in BATTLE: it Retreats', from: oppBattle(A).filter(i => A.lv(i) <= 3), prefer: 'high' });
          A.retreat(A.self, 'Take on Two');
          t.forEach(i => A.retreat(i, 'Take on Two'));
        }
      }]
    },
    /* 「Echo of Fate」Spider-Man (EB01-014) — teks cetak EB01-014 = SP01-065 (dicek pemilik & gambar, K-36, riwayat #43). */
    'EB01-014': {
      unique: true,
      trig: [{
        id: 'att', zone: 'FIELD', label: 'Echo of Fate',
        when: (e, self) => e.k === 'ATTACHED' && e.c === self,
        can: A => A.ret(A.p).concat(A.voidOf(A.p)).some(i => isWeb(A, i)),
        run: A => {
          const t = A.ask('t', { text: 'Choose 1 of your [Web] Characters in RETREAT or VOID to put into your HAND', from: A.ret(A.p).concat(A.voidOf(A.p)).filter(i => isWeb(A, i)), prefer: 'high' });
          t.forEach(i => A.toHand(i, 'Echo of Fate'));
        }
      }],
      acti: [{
        id: 'echo', zone: 'HAND', label: 'Prune 5 [Web] Characters in RETREAT: place this card into BATTLE and retreat 1 opponent Character',
        can: A => A.emptySlots(A.p).length > 0 && A.ret(A.p).filter(i => isWeb(A, i)).length >= 5 && A.canPlace(A.self, A.p),
        // o2.74 (laporan #120): sebutkan syarat yang belum terpenuhi (Weakness, 5 Karakter [Web] di RETREAT, UNIQUE)
        why: A => {
          const web = A.ret(A.p).filter(i => isWeb(A, i)).length, out = [];
          if (!A.emptySlots(A.p).length) out.push('you have no Weakness (all 4 BATTLE areas are filled)');
          if (web < 5) out.push('only ' + web + ' of the 5 Characters with the [Web] trait are in your RETREAT (cards in VOID and Characters without the [Web] trait do not count)');
          if (A.emptySlots(A.p).length && !A.canPlace(A.self, A.p)) out.push('another 「Echo of Fate」Spider-Man is already on your FIELD (UNIQUE; an attached copy counts too)');
          return out.length ? 'cannot be activated now: ' + out.join('; ') + '.' : '';
        },
        run: A => {
          const c = A.ask('c', { text: 'Choose 5 [Web] Characters in your RETREAT to Prune', from: A.ret(A.p).filter(i => isWeb(A, i)), min: 5, max: 5 });
          const to = A.pick('to', 'Choose an empty area in your BATTLE', slotOpts(A, A.emptySlots(A.p)));
          const t = A.ask('t', { text: 'Choose 1 opponent Character in the field: it Retreats', from: oppChars(A), prefer: 'high' });
          let n = 0; c.forEach(i => { if (A.prune(i, 'Echo of Fate')) n++; });
          if (n === 5 && to && A.place(A.self, to, 'Echo of Fate')) t.forEach(i => A.retreat(i, 'Echo of Fate'));
        }
      }]
    },

    /* ============================ TB01 ============================ */
    /* 「Lord of Battleworld」Doctor Doom — "cards with Lv2 or below in the field": kartu terbuka, termasuk kartu
       terpasang; kartu tertutup tidak punya Lv (CR 301.21.e), RS-049. */
    'TB01-001': {
      unique: true,
      counter: true,
      trig: [{
        id: 'called', zone: 'FIELD', optional: true, label: 'Lord of Battleworld',
        text: "Prune 1 of your opponent's cards with Lv2 or lower in the field?",
        when: calledSelf,
        can: A => oppFieldCards(A).some(i => A.lv(i) <= 2),
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's cards with Lv2 or lower in the field to Prune", from: oppFieldCards(A).filter(i => A.lv(i) <= 2), prefer: 'high' });
          t.forEach(i => A.prune(i, 'Lord of Battleworld'));
        }
      }]
    },

    /* ============================ TB02 · TB03 (o2.86, riwayat #196, RS-103) ============================ */
    /* 「Path to Revenge」Doctor Doom — keputusan pemilik 11 Des 2026: (1) "TRIG【FIELD】 If this card has 3 or more attached
       cards, this card gets ONSLAUGHT" dibaca sebagai kondisi terus-menerus (seperti AUTO); (2) "would have a card attached"
       = setiap kali sebuah kartu dipasang ke kartu ini (FAQ-04, sama dengan SP01-002). Tidak "may": wajib bila ada target. */
    'TB02-001': {
      unique: true,
      abil: (A, self) => A.attached(self).length >= 3 ? ['rampage'] : [],
      trig: [{
        id: 'att', zone: 'FIELD', label: 'Path to Revenge',
        when: (e, self) => e.k === 'ATTACHED' && e.host === self,
        can: A => oppBattle(A).length > 0,
        run: A => {
          const t = A.ask('t', { text: "Choose 1 of your opponent's Characters in BATTLE (Power-1000 this turn; pruned if it is retreated by this effect)", from: oppBattle(A), prefer: 'low' });
          t.forEach(c => {
            A.mod(c, 'p', -1000, 'Path to Revenge');
            if (inField(A, c) && A.origP(c) > 0 && A.pw(c) === 0 && A.retreat(c, 'Attack Power reduced to 0 by an effect, 301.16.a.1')) A.prune(c, 'Path to Revenge');
          });
        }
      }]
    },
    /* 「Path to Repentance」Doctor Doom — teks Indonesia resmi: "Pada akhir giliran Anda, jika tidak ada karakter di BATTLE
       Anda, Anda dapat menempatkan kartu ini dari tangan ke BATTLE Anda." Area BATTLE pilihan pemain (semuanya kosong). */
    'TB02-002': {
      unique: true,
      trig: [{
        id: 'end', zone: 'HAND', optional: true, label: 'Path to Repentance',
        text: 'Path to Repentance: place this card from your HAND onto your BATTLE?',
        when: (e, self, A) => e.k === 'TURN_END' && e.p === A.owner(self),
        can: A => A.battleChars(A.p).length === 0 && A.emptySlots(A.p).length > 0 && !S.uniqueBlocked(A.st, A.self, A.p),
        run: A => {
          const to = A.pick('to', 'Choose an area in your BATTLE', slotOpts(A, A.emptySlots(A.p)));
          if (to) A.place(A.self, to, 'Path to Repentance');
        }
      }]
    },
    /* 「Path to Salvation」Doctor Doom — TRIG【BATTLE】 "enters the field" = saat masuk BATTLE (pola RS-100). */
    'TB02-003': {
      unique: true,
      trig: [{
        id: 'enter', zone: 'BATTLE', optional: true, label: 'Path to Salvation',
        text: 'Path to Salvation: discard the top 2 cards of your Deck to draw 1 card?',
        when: enterSelf,
        can: A => A.deck(A.p).length >= 2,
        run: A => { A.mill(A.p, 2, 'Path to Salvation'); A.draw(A.p, 1); }
      }]
    },
    /* 「Chaos Revival」Scarlet Witch — "different name from this card" = nama karakter tanpa 「judul」 (RS-095). Pilihan dibuat
       sebelum membuang (aturan mesin); kartu ini sendiri tidak memenuhi syarat (nama sama). */
    'TB03-011': {
      unique: true,
      acti: [{
        id: 'revival', zone: 'HAND', counter: true, label: 'Discard this card: place 1 [Mutant] Character with a different name from your RETREAT onto your BATTLE',
        can: A => A.emptySlots(A.p).length > 0 && chaosCand(A).length > 0,
        run: A => {
          const c = A.ask('c', { text: 'Choose 1 [Mutant] Character with a different name in your RETREAT to place onto your BATTLE', from: chaosCand(A), prefer: 'high' });
          const to = A.pick('to', 'Choose an empty area in your BATTLE', slotOpts(A, A.emptySlots(A.p)));
          if (!c.length || !to || A.discard(A.self, 'Chaos Revival') === false) return;
          if (A.zone(c[0]) === 'RETREAT') A.place(c[0], to, 'Chaos Revival');
        }
      }]
    }
  };

  // Cetak ulang dengan teks Inggris sama → resolver yang sama (dicek 6 Nov 2026, riwayat #42).
  const REPRINT = { 'EB01-010': 'BP01-016', 'EB01-011': 'SD02-004', 'EB01-012': 'BP01-066', 'EB01-013': 'BP01-005' };
  Object.keys(REPRINT).forEach(k => { const src = (BP && BP[REPRINT[k]]) || (SD && SD[REPRINT[k]]); if (src) DEFS[k] = src; });
  // SP01-065 dicetak dengan teks yang sama dengan EB01-014 (K-36). e_en SP01-065 di cards.js sudah diperbaiki (riwayat #44).
  DEFS['SP01-065'] = DEFS['EB01-014'];

  S.registerCards(DEFS);
  if (isNode) module.exports = DEFS;
  else root.MHRCardDefsS4 = DEFS;
})(typeof window !== 'undefined' ? window : this);
