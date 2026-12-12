/* ===================================================================
   MHR BATTLE SIM — RULES (sim-rules.js)                    o2.35 · riwayat #114
   ===================================================================
   Tab "Rules" di menu Battle Sim (permintaan pemilik 19 Nov 2026, contoh tampilan: rushdee.app/rules). Isi = ruling yang
   dipakai simulator, ditulis ulang untuk pemain dari mhr-simulator\ruling-simulator.md (sumber internal tetap di sana),
   dalam Inggris + Indonesia mengikuti bahasa aktif. Tanpa catatan internal (nomor riwayat, kode K-xx, versi mesin).
   Label sumber:
     cr    = langsung dari Comprehensive Rules (aturan resmi)
     hj    = pernyataan Head Judge Marvel Hero Rush Indonesia yang disetujui pemilik (nama tidak ditulis)
     owner = keputusan MHR Deck Lab untuk simulator; bukan ruling resmi, bisa berubah bila ada sumber resmi
   Nomor RS-xxx sama dengan ruling-simulator.md supaya mudah dicocokkan. GB-xx = dasar permainan (ringkasan CR).
   Tautan langsung: mhrdecklab.com/#sim/rules/RS-023 (hash di iframe: #rules/RS-023).
   Bila ruling-simulator.md berubah, perbarui entri yang sama di sini.
   =================================================================== */
(function () {
  'use strict';
  const SRC = {
    cr: ['Official rules', 'Aturan resmi'],
    hj: ['Head Judge', 'Head Judge'],
    owner: ['MHR Deck Lab ruling', 'Ruling MHR Deck Lab']
  };
  const CATS = [
    ['basic', 'A. Game basics', 'A. Dasar permainan'],
    ['call', 'B. CALL, cost and BASE', 'B. CALL, biaya, dan BASE'],
    ['battle', 'C. Attacks and battles', 'C. Serangan dan pertarungan'],
    ['counter', 'D. Counter Step and Counter Phase', 'D. Counter Step dan Counter Phase'],
    ['trig', 'E. Effects and triggers', 'E. Efek dan trigger'],
    ['terms', 'F. Card terms and areas', 'F. Istilah kartu dan area'],
    ['cards', 'G. Rulings for specific cards', 'G. Ruling untuk kartu tertentu']
  ];
  // r(id, kategori, sumber, kartu, [judul EN, poin EN...], [judul ID, poin ID...])
  const L = [];
  const r = (id, c, s, cards, en, ind) => L.push({ id, c, s, cards, en, id_: ind });

  /* ---------- A. Dasar permainan (ringkasan CR; nomor pasal di ruling-simulator.md / sim.js) ---------- */
  r('GB-01', 'basic', 'cr', [], [
    'How to win',
    'You win when you have 9 Rush Points in your Timeline.',
    'You also win when your opponent\'s Deck has 0 cards. This is checked at once, even in the middle of drawing.',
    'If both Decks reach 0 cards at the same moment, the game is a draw.'
  ], [
    'Cara menang',
    'Anda menang bila Timeline Anda berisi 9 Rush Point.',
    'Anda juga menang bila Deck lawan tinggal 0 kartu. Ini langsung dicek, bahkan di tengah mengambil kartu.',
    'Bila kedua Deck menjadi 0 kartu pada saat yang sama, permainan seri.'
  ]);
  r('GB-02', 'basic', 'cr', [], [
    'Starting the game',
    'Both Decks are shuffled and the first player is decided. Each player draws 6 cards.',
    'Starting with the first player, each player may adjust their starting HAND once: put any number of cards on the bottom of the Deck, draw the same number, then shuffle the Deck.'
  ], [
    'Memulai permainan',
    'Kedua Deck dikocok dan pemain pertama ditentukan. Setiap pemain mengambil 6 kartu.',
    'Dimulai dari pemain pertama, setiap pemain boleh mengganti HAND awal satu kali: taruh kartu berapa pun ke bawah Deck, ambil kartu sebanyak itu, lalu kocok Deck.'
  ]);
  r('GB-03', 'basic', 'cr', [], [
    'Turn order',
    'Start of turn → Draw Phase (draw 2 cards, every turn, also on the first turn) → Action Phase → Battle Phase → Counter Phase → End Phase.',
    'The first player skips only the Battle Phase of their first turn. The Counter Phase still happens.',
    'In the End Phase, effects that last "this turn" end, then a player with more than 9 cards in HAND discards down to 9.'
  ], [
    'Urutan giliran',
    'Awal giliran → Draw Phase (ambil 2 kartu, setiap giliran, juga di giliran pertama) → Action Phase → Battle Phase → Counter Phase → End Phase.',
    'Pemain pertama hanya melewati Battle Phase di giliran pertamanya. Counter Phase tetap terjadi.',
    'Di End Phase, efek "this turn" berakhir, lalu pemain dengan lebih dari 9 kartu di HAND membuang kartu sampai tersisa 9.'
  ]);
  r('GB-04', 'basic', 'cr', [], [
    'The areas of the FIELD',
    'BATTLE has 4 areas: FRONT, WING 1, WING 2 and BACK. Your Characters attack from here.',
    'BASE holds up to 6 cards, Face-Down Cards included. Face-down cards there are your "set" cards and can pay CALL costs.',
    'RETREAT is the discard area. VOID is for pruned (removed) cards. The Timeline holds your Rush Points.',
    'An empty BATTLE area is called a Weakness.'
  ], [
    'Area di FIELD',
    'BATTLE punya 4 area: FRONT, WING 1, WING 2, dan BACK. Karakter Anda menyerang dari sini.',
    'BASE memuat maksimal 6 kartu, termasuk Face-Down Card. Kartu tertutup di sana adalah kartu "set" Anda dan bisa dipakai membayar biaya CALL.',
    'RETREAT adalah tempat buangan. VOID untuk kartu yang di-prune (dikeluarkan). Timeline berisi Rush Point Anda.',
    'Area BATTLE yang kosong disebut Weakness.'
  ]);
  r('GB-05', 'basic', 'cr', [], [
    'Actions in the Action Phase',
    'Base Deployment: once per turn, place 1 card from your HAND face-down into your BASE, then draw 1 card.',
    'CALL: put a Character from your HAND onto the FIELD (an empty BATTLE area or the BASE). Up to 3 CALLs per turn; only 1 on the first player\'s first turn.',
    'BATTLE-BASE MOVE: once per turn per Character, move it between BATTLE and BASE. A Character placed onto the FIELD this turn cannot do this.',
    'Use ACTI effects of your cards, as their text allows.'
  ], [
    'Aksi di Action Phase',
    'Base Deployment: satu kali per giliran, taruh 1 kartu dari HAND secara tertutup ke BASE, lalu ambil 1 kartu.',
    'CALL: taruh Karakter dari HAND ke FIELD (area BATTLE yang kosong atau BASE). Maksimal 3 CALL per giliran; hanya 1 di giliran pertama pemain pertama.',
    'BATTLE-BASE MOVE: satu kali per giliran untuk setiap Karakter, pindahkan antara BATTLE dan BASE. Karakter yang baru masuk FIELD giliran ini tidak bisa.',
    'Gunakan efek ACTI kartu Anda sesuai teksnya.'
  ]);
  r('GB-06', 'basic', 'cr', [], [
    'Range (R) and who can be attacked',
    'R is how far a Character can attack. From your FRONT: the opponent\'s FRONT is distance 1, a WING is 2, the BACK is 3.',
    'From a WING add 1, from your BACK add 2. A target is reachable when R is at least the distance.',
    'A Character with R 0 cannot attack.'
  ], [
    'Jarak (R) dan siapa yang bisa diserang',
    'R adalah seberapa jauh Karakter bisa menyerang. Dari FRONT Anda: FRONT lawan berjarak 1, WING 2, BACK 3.',
    'Dari WING tambah 1, dari BACK tambah 2. Target bisa dijangkau bila R paling sedikit sama dengan jaraknya.',
    'Karakter dengan R 0 tidak bisa menyerang.'
  ]);
  r('GB-07', 'basic', 'cr', [], [
    'The Battle Phase',
    'Before attacking, you may rearrange your Characters in BATTLE as you like. This is not a move.',
    'Characters attack in order: FRONT, then the WINGS, then BACK. Each one gets one chance to attack, and attacking is optional.',
    'Every attack opens a Counter Step before the battle is resolved.'
  ], [
    'Battle Phase',
    'Sebelum menyerang, Anda boleh menyusun ulang Karakter di BATTLE sesuka Anda. Ini bukan "move".',
    'Karakter menyerang berurutan: FRONT, lalu WING, lalu BACK. Masing-masing punya satu kesempatan menyerang, dan menyerang itu pilihan.',
    'Setiap serangan membuka Counter Step sebelum pertarungan ditentukan.'
  ]);
  r('GB-08', 'basic', 'cr', [], [
    'Resolving an attack',
    'Attacking a Weakness (an empty area): you get 1 Rush Point.',
    'Attacking a Character: compare Power. Higher Power wins the fight and the loser retreats. Equal Power is BOTH LOSE: both retreat.',
    'A Character whose Power drops to 0 retreats at once.'
  ], [
    'Hasil serangan',
    'Menyerang Weakness (area kosong): Anda mendapat 1 Rush Point.',
    'Menyerang Karakter: bandingkan Power. Power lebih tinggi menang bertarung dan yang kalah di-retreat. Power sama = BOTH LOSE: keduanya di-retreat.',
    'Karakter yang Power-nya turun ke 0 langsung di-retreat.'
  ]);

  /* ---------- B. CALL, biaya, BASE ---------- */
  r('GB-09', 'call', 'cr', [], [
    'CALL cost for Lv4 and higher',
    'A Lv1–3 Character is called without a cost.',
    'A Lv4+ Character needs a cost: retreat cards from your FIELD (BATTLE or BASE) whose total Lv is exactly the Lv of the Character you call. Each Face-Down Card counts as Lv1.',
    'The new Character may go into the area that a cost card just left.'
  ], [
    'Biaya CALL untuk Lv4 ke atas',
    'Karakter Lv1–3 di-CALL tanpa biaya.',
    'Karakter Lv4+ butuh biaya: retreat kartu dari FIELD Anda (BATTLE atau BASE) yang total Lv-nya tepat sama dengan Lv Karakter yang di-CALL. Setiap Face-Down Card dihitung Lv1.',
    'Karakter baru boleh menempati area yang baru saja ditinggalkan kartu biaya.'
  ]);
  r('RS-012', 'call', 'owner', [], [
    'Attached Cards are not Characters',
    'An Attached Card cannot be retreated to pay a CALL cost. Only Characters and Face-Down Cards can.',
    'It does not count as a Character in BATTLE.',
    'It follows its Character when that Character leaves the FIELD, and it keeps all its own effects while their conditions are met.'
  ], [
    'Kartu terpasang (Attached Card) bukan Karakter',
    'Attached Card tidak bisa di-retreat untuk membayar biaya CALL. Hanya Karakter dan Face-Down Card yang bisa.',
    'Ia tidak dihitung sebagai Karakter di BATTLE.',
    'Ia ikut Karakternya saat Karakter itu meninggalkan FIELD, dan tetap memiliki semua efeknya selama syaratnya terpenuhi.'
  ]);
  r('RS-015', 'call', 'cr', [], [
    'A retreated Face-Down Card does not use its own trigger',
    'A Face-Down Card leaves the FIELD still treated as face-down, with no effects.',
    'Example: a face-down 「Cosmic Legacy」Silver Surfer retreated as a CALL cost does not trigger.'
  ], [
    'Face-Down Card yang di-retreat tidak memakai trigger-nya sendiri',
    'Face-Down Card meninggalkan FIELD tetap sebagai kartu tertutup, tanpa efek.',
    'Contoh: 「Cosmic Legacy」Silver Surfer tertutup yang di-retreat sebagai biaya CALL tidak terpicu.'
  ]);
  r('RS-029', 'call', 'hj', [], [
    'UNIQUE',
    'Two copies of a UNIQUE card can never be on the FIELD together. If one is there, another copy cannot enter by any means.',
    'A face-down copy that would be flipped stays face-down and is only revealed.',
    'You may retreat the copy already on the FIELD as the cost to CALL another copy, because the cost is paid before the new card is placed.',
    'UNIQUE cannot be lost, even to Anti-Venom. It is an AUTO effect, so a UNIQUE Character counts as having 【AUTO】.'
  ], [
    'UNIQUE',
    'Dua salinan kartu UNIQUE tidak pernah boleh ada di FIELD bersamaan. Bila satu sudah ada, salinan lain tidak bisa masuk dengan cara apa pun.',
    'Salinan tertutup yang seharusnya dibuka tetap tertutup dan hanya diperlihatkan.',
    'Anda boleh me-retreat salinan yang sudah ada di FIELD sebagai biaya CALL salinan lain, karena biaya dibayar sebelum kartu baru ditaruh.',
    'UNIQUE tidak bisa hilang, bahkan oleh Anti-Venom. UNIQUE adalah efek AUTO, jadi Karakter UNIQUE dihitung memiliki 【AUTO】.'
  ]);
  r('RS-028', 'call', 'hj', [], [
    'Flipping a Face-Down Card face-up is not placing it onto the FIELD',
    '"When placed onto / enters the FIELD" effects do not trigger when a card is flipped face-up.',
    'The flipped Character was not placed this turn, so it may still use BATTLE-BASE MOVE.'
  ], [
    'Membuka Face-Down Card bukan menaruhnya ke FIELD',
    'Efek "saat ditaruh / masuk ke FIELD" tidak terpicu saat kartu dibuka.',
    'Karakter yang dibuka tidak dianggap baru ditaruh giliran ini, jadi masih boleh BATTLE-BASE MOVE.'
  ]);
  r('RS-038', 'call', 'owner', [], [
    '"When ... enters the field" counts every face-up arrival',
    'CALL, COUNTER CALL, placement by an effect, and a swap from RETREAT all count. Flipping a card face-up does not.',
    '"By calling" counts only CALL and COUNTER CALL.',
    'A Lv named in such a condition is the Character\'s current Lv.'
  ], [
    '"Saat ... masuk ke field" menghitung setiap kedatangan terbuka',
    'CALL, COUNTER CALL, ditaruh oleh efek, dan swap dari RETREAT semuanya dihitung. Membuka kartu tertutup tidak.',
    '"By calling" hanya menghitung CALL dan COUNTER CALL.',
    'Lv yang disebut dalam syarat seperti ini adalah Lv Karakter saat itu.'
  ]);
  r('RS-035', 'call', 'owner', [], [
    'A BATTLE-BASE MOVE made by an effect ignores the action\'s limits',
    'It works even for a Character placed this turn or one that already moved, and it does not use up that Character\'s own BATTLE-BASE MOVE.',
    'The destination must still have room. It counts as "takes BATTLE-BASE Move" for other triggers.'
  ], [
    'BATTLE-BASE MOVE oleh efek tidak terikat batas aksinya',
    'Tetap bisa untuk Karakter yang baru ditaruh giliran ini atau yang sudah bergerak, dan tidak memakai jatah BATTLE-BASE MOVE Karakter itu.',
    'Tujuannya tetap harus ada tempat. Ini dihitung sebagai "takes BATTLE-BASE Move" untuk trigger lain.'
  ]);

  /* ---------- C. Serangan ---------- */
  r('RS-006', 'battle', 'owner', [], [
    'A Character called this turn can attack this turn',
    'Only BATTLE-BASE MOVE is forbidden for a Character placed this turn.',
    'A Character called with COUNTER CALL during your own Battle Phase can also attack.'
  ], [
    'Karakter yang di-CALL giliran ini bisa menyerang giliran ini',
    'Yang dilarang untuk Karakter yang baru ditaruh hanya BATTLE-BASE MOVE.',
    'Karakter yang di-COUNTER CALL di Battle Phase Anda sendiri juga bisa menyerang.'
  ]);
  r('RS-007', 'battle', 'owner', [], [
    'Any empty BATTLE area within R is a valid Weakness target',
    'Nothing blocks a Weakness by itself. Only [BLOCK] or an effect that changes the target (such as 「Hostile Focus」Winter Soldier) can redirect the attack.'
  ], [
    'Area BATTLE kosong mana pun dalam jangkauan R bisa diserang sebagai Weakness',
    'Tidak ada yang menghalangi Weakness dengan sendirinya. Hanya [BLOCK] atau efek pengubah target (seperti 「Hostile Focus」Winter Soldier) yang bisa mengalihkan serangan.'
  ]);
  r('RS-011', 'battle', 'owner', [], [
    'Choosing a new target after a COUNTER CALL or another change',
    'If the original Attack Target becomes invalid (for example a COUNTER CALL fills the attacked empty area, or the attacker\'s R drops), the attacker picks a new valid target within R and cannot cancel the attack.',
    'The new target may be the Character that was just COUNTER CALLed into the attacked area.',
    'A new Counter Step then begins. If no valid target is left, the battle ends.',
    'A COUNTER CALL that does not change the original target causes no new target choice.'
  ], [
    'Memilih target baru setelah COUNTER CALL atau perubahan lain',
    'Bila Attack Target awal tidak lagi sah (misalnya COUNTER CALL mengisi area kosong yang diserang, atau R penyerang turun), penyerang memilih target sah baru dalam jangkauan R dan tidak bisa membatalkan serangan.',
    'Target baru boleh Karakter yang baru di-COUNTER CALL ke area yang diserang.',
    'Lalu Counter Step baru dimulai. Bila tidak ada target sah, pertarungan berakhir.',
    'COUNTER CALL yang tidak mengubah target awal tidak menyebabkan pemilihan target baru.'
  ]);
  r('RS-024', 'battle', 'hj', [], [
    '"When attacking" effects do not trigger again on a new target',
    'They trigger when the attacker is declared. A new target choice only repeats the target selection.',
    'Example: a Character gives -2000 when it attacks. Its target retreats and it picks a new target; the -2000 does not happen again.'
  ], [
    'Efek "saat menyerang" tidak terpicu lagi saat target diganti',
    'Efek itu terpicu saat penyerang dideklarasikan. Memilih target baru hanya mengulang pemilihan target.',
    'Contoh: Karakter memberi -2000 saat menyerang. Targetnya di-retreat dan ia memilih target baru; -2000 tidak terjadi lagi.'
  ]);
  r('RS-025', 'battle', 'hj', [], [
    'If the attacker itself is replaced, the attack starts over',
    'The first attack fizzles and the new Character declares a new attack from the start, so its own "when attacking" effects can trigger.',
    'A swap is different: the swapped-in card continues the attack (RS-032).'
  ], [
    'Bila penyerangnya sendiri diganti, serangan dimulai ulang',
    'Serangan pertama batal dan Karakter baru mendeklarasikan serangan baru dari awal, jadi efek "saat menyerang" miliknya bisa terpicu.',
    'Swap berbeda: kartu yang masuk lewat swap melanjutkan serangan (RS-032).'
  ]);
  r('RS-026', 'battle', 'hj', [], [
    'AIR STRIKE',
    'A Character with AIR STRIKE may attack the opponent\'s Weakness directly, ignoring the Character in that area. It may also attack a Character instead.',
    'An AIR STRIKE attack can still be redirected by [BLOCK] or by an effect such as 「Hostile Focus」Winter Soldier. The attacker then follows the new target.'
  ], [
    'AIR STRIKE',
    'Karakter dengan AIR STRIKE boleh langsung menyerang Weakness lawan, mengabaikan Karakter di area itu. Ia juga boleh menyerang Karakter.',
    'Serangan AIR STRIKE tetap bisa dialihkan oleh [BLOCK] atau efek seperti 「Hostile Focus」Winter Soldier. Penyerang lalu mengikuti target baru.'
  ]);
  r('RS-027', 'battle', 'hj', [], [
    'A Character that declared an attack has attacked, even if the attack failed',
    'An attack that was countered, lost its target, or ended because R dropped to 0 still counts.',
    'Only a Character that never declared an attack "did not attack".'
  ], [
    'Karakter yang sudah mendeklarasikan serangan dianggap sudah menyerang, walau serangannya gagal',
    'Serangan yang digagalkan counter, kehilangan target, atau berakhir karena R turun ke 0 tetap dihitung.',
    'Hanya Karakter yang tidak pernah mendeklarasikan serangan yang "tidak menyerang".'
  ]);
  r('RS-098', 'battle', 'owner', [], [
    'DOUBLE ATTACK: the second attack does not have to come right away',
    'Another Character in the same group may attack first, for example WING 1, then WING 2, then WING 1 again.',
    'The second chance is lost once attacking moves on to the next group (FRONT, then WING, then BACK), or when you choose not to attack with that Character.'
  ], [
    'DOUBLE ATTACK: serangan kedua tidak harus langsung',
    'Karakter lain di kelompok yang sama boleh menyerang dulu, misalnya WING 1, lalu WING 2, lalu WING 1 lagi.',
    'Kesempatan kedua hilang begitu giliran serang pindah ke kelompok berikutnya (FRONT, lalu WING, lalu BACK), atau bila Anda memilih Karakter itu tidak menyerang.'
  ]);
  r('RS-034', 'battle', 'owner', [], [
    'BOTH LOSE counts as losing the fight for both Characters',
    '"Loses the fight" and "enters RETREAT by losing the fight" effects trigger on BOTH LOSE. Nobody "wins the fight", so "wins the fight" effects (and [ASSAULT]) do not trigger.',
    'A Character that is not retreated by BOTH LOSE (for example by its own effect) still lost the fight.'
  ], [
    'BOTH LOSE dihitung kalah bertarung untuk kedua Karakter',
    'Efek "kalah bertarung" dan "masuk RETREAT karena kalah bertarung" terpicu pada BOTH LOSE. Tidak ada yang "menang bertarung", jadi efek "menang bertarung" (dan [ASSAULT]) tidak terpicu.',
    'Karakter yang tidak di-retreat oleh BOTH LOSE (misalnya karena efeknya sendiri) tetap kalah bertarung.'
  ]);
  r('RS-032', 'battle', 'hj', [], [
    'Swap exchanges the cards but keeps the attack',
    'The swapped-in card takes the other card\'s position and current state: whether it has attacked, whether it is the Attack Target, and the buffs and debuffs given to it by effects.',
    'The Attack Target does not change, so no new target is chosen.',
    'A bonus from a card\'s own AUTO effect stays with that card.'
  ], [
    'Swap menukar kartu tetapi serangan tetap berjalan',
    'Kartu yang masuk mengambil posisi dan keadaan kartu lain: sudah menyerang atau belum, sedang jadi Attack Target atau tidak, serta buff dan debuff dari efek.',
    'Attack Target tidak berubah, jadi tidak ada pemilihan target baru.',
    'Bonus dari efek AUTO milik kartu itu sendiri tetap ikut kartu itu.'
  ]);
  r('RS-064', 'battle', 'owner', ['SD05-003', 'SD06-001'], [
    'QUICK ATTACK and ONSLAUGHT',
    'QUICK ATTACK: in its controller\'s turn, the card in BATTLE is not retreated by BOTH LOSE.',
    'ONSLAUGHT: when its attack on a Weakness succeeds, you get 1 more Rush Point, unless you already have 9. This includes an AIR STRIKE attack on an area with a Character in it, since that area counts as a Weakness.',
    'A fight won with [ASSAULT] also counts as a successful attack on a Weakness, so ONSLAUGHT adds 1 more: a Character with both [ASSAULT] and ONSLAUGHT that wins the fight gets 2 Rush Points.'
  ], [
    'QUICK ATTACK dan ONSLAUGHT',
    'QUICK ATTACK: di giliran pengendalinya, kartu di BATTLE tidak di-retreat oleh BOTH LOSE.',
    'ONSLAUGHT: saat serangannya ke Weakness berhasil, Anda mendapat 1 Rush Point tambahan, kecuali sudah 9. Termasuk serangan AIR STRIKE ke area yang berisi Karakter, karena area itu dihitung sebagai Weakness.',
    'Pertarungan yang dimenangkan lewat [ASSAULT] juga dihitung berhasil menyerang Weakness, jadi ONSLAUGHT menambah 1 lagi: Karakter dengan [ASSAULT] dan ONSLAUGHT yang menang bertarung mendapat 2 Rush Point.'
  ]);

  /* ---------- D. Counter ---------- */
  r('RS-017', 'counter', 'owner', [], [
    'Counter Step and Counter Phase: players alternate until both pass',
    'Players take 1 action at a time, starting with the opponent of the turn player. A player may act more than once in the same window.',
    'The window ends only when both players pass in a row.',
    'When [BLOCK] changes the Attack Target, the same Counter Step goes on: players keep alternating until both pass in a row. It does not start over.',
    'COUNTER CALL is limited to once per player per turn in Counter Steps, and once more in the Counter Phase.',
    'The Head Judge agrees: "A attacks, B passes, A counters, B passes, A counters, B counters … A passes, B passes, then the battle resolves."'
  ], [
    'Counter Step dan Counter Phase: pemain bergantian sampai keduanya pass',
    'Pemain mengambil 1 aksi bergantian, dimulai dari lawan pemain giliran. Seorang pemain boleh beraksi lebih dari sekali di jendela yang sama.',
    'Jendela berakhir hanya bila kedua pemain pass berturut-turut.',
    'Bila [BLOCK] mengubah Attack Target, Counter Step yang sama berlanjut: pemain tetap bergantian sampai keduanya pass berturut-turut. Counter Step tidak dimulai ulang.',
    'COUNTER CALL dibatasi satu kali per pemain per giliran di Counter Step, dan satu kali lagi di Counter Phase.',
    'Head Judge setuju: "A menyerang, B pass, A counter, B pass, A counter, B counter … A pass, B pass, lalu pertarungan ditentukan."'
  ]);
  r('RS-005', 'counter', 'owner', ['SD01-002', 'SD01-016'], [
    'Hulk Buster can move to another Character',
    'While attached, Hulk Buster can use its COUNTER·ACTI to attach to another of your Characters, also during a Counter Step. Once per turn.',
    'It cannot move to the Character it is already attached to.'
  ], [
    'Hulk Buster bisa pindah ke Karakter lain',
    'Saat terpasang, Hulk Buster bisa memakai COUNTER·ACTI-nya untuk terpasang ke Karakter Anda yang lain, juga di Counter Step. Satu kali per giliran.',
    'Ia tidak bisa pindah ke Karakter yang sedang ia tempeli.'
  ]);
  r('RS-047', 'counter', 'owner', ['BP01-067'], [
    '「Hostile Focus」Winter Soldier changes the Attack Target',
    'Its owner picks any other area the attacker can reach within R, including an empty area (a Weakness).',
    'This is not a new target choice by the attacker: "when attacking" effects do not trigger again and the Counter Step goes on.'
  ], [
    '「Hostile Focus」Winter Soldier mengubah Attack Target',
    'Pemiliknya memilih area lain yang bisa dijangkau penyerang dalam R, termasuk area kosong (Weakness).',
    'Ini bukan pemilihan target baru oleh penyerang: efek "saat menyerang" tidak terpicu lagi dan Counter Step berlanjut.'
  ]);

  /* ---------- E. Efek dan trigger ---------- */
  r('RS-013', 'trig', 'owner', [], [
    'Win conditions are checked after each action or effect has finished',
    'Example: 「Cosmic Legacy」Silver Surfer moves the top card of the Deck, then puts itself on the bottom. The Deck is not treated as empty in between.',
    'Drawing is the exception: the check happens after each card drawn.'
  ], [
    'Kondisi menang dicek setelah setiap aksi atau efek selesai',
    'Contoh: 「Cosmic Legacy」Silver Surfer memindahkan kartu teratas Deck, lalu menaruh dirinya di bawah Deck. Deck tidak dianggap kosong di tengahnya.',
    'Pengecualian: saat mengambil kartu, pengecekan terjadi setelah setiap kartu diambil.'
  ]);
  r('RS-014', 'trig', 'owner', [], [
    'An optional trigger with nothing it can do is skipped without asking',
    'This applies only when no part of the effect can be done. If the first part can be done, the effect can still be used (RS-022).',
    'The Head Judge agrees: "do as much as you can".'
  ], [
    'Trigger opsional yang tidak bisa melakukan apa pun dilewati tanpa ditanya',
    'Ini hanya berlaku bila tidak ada bagian efek yang bisa dilakukan. Bila bagian pertama bisa, efek tetap boleh dipakai (RS-022).',
    'Head Judge setuju: "lakukan sebanyak yang bisa".'
  ]);
  r('RS-022', 'trig', 'hj', ['SD01-006', 'SP01-026', 'SP01-006'], [
    'An effect can be used even if its result has no valid target',
    'If the first part of an effect (for example "discard / prune / swap this card") can be done, you may use the effect even when the "If you do" part has no valid target. The first part happens; the result does nothing.',
    'Example: discarding 「Hourglass Bite」Black Widow from HAND when the opponent has no Lv5-or-lower Character in BATTLE.',
    '"If you do" happens only if everything before it was done in full.'
  ], [
    'Efek bisa dipakai walaupun hasilnya tidak punya target sah',
    'Bila bagian pertama efek (misalnya "buang / prune / swap kartu ini") bisa dilakukan, Anda boleh memakai efeknya walaupun bagian "If you do" tidak punya target sah. Bagian pertama terjadi; hasilnya tidak berbuat apa-apa.',
    'Contoh: membuang 「Hourglass Bite」Black Widow dari HAND saat lawan tidak punya Karakter Lv5 ke bawah di BATTLE.',
    '"If you do" hanya terjadi bila semua yang sebelumnya dilakukan sepenuhnya.'
  ]);
  r('RS-036', 'trig', 'owner', ['SD02-006', 'SD02-005', 'SD03-006'], [
    'An effect does as much as it can when it asks for more cards than are available',
    'Example: 「Powered Armor」Iron Man attaches 2 Lv1 [Machine] Characters from RETREAT, or 1 if only 1 is there. "Place the top N cards face-down into your BASE" places as many as the BASE has room for.',
    'Exception: a cost before "If you do" must be possible. 「The Drone Surge」Ultron needs at least 3 cards in the Deck, 「Traction Arrow」Hawkeye at least 2.'
  ], [
    'Efek melakukan sebanyak yang bisa bila meminta kartu lebih banyak dari yang ada',
    'Contoh: 「Powered Armor」Iron Man memasang 2 Karakter Lv1 [Machine] dari RETREAT, atau 1 bila hanya ada 1. "Taruh N kartu teratas tertutup ke BASE" menaruh sebanyak tempat yang tersisa di BASE.',
    'Pengecualian: biaya sebelum "If you do" harus bisa dilakukan. 「The Drone Surge」Ultron butuh minimal 3 kartu di Deck, 「Traction Arrow」Hawkeye minimal 2.'
  ]);
  r('RS-002', 'trig', 'owner', [], [
    'Declining an optional "once per turn" trigger does not use it up',
    'With [may] you choose whether the effect triggers at all, so a declined effect has not triggered and can still trigger later that turn.'
  ], [
    'Menolak trigger opsional "once per turn" tidak menghabiskan jatahnya',
    'Dengan [may] Anda memilih apakah efek terpicu sama sekali, jadi efek yang ditolak belum terpicu dan masih bisa terpicu nanti di giliran itu.'
  ]);
  r('RS-016', 'trig', 'hj', [], [
    'A trigger created while an effect is resolving resolves right after that effect',
    'Such triggers resolve before effects that were already waiting for other players.',
    'Within each new group of simultaneous triggers, the turn player\'s effects go first, and each player orders their own.',
    'The new triggers of one player form one group. If that player still has an earlier trigger waiting, they choose whether it resolves before or after the whole new group, never in the middle of it.'
  ], [
    'Trigger yang muncul saat sebuah efek berjalan diselesaikan tepat setelah efek itu',
    'Trigger seperti itu diselesaikan sebelum efek milik pemain lain yang sudah menunggu.',
    'Dalam setiap kelompok trigger baru yang bersamaan, efek pemain giliran lebih dulu, dan setiap pemain mengurutkan efeknya sendiri.',
    'Trigger baru milik satu pemain membentuk satu kelompok. Bila pemain itu masih punya trigger lama yang menunggu, ia memilih apakah trigger lama itu diselesaikan sebelum atau sesudah seluruh kelompok baru, tidak pernah di tengahnya.'
  ]);
  r('RS-019', 'trig', 'owner', ['BP01-063'], [
    'A card that enters the HAND during a timing still triggers at that timing',
    'Example: a card effect draws 「Time Abduction」Loki while effects of that timing are still resolving; Loki can still trigger for it.'
  ], [
    'Kartu yang masuk HAND di tengah sebuah timing tetap terpicu di timing itu',
    'Contoh: efek kartu mengambil 「Time Abduction」Loki saat efek dari timing itu masih berjalan; Loki tetap bisa terpicu.'
  ]);
  r('RS-020', 'trig', 'owner', ['SP01-067', 'SD01-001'], [
    '"Loses its effects" is checked after the event',
    'A card that loses its effects (for example from Anti-Venom) has no TRIG, AUTO or ACTI. A trigger whose event happens as the effects are lost does not trigger.',
    'Example: attaching Anti-Venom to 「Self-Destruct Program」Iron Man does not trigger Iron Man\'s "when this card is attached".',
    'UNIQUE is kept. Granted abilities are lost too.'
  ], [
    '"Kehilangan efek" dicek setelah kejadiannya',
    'Kartu yang kehilangan efek (misalnya karena Anti-Venom) tidak punya TRIG, AUTO, atau ACTI. Trigger yang kejadiannya terjadi bersamaan dengan hilangnya efek tidak terpicu.',
    'Contoh: memasang Anti-Venom ke 「Self-Destruct Program」Iron Man tidak memicu "saat kartu ini dipasangi" milik Iron Man.',
    'UNIQUE tetap ada. Kemampuan yang diberikan efek lain juga hilang.'
  ]);
  r('RS-021', 'trig', 'owner', [], [
    'One effect moving several cards moves them one at a time',
    'The player whose effect is resolving chooses the order.'
  ], [
    'Satu efek yang memindahkan beberapa kartu memindahkannya satu per satu',
    'Pemain pemilik efek yang sedang berjalan memilih urutannya.'
  ]);
  r('RS-044', 'trig', 'cr', ['BP01-038'], [
    'Start-of-turn triggers resolve before the Draw Phase',
    'Example: 「Buzzer Beater」Wasp swaps at the start of the opponent\'s turn, before they draw.'
  ], [
    'Trigger awal giliran diselesaikan sebelum Draw Phase',
    'Contoh: 「Buzzer Beater」Wasp melakukan swap di awal giliran lawan, sebelum lawan mengambil kartu.'
  ]);
  r('RS-033', 'trig', 'owner', ['SD04-008', 'SD04-009', 'SD04-014'], [
    '"Enters RETREAT by discarding of effect" counts discards from the HAND and from the Deck',
    'These cards trigger when an effect discards them from the HAND or from the top of the Deck (for example 「Traction Arrow」Hawkeye).',
    'The HAND-limit discard in the End Phase is a game rule, so it does not trigger them.'
  ], [
    '"Masuk RETREAT karena dibuang oleh efek" menghitung buangan dari HAND dan dari Deck',
    'Kartu-kartu ini terpicu bila efek membuangnya dari HAND atau dari atas Deck (misalnya 「Traction Arrow」Hawkeye).',
    'Buangan karena batas HAND di End Phase adalah aturan permainan, jadi tidak memicunya.'
  ]);

  /* ---------- F. Istilah kartu dan area ---------- */
  r('RS-030', 'terms', 'hj', [], [
    'RETREAT (area) vs retreat (action)',
    'RETREAT in capitals is the area; "retreat" is the action. Only cards on the FIELD can be retreated. Moving a card from the HAND or Deck to RETREAT is a discard.',
    '"Number of cards you retreat" counts only the cards you retreated, not the Attached Cards that follow them. "Number of cards sent to RETREAT" counts every card, Attached Cards included.'
  ], [
    'RETREAT (area) vs retreat (aksi)',
    'RETREAT huruf besar adalah area; "retreat" adalah aksinya. Hanya kartu di FIELD yang bisa di-retreat. Memindahkan kartu dari HAND atau Deck ke RETREAT disebut membuang (discard).',
    '"Jumlah kartu yang Anda retreat" hanya menghitung kartu yang Anda retreat, bukan Attached Card yang ikut. "Jumlah kartu yang masuk RETREAT" menghitung semua kartu, termasuk Attached Card.'
  ]);
  r('RS-031', 'terms', 'hj', ['BP01-066'], [
    'A Character retreated by a card attached to it is retreated by its own side\'s effect',
    'Example: the opponent attaches Riot to your Character and Riot\'s effect retreats it. Riot is now on your side, so 「Turn The Tide」Captain America (which needs "your opponent\'s effect") cannot be used.'
  ], [
    'Karakter yang di-retreat oleh kartu yang terpasang padanya dianggap di-retreat efek pihaknya sendiri',
    'Contoh: lawan memasang Riot ke Karakter Anda dan efek Riot me-retreat-nya. Riot sekarang ada di pihak Anda, jadi 「Turn The Tide」Captain America (yang butuh "efek lawan") tidak bisa dipakai.'
  ]);
  r('RS-041', 'terms', 'owner', ['BP01-028', 'PB01-010', 'SP01-042'], [
    'A card on the opponent\'s FIELD: owner and controller',
    'A card you place onto the opponent\'s FIELD is still owned by you, but the opponent controls it. "You" in its text is the controller.',
    'When it leaves the FIELD it goes to its owner\'s area (RETREAT, VOID, HAND or Deck).',
    'Example: 「Behind Enemy Lines」Black Widow placed in the opponent\'s BASE: its "enters the field" belongs to the opponent, and "chosen by your opponent" means you choose.'
  ], [
    'Kartu di FIELD lawan: pemilik dan pengendali',
    'Kartu yang Anda taruh ke FIELD lawan tetap milik Anda, tetapi dikendalikan lawan. "You" di teksnya adalah pengendalinya.',
    'Saat meninggalkan FIELD, kartu itu masuk ke area pemiliknya (RETREAT, VOID, HAND, atau Deck).',
    'Contoh: 「Behind Enemy Lines」Black Widow yang ditaruh di BASE lawan: "saat masuk field"-nya milik lawan, dan "dipilih oleh lawanmu" berarti Anda yang memilih.'
  ]);
  r('RS-060', 'terms', 'owner', [], [
    'Attaching from outside the FIELD is placing; attaching from the FIELD is moving',
    'A Character attached from the HAND, RETREAT, VOID or Deck is placed onto the FIELD, so every "enters the field" effect triggers, including its own.',
    'A card attached from another place on the FIELD only moves. Detaching and swapping two cards on the FIELD are moves too.',
    'Exception: 「Pym Arrow」Hawkeye does not trigger for a card that is attached (RS-086).'
  ], [
    'Memasang dari luar FIELD = menaruh; memasang dari FIELD = memindahkan',
    'Karakter yang dipasang dari HAND, RETREAT, VOID, atau Deck dianggap ditaruh ke FIELD, jadi semua efek "masuk field" terpicu, termasuk miliknya sendiri.',
    'Kartu yang dipasang dari tempat lain di FIELD hanya berpindah. Melepas pasangan dan swap dua kartu di FIELD juga perpindahan.',
    'Pengecualian: 「Pym Arrow」Hawkeye tidak terpicu oleh kartu yang dipasang (RS-086).'
  ]);
  r('RS-061', 'terms', 'owner', ['SP01-026', 'SP01-064', 'SP01-022'], [
    'Swapping a Character with one of its Attached Cards',
    'The Attached Card takes the Character\'s position, state and other Attached Cards; the Character becomes an Attached Card under it. Both only move, so nothing "enters the field".',
    'The card that just became attached counts as attached for "when you attach this card" triggers.'
  ], [
    'Swap Karakter dengan salah satu Attached Card-nya',
    'Attached Card mengambil posisi, keadaan, dan Attached Card lain milik Karakter; Karakter menjadi Attached Card di bawahnya. Keduanya hanya berpindah, jadi tidak ada yang "masuk field".',
    'Kartu yang baru menjadi Attached Card dihitung "dipasang" untuk trigger "saat kartu ini dipasang".'
  ]);
  r('RS-062', 'terms', 'owner', ['BP01-061', 'BP01-069', 'SP01-022', 'SP01-026'], [
    'A card in the HAND swapped onto the FIELD is placed',
    'The card from the HAND enters the FIELD and "enters the field" effects trigger. The card from the FIELD moves to the HAND.'
  ], [
    'Kartu di HAND yang di-swap ke FIELD dianggap ditaruh',
    'Kartu dari HAND masuk ke FIELD dan efek "masuk field" terpicu. Kartu dari FIELD pindah ke HAND.'
  ]);
  r('RS-059', 'terms', 'owner', ['SP01-070', 'SP01-021', 'SP01-032'], [
    '"Enters VOID"',
    '"Your character with 【Web】 enters VOID" counts a card you own from any area (FIELD, HAND, RETREAT, Deck).',
    '"By your effect" = an effect you control. A card pruned as a cost or by a game rule is not pruned "by an effect".'
  ], [
    '"Masuk VOID"',
    '"Karaktermu dengan 【Web】 masuk VOID" menghitung kartu milik Anda dari area mana pun (FIELD, HAND, RETREAT, Deck).',
    '"Oleh efekmu" = efek yang Anda kendalikan. Kartu yang di-prune sebagai biaya atau oleh aturan permainan bukan "oleh efek".'
  ]);
  r('RS-018', 'terms', 'owner', [], [
    'Which card text the simulator follows',
    'The English card text is the reference for Battle Sim. The Chinese text is used only to settle unclear wording. Indonesian text is shown in the card viewer when available.'
  ], [
    'Teks kartu yang diikuti simulator',
    'Teks kartu bahasa Inggris menjadi acuan Battle Sim. Teks Mandarin hanya dipakai untuk memperjelas kalimat yang kurang jelas. Teks Indonesia ditampilkan di penampil kartu bila tersedia.'
  ]);

  /* ---------- G. Kartu tertentu ---------- */
  r('RS-003', 'cards', 'owner', ['SD01-003'], [
    '「Fire Support」War Machine triggers when the R or Power of ANY of your Characters increases',
    'This includes War Machine itself. Once per turn, and War Machine must be in BATTLE. The Head Judge agrees with the English "your character".'
  ], [
    '「Fire Support」War Machine terpicu saat R atau Power Karakter Anda MANA PUN naik',
    'Termasuk War Machine sendiri. Satu kali per giliran, dan War Machine harus di BATTLE. Head Judge setuju dengan teks Inggris "your character".'
  ]);
  r('RS-004', 'cards', 'owner', ['SD01-009'], [
    '「MK44 - The Pulse」Hulk Buster places as many as possible',
    'With fewer than 2 matching Characters in RETREAT, or fewer than 2 free spaces in BASE, place as many as possible. The Pulse itself can be chosen.'
  ], [
    '「MK44 - The Pulse」Hulk Buster menaruh sebanyak mungkin',
    'Bila Karakter yang cocok di RETREAT kurang dari 2, atau tempat kosong di BASE kurang dari 2, taruh sebanyak mungkin. The Pulse sendiri boleh dipilih.'
  ]);
  r('RS-009', 'cards', 'owner', ['SD01-005'], [
    '「Hero Call」Thor needs exactly 2 cards in BASE',
    'With fewer it cannot be used. Retreat 2 BASE cards; draw 2 only if both are red. Face-down cards are face-up in RETREAT, so their color is known.'
  ], [
    '「Hero Call」Thor butuh tepat 2 kartu di BASE',
    'Bila kurang, tidak bisa dipakai. Retreat 2 kartu BASE; ambil 2 kartu hanya bila keduanya merah. Kartu tertutup terbuka di RETREAT, jadi warnanya terlihat.'
  ]);
  r('RS-010', 'cards', 'owner', ['SD01-001'], [
    '「Self-Destruct Program」Iron Man',
    '"When this card is attached" means when another card becomes attached to this Iron Man.',
    '"In the field" includes the opponent\'s face-up Characters in the BASE. X is the combined current Lv of the attached cards that were retreated.'
  ], [
    '「Self-Destruct Program」Iron Man',
    '"Saat kartu ini dipasangi" berarti saat kartu lain terpasang ke Iron Man ini.',
    '"Di field" termasuk Karakter terbuka lawan di BASE. X = total Lv saat ini dari kartu terpasang yang di-retreat.'
  ]);
  r('RS-023', 'cards', 'hj', ['BP01-066', 'EB01-012'], [
    '「Turn The Tide」Captain America and Power reduced to 0',
    'A Character that retreated because an opponent\'s effect reduced its Power to 0 counts for Turn The Tide, even though the retreat itself is a game rule.',
    'It also counts losing the fight (BOTH LOSE included). It does not count effects of a card attached to your own Character (RS-031).'
  ], [
    '「Turn The Tide」Captain America dan Power yang turun ke 0',
    'Karakter yang di-retreat karena efek lawan menurunkan Power-nya ke 0 dihitung untuk Turn The Tide, walaupun retreat-nya sendiri terjadi karena aturan.',
    'Kalah bertarung (termasuk BOTH LOSE) juga dihitung. Efek kartu yang terpasang pada Karakter Anda sendiri tidak dihitung (RS-031).'
  ]);
  r('RS-001', 'cards', 'owner', ['BP01-063'], [
    'What counts as "Power decreased" (「Time Abduction」Loki)',
    'Counts: a one-time minus effect, an opponent\'s aura that newly applies, a Character entering the FIELD under a reducing aura, and a decrease that makes it retreat.',
    'Does not count: your own buff ending. The Head Judge agrees.'
  ], [
    'Apa yang dihitung "Power berkurang" (「Time Abduction」Loki)',
    'Dihitung: efek minus sekali jalan, aura lawan yang baru berlaku, Karakter yang masuk FIELD di bawah aura pengurang, dan penurunan yang membuatnya di-retreat.',
    'Tidak dihitung: buff Anda sendiri yang berakhir. Head Judge setuju.'
  ]);
  r('RS-037', 'cards', 'owner', ['SD02-011'], [
    '「Thunder Resonance」Thor compares printed Lv',
    'The shown face-down card\'s printed Lv is compared with the losing Character\'s printed Lv. A match is flipped face-up (not "placed").'
  ], [
    '「Thunder Resonance」Thor membandingkan Lv cetak',
    'Lv cetak kartu tertutup yang diperlihatkan dibandingkan dengan Lv cetak Karakter yang kalah. Bila sama, kartu dibuka (bukan "ditaruh").'
  ]);
  r('RS-039', 'cards', 'owner', ['SD03-009', 'SD02-002', 'SD03-018', 'SD03-003', 'SD04-003', 'SD03-015'], [
    'Small readings for SD02–SD04 cards',
    '「Fire Cover」Phil Coulson: "your character" is another of your Characters; a defending Character that wins also counts.',
    '「Phase-Driven」Vision does not trigger for itself. 「Void Banish」Scarlet Witch triggers at the end of every turn, both players\'.',
    '「Urgent Call」Nick Fury needs an empty BATTLE area. 「Quantum Rewind」Ant-Man: with a tie for highest or lowest Lv, the Ant-Man player chooses.',
    '「Martyrdom」Captain America: the attacker must be exactly Lv3; totals use the current Lv of Characters in BATTLE.'
  ], [
    'Bacaan kecil untuk kartu SD02–SD04',
    '「Fire Cover」Phil Coulson: "your character" adalah Karakter Anda yang lain; Karakter bertahan yang menang juga dihitung.',
    '「Phase-Driven」Vision tidak terpicu untuk dirinya sendiri. 「Void Banish」Scarlet Witch terpicu di akhir setiap giliran, milik kedua pemain.',
    '「Urgent Call」Nick Fury butuh area BATTLE yang kosong. 「Quantum Rewind」Ant-Man: bila Lv tertinggi atau terendah seri, pemain Ant-Man yang memilih.',
    '「Martyrdom」Captain America: penyerang harus tepat Lv3; totalnya memakai Lv saat ini dari Karakter di BATTLE.'
  ]);
  r('RS-042', 'cards', 'owner', ['BP01-054', 'SP01-043'], [
    '"【Ultron】 / 【Archenemy】 in their features" is read as the name',
    'No card has these features, so the text means the card name: Ultron cards for 「Ultron-Spawn Rebuild」Ultron, and "Spider-Archenemy" cards for Kingpin.'
  ], [
    '"【Ultron】 / 【Archenemy】 dalam fitur" dibaca sebagai nama',
    'Tidak ada kartu dengan fitur ini, jadi maksudnya nama kartu: kartu Ultron untuk 「Ultron-Spawn Rebuild」Ultron, dan kartu "Spider-Archenemy" untuk Kingpin.'
  ]);
  r('RS-043', 'cards', 'owner', ['BP01-050', 'BP01-047', 'BP01-035', 'BP01-048', 'BP01-022'], [
    'Small readings for BP01 red and yellow cards',
    '「Superconductive Charge」Thor "can not move": no BATTLE-BASE MOVE and no move by effect; rearranging before attacks is still allowed.',
    '「Central Control System」Iron Man: the detached Hulk Buster moves to an empty BATTLE area; it does not "enter the field".',
    '「MK44-The Commander」Hulk Buster: "BATTLE Move" goes to an empty BATTLE area, not a swap.',
    '「Top Agent」Black Widow: "【AUTO】 in their effects" includes UNIQUE and COUNTER.'
  ], [
    'Bacaan kecil untuk kartu BP01 merah dan kuning',
    '「Superconductive Charge」Thor "tidak bisa bergerak": tidak ada BATTLE-BASE MOVE dan tidak ada perpindahan oleh efek; menyusun ulang sebelum menyerang tetap boleh.',
    '「Central Control System」Iron Man: Hulk Buster yang dilepas pindah ke area BATTLE kosong; ia tidak "masuk field".',
    '「MK44-The Commander」Hulk Buster: "BATTLE Move" ke area BATTLE kosong, bukan swap.',
    '「Top Agent」Black Widow: "【AUTO】 dalam efeknya" termasuk UNIQUE dan COUNTER.'
  ]);
  r('RS-046', 'cards', 'owner', ['BP01-062'], [
    '「Freedom Will」Captain America in BASE',
    'While face-up in the BASE, effects of cards whose current Lv is 4 or lower cannot choose it or change it, including auras and effects from the HAND, and including its owner\'s own cards. Lv5+ cards and game rules still apply.'
  ], [
    '「Freedom Will」Captain America di BASE',
    'Selama terbuka di BASE, efek kartu dengan Lv saat ini 4 ke bawah tidak bisa memilih atau mengubahnya, termasuk aura dan efek dari HAND, dan termasuk kartu milik pemiliknya sendiri. Kartu Lv5+ dan aturan permainan tetap berlaku.'
  ]);
  r('RS-048', 'cards', 'owner', ['BP01-072', 'BP01-101', 'BP01-064', 'BP01-090', 'BP01-094', 'BP01-098', 'BP01-073'], [
    'Small readings for BP01 blue and green cards',
    '「Force Field」 and 「MIRV Arrow」 ("your weakness is attacked") also count an AIR STRIKE on an occupied area.',
    '「Quantum Core」 "In Battle Phase" means either player\'s Battle Phase.',
    '「Freedom Decision」: X is the total Power of your BATTLE Characters when the effect resolves. 「God Of Story」: X counts your BATTLE Characters that never declared an attack this turn.',
    '「Chaos Clairvoyance」: the Character it is attached to can attack only a Lv6 Character, not a Weakness. 「Fantastic Perfusion」: Attached Cards count.'
  ], [
    'Bacaan kecil untuk kartu BP01 biru dan hijau',
    '「Force Field」 dan 「MIRV Arrow」 ("weakness-mu diserang") juga menghitung AIR STRIKE ke area yang berisi.',
    '「Quantum Core」 "In Battle Phase" berarti Battle Phase pemain mana pun.',
    '「Freedom Decision」: X = total Power Karakter BATTLE Anda saat efek dijalankan. 「God Of Story」: X menghitung Karakter BATTLE Anda yang belum pernah mendeklarasikan serangan giliran ini.',
    '「Chaos Clairvoyance」: Karakter yang ditempelinya hanya bisa menyerang Karakter Lv6, bukan Weakness. 「Fantastic Perfusion」: Attached Card ikut dihitung.'
  ]);
  r('RS-049', 'cards', 'owner', ['TB01-001'], [
    '「Lord of Battleworld」Doctor Doom: "cards with Lv2 or below in the field"',
    'Only face-up cards count; a Face-Down Card has no Lv. Attached Cards count.'
  ], [
    '「Lord of Battleworld」Doctor Doom: "kartu Lv2 ke bawah di field"',
    'Hanya kartu terbuka yang dihitung; Face-Down Card tidak punya Lv. Attached Card ikut dihitung.'
  ]);
  r('RS-050', 'cards', 'owner', ['PB01-002'], [
    '「My Rabbit」Rocket Raccoon: "if its target was attacked before in this turn"',
    'The target had already been an Attack Target earlier this turn (declared attack, new target, [BLOCK] or a target-changing effect), whatever the result. A Weakness is not a Character, so nothing retreats.'
  ], [
    '「My Rabbit」Rocket Raccoon: "bila targetnya sudah diserang sebelumnya giliran ini"',
    'Target itu sudah pernah menjadi Attack Target sebelumnya di giliran ini (serangan, target baru, [BLOCK], atau efek pengubah target), apa pun hasilnya. Weakness bukan Karakter, jadi tidak ada yang di-retreat.'
  ]);
  r('RS-051', 'cards', 'owner', ['PB01-003'], [
    '「Galaxy Dancer」Star-Lord: "when your opponent\'s character enters the field by effect"',
    'Counts an opponent\'s Character placed by an effect or swapped in from RETREAT. Not CALL or COUNTER CALL. Star-Lord must be face-up in your BASE.'
  ], [
    '「Galaxy Dancer」Star-Lord: "saat Karakter lawan masuk field oleh efek"',
    'Menghitung Karakter lawan yang ditaruh oleh efek atau masuk lewat swap dari RETREAT. Bukan CALL atau COUNTER CALL. Star-Lord harus terbuka di BASE Anda.'
  ]);
  r('RS-052', 'cards', 'owner', ['PB01-008'], [
    '「Thunder Teleportation」Thor: "if you have only yellow characters in BATTLE"',
    'You need at least 1 Character in BATTLE and all of them yellow. Checked when the COUNTER CALL is made.'
  ], [
    '「Thunder Teleportation」Thor: "bila Karakter di BATTLE-mu hanya yang kuning"',
    'Harus ada minimal 1 Karakter di BATTLE dan semuanya kuning. Dicek saat COUNTER CALL dilakukan.'
  ]);
  r('RS-054', 'cards', 'owner', ['PB01-009', 'PB01-011', 'EB01-007', 'EB01-008'], [
    'Small readings for PB01 and EB01 cards',
    '「Heaven Sent Troops」Hulk: the cost is all 6 cards of a full BASE, face-down cards included.',
    '「Astral Visitor」Doctor Strange: ACTI from VOID, once per turn; "Lv4 or above" in RETREAT = printed Lv.',
    '「Spiritual Resonance」Vision: the retreated Lv3 [Avengers] Character can be Vision itself or a face-up Character in your BASE.'
  ], [
    'Bacaan kecil untuk kartu PB01 dan EB01',
    '「Heaven Sent Troops」Hulk: biayanya seluruh 6 kartu BASE yang penuh, termasuk kartu tertutup.',
    '「Astral Visitor」Doctor Strange: ACTI dari VOID, satu kali per giliran; "Lv4 ke atas" di RETREAT = Lv cetak.',
    '「Spiritual Resonance」Vision: Karakter Lv3 [Avengers] yang di-retreat boleh Vision sendiri atau Karakter terbuka di BASE Anda.'
  ]);
  r('RS-055', 'cards', 'owner', ['SP01-052', 'SP01-013'], [
    'Scream and Tony Stark change Power reductions',
    'Scream: each reduction to Scream is doubled. Tony Stark in BACK: each reduction to your BATTLE Characters is 500 smaller per Lv6 Character on your field.',
    'With both: Tony first, then Scream. Example: -1000 with 1 Lv6 → (-1000 + 500) × 2 = -1000. A reduction never becomes an increase.'
  ], [
    'Scream dan Tony Stark mengubah pengurangan Power',
    'Scream: setiap pengurangan pada Scream menjadi dua kali lipat. Tony Stark di BACK: setiap pengurangan pada Karakter BATTLE Anda berkurang 500 per Karakter Lv6 di field Anda.',
    'Bila keduanya: Tony dulu, lalu Scream. Contoh: -1000 dengan 1 Lv6 → (-1000 + 500) × 2 = -1000. Pengurangan tidak pernah berubah menjadi penambahan.'
  ]);
  r('RS-058', 'cards', 'owner', ['SP01-047'], [
    'Knull: "gets the effects of 1 of its attached cards this turn"',
    'Knull gets that card\'s TRIG, ACTI, AUTO and abilities until the End Phase or until Knull leaves the FIELD. "This card" in the borrowed text means Knull.',
    'An Attached Card keeps using its own effects as long as their conditions are met; a borrowed effect is not counted twice.'
  ], [
    'Knull: "mendapat efek 1 kartu yang terpasang padanya giliran ini"',
    'Knull mendapat TRIG, ACTI, AUTO, dan kemampuan kartu itu sampai End Phase atau sampai Knull meninggalkan FIELD. "Kartu ini" di teks pinjaman berarti Knull.',
    'Attached Card tetap memakai efeknya sendiri selama syaratnya terpenuhi; efek yang dipinjam tidak dihitung dua kali.'
  ]);
  r('RS-063', 'cards', 'owner', ['SP01-038', 'SP01-054', 'SP01-018', 'SP01-004', 'SP01-061', 'SP01-068'], [
    'Small readings for SP01 cards',
    'Boomerang and Lasher: a Character whose Power reaches 0 from their -1000 retreats at once inside the effect, so "retreated by this effect" is checked right away.',
    'Kraven: "In Battle Phase" = either player\'s Battle Phase; abilities counted are UNIQUE, COUNTER, BLOCK, DOUBLE ATTACK, ASSAULT and AIR STRIKE.',
    'Elektra "enters RETREAT from the field by an effect": retreated by an effect or by Power 0 from an effect; not a CALL cost or a lost fight.',
    'Mr. Negative "if you did not call a character" = no CALL and no COUNTER CALL by you this turn.',
    'Superior Spider-Man covers only after its BATTLE-BASE Move to BASE, and only if another [Machine] card is on the field.'
  ], [
    'Bacaan kecil untuk kartu SP01',
    'Boomerang dan Lasher: Karakter yang Power-nya menjadi 0 karena -1000 mereka langsung di-retreat di dalam efek, jadi "di-retreat oleh efek ini" langsung dicek.',
    'Kraven: "In Battle Phase" = Battle Phase pemain mana pun; kemampuan yang dihitung: UNIQUE, COUNTER, BLOCK, DOUBLE ATTACK, ASSAULT, dan AIR STRIKE.',
    'Elektra "masuk RETREAT dari field oleh efek": di-retreat oleh efek atau Power 0 karena efek; bukan biaya CALL atau kalah bertarung.',
    'Mr. Negative "bila kamu tidak meng-CALL Karakter" = tidak ada CALL dan COUNTER CALL dari Anda giliran ini.',
    'Superior Spider-Man menutup hanya setelah BATTLE-BASE Move ke BASE, dan hanya bila ada kartu [Machine] lain di field.'
  ]);
  r('RS-065', 'cards', 'owner', ['SD06-002'], [
    '"Damaged character" (Corvus Glaive)',
    'A Character whose current Power is lower than its printed Power because of a minus effect, from either player.'
  ], [
    '"Karakter yang rusak" (Corvus Glaive)',
    'Karakter yang Power-nya saat ini lebih rendah dari Power cetaknya karena efek minus, dari pemain mana pun.'
  ]);
  r('RS-066', 'cards', 'owner', ['PB02-004'], [
    'Gamora: "total Power is 6500"',
    'Read literally: the ACTI from the HAND is offered only when the total Power of your BATTLE Characters is exactly 6500.'
  ], [
    'Gamora: "total Power 6500"',
    'Dibaca apa adanya: ACTI dari HAND hanya ditawarkan bila total Power Karakter BATTLE Anda tepat 6500.'
  ]);
  r('RS-067', 'cards', 'owner', ['SD05-007', 'PB02-007', 'PB02-018', 'SD05-001', 'SD05-017', 'SD05-018'], [
    'Small readings for SD05, SD06 and PB02 cards',
    'The Lv of a card in HAND, RETREAT or VOID is its printed Lv.',
    '"Can not attack / can not move" does NOT stop rearranging that Character before attacks: rearranging is not movement (CR 303.2.a.4.2.1.1).',
    'Yondu: the extra activation happens only once per turn. Odin: the draw happens when the Power-X brings that Character to 0.',
    'Hela: "discarded" = sent to RETREAT from HAND or Deck by an effect.'
  ], [
    'Bacaan kecil untuk kartu SD05, SD06, dan PB02',
    'Lv kartu di HAND, RETREAT, atau VOID adalah Lv cetaknya.',
    '"Tidak bisa menyerang / tidak bisa bergerak" TIDAK melarang Karakter itu disusun ulang sebelum menyerang: menyusun ulang bukan perpindahan (CR 303.2.a.4.2.1.1).',
    'Yondu: aktivasi tambahan hanya satu kali per giliran. Odin: ambil kartu terjadi saat Power-X membuat Karakter itu menjadi 0.',
    'Hela: "dibuang" = dikirim ke RETREAT dari HAND atau Deck oleh efek.'
  ]);
  r('RS-068', 'cards', 'owner', ['SP01-021'], [
    'The Web of Destiny does not trigger for itself',
    '「The Web of Destiny」Spider-Man: "When your card with 【Web】 enters the field" counts only your OTHER [Web] cards. Web of Destiny itself entering the field (CALL, or placed from VOID by its own effect) does not trigger its BASE effect.',
    'Other [Web] cards entering while it is already in your BASE still trigger it (including cards attached from HAND, RETREAT or VOID). Once per turn is unchanged.'
  ], [
    'The Web of Destiny tidak memicu dirinya sendiri',
    '「The Web of Destiny」Spider-Man: "Saat kartu Anda dengan 【Web】 masuk field" hanya menghitung kartu [Web] Anda yang LAIN. Web of Destiny sendiri yang masuk field (CALL, atau ditaruh dari VOID oleh efeknya sendiri) tidak memicu efek BASE-nya.',
    'Kartu [Web] lain yang masuk saat Web of Destiny sudah ada di BASE Anda tetap memicunya (termasuk kartu yang dipasang dari HAND, RETREAT, atau VOID). Sekali per giliran tidak berubah.'
  ]);

  r('RS-069', 'cards', 'owner', ['BP01-022', 'PB02-001'], [
    'Top Agent: UNIQUE and [COUNTER] count as AUTO effects',
    '「Top Agent」Black Widow (BP01-022) can Retreat an opponent\'s Lv3-or-lower Character that has an AUTO effect. UNIQUE and the [COUNTER] ability are AUTO effects too, so a UNIQUE Character such as 「Rooted Revival」Groot is a valid target even if its text has no other AUTO effect.',
    'A Character that cannot be affected by this card (for example a Character protected by Phage, RS-071) is not offered as a target.'
  ], [
    'Top Agent: UNIQUE dan [COUNTER] termasuk efek AUTO',
    '「Top Agent」Black Widow (BP01-022) bisa me-Retreat Karakter lawan Lv3 ke bawah yang punya efek AUTO. UNIQUE dan kemampuan [COUNTER] juga efek AUTO, jadi Karakter UNIQUE seperti 「Rooted Revival」Groot bisa menjadi target walau teksnya tidak punya efek AUTO lain.',
    'Karakter yang tidak bisa dipengaruhi kartu ini (misalnya yang dilindungi Phage, RS-071) tidak ditawarkan sebagai target.'
  ]);
  r('RS-070', 'cards', 'owner', ['PB02-008', 'PB02-006'], [
    'Life-and-Death Bond: "different name" means a different card name',
    '「Life-and-Death Bond」Rocket Raccoon returns a [GOTG] Character "with a different name from this card". The name is the full card name including the title in 「」 (CR 101.1.d), as everywhere in the simulator.',
    'So 「Galaxy Scout」Rocket Raccoon can be returned; another copy of 「Life-and-Death Bond」Rocket Raccoon cannot.'
  ], [
    'Life-and-Death Bond: "nama berbeda" = nama kartu berbeda',
    '「Life-and-Death Bond」Rocket Raccoon mengambil Karakter [GOTG] "dengan nama berbeda dari kartu ini". Nama yang dimaksud adalah nama kartu lengkap termasuk julukan di 「」 (CR 101.1.d), sama seperti di seluruh simulator.',
    'Jadi 「Galaxy Scout」Rocket Raccoon boleh diambil; kopi lain 「Life-and-Death Bond」Rocket Raccoon tidak boleh.'
  ]);
  r('RS-071', 'cards', 'owner', ['SP01-050', 'BP01-022'], [
    'Phage cannot be affected by Lv1 cards',
    '「Spider-Archenemy」Phage: the Character it is attached to and all cards attached to that Character cannot be affected by the effects of cards with Lv1.',
    'Owner decision (30 Nov 2026, replaces the decision of 23 Nov): Phage on the field that is NOT attached has no protection. Example: 「Top Agent」Black Widow (Lv1) can Retreat a Phage that is not attached.'
  ], [
    'Phage tidak bisa dipengaruhi kartu Lv1',
    '「Spider-Archenemy」Phage: Karakter tempat Phage terpasang dan semua kartu yang terpasang pada Karakter itu tidak bisa dipengaruhi efek kartu Lv1.',
    'Keputusan pemilik (30 Nov 2026, menggantikan keputusan 23 Nov): Phage di field yang TIDAK terpasang tidak punya perlindungan. Contoh: 「Top Agent」Black Widow (Lv1) bisa me-Retreat Phage yang tidak terpasang.'
  ]);
  r('RS-072', 'cards', 'owner', ['BP01-067', 'SP01-052'], [
    'Hostile Focus can redirect an AIR STRIKE attack',
    '「Hostile Focus」Winter Soldier can change the target of an attack made with AIR STRIKE (the area counted as a Weakness).',
    'The new target may also be the Character in that same area: the attack then becomes a normal attack on that Character. Any other area the attacker may attack can be chosen as usual.'
  ], [
    'Hostile Focus bisa mengalihkan serangan AIR STRIKE',
    '「Hostile Focus」Winter Soldier bisa mengubah target serangan yang memakai AIR STRIKE (area dianggap Weakness).',
    'Target baru boleh juga Karakter di area yang sama: serangan menjadi serangan biasa ke Karakter itu. Area lain yang bisa diserang penyerang tetap bisa dipilih seperti biasa.'
  ]);
  r('RS-073', 'cards', 'owner', ['SP01-034'], [
    'Ultimate Mode Spider Suit works without being attached',
    '「Ultimate Mode」Spider Suit\'s COUNTER·ACTI can be activated even when it is not attached to a Character: you still prune 1 [Web] Character from your RETREAT.',
    'The Power+1000 part applies only while Spider Suit is attached; otherwise only the prune happens.'
  ], [
    'Ultimate Mode Spider Suit bisa dipakai tanpa terpasang',
    'COUNTER·ACTI 「Ultimate Mode」Spider Suit bisa diaktifkan walau tidak terpasang ke Karakter: Anda tetap mem-Prune 1 Karakter [Web] dari RETREAT.',
    'Bagian Power+1000 hanya berlaku saat Spider Suit terpasang; kalau tidak, hanya Prune yang terjadi.'
  ]);
  r('RS-074', 'battle', 'cr', ['BP01-066'], [
    'An attacker that leaves the field and comes back is a new card: its attack ends',
    'If the attacking Character leaves the field during the battle (for example it is retreated in the Counter Step) and is then put back (for example by 「Turn The Tide」Captain America), it is a new card (CR 301.45). The attack ends: no fight and no Rush Point. The new card has not attacked this turn, so it may attack again later in the Battle Phase.',
    'The same applies to the Attack Target: if it leaves and comes back, the attacker must choose a new target.'
  ], [
    'Penyerang yang keluar FIELD lalu kembali adalah kartu baru: serangannya berakhir',
    'Kalau Karakter yang menyerang keluar dari FIELD selama pertarungan (mis. di-Retreat pada Counter Step) lalu dikembalikan (mis. oleh 「Turn The Tide」Captain America), itu kartu baru (CR 301.45). Serangannya berakhir: tidak ada pertarungan dan tidak ada Rush Point. Kartu baru itu belum menyerang giliran ini, jadi boleh menyerang lagi nanti di Battle Phase.',
    'Hal yang sama berlaku untuk Attack Target: kalau target keluar lalu kembali, penyerang memilih target baru.'
  ]);
  r('RS-075', 'cards', 'cr', ['BP01-032'], [
    'Multiple Hits Black Panther works with a full BATTLE',
    '「Multiple Hits」Black Panther triggers at BOTH LOSE, before the two Characters retreat. Your Character in that BOTH LOSE will leave its area, so a full BATTLE does not stop the effect: place Black Panther into the emptied area.'
  ], [
    'Multiple Hits Black Panther tetap bisa dipakai saat BATTLE penuh',
    '「Multiple Hits」Black Panther terpicu saat BOTH LOSE, sebelum kedua Karakter Retreat. Karakter Anda yang ikut BOTH LOSE akan meninggalkan areanya, jadi BATTLE yang penuh tidak menghalangi: tempatkan Black Panther ke area yang kosong itu.'
  ]);
  r('RS-076', 'cards', 'cr', ['SD06-011'], [
    '"You may do A. If you do, B": A can be done even when B has no target',
    '「Swarming Assault」Chitauri Infantry: you may discard the top card of your Deck even when your opponent has no Character in BATTLE; the Power-1000 part then does nothing (same idea as RS-022).'
  ], [
    '"Anda dapat melakukan A. Jika dilakukan, B": A boleh dilakukan walau B tidak punya target',
    '「Swarming Assault」Chitauri Infantry: kartu teratas Deck tetap boleh dibuang walau lawan tidak punya Karakter di BATTLE; bagian Power-1000 lalu tidak berpengaruh (sama seperti RS-022).'
  ]);

  r('RS-083', 'trig', 'hj', ['PB02-003', 'PB02-009'], [
    'Drax × Drax BOTH LOSE with both players\' The Milano',
    'RS-016 applies: A\'s 「Ace Rescue」The Milano resolves first and A\'s 「Soul-Shattering Assault」Drax (attached to it, so it enters the field) resolves right away, before B\'s Milano.',
    'Drax A may prune B\'s Drax from RETREAT even if B has no Character in BATTLE yet; the Power-X part then does nothing (RS-076).',
    'B\'s Milano may still be placed (optional), but nothing is attached because Drax B is already in VOID.'
  ], [
    'Drax × Drax BOTH LOSE dengan The Milano kedua pemain',
    'RS-016 berlaku: 「Ace Rescue」The Milano milik A diselesaikan dulu dan 「Soul-Shattering Assault」Drax milik A (terpasang padanya, jadi masuk ke FIELD) langsung diselesaikan, sebelum Milano milik B.',
    'Drax A boleh mem-Prune Drax B dari RETREAT walau B belum punya Karakter di BATTLE; bagian Power-X lalu tidak berpengaruh (RS-076).',
    'Milano B tetap boleh diletakkan (opsional), tetapi tidak ada yang dipasang karena Drax B sudah di VOID.'
  ]);

  r('RS-084', 'cards', 'cr', ['PB02-001', 'PB02-002', 'SP01-009'], [
    'An Attached Card cannot have cards attached to it',
    'Cards are attached underneath a Character (CR 301.25.a). An Attached Card is not a Character until it is detached (301.26.a).',
    'Example: 「Rooted Revival」Groot attached to 「Ace Rescue」The Milano cannot attach a [GOTG] Character to itself.'
  ], [
    'Kartu Terpasang tidak bisa dipasangi kartu lain',
    'Kartu dipasang di bawah sebuah Karakter (CR 301.25.a). Kartu Terpasang bukan Karakter sampai ia dilepas (301.26.a).',
    'Contoh: 「Rooted Revival」Groot yang terpasang di 「Ace Rescue」The Milano tidak bisa memasang Karakter [GOTG] ke dirinya sendiri.'
  ]);
  r('RS-085', 'cards', 'owner', ['SD05-017'], [
    'Two 「Reborn from Hell」Hela discarded at the same time both trigger',
    'If two 「Reborn from Hell」Hela enter RETREAT at the same time because an effect discards them (for example the top 2 cards of the Deck), both trigger and each one can place a Hela from RETREAT onto your field, so both can come back.',
    'A Hela that enters RETREAT as a CALL cost is not discarded by an effect and does not trigger.'
  ], [
    'Dua 「Reborn from Hell」Hela yang dibuang bersamaan sama-sama terpicu',
    'Bila dua 「Reborn from Hell」Hela masuk RETREAT bersamaan karena dibuang oleh efek (mis. 2 kartu teratas Deck), keduanya terpicu dan masing-masing bisa menaruh satu Hela dari RETREAT ke field, jadi keduanya bisa kembali.',
    'Hela yang masuk RETREAT sebagai biaya CALL tidak dibuang oleh efek, jadi tidak terpicu.'
  ]);
  r('RS-086', 'cards', 'owner', ['BP01-099'], [
    'Pym Arrow does not trigger for attached cards',
    '「Pym Arrow」Hawkeye triggers when an opponent\'s Lv4+ Character enters the field by being called or placed. A card your opponent attaches to a Character (from the HAND, RETREAT, VOID or Deck) does not trigger it.',
    'Owner decision 30 Nov 2026 (reports #99, #104).'
  ], [
    'Pym Arrow tidak terpicu oleh kartu yang dipasang',
    '「Pym Arrow」Hawkeye terpicu saat Karakter Lv4+ lawan masuk field karena di-CALL atau ditaruh. Kartu yang dipasang lawan ke sebuah Karakter (dari HAND, RETREAT, VOID, atau Deck) tidak memicunya.',
    'Keputusan pemilik 30 Nov 2026 (laporan #99, #104).'
  ]);

  r('RS-087', 'cards', 'owner', ['BP01-066', 'EB01-012', 'SD02-011', 'SP01-071'], [
    'Lv of a card that leaves the FIELD is its printed Lv',
    'When an effect checks the Lv of a card that has entered RETREAT from the FIELD or has lost a fight, it uses the printed Lv. Lv changes on the FIELD (for example Venom 2099 Lv-3) are not counted.',
    'Example: 「Antimatter」Iron Man (Lv6) with Lv-3 loses the fight → 「Turn The Tide」Captain America ("Lv4 or below") does not trigger. A Lv3 Character with Lv+3 still triggers it.',
    'Owner decision 30 Nov 2026 (report #110).'
  ], [
    'Lv kartu yang keluar dari FIELD = Lv tercetak',
    'Saat efek memeriksa Lv kartu yang masuk RETREAT dari FIELD atau kalah bertarung, yang dipakai adalah Lv tercetak. Perubahan Lv di FIELD (mis. Venom 2099 Lv-3) tidak dihitung.',
    'Contoh: 「Antimatter」Iron Man (Lv6) dengan Lv-3 kalah bertarung → 「Turn The Tide」Captain America ("Lv4 atau lebih rendah") tidak terpicu. Karakter Lv3 dengan Lv+3 tetap memicunya.',
    'Keputusan pemilik 30 Nov 2026 (laporan #110).'
  ]);
  r('RS-088', 'cards', 'owner', ['SP01-006', 'SD03-004'], [
    'Red Goblin counts the printed Lv of the pruned cards',
    '「Spider-Archenemy」Red Goblin: X = the total PRINTED Lv of Red Goblin and the other card it prunes. Lv changes on the FIELD are not counted (for example 「Cold Shadow」New Black Panther gets Lv+1 in BASE, but still counts as Lv3). A face-down card counts as Lv1. The opponent\'s target still uses its current Lv.',
    'Example: Red Goblin (Lv2) + 「Cold Shadow」New Black Panther in BASE → X = 5, not 6. Owner decision 2 Dec 2026 (report #113). Older replays keep the old rule.'
  ], [
    'Red Goblin menghitung Lv tercetak kartu yang di-prune',
    '「Spider-Archenemy」Red Goblin: X = total Lv TERCETAK Red Goblin dan kartu lain yang di-prune. Perubahan Lv di FIELD tidak dihitung (mis. 「Cold Shadow」New Black Panther mendapat Lv+1 di BASE, tetapi tetap dihitung Lv3). Kartu tertutup dihitung Lv1. Target lawan tetap memakai Lv saat ini.',
    'Contoh: Red Goblin (Lv2) + 「Cold Shadow」New Black Panther di BASE → X = 5, bukan 6. Keputusan pemilik 2 Des 2026 (laporan #113). Replay lama tetap memakai aturan lama.'
  ]);
  r('RS-089', 'cards', 'owner', ['SP01-050'], [
    'Phage needs an empty BATTLE area for the stolen Character',
    '「Spider-Archenemy」Phage places the opponent\'s Lv3 [Human] Character onto YOUR BATTLE. If Phage is CALLed into your last empty BATTLE area, there is no room, so its effect does nothing.',
    'To use it, CALL Phage into your BASE (or keep another BATTLE area empty): the stolen Character then fills an empty BATTLE area and Phage attaches to it. Owner decision 2 Dec 2026 (report #114).'
  ], [
    'Phage butuh area BATTLE kosong untuk Karakter yang diambil',
    '「Spider-Archenemy」Phage menaruh Karakter Lv3 [Human] lawan ke BATTLE ANDA. Bila Phage di-CALL ke area BATTLE kosong terakhir, tidak ada tempat, jadi efeknya tidak berbuat apa-apa.',
    'Agar terpakai, CALL Phage ke BASE (atau sisakan area BATTLE lain kosong): Karakter yang diambil mengisi area BATTLE kosong lalu Phage dipasang padanya. Keputusan pemilik 2 Des 2026 (laporan #114).'
  ]);
  r('RS-090', 'cards', 'owner', ['SP01-070'], [
    'Silk can be used only once for a group of [Web] Characters entering VOID',
    '「Sense of Multiverse」Silk triggers once for EACH of your [Web] Characters that enters VOID. To use it you prune Silk from the FIELD, so after you use it once, Silk is in VOID and its other triggers from the same moment do nothing. The simulator no longer asks about them.',
    'Example: 「Echo of Fate」Spider-Man prunes 5 [Web] Characters → Silk triggers 5 times; choose the one Character you want back. If that Character cannot be placed (for example UNIQUE: a copy is already on your FIELD), Silk is still pruned, so pick another one. Report #118.'
  ], [
    'Silk hanya bisa dipakai sekali untuk sekelompok Karakter [Web] yang masuk VOID',
    '「Sense of Multiverse」Silk terpicu sekali untuk SETIAP Karakter [Web] Anda yang masuk VOID. Untuk memakainya Silk di-prune dari FIELD, jadi sesudah dipakai sekali Silk sudah di VOID dan trigger lainnya dari saat yang sama tidak berbuat apa-apa. Simulator tidak lagi menanyakannya.',
    'Contoh: 「Echo of Fate」Spider-Man mem-prune 5 Karakter [Web] → Silk terpicu 5 kali; pilih satu Karakter yang ingin dikembalikan. Bila Karakter itu tidak bisa ditaruh (mis. UNIQUE: salinannya sudah ada di FIELD Anda), Silk tetap di-prune, jadi pilih yang lain. Laporan #118.'
  ]);
  r('RS-091', 'cards', 'owner', ['SP01-065', 'EB01-014'], [
    'Echo of Fate from the HAND: what must be true',
    'The ACTI【HAND】 of 「Echo of Fate」Spider-Man needs all of these: (1) you have a Weakness = at least one of your 4 BATTLE areas is empty; (2) at least 5 Characters with the [Web] trait in your RETREAT (cards in VOID do not count, and many Spider cards such as Spider-Man 2099 villains or Anti-Hero cards do not have [Web]); (3) no other 「Echo of Fate」Spider-Man on your FIELD, including a copy attached to a Character (UNIQUE). It is used in your Action Phase, not during a Counter.',
    'If one is missing, tapping the card shows which one. Report #120.'
  ], [
    'Echo of Fate dari HAND: syarat yang harus terpenuhi',
    'ACTI【HAND】「Echo of Fate」Spider-Man membutuhkan semua ini: (1) Anda punya Weakness = minimal satu dari 4 area BATTLE Anda kosong; (2) minimal 5 Karakter dengan trait [Web] di RETREAT Anda (kartu di VOID tidak dihitung, dan banyak kartu Spider tidak punya trait [Web]); (3) tidak ada 「Echo of Fate」Spider-Man lain di FIELD Anda, termasuk salinan yang terpasang pada Karakter (UNIQUE). Dipakai di Action Phase Anda, bukan saat Counter.',
    'Bila ada yang belum terpenuhi, mengetuk kartu menampilkan syarat yang mana. Laporan #120.'
  ]);
  r('RS-092', 'cards', 'owner', ['SP01-024'], [
    'Driving Mecha Peni Parker: Power-1000 only on a [Machine] Character',
    'The AUTO of 「Driving Mecha」Peni Parker gives Power-1000 only to the Character it is attached to, and only if that Character has the [Machine] trait. Attached to any other Character (for example a GOTG Character without [Machine], like 「I Am Groot」Groot), it changes nothing. 「Ace Rescue」The Milano is Machine/GOTG, so it does get -1000.',
    'Check the play-by-play for other Power changes in the same turn (for example 「Spider-Companion」Gwen Stacy entering VOID gives an opponent Character Power-1000). Report #119.'
  ], [
    'Driving Mecha Peni Parker: Power-1000 hanya untuk Karakter [Machine]',
    'AUTO 「Driving Mecha」Peni Parker memberi Power-1000 hanya kepada Karakter yang dipasanginya, dan hanya bila Karakter itu punya trait [Machine]. Dipasang ke Karakter lain (mis. Karakter GOTG tanpa [Machine] seperti 「I Am Groot」Groot) tidak mengubah apa pun. 「Ace Rescue」The Milano bertrait Machine/GOTG, jadi tetap terkena -1000.',
    'Periksa Play-by-play untuk perubahan Power lain di giliran yang sama (mis. 「Spider-Companion」Gwen Stacy yang masuk VOID memberi Power-1000 ke satu Karakter lawan). Laporan #119.'
  ]);
  // Riwayat #178 (5 Des 2026): bacaan untuk efek BP02 cicilan 2. BP02 masih disembunyikan (HIDDEN_SETS) — belum bisa dimainkan.
  r('RS-093', 'cards', 'owner', ['BP02-051', 'BP02-059', 'BP02-082', 'BP02-005', 'BP02-034'], [
    'BP02 Doomsday (not playable yet): how the simulator reads some effects',
    'BP02 is still hidden in the Battle Sim. These readings follow the official English text and existing rulings, and may change when BP02 opens. "Different name" means the full card name including the title in 「」 (CR 101.1.d). A TRIG without "may" always resolves when it can (for example 「Mirror Dimension」Doctor Strange must prune 3 cards from RETREAT when your opponent attacks).',
    '「Bifrost Crossing」Heimdall: placing the [Asgard] Character and turning Heimdall face-down are one choice; if you place nothing, Heimdall stays face-up. 「Red Iron Curtain」Red Guardian: X is the printed Power of the pruned attached card. 「Hazareth Blast」Doombot: the attacked Character moves only if your opponent\'s BACK is empty. 「Behind Enemy Lines」Ghost attached to an opponent\'s Character: "your opponent" is the player who does not control Ghost.'
  ], [
    'BP02 Doomsday (belum bisa dimainkan): cara simulator membaca beberapa efek',
    'BP02 masih disembunyikan di Battle Sim. Bacaan ini mengikuti teks Inggris resmi dan ruling yang ada, dan bisa berubah saat BP02 dibuka. "Different name" = nama kartu lengkap termasuk julukan 「」 (CR 101.1.d). TRIG tanpa "may" selalu dijalankan bila bisa (mis. 「Mirror Dimension」Doctor Strange wajib mem-prune 3 kartu RETREAT saat lawan menyerang).',
    '「Bifrost Crossing」Heimdall: menaruh Karakter [Asgard] dan menutup Heimdall adalah satu pilihan; bila tidak menaruh, Heimdall tetap terbuka. 「Red Iron Curtain」Red Guardian: X = Power cetak kartu terpasang yang di-prune. 「Hazareth Blast」Doombot: Karakter yang diserang hanya pindah bila BACK lawan kosong. 「Behind Enemy Lines」Ghost yang terpasang di Karakter lawan: "your opponent" = pemain yang tidak mengendalikan Ghost.'
  ]);
  r('RS-094', 'cards', 'owner', ['BP02-003', 'BP02-041', 'BP02-025', 'BP02-048', 'BP02-058'], [
    'BP02 Doomsday (not playable yet): owner decisions of 6 Dec 2026',
    '「Reboot」New Black Widow: "activation+1" lets the chosen ACTI effect be used one more time this turn (a ONCE PER TURN effect can be used twice). COUNTER·ACTI effects count; COUNTER CALL is not affected. 「The Void」Sentry in your opponent\'s BASE is controlled by your opponent, so "your" on Sentry means that player. When Sentry leaves the field (RETREAT, prune, back to the Deck or HAND), it goes to its original owner, like 「Behind Enemy Lines」Ghost (BP01-028).',
    '「Chaos Calamity」Scarlet Witch: every Power-reduction effect on your opponent\'s Character on FRONT is increased by 1000, AUTO auras included, for any Character that is on FRONT during that turn. 「Instant Strike」Wolverine: skipping the Counter Step means no COUNTER, no COUNTER CALL and no BLOCK in that fight. 「Deflect Counter」Shang-Chi: the distance changes to 3 only for attacks from your opponent\'s FRONT.'
  ], [
    'BP02 Doomsday (belum bisa dimainkan): keputusan pemilik 6 Des 2026',
    '「Reboot」New Black Widow: "activation+1" membuat efek ACTI yang dipilih bisa dipakai 1 kali lagi giliran ini (efek ONCE PER TURN bisa dipakai 2x). Efek COUNTER·ACTI ikut terhitung; COUNTER CALL tidak terpengaruh. 「The Void」Sentry di BASE lawan dikendalikan lawan, jadi "your" pada Sentry = pemain itu. Saat Sentry keluar FIELD (RETREAT, prune, kembali ke Deck atau HAND), kartu itu kembali ke pemilik aslinya, seperti 「Behind Enemy Lines」Ghost (BP01-028).',
    '「Chaos Calamity」Scarlet Witch: setiap efek pengurangan Power pada Karakter lawan di FRONT diperbesar 1000, termasuk aura AUTO, untuk Karakter mana pun yang berada di FRONT sepanjang giliran itu. 「Instant Strike」Wolverine: Counter Step yang dilewati berarti tidak ada COUNTER, COUNTER CALL, maupun BLOCK dalam pertarungan itu. 「Deflect Counter」Shang-Chi: jarak menjadi 3 hanya untuk serangan dari FRONT lawan.'
  ]);
  r('RS-095', 'cards', 'owner', ['BP02-011', 'BP02-044', 'BP02-031', 'BP02-020', 'BP02-083', 'BP02-086'], [
    'BP02 Doomsday (not playable yet): how the last 9 cards are read',
    '「Berserker Rage」Wolverine and 「Necromantic Possession Spell」Doctor Strange: their attached cards have no effects at all while attached. A Character of your opponent\'s attached to Wolverine still belongs to your opponent and goes back to their zones when it leaves the field. Doctor Strange can be activated only if you have 2 [Human] Characters in RETREAT before discarding. "The number of your cards in TIMELINE increases" happens once per successful attack on a Weakness, even when ONSLAUGHT adds 2 cards.',
    '「Dimensional Clone」Doombot: X counts every card attached to that Character, Doombot included, and uses the current Lv of your opponent\'s card. 「Limit Break」Jean Grey: "Lv6" uses the current Lv. 「Devourer of Mutant」Sentinels (English text still a fan translation): "another character with the same name as this card" compares the CHARACTER name only, without the 「title」, so any other Sentinels in your BATTLE (such as 「Ability Drain」 or 「Ability Processor」) stops it from attacking (owner decision 9 Dec 2026).'
  ], [
    'BP02 Doomsday (belum bisa dimainkan): cara membaca 9 kartu terakhir',
    '「Berserker Rage」Wolverine dan 「Necromantic Possession Spell」Doctor Strange: kartu yang terpasang padanya sama sekali tidak punya efek selama terpasang. Karakter lawan yang dipasang ke Wolverine tetap milik lawan dan kembali ke zona lawan saat keluar FIELD. Doctor Strange hanya bisa diaktifkan bila ada 2 Karakter [Human] di RETREAT sebelum membuang. "Jumlah kartu di TIMELINE bertambah" terjadi sekali per serangan Weakness yang berhasil, walaupun ONSLAUGHT menambah 2 kartu.',
    '「Dimensional Clone」Doombot: X menghitung semua kartu yang terpasang pada Karakter itu, termasuk Doombot, dan memakai Lv kartu lawan saat itu. 「Limit Break」Jean Grey: "Lv6" memakai Lv saat itu. 「Devourer of Mutant」Sentinels (teks Inggris masih terjemahan penggemar): "karakter lain dengan nama yang sama dengan kartu ini" hanya membandingkan NAMA KARAKTER, tanpa 「judul」, jadi Sentinels lain di BATTLE Anda (mis. 「Ability Drain」 atau 「Ability Processor」) membuatnya tidak bisa menyerang (keputusan pemilik 9 Des 2026).'
  ]);
  r('RS-096', 'cards', 'owner', ['SP01-067', 'BP02-011', 'BP02-044'], [
    '「Spider-Ally」Anti-Venom attached to 「Berserker Rage」Wolverine or 「Necromantic Possession Spell」Doctor Strange: they cancel each other',
    'Anti-Venom makes its Character lose its effects, while Wolverine and Doctor Strange make their attached cards lose their effects. When Anti-Venom is attached to one of them, the player who controls that Wolverine or Doctor Strange chooses once whose effect stays active: Anti-Venom\'s or the Character\'s. The choice is made only at that moment and cannot be switched later.',
    'The choice lasts while Anti-Venom stays attached to that Character. If Anti-Venom is attached to another Character later, a new choice is made only when that Character is also Wolverine or Doctor Strange.'
  ], [
    '「Spider-Ally」Anti-Venom yang dipasang ke 「Berserker Rage」Wolverine atau 「Necromantic Possession Spell」Doctor Strange: saling meniadakan',
    'Anti-Venom membuat Karakternya kehilangan efek, sedangkan Wolverine dan Doctor Strange membuat kartu yang terpasang padanya kehilangan efek. Saat Anti-Venom dipasang ke salah satunya, pemain yang mengendalikan Wolverine atau Doctor Strange itu memilih SEKALI efek siapa yang aktif: efek Anti-Venom atau efek Karakter itu. Pilihan hanya dibuat saat itu dan tidak bisa diganti sesudahnya.',
    'Pilihan berlaku selama Anti-Venom tetap terpasang pada Karakter itu. Bila nanti Anti-Venom dipasang ke Karakter lain, pilihan baru hanya dibuat bila Karakter itu juga Wolverine atau Doctor Strange.'
  ]);
  r('RS-097', 'cards', 'owner', ['BP02-097', 'BP02-098', 'BP02-094', 'BP02-090', 'BP02-091', 'BP02-092', 'BP02-093', 'BP02-095', 'BP02-096', 'BP02-089'], [
    'BP02 Beast, Iceman, Professor X, Doombot ×4, Gambit, Nightcrawler and Spectrum: how the simulator reads them',
    'These 10 cards used provisional numbers until 9 Dec 2026; they now use their official numbers (Spectrum 089, Doombot 090–093, Professor X 094, Gambit 095, Nightcrawler 096, Beast 097, Iceman 098). The English text of Beast, Iceman, Professor X, Gambit and Nightcrawler is still a fan translation of the Chinese spoiler and may change. Owner decisions (7 Dec 2026): 「Forbidden Specimen」Beast: another of your Characters entering the FIELD triggers it, including one that is called; Beast itself entering the FIELD does not; attaching does not count. 「Mutant Recruit」Professor X: when it is called into the BASE, the Lv3 Character from your opponent\'s RETREAT is controlled by you but still belongs to your opponent and returns to its owner when it leaves the FIELD, the same as Sentry (RS-094); Professor X is turned face-down only if that card was placed.',
    '「Bot Clone」Doombot: "Remove this card from the field to your BATTLE" can be used only while this card is an attached card: it moves from under its Character into an empty area of your BATTLE. 「Mystic Absorption」Doombot: you place 1 to 3 cards, limited by the free spaces in your BASE. 「Photonic Relay」Spectrum: a Power increase from an aura (AUTO effect) triggers it only once, when that AUTO effect first applies to Spectrum; a later rise in the same aura does not trigger it again. A Power increase from any other effect triggers it at most once per turn. The two counts are separate, but one Power increase that comes from a new aura and another effect at the same time triggers it only once, and that counts as the once-per-turn use for other effects.',
    'How the simulator reads the rest: 「Bot Clone」Doombot: X counts your face-up cards with Doom in their names on the FIELD, attached cards and this card included. 「Clone Transfer」Doombot: you may discard it even with no card to return. 「Prototype」Doombot: original R = printed R; the R of this card changes too. 「Shadow Prowl」Nightcrawler: X = printed R of the pruned card.'
  ], [
    'BP02 Beast, Iceman, Professor X, Doombot ×4, Gambit, Nightcrawler dan Spectrum: cara simulator membacanya',
    'Ke-10 kartu ini memakai nomor sementara sampai 9 Des 2026; kini memakai nomor resmi (Spectrum 089, Doombot 090–093, Professor X 094, Gambit 095, Nightcrawler 096, Beast 097, Iceman 098). Teks Inggris Beast, Iceman, Professor X, Gambit dan Nightcrawler masih terjemahan penggemar dari spoiler China dan bisa berubah. Keputusan pemilik (7 Des 2026): 「Forbidden Specimen」Beast: terpicu saat Karakter Anda yang lain masuk FIELD, termasuk yang di-CALL; Beast sendiri yang masuk FIELD tidak memicu; dipasang tidak dihitung. 「Mutant Recruit」Professor X: saat di-CALL ke BASE, Karakter Lv3 dari RETREAT lawan Anda kendalikan tetapi tetap milik lawan dan kembali ke pemiliknya saat keluar FIELD, sama seperti Sentry (RS-094); Professor X ditutup hanya bila kartu itu berhasil ditaruh.',
    '「Bot Clone」Doombot: "Remove this card from the field to your BATTLE" hanya bisa dipakai saat kartu ini menjadi kartu terpasang: kartu ini lepas dari bawah Karakternya ke area BATTLE kosong. 「Mystic Absorption」Doombot: menaruh 1 sampai 3 kartu, dibatasi sisa tempat di BASE. 「Photonic Relay」Spectrum: kenaikan Power karena aura (efek AUTO) memicu hanya sekali, saat efek AUTO itu pertama kali berlaku pada Spectrum; bila nilai aura yang sama naik lagi, tidak memicu lagi. Kenaikan Power karena efek lain memicu paling banyak 1 kali per giliran. Keduanya dihitung terpisah, tetapi satu kenaikan Power yang berasal dari aura baru dan efek lain sekaligus hanya memicu 1 kali, dan itu dihitung sebagai jatah 1 kali per giliran untuk efek lain.',
    'Cara simulator membaca sisanya: 「Bot Clone」Doombot: X menghitung kartu terbuka Anda di FIELD yang namanya memuat Doom, termasuk kartu terpasang dan kartu ini. 「Clone Transfer」Doombot: boleh dibuang walau tidak ada kartu yang bisa diambil. 「Prototype」Doombot: R asli = R tercetak; R kartu ini ikut berubah. 「Shadow Prowl」Nightcrawler: X = R tercetak kartu yang di-prune.'
  ]);
  r('RS-099', 'cards', 'owner', ['BP02-001'], [
    'BP02 Doomsday (not playable yet): 「The Storm Descends」Thor',
    'It triggers when the Power of any of your opponent\'s Characters on the FIELD (BATTLE or BASE) is decreased, whoever\'s effect it is, including an aura that starts to apply and a decrease that makes the Character Retreat. ONCE PER TURN. Thor must still be in BATTLE to get Power+1000.',
    'The Powers are compared after Thor gets +1000: only a Character with LOWER Power is pruned, not one with the same Power. If that Character has already Retreated before Thor\'s effect resolves (for example because its Power became 0), Thor gets +1000 and prunes it from RETREAT (owner ruling, 8 Dec 2026).'
  ], [
    'BP02 Doomsday (belum bisa dimainkan): 「The Storm Descends」Thor',
    'Terpicu saat Power salah satu Karakter lawan di FIELD (BATTLE atau BASE) berkurang, karena efek siapa pun, termasuk aura yang mulai berlaku dan pengurangan yang membuat Karakter itu Retreat. ONCE PER TURN. Thor harus masih di BATTLE untuk mendapat Power+1000.',
    'Power dibandingkan sesudah Thor mendapat +1000: hanya Karakter dengan Power LEBIH RENDAH yang di-Prune, bukan yang Power-nya sama. Bila Karakter itu sudah Retreat sebelum efek Thor diselesaikan (mis. karena Power-nya 0), Thor tetap +1000 dan mem-Prune Karakter itu dari RETREAT (ruling pemilik, 8 Des 2026).'
  ]);

  r('RS-100', 'cards', 'owner', ['BP02-022', 'BP02-021'], [
    'BP02 Doomsday (not playable yet): 「Force Field Smash」Invisible Woman and 「Polarity Inversion」Magneto',
    'Invisible Woman (owner decision 9 Dec 2026): "the characters with Lv4" means one of YOUR face-up Characters on the FIELD (BATTLE or BASE) whose current Lv is exactly 4 (not "Lv4 or above"; Lv changes count). Owner revision (9 Dec 2026, from the official Indonesian card text): that Lv4 Character is a condition, not the target. While you have one, you can attach this card from your HAND to ANY of your Characters on the FIELD (BATTLE or BASE).',
    'In any player\'s Battle Phase, the Character Invisible Woman is attached to gets R+1 and Power+2000.',
    'Magneto: it triggers whenever your opponent\'s Character takes BATTLE-BASE MOVE, by an action or by an effect, and can only be placed onto an empty area of your BATTLE. Its "enters the field" effect works only when it enters your BATTLE.'
  ], [
    'BP02 Doomsday (belum bisa dimainkan): 「Force Field Smash」Invisible Woman dan 「Polarity Inversion」Magneto',
    'Invisible Woman (keputusan pemilik 9 Des 2026): syarat "Lv4" berarti salah satu Karakter terbuka MILIK ANDA di FIELD (BATTLE atau BASE) dengan Lv saat ini tepat 4 (bukan "Lv4 ke atas"; perubahan Lv ikut dihitung). Revisi pemilik (9 Des 2026, dari teks resmi kartu versi Indonesia): Karakter Lv4 itu syarat, bukan target. Selama syarat itu terpenuhi, kartu ini boleh ditempel dari HAND ke Karakter MANA PUN milik Anda di FIELD (BATTLE atau BASE).',
    'Di Battle Phase pemain siapa pun, Karakter yang ditempeli Invisible Woman mendapat R+1 dan Power+2000.',
    'Magneto: terpicu setiap kali Karakter lawan melakukan BATTLE-BASE MOVE, lewat aksi maupun efek, dan hanya bisa ditaruh ke area BATTLE yang kosong. Efek "masuk FIELD"-nya hanya berlaku bila Magneto masuk ke BATTLE.'
  ]);

  r('RS-101', 'cards', 'owner', ['PB02-001', 'BP02-042'], [
    'Detaching an Attached Card into BATTLE is a move',
    'Detach is treated as movement (CR 301.26.b) and an Attached Card is in the same area as its host (301.25.k). Detached from a host in the BASE into BATTLE: it takes a BATTLE-BASE MOVE (301.24.b), so effects such as 「Sniper Beam」Cyclops trigger. From a host in BATTLE: a BATTLE MOVE. It does not enter the FIELD, so "enters the field" effects do not trigger (owner, 11 Dec 2026).'
  ], [
    'Melepas Attached Card ke BATTLE adalah gerakan',
    'Detach dihitung sebagai gerakan (CR 301.26.b) dan Attached Card berada di area yang sama dengan induknya (301.25.k). Dilepas dari induk di BASE ke BATTLE: BATTLE-BASE MOVE (301.24.b), jadi efek seperti 「Sniper Beam」Cyclops terpicu. Dari induk di BATTLE: BATTLE MOVE. Tidak masuk FIELD, jadi efek "masuk FIELD" tidak terpicu (pemilik, 11 Des 2026).'
  ]);
  r('RS-102', 'cards', 'owner', ['BP02-023'], [
    '「Time Traveler」Captain America',
    '"Place this card from HAND onto your FRONT" can only be used while your FRONT is empty (owner, 11 Dec 2026).'
  ], [
    '「Time Traveler」Captain America',
    '"Taruh kartu ini dari HAND ke FRONT Anda" hanya bisa dipakai selama FRONT Anda kosong (pemilik, 11 Des 2026).'
  ]);
  r('RS-103', 'cards', 'owner', ['TB02-001', 'TB02-002', 'TB02-003', 'TB03-011'], [
    'Promo cards TB02 and TB03',
    '「Path to Revenge」Doctor Doom (owner, 11 Dec 2026): while it has 3 or more attached cards it has ONSLAUGHT. Its second effect triggers every time a card is attached to it: 1 of your opponent\'s Characters in BATTLE gets Power-1000 this turn; if that Character is retreated by this (Power 0), it is pruned.',
    '「Path to Repentance」Doctor Doom: at the end of your turn, only if you have no Character in BATTLE; you choose the area. 「Path to Salvation」Doctor Doom: its "enters the field" effect works only when it enters BATTLE. 「Chaos Revival」Scarlet Witch: "a different name" compares the character name without the 「title」.'
  ], [
    'Kartu promo TB02 dan TB03',
    '「Path to Revenge」Doctor Doom (pemilik, 11 Des 2026): selama membawa 3 kartu terpasang atau lebih, Doom punya ONSLAUGHT. Efek keduanya terpicu setiap kali sebuah kartu dipasang padanya: 1 Karakter lawan di BATTLE mendapat Power-1000 giliran ini; bila Karakter itu Retreat karenanya (Power 0), Karakter itu di-Prune.',
    '「Path to Repentance」Doctor Doom: di akhir giliran Anda, hanya bila Anda tidak punya Karakter di BATTLE; Anda memilih areanya. 「Path to Salvation」Doctor Doom: efek "masuk FIELD"-nya hanya berlaku bila masuk ke BATTLE. 「Chaos Revival」Scarlet Witch: "nama berbeda" membandingkan nama karakter tanpa 「judul」.'
  ]);
  r('RS-104', 'cards', 'owner', ['EB02-002', 'EB02-005', 'EB02-006', 'PB03-001', 'PB03-003', 'PB03-008', 'PB03-011', 'PB03-014'], [
    'EB02 and PB03 cards (fan translation, provisional)',
    'The English text of all EB02 and PB03 cards is a fan translation of the Chinese text; these readings may change when the official text appears.',
    '「Curse of Wisdom」Bruce Banner: while it is face-up on your FIELD, your face-up Characters in BATTLE or BASE with [Machine] lose their effects (UNIQUE stays). Attached cards are not Characters, so they keep their effects.',
    '「Annihilation Storm」Sentry and 「Hellbound」Red Goblin in your opponent\'s BASE are controlled by your opponent, so "you" and "your" mean that player (as 「The Void」Sentry). Sentry counts the HAND after the random discard, then the controller\'s opponent chooses up to 3 Characters in the controller\'s RETREAT to prune.',
    '「Swift Web」Spider-Man, 「Curse of Wisdom」Bruce Banner and 「Space Deployment Combat System」Veronica can always discard; the card to attach or place is chosen after the discard. 「American Rescue」U.S. Agent retreats itself even if you own no Character on your opponent\'s FIELD.',
    '「Deadly Grenade」Winter Soldier triggers when an effect you resolve discards it from your HAND (not the HAND-limit discard). 「Arcana Journey」Gambit places the top card only onto an empty BATTLE area. 「Shadow Leap」Nightcrawler "battles" = it attacks or is chosen as the Attack Target.'
  ], [
    'Kartu EB02 dan PB03 (terjemahan fan, sementara)',
    'Teks Inggris semua kartu EB02 dan PB03 adalah terjemahan fan dari teks China; bacaan ini bisa berubah saat teks resmi terbit.',
    '「Curse of Wisdom」Bruce Banner: selama terbuka di FIELD Anda, Karakter [Machine] terbuka milik Anda di BATTLE atau BASE kehilangan efeknya (UNIQUE tetap). Kartu terpasang bukan Karakter, jadi efeknya tetap.',
    '「Annihilation Storm」Sentry dan 「Hellbound」Red Goblin di BASE lawan dikendalikan lawan, jadi "Anda" berarti pemain itu (seperti 「The Void」Sentry). Sentry menghitung HAND sesudah membuang acak, lalu lawan pengendali memilih sampai 3 Karakter di RETREAT pengendali untuk di-Prune.',
    '「Swift Web」Spider-Man, 「Curse of Wisdom」Bruce Banner, dan 「Space Deployment Combat System」Veronica selalu boleh membuang; kartu yang dipasang atau ditaruh dipilih sesudah membuang. 「American Rescue」U.S. Agent tetap Retreat walau Anda tidak punya Karakter di FIELD lawan.',
    '「Deadly Grenade」Winter Soldier terpicu saat efek yang Anda selesaikan membuangnya dari HAND (bukan buang karena batas HAND). 「Arcana Journey」Gambit menaruh kartu teratas hanya ke area BATTLE yang kosong. 「Shadow Leap」Nightcrawler "battles" = menyerang atau dipilih sebagai Attack Target.'
  ]);
  /* ===================== tampilan ===================== */
  const S = () => window.MHRSim;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ID = () => !!(window.MHRSimI18N && window.MHRSimI18N.lang === 'id');
  const T = (en, ind) => ID() ? ind : en;
  const st = { q: '', cat: 'all', src: 'all', open: null };
  const txt = x => ID() ? x.id_ : x.en;
  const nameOf = no => { try { const c = S().card(no); return c ? S().nameEn(c) : ''; } catch (e) { return ''; } };
  const hay = x => (x.id + ' ' + x.en.join(' ') + ' ' + x.id_.join(' ') + ' ' + x.cards.join(' ') + ' ' + x.cards.map(nameOf).join(' ')).toLowerCase();

  function itemHTML(x) {
    const t = txt(x), s = SRC[x.s];
    const cards = x.cards.map(no => '<button class="rlcard" data-rlcard="' + esc(no) + '">' + esc(no) + (nameOf(no) ? ' · ' + esc(nameOf(no)) : '') + '</button>').join('');
    return '<article class="rlitem" id="rl-' + esc(x.id) + '"' + (st.open === x.id ? ' data-hit="1"' : '') + '><div class="rlhd"><span class="rlid">' + esc(x.id) + '</span>' +
      '<span class="rlsrc s-' + esc(x.s) + '">' + esc(s[ID() ? 1 : 0]) + '</span>' +
      '<button class="rlcopy" data-rlcopy="' + esc(x.id) + '" title="' + esc(T('Copy link', 'Salin tautan')) + '">🔗</button></div>' +
      '<h3>' + esc(t[0]) + '</h3><ul>' + t.slice(1).map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>' +
      (cards ? '<div class="rlcards">' + cards + '</div>' : '') + '</article>';
  }
  function introHTML() {
    return '<details class="rlhow"><summary>' + esc(T('How we decide a ruling', 'Cara kami menentukan ruling')) + '</summary><ol class="small">' +
      '<li>' + esc(T('The official Comprehensive Rules come first.', 'Comprehensive Rules resmi menjadi acuan pertama.')) + '</li>' +
      '<li>' + esc(T('Then the English card text. The Chinese text is used only when the English wording is unclear.', 'Lalu teks kartu bahasa Inggris. Teks Mandarin hanya dipakai bila kalimat bahasa Inggris kurang jelas.')) + '</li>' +
      '<li>' + esc(T('Statements by the Head Judge of Marvel Hero Rush Indonesia, once we have checked them.', 'Pernyataan Head Judge Marvel Hero Rush Indonesia, setelah kami periksa.')) + '</li>' +
      '<li>' + esc(T('Where none of these answers a case, MHR Deck Lab decides how Battle Sim plays it. These are marked "MHR Deck Lab ruling": they are not official and may change when an official answer appears.', 'Bila semua itu belum menjawab sebuah kasus, MHR Deck Lab memutuskan cara Battle Sim memainkannya. Ruling ini diberi label "Ruling MHR Deck Lab": bukan ruling resmi dan bisa berubah bila ada jawaban resmi.')) + '</li>' +
      '</ol><p class="small muted">' + esc(T('Found a case that plays differently from your table? Send it with Feedback; include the log code if you can.', 'Menemukan kasus yang dimainkan berbeda dari meja Anda? Kirim lewat Feedback; sertakan kode log bila bisa.')) + '</p></details>';
  }
  function render(el) {
    if (!el) return;
    const q = st.q.trim().toLowerCase();
    const list = L.filter(x => (st.cat === 'all' || x.c === st.cat) && (st.src === 'all' || x.s === st.src) && (!q || hay(x).includes(q)));
    const n = k => L.filter(x => x.s === k).length;
    let h = '<div class="hd"><h2>Rules</h2></div><div class="rlpage" data-noi18n>' +
      '<p class="small muted">' + esc(T('How Battle Sim rules each case, and where every ruling comes from. Tap 🔗 to copy a direct link.', 'Cara Battle Sim memutuskan setiap kasus, beserta sumber setiap ruling. Ketuk 🔗 untuk menyalin tautan langsung.')) + '</p>' +
      introHTML() +
      '<div class="rlbar"><input id="rlQ" type="search" placeholder="' + esc(T('Search rulings, cards, keywords…', 'Cari ruling, kartu, kata kunci…')) + '" value="' + esc(st.q) + '"></div>' +
      '<div class="rlchips">' + [['all', T('All', 'Semua') + ' (' + L.length + ')']].concat(Object.keys(SRC).map(k => [k, SRC[k][ID() ? 1 : 0] + ' (' + n(k) + ')'])).map(([k, l]) => '<button data-rlsrc="' + k + '"' + (st.src === k ? ' class="on"' : '') + '>' + esc(l) + '</button>').join('') + '</div>' +
      '<div class="rlchips cats">' + [['all', T('All topics', 'Semua topik')]].concat(CATS.map(c => [c[0], ID() ? c[2] : c[1]])).map(([k, l]) => '<button data-rlcat="' + k + '"' + (st.cat === k ? ' class="on"' : '') + '>' + esc(l) + '</button>').join('') + '</div>';
    if (!list.length) h += '<div class="box small muted">' + esc(T('No ruling matches your search.', 'Tidak ada ruling yang cocok dengan pencarian Anda.')) + '</div>';
    CATS.forEach(c => {
      const part = list.filter(x => x.c === c[0]); if (!part.length) return;
      h += '<h4 class="rlcat">' + esc(ID() ? c[2] : c[1]) + '</h4>' + part.map(itemHTML).join('');
    });
    h += '</div>';
    el.innerHTML = h;
    const inp = el.querySelector('#rlQ');
    if (inp) inp.oninput = () => { st.q = inp.value; const pos = inp.selectionStart; render(el); const i2 = el.querySelector('#rlQ'); if (i2) { i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (e) { /* abaikan */ } } };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.rlsrc) { st.src = b.dataset.rlsrc; render(el); return; }
      if (b.dataset.rlcat) { st.cat = b.dataset.rlcat; render(el); return; }
      if (b.dataset.rlcopy) { copyLink(b.dataset.rlcopy, b); return; }
      if (b.dataset.rlcard) { cardPop(b.dataset.rlcard); return; }
    };
    if (st.open) { const t = el.querySelector('#rl-' + CSS.escape(st.open)); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 60); st.open = null; }
  }
  function copyLink(id, btn) {
    const url = 'https://mhrdecklab.com/#sim/rules/' + id;
    const done = () => { btn.textContent = '✓'; setTimeout(() => { btn.textContent = '🔗'; }, 1500); };
    try { navigator.clipboard.writeText(url).then(done, () => prompt('Link', url)); } catch (e) { prompt('Link', url); }
  }
  function cardPop(no) {
    const c = S() && S().card(no); if (!c) return;
    const base = window.MHRSIM_BASE || '../';
    const ov = document.createElement('div');
    ov.className = 'rlpop';
    ov.innerHTML = '<div class="rlpopin"><img src="' + esc(base + 'images/' + (ID() ? '' : 'en/') + no + '.jpg') + '" alt="" onerror="this.onerror=null;this.src=\'' + esc(base + 'images/' + no + '.jpg') + '\'">' +
      '<div><b>' + esc(no) + ' · ' + esc(S().nameEn(c)) + '</b><p class="small">' + esc(ID() && c.e ? c.e : S().textEn(c)) + '</p><button class="pri">' + esc(T('Close', 'Tutup')) + '</button></div></div>';
    ov.onclick = e => { if (e.target === ov || e.target.closest('button')) ov.remove(); };
    document.body.appendChild(ov);
  }
  // tautan langsung: #rules/RS-023 → buka tab Rules dan gulir ke ruling itu
  function focus(id) { if (id && L.some(x => x.id === id)) { st.open = id; st.cat = 'all'; st.src = 'all'; st.q = ''; } }

  window.MHRSimRules = { render, focus, list: L, CATS, SRC };
})();
