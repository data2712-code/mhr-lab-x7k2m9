/* ===================================================================
   MHR BATTLE SIM — UPDATES & PATCH NOTES (sim-updates.js)        riwayat #96 · 14 Nov 2026
   ===================================================================
   Isi bagian "Updates" di tab Play: bug/feedback yang sudah diselesaikan, patch Battle Sim, aturan baru, dan kartu yang
   kena ban/batasan di official regulation. Permintaan pemilik 14 Nov 2026.

   Cara menambah entri: taruh di PALING ATAS daftar (terbaru dulu). Teks pemain bahasa Inggris (en) + Indonesia (id).
     { d: 'YYYY-MM-DD', t: 'fix' | 'improve' | 'patch' | 'rules' | 'ban' | 'news', v: 'o2.xx' (opsional),
       en: { h: 'judul', b: ['baris', ...] }, id: { h: 'judul', b: ['baris', ...] },
       cards: ['BP01-001', ...] (opsional, untuk 'ban': tampil sebagai daftar nama kartu),
       reports: [6, 12] (opsional: nomor laporan pemain di sim_feedback) }
   'ban' hanya untuk keputusan resmi yang sudah diumumkan. Catatan: daftar ini hanya pengumuman; deck yang memakai kartu
   ban belum ditolak otomatis oleh mesin (bila perlu, tambahkan pemeriksaan di validateDeck).
   =================================================================== */
(function (root) {
  'use strict';
  const UPDATES = [
    {
      d: '2026-12-12', t: 'news', v: 'o2.97', cards: ['EB02-001', 'EB02-002', 'EB02-003', 'EB02-004', 'EB02-005', 'EB02-006', 'PB03-001', 'PB03-002', 'PB03-003', 'PB03-004', 'PB03-005', 'PB03-006', 'PB03-007', 'PB03-008', 'PB03-009', 'PB03-010', 'PB03-011', 'PB03-012', 'PB03-013', 'PB03-014'],
      en: { h: 'New cards: EB02 and PB03', b: [
        '20 new cards can now be used in every mode, with their effects: EB02-001 to EB02-006 and PB03-001 to PB03-014. Deck codes with these cards also work in Battle Sim.',
        'Their English text is a fan translation of the Chinese card text, so a few effects may change when the official text is released.',
        '「Curse of Wisdom」 Bruce Banner: while it is on your FIELD, your Characters with [Machine] lose their effects.',
        'How some unclear effects work for now is listed under Rules (RS-104).'
      ] },
      id: { h: 'Kartu baru: EB02 dan PB03', b: [
        '20 kartu baru kini bisa dipakai di semua mode, lengkap dengan efeknya: EB02-001 sampai EB02-006 dan PB03-001 sampai PB03-014. Kode deck yang memuat kartu ini juga bisa dipakai di Battle Sim.',
        'Teks Inggrisnya adalah terjemahan fan dari teks kartu China, jadi beberapa efek bisa berubah saat teks resmi terbit.',
        '「Curse of Wisdom」 Bruce Banner: selama ada di FIELD Anda, Karakter [Machine] milik Anda kehilangan efeknya.',
        'Cara kerja sementara beberapa efek yang belum jelas tercantum di Rules (RS-104).'
      ] }
    },
    {
      d: '2026-12-12', t: 'improve', v: 'o2.96',
      en: { h: 'Smarter Hard and Expert bots', b: [
        'The Hard and Expert bots learned from more than 4,000 games played in Battle Sim: they now look first at the moves that winning players tend to make.',
        'In bot-vs-bot tests the new bots win about 52% of games against the old ones. The bots still never see your hand or your deck.'
      ] },
      id: { h: 'Bot Hard dan Expert lebih cerdas', b: [
        'Bot Hard dan Expert belajar dari lebih dari 4.000 permainan di Battle Sim: kini bot lebih dulu menimbang langkah yang biasa diambil pemain yang menang.',
        'Dalam uji bot-lawan-bot, bot baru menang sekitar 52% permainan melawan bot lama. Bot tetap tidak pernah melihat HAND atau Deck Anda.'
      ] }
    },
    {
      d: '2026-12-12', t: 'improve', v: 'o2.95',
      en: { h: 'New tournament meta decks for the bot', b: [
        'The Expert bot now picks from 10 decks: recent tournament winners (including Regionals 2026 and Multiverse Battle November) and variants built from the most played and strongest decks.',
        'You can now choose any tournament meta deck, for you or for the bot, in the deck list under "Tournament meta decks".',
        'The Battle Sim menu loads faster.'
      ] },
      id: { h: 'Deck meta turnamen baru untuk bot', b: [
        'Bot Expert kini memilih dari 10 deck: juara turnamen terbaru (termasuk Regionals 2026 dan Multiverse Battle November) dan varian yang disusun dari deck paling banyak dipakai dan paling kuat.',
        'Anda kini bisa memilih deck meta turnamen, untuk Anda sendiri atau untuk bot, di daftar deck bagian "Tournament meta decks".',
        'Menu Battle Sim dimuat lebih cepat.'
      ] }
    },
    {
      d: '2026-12-12', t: 'improve', v: 'o2.94', reports: [127, 128, 130],
      en: { h: 'Clearer Pym Arrow log and blocked Power boosts', b: [
        '「Pym Arrow」Hawkeye: when it triggers but its cost cannot be paid, the Play-by-play now says why (for example, only 1 card is in the HAND and the cost is discarding 2).',
        'Card details: a Power, R or Lv change that does not apply because the card is immune to its source (for example Ghost\'s +2000 against a Character with 「Dimensional Clone」Doombot attached) is now listed and crossed out as "blocked: immune".'
      ] },
      id: { h: 'Log Pym Arrow lebih jelas dan tambahan Power yang diblokir', b: [
        '「Pym Arrow」Hawkeye: bila terpicu tetapi biayanya tidak bisa dibayar, Play-by-play kini menyebut alasannya (misalnya HAND hanya berisi 1 kartu, sedangkan biayanya membuang 2).',
        'Detail kartu: perubahan Power, R, atau Lv yang tidak berlaku karena kartu kebal terhadap sumbernya (misalnya +2000 Ghost pada Karakter yang dipasangi 「Dimensional Clone」Doombot) kini tampil dan dicoret dengan tanda "blocked: immune".'
      ] }
    },
    {
      d: '2026-12-11', t: 'fix', v: 'o2.93', reports: [134],
      en: { h: 'Online: one undo request per move', b: [
        'Your opponent can now ask to undo each move only once. If you decline, if they cancel the request, or if no one answers within 20 seconds, they cannot ask again for that move.',
        'The limit of 3 accepted undos per player per game stays the same. Declined requests still do not use up an undo.'
      ] },
      id: { h: 'Online: satu permintaan Undo per langkah', b: [
        'Lawan kini hanya bisa meminta Undo satu kali untuk tiap langkah. Bila Anda menolak, lawan membatalkan permintaannya, atau tidak ada jawaban dalam 20 detik, lawan tidak bisa meminta lagi untuk langkah itu.',
        'Batas 3 Undo yang diterima per pemain per permainan tetap. Permintaan yang ditolak tetap tidak memakai jatah Undo.'
      ] }
    },
    {
      d: '2026-12-11', t: 'fix', v: 'o2.92',
      en: { h: 'Phase bar and Play-by-play fixed', b: [
        'On large monitors the phase bar in the middle of the board is wide again, so "ACTION PHASE" and its button are no longer cut off.',
        'Play-by-play scrolls down to the newest event on its own again. If you scroll up to read, it stays where you are until you scroll back down.'
      ] },
      id: { h: 'Bar fase dan Play-by-play diperbaiki', b: [
        'Di monitor besar, bar fase di tengah papan kembali lebar, sehingga "ACTION PHASE" dan tombolnya tidak terpotong lagi.',
        'Play-by-play kembali turun sendiri ke kejadian terbaru. Bila Anda menggulir ke atas untuk membaca, posisinya tetap sampai Anda menggulir kembali ke bawah.'
      ] }
    },
    {
      d: '2026-12-11', t: 'improve', v: 'o2.91',
      en: { h: 'Arena fits big screens better', b: [
        'On large monitors (1700 px wide and up) the cards on the board and in your HAND are bigger, and both mats sit together in the middle instead of stretching across the whole screen.',
        'The panels on the right (decision panel, Play-by-play, buttons) and the player plates are a little larger on very wide screens, so they are easier to read.',
        'Your plate and HAND now sit at the bottom of the left column, next to your own mat.',
        'New Card detail panel on the left: point at any card you can see and its full text, current Lv/R/Power and status appear there, no click needed. Face-down cards of your opponent are never shown.',
        'Laptops and phones look the same as before.'
      ] },
      id: { h: 'Arena lebih pas di layar besar', b: [
        'Di monitor besar (lebar 1700 px ke atas), kartu di papan dan di HAND lebih besar, dan kedua mat berkumpul di tengah, tidak lagi meregang selebar layar.',
        'Panel di kanan (panel keputusan, Play-by-play, tombol) dan pelat pemain sedikit lebih besar di layar yang sangat lebar, jadi lebih mudah dibaca.',
        'Pelat dan HAND Anda kini berada di bawah kolom kiri, sejajar dengan mat Anda.',
        'Panel Card detail baru di kiri: arahkan kursor ke kartu yang bisa Anda lihat, lalu teks lengkap, Lv/R/Power saat ini, dan keadaannya tampil di sana tanpa perlu klik. Kartu tertutup lawan tidak pernah ditampilkan.',
        'Tampilan di laptop dan HP tetap sama.'
      ] }
    },
    {
      d: '2026-12-11', t: 'improve', v: 'o2.89',
      en: { h: 'New board layout on desktop: Arena', b: [
        'On a computer screen the Battle Sim now opens with the Arena layout: one mat per player, your opponent\'s mat in the same left-to-right order as yours, your HAND in two neat rows on the left, and the decision panel on the right.',
        'When several effects trigger at once, the Order effects panel shows how many there are and scrolls if the list is long.',
        'Phones and small screens keep the usual layout. The rules and games themselves do not change.'
      ] },
      id: { h: 'Tampilan papan baru di desktop: Arena', b: [
        'Di layar komputer, Battle Sim kini terbuka dengan tampilan Arena: satu mat per pemain, mat lawan dengan urutan kiri-kanan yang sama seperti mat Anda, HAND Anda rapi dalam dua baris di kiri, dan panel keputusan di kanan.',
        'Saat beberapa efek terpicu bersamaan, panel Order effects menunjukkan jumlahnya dan bisa digulir bila daftarnya panjang.',
        'HP dan layar kecil tetap memakai tampilan biasa. Aturan dan jalannya permainan tidak berubah.'
      ] }
    },
    {
      d: '2026-12-11', t: 'rules', v: 'o2.88',
      en: { h: 'Ranked: fairer points when the point gap is big', b: [
        'Thanks to your feedback: Find a match can pair you with anyone, and a loss against a much lower player used to cost up to −44 while a win gave only +4. Card games have more luck than chess, so that was too harsh.',
        'New points (after placement): same points +24 / −24 · opponent 200 lower +19 / −29 · opponent 400 or more lower +14 / −34. Against a stronger player it is the other way round: up to +34 for a win, −14 for a loss.',
        'The gap now counts up to 400 points at most. Placement games still count double, and all fair-play limits stay the same.',
        'Only games played after this update use the new points. Points you already have do not change.'
      ] },
      id: { h: 'Ranked: poin lebih adil saat selisih poin besar', b: [
        'Terima kasih atas masukannya: Cari lawan bisa mempertemukan Anda dengan siapa saja, dan dulu kalah dari pemain yang jauh di bawah mengurangi sampai −44 sedangkan menang hanya +4. Permainan kartu punya unsur keberuntungan lebih besar dari catur, jadi itu terlalu berat.',
        'Poin baru (setelah placement): poin sama +24 / −24 · lawan 200 di bawah +19 / −29 · lawan 400 atau lebih di bawah +14 / −34. Melawan pemain yang lebih kuat sebaliknya: menang sampai +34, kalah −14.',
        'Selisih kini dihitung paling banyak 400 poin. Pertandingan placement tetap dihitung dua kali lipat, dan semua batasan main adil tetap sama.',
        'Hanya pertandingan sesudah pembaruan ini yang memakai poin baru. Poin yang sudah Anda miliki tidak berubah.'
      ] }
    },
    {
      d: '2026-12-11', t: 'news', v: 'o2.86', cards: ['TB02-001', 'TB02-002', 'TB02-003', 'TB03-011'],
      en: { h: 'New promo cards: three Doctor Doom and Scarlet Witch', b: [
        'Four new promo cards can now be used in every mode, with their effects: 「Path to Revenge」, 「Path to Repentance」 and 「Path to Salvation」 Doctor Doom (TB02) and 「Chaos Revival」 Scarlet Witch (TB03).',
        '「Path to Revenge」 Doctor Doom has ONSLAUGHT while it has 3 or more attached cards, and its second effect triggers every time a card is attached to it.',
        'The English text of 「Path to Repentance」 is a fan translation of the official Indonesian text.'
      ] },
      id: { h: 'Kartu promo baru: tiga Doctor Doom dan Scarlet Witch', b: [
        'Empat kartu promo baru kini bisa dipakai di semua mode, lengkap dengan efeknya: 「Path to Revenge」, 「Path to Repentance」 dan 「Path to Salvation」 Doctor Doom (TB02) serta 「Chaos Revival」 Scarlet Witch (TB03).',
        '「Path to Revenge」 Doctor Doom punya ONSLAUGHT selama membawa 3 kartu terpasang atau lebih, dan efek keduanya terpicu setiap kali sebuah kartu dipasang padanya.',
        'Teks Inggris 「Path to Repentance」 adalah terjemahan fan dari teks resmi Indonesia.'
      ] }
    },
    {
      d: '2026-12-11', t: 'fix', v: 'o2.85', reports: [133], cards: ['BP02-042', 'PB02-001'],
      en: { h: 'Detaching a card into BATTLE now counts as a move', b: [
        'When an effect detaches a card and moves it into BATTLE (for example 「Rooted Revival」Groot), it now counts as a move (CR 301.26.b): from a Character in the BASE it is a BATTLE-BASE MOVE, from a Character in BATTLE it is a BATTLE MOVE.',
        'So 「Sniper Beam」Cyclops and other "BATTLE-BASE MOVE" effects now trigger on it. It still does not count as entering the FIELD.',
        'Saved games and replays from before this update play exactly as before.'
      ] },
      id: { h: 'Melepas kartu terpasang ke BATTLE kini dihitung sebagai gerakan', b: [
        'Saat efek melepas kartu terpasang dan memindahkannya ke BATTLE (misalnya 「Rooted Revival」Groot), itu kini dihitung sebagai gerakan (CR 301.26.b): dari Karakter di BASE = BATTLE-BASE MOVE, dari Karakter di BATTLE = BATTLE MOVE.',
        'Jadi 「Sniper Beam」Cyclops dan efek "BATTLE-BASE MOVE" lain kini terpicu. Tetap tidak dihitung masuk FIELD.',
        'Permainan tersimpan dan replay dari sebelum pembaruan ini berjalan sama seperti dulu.'
      ] }
    },
    {
      d: '2026-12-09', t: 'news', v: 'o2.84',
      en: { h: 'BP02 Doomsday is now playable', b: [
        'All 100 BP02 Doomsday cards can now be used in the Battle Sim, in every mode: Practice vs Bot, Ranked, Friend online, Same device and Sandbox. Every card has its effect.',
        'Decks and deck codes with BP02 cards from MHR Deck Lab are no longer refused. Rulings for BP02 cards are in Rules (search BP02).'
      ] },
      id: { h: 'BP02 Doomsday kini bisa dimainkan', b: [
        'Semua 100 kartu BP02 Doomsday kini bisa dipakai di Battle Sim, di semua mode: Practice vs Bot, Ranked, Friend online, Same device dan Sandbox. Setiap kartu sudah punya efek.',
        'Deck dan kode deck berisi kartu BP02 dari MHR Deck Lab tidak lagi ditolak. Ruling kartu BP02 ada di Rules (cari BP02).'
      ] }
    },
    {
      d: '2026-12-09', t: 'news', v: 'o2.83',
      en: { h: 'BP02 Doomsday: official card numbers and names; Invisible Woman and Sentinels rulings', b: [
        'The BP02 cards that used provisional numbers now use their official numbers: 「Photon Missiles」Captain Marvel BP02-087, 「Flight in Space」Captain Marvel BP02-088, 「Photonic Relay」Spectrum BP02-089, 「Mutant Recruit」Professor X BP02-094, 「Shape of My Heart」Gambit BP02-095, 「Shadow Prowl」Nightcrawler BP02-096, 「Forbidden Specimen」Beast BP02-097, 「Absolute Zero」Iceman BP02-098. Doombot BP02-090 to 093 keep their numbers.',
        'Rule change: 「Force Field Smash」Invisible Woman (BP02-022) can now be attached to ANY of your Characters on the field, as long as you have a Lv4 Character on your field (before: only to that Lv4 Character). Rules RS-100.',
        'Rule change: 「Devourer of Mutant」Sentinels (BP02-020) compares the character name only: any other Sentinels in your BATTLE, such as 「Ability Drain」 or 「Ability Processor」, stops it from attacking (before: only another 「Devourer of Mutant」). Rules RS-095.',
        'Official names replace the fan names of BP02-008 「Spinning Pile Driver」Red Guardian, BP02-010 「Counter Strike」Shang-Chi, BP02-018 「Master and Integrate」Bruce Banner, BP02-019 「Ability Processor」Sentinels and BP02-020 「Devourer of Mutant」Sentinels. Effects do not change. BP02 stays hidden in the Battle Sim until the set opens.'
      ] },
      id: { h: 'BP02 Doomsday: nomor dan nama resmi; ruling Invisible Woman dan Sentinels', b: [
        'Kartu BP02 yang dulu memakai nomor sementara kini memakai nomor resmi: 「Photon Missiles」Captain Marvel BP02-087, 「Flight in Space」Captain Marvel BP02-088, 「Photonic Relay」Spectrum BP02-089, 「Mutant Recruit」Professor X BP02-094, 「Shape of My Heart」Gambit BP02-095, 「Shadow Prowl」Nightcrawler BP02-096, 「Forbidden Specimen」Beast BP02-097, 「Absolute Zero」Iceman BP02-098. Doombot BP02-090 sampai 093 tetap.',
        'Perubahan aturan: 「Force Field Smash」Invisible Woman (BP02-022) kini boleh ditempel ke Karakter MANA PUN milik Anda di FIELD, asalkan ada Karakter Lv4 milik Anda di FIELD (sebelumnya hanya ke Karakter Lv4 itu). Rules RS-100.',
        'Perubahan aturan: 「Devourer of Mutant」Sentinels (BP02-020) hanya membandingkan nama karakter: Sentinels lain di BATTLE Anda, mis. 「Ability Drain」 atau 「Ability Processor」, membuatnya tidak bisa menyerang (sebelumnya hanya 「Devourer of Mutant」 lain). Rules RS-095.',
        'Nama resmi menggantikan nama penggemar untuk BP02-008 「Spinning Pile Driver」Red Guardian, BP02-010 「Counter Strike」Shang-Chi, BP02-018 「Master and Integrate」Bruce Banner, BP02-019 「Ability Processor」Sentinels dan BP02-020 「Devourer of Mutant」Sentinels. Efek tidak berubah. BP02 tetap disembunyikan di Battle Sim sampai set dibuka.'
      ] }
    },
    {
      d: '2026-12-09', t: 'news', v: 'o2.82',
      en: { h: 'BP02 Doomsday complete: effects for BP02-021 Magneto and BP02-022 Invisible Woman', b: [
        'The last two BP02 cards, 「Polarity Inversion」Magneto (BP02-021, UR / MR / SEC) and 「Force Field Smash」Invisible Woman (BP02-022, SEC), now have their effects in the simulator, so all 100 BP02 cards are covered. BP02 stays hidden in the Battle Sim until the set opens.',
        'Magneto: when your opponent\'s Character takes BATTLE-BASE MOVE (by action or by an effect), you may place Magneto from your HAND onto an empty area of your BATTLE; when it enters your BATTLE, you may cover 1 of your opponent\'s Characters in BASE.',
        'Invisible Woman: attach it from your HAND only to 1 of your face-up Characters on the field (BATTLE or BASE) whose current Lv is exactly 4; in any player\'s Battle Phase that Character gets R+1 and Power+2000. How it is read: Rules RS-100.'
      ] },
      id: { h: 'BP02 Doomsday lengkap: efek BP02-021 Magneto dan BP02-022 Invisible Woman', b: [
        'Dua kartu BP02 terakhir, 「Polarity Inversion」Magneto (BP02-021, UR / MR / SEC) dan 「Force Field Smash」Invisible Woman (BP02-022, SEC), kini sudah punya efek di simulator, jadi semua 100 kartu BP02 tercakup. BP02 tetap disembunyikan di Battle Sim sampai set dibuka.',
        'Magneto: dipicu saat Karakter lawan melakukan BATTLE-BASE MOVE (lewat aksi maupun efek); hanya bisa ditaruh ke area BATTLE yang kosong. Efek masuk FIELD-nya hanya berlaku bila Magneto masuk ke BATTLE.',
        'Invisible Woman: hanya bisa ditempel dari HAND ke salah satu Karakter terbuka milik Anda di FIELD (BATTLE atau BASE) dengan Lv saat ini tepat 4; bonusnya berlaku di Battle Phase pemain siapa pun. Cara membacanya: Rules RS-100.'
      ] }
    },
    {
      d: '2026-12-08', t: 'news', v: 'o2.81',
      en: { h: 'BP02 Doomsday: effect for BP02-001 Thor', b: [
        'New BP02 card 「The Storm Descends」Thor (BP02-001, UR / MR / SEC) now has its effect in the simulator, so all 98 BP02 cards are covered. BP02 stays hidden in the Battle Sim until the set opens.',
        'When the Power of your opponent\'s Character on the field is decreased, Thor gets Power+1000 this turn and prunes that Character if its Power is lower than Thor\'s (once per turn). How it is read: Rules RS-099.'
      ] },
      id: { h: 'BP02 Doomsday: efek BP02-001 Thor', b: [
        'Kartu BP02 baru 「The Storm Descends」Thor (BP02-001, UR / MR / SEC) kini sudah punya efek di simulator, jadi semua 98 kartu BP02 tercakup. BP02 tetap disembunyikan di Battle Sim sampai set dibuka.',
        'Saat Power Karakter lawan di FIELD berkurang, Thor mendapat Power+1000 giliran ini dan mem-Prune Karakter itu bila Power-nya lebih rendah dari Thor (sekali per giliran). Cara membacanya: Rules RS-099.'
      ] }
    },
    {
      d: '2026-12-07', t: 'rules', v: 'o2.80',
      en: { h: 'ONSLAUGHT + ASSAULT: 2 Rush Points', b: [
        'Owner ruling changed: a Character with both [ASSAULT] and ONSLAUGHT that attacks a Character and wins the fight now gets 2 Rush Points: 1 from [ASSAULT] (the won fight counts as a successful attack on a Weakness) and 1 more from ONSLAUGHT. This replaces the o2.79 ruling.',
        'Unchanged: ONSLAUGHT also adds 1 on an empty Weakness and on an AIR STRIKE attack. Never more than 9 Rush Points.',
        'Rules RS-064.'
      ] },
      id: { h: 'ONSLAUGHT + ASSAULT: 2 Rush Point', b: [
        'Ruling pemilik diubah: Karakter dengan [ASSAULT] dan ONSLAUGHT yang menyerang Karakter dan menang bertarung kini mendapat 2 Rush Point: 1 dari [ASSAULT] (pertarungan yang dimenangkan dihitung berhasil menyerang Weakness) dan 1 lagi dari ONSLAUGHT. Menggantikan ruling o2.79.',
        'Tidak berubah: ONSLAUGHT juga menambah 1 pada Weakness kosong dan serangan AIR STRIKE. Tidak pernah lebih dari 9 Rush Point.',
        'Rules RS-064.'
      ] }
    },
    {
      d: '2026-12-07', t: 'rules', v: 'o2.79',
      en: { h: 'Rulings: BLOCK, Double Attack, new target, ONSLAUGHT', b: [
        'ONSLAUGHT now gives its extra Rush Point only for an attack on a Weakness (an empty area, or an area attacked with AIR STRIKE). A fight won with [ASSAULT] still gives 1 Rush Point, but no extra one from ONSLAUGHT.',
        'Already how the simulator worked, now written in Rules: after [BLOCK] changes the Attack Target, the same Counter Step goes on until both players pass in a row; a DOUBLE ATTACK Character may wait while another Character of the same group attacks, but loses its second chance once attacking moves to the next group; after a COUNTER CALL into the attacked Weakness, the attacker may pick the Character that was just called.',
        'Rules RS-011, RS-017, RS-064 and RS-098.'
      ] },
      id: { h: 'Ruling: BLOCK, Double Attack, target baru, ONSLAUGHT', b: [
        'ONSLAUGHT kini memberi Rush Point tambahan hanya untuk serangan ke Weakness (area kosong, atau area yang diserang dengan AIR STRIKE). Pertarungan yang dimenangkan lewat [ASSAULT] tetap memberi 1 Rush Point, tetapi tanpa tambahan dari ONSLAUGHT.',
        'Sudah begini sebelumnya, kini ditulis di Rules: sesudah [BLOCK] mengubah Attack Target, Counter Step yang sama berlanjut sampai kedua pemain pass berturut-turut; Karakter DOUBLE ATTACK boleh menunggu Karakter lain di kelompok yang sama menyerang dulu, tetapi kesempatan keduanya hilang begitu giliran serang pindah kelompok; sesudah COUNTER CALL ke Weakness yang diserang, penyerang boleh memilih Karakter yang baru dipanggil itu.',
        'Rules RS-011, RS-017, RS-064, dan RS-098.'
      ] }
    },
    {
      d: '2026-12-07', t: 'news', v: 'o2.78',
      en: { h: 'BP02 Doomsday: effects for the 10 cards with provisional numbers', b: [
        'The 10 BP02 cards that MHR Deck Lab shows with provisional numbers (087–096: Beast, Iceman, Professor X, four Doombots, Gambit, Nightcrawler and Spectrum) now have their effects in the simulator, so all 97 BP02 cards are covered. BP02 stays hidden in the Battle Sim until the set opens.',
        'Their numbers will change once the official numbers are known. How they are read: Rules RS-097.',
        'Owner decisions for these cards: Beast does not trigger when Beast itself enters the FIELD; Bot Clone moves to your BATTLE only while it is an attached card; Spectrum triggers once when an aura first raises its Power, and at most once per turn for other Power increases (Rules RS-097).'
      ] },
      id: { h: 'BP02 Doomsday: efek 10 kartu bernomor sementara', b: [
        '10 kartu BP02 yang tampil di MHR Deck Lab dengan nomor sementara (087–096: Beast, Iceman, Professor X, empat Doombot, Gambit, Nightcrawler dan Spectrum) kini sudah punya efek di simulator, jadi semua 97 kartu BP02 tercakup. BP02 tetap disembunyikan di Battle Sim sampai set dibuka.',
        'Nomornya akan berubah begitu nomor resmi diketahui. Cara membacanya: Rules RS-097.',
        'Keputusan pemilik untuk kartu-kartu ini: Beast tidak terpicu saat Beast sendiri masuk FIELD; Bot Clone pindah ke BATTLE hanya saat menjadi kartu terpasang; Spectrum terpicu sekali saat aura pertama kali menaikkan Power-nya, dan paling banyak 1 kali per giliran untuk kenaikan Power lainnya (Rules RS-097).'
      ] }
    },
    {
      d: '2026-12-06', t: 'news', v: 'o2.77',
      en: { h: 'BP02 Doomsday: all 87 cards have effects', b: [
        'Every BP02 card shown on MHR Deck Lab (87) now has its effect in the simulator, including Wolverine, Loki, Human Torch, Jean Grey and the Doombots that needed new engine rules. BP02 stays hidden in the Battle Sim until the set opens.',
        'How the last 9 cards are read: Rules RS-095.',
        'Anti-Venom attached to Wolverine 「Berserker Rage」 or Doctor Strange 「Necromantic Possession Spell」: they cancel each other, and the player controlling that Character chooses once whose effect stays active (Rules RS-096).'
      ] },
      id: { h: 'BP02 Doomsday: semua 87 kartu sudah punya efek', b: [
        'Semua kartu BP02 yang tampil di MHR Deck Lab (87) kini sudah punya efek di simulator, termasuk Wolverine, Loki, Human Torch, Jean Grey dan Doombot yang butuh aturan mesin baru. BP02 tetap disembunyikan di Battle Sim sampai set dibuka.',
        'Cara membaca 9 kartu terakhir: Rules RS-095.',
        'Anti-Venom yang dipasang ke Wolverine 「Berserker Rage」 atau Doctor Strange 「Necromantic Possession Spell」: saling meniadakan, dan pemain yang mengendalikan Karakter itu memilih sekali efek siapa yang aktif (Rules RS-096).'
      ] }
    },
    {
      d: '2026-12-06', t: 'news', v: 'o2.76',
      en: { h: 'BP02 Doomsday: 78 of 87 cards have effects', b: [
        '78 of the 87 BP02 cards shown on MHR Deck Lab now have effects in the simulator, including the new Doctor Doom, Captain Marvel, Thanos and Clea. BP02 stays hidden in the Battle Sim until the set opens.',
        'New rulings for New Black Widow, Sentry, Scarlet Witch, Wolverine and Shang-Chi: Rules RS-094.'
      ] },
      id: { h: 'BP02 Doomsday: 78 dari 87 kartu sudah punya efek', b: [
        '78 dari 87 kartu BP02 yang tampil di MHR Deck Lab kini sudah punya efek di simulator, termasuk Doctor Doom, Captain Marvel, Thanos dan Clea yang baru. BP02 tetap disembunyikan di Battle Sim sampai set dibuka.',
        'Ruling baru untuk New Black Widow, Sentry, Scarlet Witch, Wolverine dan Shang-Chi: Rules RS-094.'
      ] }
    },
    {
      d: '2026-12-05', t: 'news', v: 'o2.75',
      en: { h: 'BP02 Doomsday: card effects in progress', b: [
        '70 of the 84 BP02 cards shown on MHR Deck Lab now have effects in the simulator. BP02 stays hidden in the Battle Sim until the set opens.',
        'How some BP02 effects are read: Rules RS-093.'
      ] },
      id: { h: 'BP02 Doomsday: efek kartu sedang dikerjakan', b: [
        '70 dari 84 kartu BP02 yang tampil di MHR Deck Lab kini sudah punya efek di simulator. BP02 tetap disembunyikan di Battle Sim sampai set dibuka.',
        'Cara membaca beberapa efek BP02: Rules RS-093.'
      ] }
    },
    {
      d: '2026-12-04', t: 'patch', v: 'o2.74', reports: [117, 121, 122],
      en: { h: 'Online: fair play for early quits, a friendlier clock', b: [
        'Ranked: if you concede, leave or time out before turn 4, it now counts as a normal loss for you. Your opponent gets ±0 and the game does not count for them. A real win before turn 4 still counts for both.',
        'A player who never makes a single move loses on their 2nd timeout (shown as "left without a move"), so you are no longer kept waiting for minutes. Players who have played keep the 3-timeout rule.',
        'Standard clock: each effect choice you answer on your own turn adds 5 seconds to your turn clock (up to 3:00 left).',
        'If your turn time runs out in the Action Phase, you still get 0:45 to attack in the Battle Phase (before, every attack was skipped).',
        'The time warning is now a thin bar at the top edge of the screen, so it no longer covers the board on phones.'
      ] },
      id: { h: 'Online: main adil untuk yang keluar lebih awal, jam lebih ramah', b: [
        'Ranked: bila Anda menyerah, keluar, atau kehabisan waktu sebelum giliran ke-4, kini dihitung kalah biasa untuk Anda. Lawan Anda ±0 dan pertandingan tidak dihitung untuknya. Kemenangan sah sebelum giliran ke-4 tetap dihitung untuk keduanya.',
        'Pemain yang tidak pernah bertindak sama sekali kalah pada timeout ke-2 (tampil "keluar tanpa bertindak"), jadi Anda tidak lagi menunggu bermenit-menit. Pemain yang sudah bermain tetap memakai aturan 3 timeout.',
        'Jam Standar: tiap pilihan efek yang Anda jawab di giliran sendiri menambah 5 detik ke jam giliran (sisa maks. 3:00).',
        'Bila waktu giliran habis di Action Phase, Anda tetap mendapat 0:45 untuk menyerang di Battle Phase (dulu semua serangan langsung batal).',
        'Peringatan waktu kini berupa pita tipis di tepi atas layar, jadi tidak lagi menutupi papan di HP.'
      ] }
    },
    {
      d: '2026-12-04', t: 'fix', v: 'o2.74', reports: [118, 119, 120],
      en: { h: 'Silk, Echo of Fate and Peni Parker', b: [
        '「Sense of Multiverse」Silk: after you use it once, its other triggers from the same moment no longer ask you to prune Silk and pick an area (Silk is already in VOID, so they could do nothing). Rules RS-090.',
        '「Echo of Fate」Spider-Man: when its ACTI from the HAND cannot be used, tapping the card now says which condition is missing (no Weakness, fewer than 5 [Web] Characters in RETREAT, or another copy on your FIELD). Rules RS-091.',
        '「Driving Mecha」Peni Parker: no change. Its Power-1000 applies only to a [Machine] Character it is attached to (Rules RS-092).',
        'Older replays keep the old rules.'
      ] },
      id: { h: 'Silk, Echo of Fate, dan Peni Parker', b: [
        '「Sense of Multiverse」Silk: sesudah dipakai sekali, trigger lainnya dari saat yang sama tidak lagi menanyakan prune Silk dan pilihan area (Silk sudah di VOID, jadi tidak bisa berbuat apa-apa). Rules RS-090.',
        '「Echo of Fate」Spider-Man: bila ACTI dari HAND tidak bisa dipakai, mengetuk kartu kini menyebut syarat yang belum terpenuhi (tidak ada Weakness, kurang dari 5 Karakter [Web] di RETREAT, atau salinan lain di FIELD Anda). Rules RS-091.',
        '「Driving Mecha」Peni Parker: tidak berubah. Power-1000 hanya berlaku untuk Karakter [Machine] yang dipasanginya (Rules RS-092).',
        'Replay lama tetap memakai aturan lama.'
      ] }
    },
    {
      d: '2026-12-02', t: 'improve', v: 'o2.73', reports: [112],
      en: { h: 'No more surprise Counter skips', b: [
        'If your Counter prompts are set to OFF and you had a COUNTER CALL or ACTI you could use, you now see a message and the "Counter prompts" button flashes, so you know why the Counter was passed.',
        'The PASS button in a Counter window ignores taps in the first moment after the window opens, so a tap meant for the previous step no longer skips your Counter.'
      ] },
      id: { h: 'Counter tidak lagi ter-skip tanpa sebab', b: [
        'Bila Tanya Counter Anda OFF dan Anda punya COUNTER CALL atau ACTI yang bisa dipakai, kini muncul pesan dan tombol "Counter prompts" berkedip, jadi Anda tahu mengapa Counter di-Pass.',
        'Tombol PASS di window Counter mengabaikan ketukan sesaat setelah window terbuka, jadi ketukan untuk langkah sebelumnya tidak lagi melewatkan Counter Anda.'
      ] }
    },
    {
      d: '2026-12-02', t: 'fix', v: 'o2.72', reports: [113, 114, 115, 116],
      en: { h: 'Red Goblin uses printed Lv · Venom 2099 triggers every time · tap card names in the log', b: [
        'Owner decision (report #113): 「Spider-Archenemy」Red Goblin counts the PRINTED Lv of the cards it prunes. 「Cold Shadow」New Black Panther in BASE (Lv+1) still counts as Lv3, so Red Goblin + it = X5, not X6.',
        'Fix (report #115): 「Spider-Archenemy」Venom 2099 is not once per turn. It now also triggers when an opponent\'s Power- aura comes back (for example 「Ancestral Plane」New Black Panther Retreats and returns with 「Turn The Tide」Captain America).',
        'Rule note (report #114): 「Spider-Archenemy」Phage needs an empty BATTLE area for the stolen Character. CALL it into your BASE (or keep a BATTLE area empty) to use its effect.',
        'Play-by-play (report #116): tap a card name in the log to see that card and its effect text, even after it went back to the HAND or Deck.',
        'Report form: a replay link or log code pasted in the message is attached separately, so it is no longer cut off (report #113).',
        'Older replays keep the old rules.'
      ] },
      id: { h: 'Red Goblin memakai Lv tercetak · Venom 2099 selalu terpicu · nama kartu di log bisa diketuk', b: [
        'Keputusan pemilik (laporan #113): 「Spider-Archenemy」Red Goblin menghitung Lv TERCETAK kartu yang di-prune. 「Cold Shadow」New Black Panther di BASE (Lv+1) tetap dihitung Lv3, jadi Red Goblin + kartu itu = X5, bukan X6.',
        'Perbaikan (laporan #115): 「Spider-Archenemy」Venom 2099 tidak sekali per giliran. Kini juga terpicu saat aura Power- lawan kembali berlaku (mis. 「Ancestral Plane」New Black Panther Retreat lalu kembali lewat 「Turn The Tide」Captain America).',
        'Catatan aturan (laporan #114): 「Spider-Archenemy」Phage butuh area BATTLE kosong untuk Karakter yang diambil. CALL ke BASE Anda (atau sisakan area BATTLE kosong) agar efeknya terpakai.',
        'Play-by-play (laporan #116): ketuk nama kartu di log untuk melihat kartu dan teks efeknya, juga bila kartu itu sudah kembali ke HAND atau Deck.',
        'Form laporan: link replay atau kode log yang ditempel di pesan dilampirkan terpisah, jadi tidak terpotong lagi (laporan #113).',
        'Replay lama tetap memakai aturan lama.'
      ] }
    },
    {
      d: '2026-11-30', t: 'fix', v: 'o2.70', reports: [110],
      en: { h: 'Lv checks on cards leaving the FIELD use the printed Lv', b: [
        'Owner decision: when an effect checks the Lv of a card that entered RETREAT from the FIELD or lost a fight, it uses the printed Lv. Lv changes on the FIELD (for example 「Spider-Archenemy」Venom 2099 Lv-3) are not counted (RS-087).',
        '「Turn The Tide」Captain America no longer returns 「Antimatter」Iron Man (Lv6) that had Lv-3. Older replays keep the old rule.'
      ] },
      id: { h: 'Pemeriksaan Lv kartu yang keluar FIELD memakai Lv tercetak', b: [
        'Keputusan pemilik: saat efek memeriksa Lv kartu yang masuk RETREAT dari FIELD atau kalah bertarung, yang dipakai Lv tercetak. Perubahan Lv di FIELD (mis. 「Spider-Archenemy」Venom 2099 Lv-3) tidak dihitung (RS-087).',
        '「Turn The Tide」Captain America tidak lagi mengembalikan 「Antimatter」Iron Man (Lv6) yang kena Lv-3. Replay lama tetap memakai aturan lama.'
      ] }
    },
    {
      d: '2026-11-30', t: 'improve', v: 'o2.69', reports: [109],
      en: { h: 'Clearer log for optional ONCE PER TURN effects', b: [
        'The play-by-play now says when an optional ONCE PER TURN effect (for example 「Hostile Focus」Winter Soldier) is offered but not used yet, when it is declined ("still available this turn") and when it is used ("its ONCE PER TURN is now used").',
        'Declining an optional effect does not use up its ONCE PER TURN (RS-002), so it can be offered again on the next attack. It can only be used once per turn.'
      ] },
      id: { h: 'Log lebih jelas untuk efek opsional ONCE PER TURN', b: [
        'Play-by-play kini menyebut saat efek opsional ONCE PER TURN (mis. 「Hostile Focus」Winter Soldier) ditawarkan tetapi belum dipakai, saat ditolak ("masih bisa dipakai giliran ini") dan saat dipakai ("jatah ONCE PER TURN-nya terpakai").',
        'Menolak efek opsional tidak menghabiskan jatah ONCE PER TURN (RS-002), jadi efek itu bisa ditawarkan lagi pada serangan berikutnya. Efeknya tetap hanya bisa dipakai sekali per giliran.'
      ] }
    },
    {
      d: '2026-11-30', t: 'rules', v: 'o2.68', reports: [97, 99, 100, 104],
      en: { h: 'Rulings: Phage, Pym Arrow, two Hela', b: [
        '「Spider-Archenemy」Phage that is NOT attached has no protection: effects of Lv1 cards (for example 「Top Agent」Black Widow) can affect it. The Character Phage is attached to stays protected.',
        '「Pym Arrow」Hawkeye no longer triggers when your opponent attaches a Lv4+ card (from the HAND, RETREAT, VOID or Deck). It still triggers when a Lv4+ Character is called or placed.',
        'Two 「Reborn from Hell」Hela discarded by an effect at the same time both trigger, and both can come back onto the field.'
      ] },
      id: { h: 'Ruling: Phage, Pym Arrow, dua Hela', b: [
        '「Spider-Archenemy」Phage yang TIDAK terpasang tidak punya perlindungan: efek kartu Lv1 (mis. 「Top Agent」Black Widow) bisa mengenainya. Karakter tempat Phage terpasang tetap terlindungi.',
        '「Pym Arrow」Hawkeye tidak lagi terpicu saat lawan memasang kartu Lv4+ (dari HAND, RETREAT, VOID, atau Deck). Tetap terpicu saat Karakter Lv4+ di-CALL atau ditaruh.',
        'Dua 「Reborn from Hell」Hela yang dibuang efek bersamaan sama-sama terpicu, dan keduanya bisa kembali ke field.'
      ] }
    },
    {
      d: '2026-11-30', t: 'fix', v: 'o2.67', reports: [95, 96, 98, 101, 102, 103, 105, 106, 107, 108],
      en: { h: 'Fixes from player reports #95–#108', b: [
        'Large screens: the attack target panel no longer stretches off the left side of the screen (the target buttons were hidden and only "No attack" was easy to see).',
        'CALL: an area where the Character would have Power 0 and Retreat at once (for example FRONT while your opponent\'s 「Ancestral Plane」New Black Panther is in WING) is marked "⚠ Power 0". CALL there needs a second tap. 「Supreme Watcher」Captain America that Retreats this way no longer asks you to choose an opponent\'s Power.',
        'Online: "Skip all optional" now works (it was refused on your own screen before it reached the server).',
        '「Phoenix Host」Jean Grey no longer asks for a HAND card when no opponent Lv6 Character can be affected (for example Knull protected by an attached 「Spider-Archenemy」Phage).',
        'Time bank: the "Using your time bank" message shows for 5 seconds and no longer covers the board for the whole turn.'
      ] },
      id: { h: 'Perbaikan dari laporan pemain #95–#108', b: [
        'Layar besar: panel pilihan target serangan tidak lagi melebar keluar sisi kiri layar (tombol target tersembunyi dan hanya "No attack" yang terlihat).',
        'CALL: area tempat Karakter akan ber-Power 0 dan langsung Retreat (mis. FRONT saat 「Ancestral Plane」New Black Panther lawan di WING) diberi tanda "⚠ Power 0". CALL ke sana perlu ditekan dua kali. 「Supreme Watcher」Captain America yang Retreat dengan cara ini tidak lagi meminta memilih Power lawan.',
        'Online: "Skip all optional" sekarang berfungsi (dulu sudah ditolak di layar pemain sebelum sampai ke server).',
        '「Phoenix Host」Jean Grey tidak lagi meminta kartu HAND bila tidak ada Karakter Lv6 lawan yang bisa dikenai (mis. Knull yang dilindungi 「Spider-Archenemy」Phage terpasang).',
        'Cadangan waktu: pesan "Memakai cadangan waktu" tampil 5 detik dan tidak lagi menutupi papan sepanjang giliran.'
      ] }
    },
    {
      d: '2026-11-27', t: 'rules', v: 'o2.65',
      en: { h: 'Attached Cards cannot have cards attached to them (RS-084)', b: [
        'Cards are attached underneath a Character, and an Attached Card is not a Character (Comprehensive Rules 301.25.a, 301.26.a). For example, 「Rooted Revival」Groot attached to 「Ace Rescue」The Milano can no longer use its effect to attach another card to itself.',
        'The same applies to every effect that would attach a card to an Attached Card.'
      ] },
      id: { h: 'Kartu Terpasang tidak bisa dipasangi kartu lain (RS-084)', b: [
        'Kartu dipasang di bawah sebuah Karakter, dan Kartu Terpasang bukan Karakter (Comprehensive Rules 301.25.a, 301.26.a). Contoh: 「Rooted Revival」Groot yang terpasang di 「Ace Rescue」The Milano tidak bisa lagi memakai efeknya untuk memasang kartu lain ke dirinya.',
        'Hal yang sama berlaku untuk semua efek yang akan memasang kartu ke sebuah Kartu Terpasang.'
      ] }
    },
    {
      d: '2026-11-27', t: 'improve', v: 'o2.64',
      en: { h: 'Decision panel on the right side of the board (desktop)', b: [
        'On computers, the decision panel (effect questions, card choices, effect order, CALL cost, Start Battle and other buttons) now sits on the right side of the board, between your opponent\'s BASE and yours, instead of across the middle. It no longer covers the cards in BATTLE, and the cards get a little more room.',
        'Questions about your own effects still get a gold highlight. ▾ Hide shrinks the panel. On small screens where it does not fit, and on phones, the panel stays as before.'
      ] },
      id: { h: 'Panel keputusan di sisi kanan papan (desktop)', b: [
        'Di komputer, panel keputusan (pertanyaan efek, pilihan kartu, urutan efek, biaya CALL, Mulai Battle dan tombol lain) kini ada di sisi kanan papan, di antara BASE lawan dan BASE Anda, bukan melintang di tengah. Panel tidak lagi menutupi kartu di BATTLE, dan kartu mendapat ruang sedikit lebih besar.',
        'Pertanyaan tentang efek Anda sendiri tetap disorot emas. ▾ Hide mengecilkan panel. Di layar kecil yang tidak muat, dan di HP, panel tetap seperti sebelumnya.'
      ] }
    },
    {
      d: '2026-11-27', t: 'rules', v: 'o2.63',
      en: { h: 'Head Judge ruling: Drax and The Milano (RS-083)', b: [
        'Both 「Soul-Shattering Assault」Drax lose (BOTH LOSE) and both players\' 「Ace Rescue」The Milano trigger: the turn player\'s Milano resolves first, and their Drax (attached to it) triggers and resolves right away, before the other Milano (RS-016).',
        '「Soul-Shattering Assault」Drax may now prune a Character from your opponent\'s RETREAT even when they have no Character in BATTLE; the Power-X part then does nothing.',
        '「Ace Rescue」The Milano may still be placed when its [GOTG] Character has already left your RETREAT (for example pruned by the opponent\'s Drax); nothing is attached then.',
        'The short-lived o2.62 order (both Milano first, then both Drax) was withdrawn after the Head Judge reconfirmed the rule.'
      ] },
      id: { h: 'Ruling Head Judge: Drax dan The Milano (RS-083)', b: [
        'Kedua 「Soul-Shattering Assault」Drax kalah (BOTH LOSE) dan 「Ace Rescue」The Milano kedua pemain terpicu: Milano milik pemain giliran diselesaikan dulu, lalu Drax-nya (terpasang di Milano) langsung terpicu dan diselesaikan, sebelum Milano lawan (RS-016).',
        '「Soul-Shattering Assault」Drax kini boleh mem-Prune Karakter di RETREAT lawan walau lawan tidak punya Karakter di BATTLE; bagian Power-X lalu tidak berpengaruh.',
        '「Ace Rescue」The Milano tetap boleh diletakkan walau Karakter [GOTG]-nya sudah tidak di RETREAT (mis. di-Prune Drax lawan); tidak ada yang dipasang.',
        'Urutan sementara o2.62 (kedua Milano dulu, lalu kedua Drax) dicabut setelah Head Judge menegaskan ulang aturannya.'
      ] }
    },
    {
      d: '2026-11-27', t: 'improve', v: 'o2.61', reports: [89, 90, 91, 92],
      en: { h: 'Skip all optional effects at once, Death And Rebirth choices, clearer Red Goblin', b: [
        'When several optional effects trigger together (for example 「Sense of Multiverse」Silk for every [Web] Character that 「Reversal of Multiverse」Spider-Punk prunes), the effect list now has Skip all optional at the top. The "Use this effect?" question also has No to all when the same effect is waiting several times.',
        '「Death And Rebirth」Ultron: you can no longer pick two cards with the same name (for example two 「The Drone Surge」Ultron) for the 3 [Machine] Characters to prune. Before, that choice was accepted and the effect did nothing.',
        '「Spider-Archenemy」Red Goblin: as the rules allow, you may still prune without a target (RS-076), but the question now names the cards that give a target, or warns that none does. You can still Cancel effect.',
        'Effect list on phones and laptops: the Skip button sits beside its effect instead of taking half of the panel.'
      ] },
      id: { h: 'Lewati semua efek opsional sekaligus, pilihan Death And Rebirth, Red Goblin lebih jelas', b: [
        'Saat beberapa efek opsional terpicu bersamaan (mis. 「Sense of Multiverse」Silk untuk tiap Karakter [Web] yang di-Prune 「Reversal of Multiverse」Spider-Punk), daftar efek kini punya tombol Lewati semua yang opsional di atas. Pertanyaan "Pakai efek ini?" juga punya Tidak untuk semua bila efek yang sama menunggu beberapa kali.',
        '「Death And Rebirth」Ultron: kini tidak bisa memilih dua kartu bernama sama (mis. dua 「The Drone Surge」Ultron) untuk 3 Karakter [Machine] yang di-Prune. Dulu pilihan itu diterima lalu efeknya tidak terjadi.',
        '「Spider-Archenemy」Red Goblin: sesuai aturan tetap boleh Prune walau tidak ada target (RS-076), tapi pertanyaannya kini menyebut kartu yang memberi target, atau memperingatkan bila tidak ada. Batalkan efek tetap tersedia.',
        'Daftar efek di HP dan laptop: tombol Skip kecil di samping efeknya, tidak lagi memakan separuh panel.'
      ] }
    },
    {
      d: '2026-11-26', t: 'improve', v: 'o2.60', reports: [80, 83],
      en: { h: 'Rearranging is not a move · cancel an effect without asking · effect questions in the centre', b: [
        'Rule fix: rearranging your BATTLE at the start of the Battle Phase is not movement (Comprehensive Rules 303.2.a.4.2.1.1). A Character that "cannot move" (for example 「Bewildering Dance」Star-Lord) can now be rearranged. It still cannot take BATTLE MOVE or BATTLE-BASE MOVE.',
        'Changed your mind about an effect? While it is still waiting for your own choices, tap Cancel effect: the game goes back to before you activated it, or back to the "Use this effect?" question. Online this needs no permission from your opponent and does not use one of your 3 undos. It is not offered once hidden cards were seen (Deck, opponent\'s HAND) or something was drawn or shuffled.',
        'On laptops and smaller PC screens, questions about your effects (use this effect?, choose cards, choose an area, effect order) now appear in the centre of the screen instead of the top-right corner. ▾ Hide shrinks it to a small bar at the top.'
      ] },
      id: { h: 'Menyusun ulang bukan perpindahan · batalkan efek tanpa izin · pertanyaan efek di tengah', b: [
        'Perbaikan aturan: menyusun ulang BATTLE di awal Battle Phase bukan perpindahan (Comprehensive Rules 303.2.a.4.2.1.1). Karakter yang "tidak bisa bergerak" (mis. 「Bewildering Dance」Star-Lord) kini boleh disusun ulang. Karakter itu tetap tidak bisa BATTLE MOVE atau BATTLE-BASE MOVE.',
        'Tidak jadi memakai efek? Selama efek itu masih menunggu pilihan Anda sendiri, ketuk Batalkan efek: permainan kembali ke sebelum efek diaktifkan, atau ke pertanyaan "Pakai efek ini?". Di online tidak perlu izin lawan dan tidak memakai jatah 3 Undo. Tidak tersedia bila kartu tersembunyi sudah terlihat (Deck, HAND lawan) atau ada kartu yang diambil / Deck dikocok.',
        'Di laptop dan layar PC yang lebih kecil, pertanyaan tentang efek Anda (pakai efek ini?, pilih kartu, pilih area, urutan efek) kini muncul di tengah layar, bukan di pojok kanan atas. ▾ Hide mengecilkannya menjadi pita kecil di atas.'
      ] }
    },
    {
      d: '2026-11-26', t: 'fix', v: 'o2.59', reports: [82, 84, 88],
      en: { h: 'Fixes: abilities from attached cards, clearer Time Abduction and Red Goblin choices', b: [
        'An Attached Card keeps its own effects: 「Weakness Analysis」Nebula attached to a Character in BACK now gives AIR STRIKE to your [GOTG] Character in FRONT (for example Nebula attached to 「Rooted Revival」Groot).',
        '「Time Abduction」Loki: when two copies trigger together and the first one already took the only target, the question for the second one now warns that there is nothing left to prune.',
        '「Spider-Archenemy」Red Goblin: when you choose the other card to prune, the question shows the Lv of your opponent\'s Characters in BATTLE, so you can see which X has a target.'
      ] },
      id: { h: 'Perbaikan: kemampuan dari kartu terpasang, pilihan Time Abduction & Red Goblin lebih jelas', b: [
        'Kartu terpasang tetap punya efeknya sendiri: 「Weakness Analysis」Nebula yang terpasang pada Karakter di BACK kini memberi AIR STRIKE ke Karakter [GOTG] Anda di FRONT (mis. Nebula terpasang di 「Rooted Revival」Groot).',
        '「Time Abduction」Loki: bila dua kopi terpicu bersamaan dan yang pertama sudah mengambil satu-satunya target, pertanyaan untuk kopi kedua kini memberi peringatan bahwa tidak ada lagi yang bisa di-Prune.',
        '「Spider-Archenemy」Red Goblin: saat memilih kartu lain untuk di-Prune, pertanyaannya menampilkan Lv Karakter lawan di BATTLE, supaya terlihat X mana yang punya target.'
      ] }
    },
    {
      d: '2026-11-25', t: 'improve', v: 'o2.58',
      en: { h: 'Find a match: a clearer "Opponent found" window', b: [
        'When an opponent is found, a large window now opens in the middle of the screen with your opponent\'s name, a big countdown and big Accept / Decline buttons (on phones it also vibrates once). It used to be a small bar at the top of the screen.'
      ] },
      id: { h: 'Find a match: jendela "Lawan ditemukan" lebih jelas', b: [
        'Saat lawan ditemukan, kini muncul jendela besar di tengah layar berisi nama lawan, hitung mundur besar, dan tombol Terima / Tolak yang besar (di HP juga bergetar sekali). Dulu hanya bilah kecil di bagian atas layar.'
      ] }
    },
    {
      d: '2026-11-25', t: 'fix', v: 'o2.56', reports: [66, 67, 68, 74, 75, 78, 79],
      en: { h: 'Fixes: CALL cost panel on laptops, R+X after moving areas, ASSAULT, Venom 2099, Sif, Milano, Chewie', b: [
        'On laptop screens (height 900px or less), the CALL cost panel on the right could push its "Confirm cost" and destination buttons off-screen once the total Lv was exact, so a Lv4+ card (e.g. 「Genius Burden」Ultron) could not be called. The panel now stays in one column and scrolls to those buttons.',
        'R+X / Power+X "this turn" from an effect no longer disappears when the Character only changes area in BATTLE (e.g. 「Spider-Archenemy」Tombstone moved from FRONT to WING while 「God of Trick」Loki is attached). An AUTO "changes to" effect only overrides bonuses gained before it started applying.',
        '「Phoenix Host」Jean Grey: the BASE choice now says that its TRIG【BATTLE】 will not activate there.',
        '[ASSAULT] is checked when the Character wins the fight, before the loser retreats. 「Spider-Archenemy」Agony (or 「God of Symbiotes」Knull copying it) now gets ASSAULT when it defeats the only Lv6 Character in your opponent\'s BATTLE.',
        '「Spider-Archenemy」Venom 2099 (UNIQUE) can no longer use its COUNTER·ACTI【HAND】 while another Venom 2099 is on your field, and the Lv-3 only applies when it is really attached.',
        '「Judgment for Exile」Sif, 「Judgment for Banishing」Sif, 「Banishing Bifrost」Heimdall and 「Giant Crash」Leviathan: you may still discard even if nothing can be moved (your opponent\'s BASE is full or there is no target).',
        'AUTO effects always apply: a Character placed into BATTLE by an effect whose Power becomes 0 retreats at once, before the rest of that effect. Example: 「Ace Rescue」The Milano (Power 500) placed into FRONT while your opponent\'s 「Ancestral Plane」New Black Panther is in WING (Power-500) retreats and attaches nothing.',
        '「Sweet and Gentle」Chewie can no longer attach your opponent\'s 「Sweet and Gentle」Chewie (UNIQUE: two cards with that name can never be on your FIELD, Attached Cards included).'
      ] },
      id: { h: 'Perbaikan: panel biaya CALL di laptop, R+X setelah pindah area, ASSAULT, Venom 2099, Sif, Milano, Chewie', b: [
        'Di layar laptop (tinggi 900px atau kurang), panel biaya CALL di kanan bisa mendorong tombol "Confirm cost" dan tombol tujuan ke luar layar begitu total Lv pas, sehingga kartu Lv4+ (mis. 「Genius Burden」Ultron) tidak bisa di-CALL. Panel kini tetap satu kolom dan menggulir ke tombol tersebut.',
        'R+X / Power+X "giliran ini" dari efek tidak lagi hilang saat Karakter hanya pindah area di BATTLE (mis. 「Spider-Archenemy」Tombstone dari FRONT ke WING saat 「God of Trick」Loki terpasang). Efek AUTO "menjadi" hanya menimpa bonus yang didapat sebelum efek itu mulai berlaku.',
        '「Phoenix Host」Jean Grey: pilihan BASE kini memberi tahu bahwa TRIG【BATTLE】-nya tidak aktif di sana.',
        '[ASSAULT] dilihat saat Karakter menang bertarung, sebelum yang kalah Retreat. 「Spider-Archenemy」Agony (atau 「God of Symbiotes」Knull yang meniru efeknya) kini mendapat ASSAULT saat mengalahkan satu-satunya Karakter Lv6 di BATTLE lawan.',
        '「Spider-Archenemy」Venom 2099 (UNIQUE) tidak bisa lagi memakai COUNTER·ACTI【HAND】 selama Venom 2099 lain ada di FIELD Anda, dan Lv-3 hanya berlaku bila kartu ini benar-benar terpasang.',
        '「Judgment for Exile」Sif, 「Judgment for Banishing」Sif, 「Banishing Bifrost」Heimdall, dan 「Giant Crash」Leviathan: tetap boleh membuang walau tidak ada yang bisa dipindah (BASE lawan penuh atau tanpa target).',
        'Efek AUTO selalu berlaku: Karakter yang ditempatkan ke BATTLE oleh efek dan Power-nya menjadi 0 langsung Retreat, sebelum sisa efek itu. Contoh: 「Ace Rescue」The Milano (Power 500) ke FRONT saat 「Ancestral Plane」New Black Panther lawan di WING (Power-500) langsung Retreat dan tidak memasang apa pun.',
        '「Sweet and Gentle」Chewie tidak bisa lagi memasang 「Sweet and Gentle」Chewie lawan (UNIQUE: dua kartu dengan nama itu tidak boleh ada di FIELD Anda, termasuk kartu terpasang).'
      ] }
    },
    {
      d: '2026-11-24', t: 'improve', v: 'o2.55',
      en: { h: 'Use alternate-art versions (MR, SEC, HR...) in Battle Sim', b: [
        'In the Deck Builder, cards with other versions now have a version chip in your deck list: tap it to switch (List view) or pick one (Grid view).',
        'The version is saved with that deck, its link/code and your account, and Battle Sim shows your cards in that version. In online games your opponent sees it too.',
        'Versions are only artwork: the rules, the limit of 3 copies and the card effects do not change. Decks saved before this update show the main version until you pick one.'
      ] },
      id: { h: 'Pakai versi artwork lain (MR, SEC, HR...) di Battle Sim', b: [
        'Di Deck Builder, kartu yang punya versi lain sekarang punya chip versi di daftar deck: ketuk untuk ganti (tampilan List) atau pilih langsung (tampilan Grid).',
        'Versi tersimpan bersama deck itu, link/kode deck, dan akun Anda, lalu Battle Sim menampilkan kartu Anda dengan versi tersebut. Di permainan online lawan juga melihatnya.',
        'Versi hanya artwork: aturan, batas 3 salinan, dan efek kartu tidak berubah. Deck yang disimpan sebelum pembaruan ini tampil versi utama sampai Anda memilih versi.'
      ] }
    },
    {
      d: '2026-11-24', t: 'news', v: 'o2.54',
      en: { h: 'CB01 Destined Convergence cards are playable', b: [
        'The 7 cards from the CB01 Destined Convergence collector box can now be used in Battle Sim decks: Symbiotic Suit Spider-Man, Amazing Spider-Man, Spider-Man Noir, Kingpin, Venom, Green Goblin and Mary Jane Watson.',
        'They are reprints of SP01 and PB02 cards with new artwork and work exactly like the originals. They share the same name, so the limit of 3 cards per name counts both versions together.',
        '「Gunfire Negotiation」Spider-Man Noir (SP01-025 and CB01-003): the reveal effect triggers only when the card is called, as the English text says.'
      ] },
      id: { h: 'Kartu CB01 Destined Convergence bisa dimainkan', b: [
        '7 kartu dari kotak koleksi CB01 Destined Convergence sekarang bisa dipakai di deck Battle Sim: Symbiotic Suit Spider-Man, Amazing Spider-Man, Spider-Man Noir, Kingpin, Venom, Green Goblin, dan Mary Jane Watson.',
        'Kartu ini cetak ulang kartu SP01 dan PB02 dengan ilustrasi baru, efeknya sama persis dengan kartu aslinya. Namanya sama, jadi batas 3 kartu per nama menghitung kedua versi bersama.',
        '「Gunfire Negotiation」Spider-Man Noir (SP01-025 dan CB01-003): efek menunjukkan kartu hanya terpicu saat kartu dipanggil, sesuai teks Inggris.'
      ] }
    },
    {
      d: '2026-11-24', t: 'fix', v: 'o2.51', reports: [59, 60, 63, 64, 65],
      en: { h: 'God Of Story and Groot fixes · Confirm cost · pick targets on the board', b: [
        '「God Of Story」Loki: if your opponent has fewer face-down cards than X, you can now Retreat all of the ones they have (do as much as you can).',
        '「Rooted Revival」Groot: you can discard 1 card even when your BATTLE is full. The Attached Card then stays on Groot.',
        'CALL with a cost: when the total Lv is right, press ✓ Confirm cost before choosing where the card goes. Until then, tapping a chosen cost card removes it.',
        'A Lv changed by an effect now shows on the card (red Lv▼ or green Lv▲), also on phones.',
        'Effects that choose cards already on the board (BATTLE or BASE): tap the glowing cards on the board, then Confirm. ☰ List opens the old window.',
        'After a Find a match game, Menu goes back to Find a match. A card you are reading stays open when your opponent acts.'
      ] },
      id: { h: 'Perbaikan God Of Story dan Groot · Confirm cost · pilih target di papan', b: [
        '「God Of Story」Loki: bila kartu set lawan lebih sedikit dari X, sekarang semua kartu set yang ada bisa di-Retreat (lakukan sebanyak mungkin).',
        '「Rooted Revival」Groot: 1 kartu tetap bisa dibuang walau BATTLE Anda penuh. Attached Card-nya tetap di Groot.',
        'CALL dengan biaya: saat total Lv pas, tekan ✓ Confirm cost sebelum memilih area. Sebelum itu, mengetuk kartu biaya yang dipilih akan melepasnya.',
        'Lv yang berubah karena efek sekarang tampil di kartu (merah Lv▼ atau hijau Lv▲), juga di HP.',
        'Efek yang memilih kartu yang sudah ada di papan (BATTLE atau BASE): ketuk kartu yang menyala di papan, lalu Confirm. ☰ List membuka jendela lama.',
        'Setelah pertandingan Cari lawan, tombol Menu kembali ke Cari lawan. Keterangan kartu yang sedang dibaca tetap terbuka saat lawan beraksi.'
      ] }
    },
    {
      d: '2026-11-23', t: 'fix', v: 'o2.50',
      en: { h: 'Find a match button in the Ranked tab', b: [
        'Your rank card in 🏆 Ranked now has a ⚔️ Find a match button, so you can start a ranked game straight from the leaderboard.'
      ] },
      id: { h: 'Tombol Cari lawan di tab Ranked', b: [
        'Kartu rank Anda di 🏆 Ranked sekarang punya tombol ⚔️ Cari lawan, jadi pertandingan ranked bisa dimulai langsung dari leaderboard.'
      ] }
    },
    {
      d: '2026-11-23', t: 'fix', v: 'o2.49',
      en: { h: 'Online play without VPN', b: [
        'The online server now runs at sim.mhrdecklab.com. Some Indonesian internet providers blocked the old server address, so a few players needed a VPN or DNS 1.1.1.1 to play online.',
        'Nothing else changes: same queue, rooms, Ranked and match history. If online play still fails, reload the page once.'
      ] },
      id: { h: 'Main online tanpa VPN', b: [
        'Server online sekarang berjalan di sim.mhrdecklab.com. Sebagian provider internet di Indonesia memblokir alamat server lama, sehingga beberapa pemain harus memakai VPN atau DNS 1.1.1.1 untuk main online.',
        'Selain itu tidak ada yang berubah: antrean, room, Ranked, dan riwayat pertandingan tetap sama. Bila main online masih gagal, muat ulang halaman sekali.'
      ] }
    },
    {
      d: '2026-11-23', t: 'improve', v: 'o2.48',
      en: { h: 'Ranked: tiers on top, leaderboard pages, fair fast wins · Stats & History in one tab', b: [
        'Rank tiers now sit at the top of the Ranked tab, side by side from Recruit to Genius Burden (swipe on a phone).',
        'The leaderboard shows 20 players per page: swipe left/right or use the ‹ › buttons. It opens on the page with your name.',
        'A real win before turn 4 (9 Rush Points or deck out) now counts for points. Games that end early by a concede, a leave, time or timeouts still do not count.',
        'Stats and Match history are now one tab, 📈 Stats & History, with two sub-tabs.'
      ] },
      id: { h: 'Ranked: tier di atas, leaderboard per halaman, menang cepat yang sah · Statistik & Riwayat jadi satu tab', b: [
        'Tingkatan rank sekarang di paling atas tab Ranked, berjajar dari Recruit sampai Genius Burden (geser di HP).',
        'Leaderboard menampilkan 20 pemain per halaman: geser kiri/kanan atau pakai tombol ‹ ›. Halaman yang memuat nama Anda dibuka lebih dulu.',
        'Kemenangan sah sebelum giliran ke-4 (9 Rush Point atau deck habis) sekarang dihitung. Pertandingan yang berakhir cepat karena menyerah, keluar, waktu, atau timeout tetap tidak dihitung.',
        'Statistik dan Riwayat pertandingan sekarang satu tab, 📈 Statistik & Riwayat, dengan dua sub-tab.'
      ] }
    },
    {
      d: '2026-11-23', t: 'fix', v: 'o2.47', reports: [51, 52, 53, 54, 55, 56],
      en: { h: 'Fixes: frozen game, Hostile Focus, Multiple Hits, Silk and more', b: [
        'The game no longer freezes when one of your cards is turned face-down in your opponent\'s BASE (for example by 「Spider-Archenemy」Electro).',
        'When several effects trigger together, each one now shows the card it is about (for example which [Web] Character 「Sense of Multiverse」Silk would bring back) and where it comes from.',
        '「Hostile Focus」Winter Soldier: the question shows the current Attack Target, and you can keep the current target after saying Yes. A second Hostile Focus never forces a change.',
        'An attacker that is retreated and then put back (for example by 「Turn The Tide」Captain America) is a new card: its attack ends with no Rush Point.',
        '「Multiple Hits」Black Panther now works at BOTH LOSE even when your BATTLE is full.',
        '「Swarming Assault」Chitauri Infantry can discard the top card even when your opponent has no Character in BATTLE.'
      ] },
      id: { h: 'Perbaikan: permainan macet, Hostile Focus, Multiple Hits, Silk, dan lainnya', b: [
        'Permainan tidak lagi macet saat salah satu kartu Anda ditutup (face-down) di BASE lawan (mis. oleh 「Spider-Archenemy」Electro).',
        'Saat beberapa efek terpicu bersamaan, tiap efek sekarang menyebut kartu yang dimaksud (mis. Karakter [Web] mana yang akan dikembalikan 「Sense of Multiverse」Silk) dan asalnya.',
        '「Hostile Focus」Winter Soldier: pertanyaannya menyebut Attack Target saat ini, dan Anda tetap bisa mempertahankan target setelah menjawab Yes. Hostile Focus kedua tidak pernah memaksa pengalihan.',
        'Penyerang yang di-Retreat lalu dikembalikan (mis. oleh 「Turn The Tide」Captain America) adalah kartu baru: serangannya berakhir tanpa Rush Point.',
        '「Multiple Hits」Black Panther sekarang bisa dipakai saat BOTH LOSE walau BATTLE Anda penuh.',
        '「Swarming Assault」Chitauri Infantry bisa membuang kartu teratas walau lawan tidak punya Karakter di BATTLE.'
      ] }
    },
    {
      d: '2026-11-23', t: 'improve', v: 'o2.46',
      en: { h: 'Ranked: full leaderboard, all rank tiers and a 4th prize', b: [
        'The leaderboard now lists every ranked player, and players still in placement appear at the bottom.',
        'New "Rank tiers" box: all tiers from Recruit to Genius Burden with their point ranges and how many players are in each.',
        'Season 0 prizes now go to the top 4: rank 4 wins 1 Booster Box SP01 Era of Spiders.'
      ] },
      id: { h: 'Ranked: leaderboard lengkap, semua tier rank, dan hadiah ke-4', b: [
        'Leaderboard sekarang menampilkan semua pemain ber-rank, dan pemain yang masih placement tampil di bagian bawah.',
        'Kotak baru "Tingkatan rank": semua tier dari Recruit sampai Genius Burden lengkap dengan rentang poin dan jumlah pemain di tiap tier.',
        'Hadiah Season 0 sekarang untuk 4 besar: peringkat 4 mendapat 1 Booster Box SP01 Era of Spiders.'
      ] }
    },
    {
      d: '2026-11-23', t: 'improve', v: 'o2.45',
      en: { h: 'More time on the Standard clock + a time bank', b: [
        'Standard clock (used by Find a match): 2:30 per turn and 0:45 per response (was 2:00 / 0:30).',
        'New: each player has a 1:00 time bank per game. When your turn or response clock runs out, the bank is used automatically before a timeout counts. It does not refill.',
        'Clearer warnings: the clock turns yellow at 0:30 and red at 0:10, your phone vibrates once at 10 seconds, and a large notice appears near the bottom of the screen when your time is almost up or the bank is running.'] },
      id: { h: 'Waktu jam Standar lebih panjang + cadangan waktu', b: [
        'Jam Standar (dipakai Cari lawan): 2:30 per giliran dan 0:45 per respons (dulu 2:00 / 0:30).',
        'Baru: tiap pemain punya cadangan waktu 1:00 per game. Saat jam giliran atau respons habis, cadangan dipakai otomatis sebelum timeout dihitung. Cadangan tidak terisi ulang.',
        'Peringatan lebih jelas: jam menjadi kuning di 0:30 dan merah di 0:10, HP bergetar sekali di 10 detik, dan muncul pemberitahuan besar di bagian bawah layar saat waktu Anda hampir habis atau cadangan sedang dipakai.'] }
    },
    {
      d: '2026-11-23', t: 'fix', v: 'o2.45', reports: [40, 41, 43, 44, 45, 49],
      en: { h: 'Top Agent, Phage, Hostile Focus, Spider Suit and Rocket Raccoon rulings', b: [
        '「Top Agent」Black Widow: UNIQUE and [COUNTER] count as AUTO effects, so it can now Retreat a UNIQUE Character such as 「Rooted Revival」Groot (Lv3 or lower).',
        '「Spider-Archenemy」Phage: cards with Lv1 cannot affect Phage, also when it is on the field without being attached. Top Agent no longer offers it (or a Character protected by Phage) as a target.',
        '「Hostile Focus」Winter Soldier can now redirect an AIR STRIKE attack, including to the Character in the same area (it becomes a normal attack on that Character).',
        '「Ultimate Mode」Spider Suit: its COUNTER·ACTI can be used even when it is not attached. You still prune 1 [Web] Character from RETREAT; the Power+1000 only applies while it is attached.',
        '「Life-and-Death Bond」Rocket Raccoon: "a different name" means a different card name, so 「Galaxy Scout」Rocket Raccoon can now be returned to your HAND.'] },
      id: { h: 'Ruling Top Agent, Phage, Hostile Focus, Spider Suit, dan Rocket Raccoon', b: [
        '「Top Agent」Black Widow: UNIQUE dan [COUNTER] termasuk efek AUTO, jadi kini bisa me-Retreat Karakter UNIQUE seperti 「Rooted Revival」Groot (Lv3 ke bawah).',
        '「Spider-Archenemy」Phage: kartu Lv1 tidak bisa memengaruhi Phage, juga saat Phage ada di field tanpa terpasang. Top Agent tidak lagi menawarkan Phage (atau Karakter yang dilindungi Phage) sebagai target.',
        '「Hostile Focus」Winter Soldier kini bisa mengalihkan serangan AIR STRIKE, termasuk ke Karakter di area yang sama (menjadi serangan biasa ke Karakter itu).',
        '「Ultimate Mode」Spider Suit: COUNTER·ACTI-nya bisa dipakai walau tidak terpasang. Anda tetap mem-Prune 1 Karakter [Web] dari RETREAT; Power+1000 hanya berlaku saat terpasang.',
        '「Life-and-Death Bond」Rocket Raccoon: "nama berbeda" berarti nama kartu berbeda, jadi 「Galaxy Scout」Rocket Raccoon kini bisa diambil ke HAND.'] }
    },
    {
      d: '2026-11-20', t: 'fix', v: 'o2.44', reports: [37],
      en: { h: 'Online pop-ups, skipping effects, and Turn The Tide on a taken Character', b: [
        'Online games: the RUSH POINT / fight pop-up from an earlier attack no longer appears again after every action (for example during Base Deployment).',
        'When several effects trigger together, optional effects now have a Skip button, so you do not have to choose the effect first and then press No. Effects that have no valid target right now are marked "No valid target now".',
        '「Turn The Tide」Captain America now works on a Character you took from your opponent (for example with 「Spider-Archenemy」Phage): that Character is placed onto YOUR field as the card says. Before, the card was pruned but nothing was placed.'] },
      id: { h: 'Pop-up online, melewati efek, dan Turn The Tide pada Karakter yang diambil', b: [
        'Permainan online: pop-up RUSH POINT / hasil pertarungan dari serangan sebelumnya tidak lagi muncul lagi setiap kali Anda melakukan aksi (misalnya saat Base Deployment).',
        'Saat beberapa efek terpicu bersamaan, efek opsional kini punya tombol Lewati, jadi tidak perlu memilih efeknya dulu lalu menekan Tidak. Efek yang saat ini tidak punya target ditandai "Saat ini tidak ada target".',
        '「Turn The Tide」Captain America kini berfungsi untuk Karakter yang Anda ambil dari lawan (misalnya dengan 「Spider-Archenemy」Phage): Karakter itu ditaruh ke FIELD ANDA sesuai teks kartu. Dulu kartunya di-prune tetapi tidak ada yang ditaruh.'] }
    },
    {
      d: '2026-11-20', t: 'fix', v: 'o2.43',
      en: { h: 'RETREAT / VOID ACTI no longer covers your HAND on phones', b: [
        'On phones, an ACTI you can use from RETREAT or VOID (for example 「Phoenix Host」Jean Grey) no longer opens the decision panel over your HAND in the Action Phase. The RETREAT or VOID pile now glows with ⚡ and the hint line says so: tap the pile, then Activate under the card.',
        'This is not a bot hint: it shows in every mode (Practice, online and ranked) whenever the effect can be used.'] },
      id: { h: 'ACTI dari RETREAT / VOID tidak lagi menutupi HAND di HP', b: [
        'Di HP, ACTI yang bisa dipakai dari RETREAT atau VOID (misalnya 「Phoenix Host」Jean Grey) tidak lagi membuka panel keputusan di atas HAND saat Action Phase. Tumpukan RETREAT atau VOID kini menyala ⚡ dan baris petunjuk menyebutkannya: ketuk tumpukannya, lalu Aktifkan di bawah kartunya.',
        'Ini bukan petunjuk bot: tampil di semua mode (Practice, online, dan ranked) setiap kali efeknya bisa dipakai.'] }
    },
    {
      d: '2026-11-20', t: 'improve', v: 'o2.42',
      en: { h: 'Server update notices', b: [
        'Before an online server update you now see a yellow notice with the time. While the update runs, Find a match and new rooms pause for a few minutes; games already running can always be finished.'] },
      id: { h: 'Pemberitahuan update server', b: [
        'Sebelum server online diperbarui, kini muncul pemberitahuan kuning beserta jamnya. Selama update, Cari lawan dan room baru berhenti beberapa menit; permainan yang sedang berjalan selalu bisa diselesaikan.'] }
    },
    {
      d: '2026-11-20', t: 'news', v: 'o2.42',
      en: { h: 'Season 0 prizes for the top 3', b: [
        'Ranked Season 0 now has prizes for the top 3 players on 31 December 2026, 23:59 WIB: Rank 1 · 1 Booster Box BP02 Doomsday, Rank 2 · Playmat Spider-Man CB01, Rank 3 · Card Sleeves Spider-Man CB01.',
        'Same requirement for all three: at least 20 rated games in Season 0, one account per player. See 🏆 Ranked for the current top 3.'] },
      id: { h: 'Hadiah Season 0 untuk 3 teratas', b: [
        'Ranked Season 0 kini punya hadiah untuk 3 pemain teratas per 31 Desember 2026, 23:59 WIB: Peringkat 1 · 1 Booster Box BP02 Doomsday, Peringkat 2 · Playmat Spider-Man CB01, Peringkat 3 · Card Sleeve Spider-Man CB01.',
        'Syaratnya sama untuk ketiganya: minimal 20 pertandingan berpoin di Season 0, 1 akun per pemain. Lihat 🏆 Ranked untuk 3 teratas saat ini.'] }
    },
    {
      d: '2026-11-20', t: 'rules', v: 'o2.41', reports: [35, 36],
      en: { h: 'The Web of Destiny no longer triggers itself · Gamora «Count Me In» CALL fix', b: [
        'Rules decision (report #35, ruling RS-068): 「The Web of Destiny」Spider-Man only triggers when your OTHER [Web] cards enter the field. CALLing it (or placing it from VOID with its own effect) no longer lets it attach a [Web] card from your HAND right away.',
        'Report #36: 「Count Me In」Gamora (PB02-004) and other cards that "cannot be called" no longer light up in your HAND as if you could CALL them. The CALL button is greyed out with the reason. (The engine already blocked the CALL; only the screen was wrong.)',
        'Replays of games played before this update still play back with the old rule.'] },
      id: { h: 'The Web of Destiny tidak lagi memicu dirinya sendiri · perbaikan CALL Gamora «Count Me In»', b: [
        'Keputusan aturan (laporan #35, ruling RS-068): 「The Web of Destiny」Spider-Man hanya terpicu saat kartu [Web] Anda yang LAIN masuk field. Men-CALL-nya (atau menaruhnya dari VOID dengan efeknya sendiri) tidak lagi langsung memasang kartu [Web] dari HAND.',
        'Laporan #36: 「Count Me In」Gamora (PB02-004) dan kartu lain yang "tidak bisa dipanggil" tidak lagi menyala di HAND seolah bisa di-CALL. Tombol CALL redup beserta alasannya. (Mesin sudah menolak CALL-nya; hanya tampilannya yang salah.)',
        'Replay permainan sebelum pembaruan ini tetap diputar dengan aturan lama.'] }
    },
    {
      d: '2026-11-20', t: 'fix', v: 'o2.40', reports: [32, 33, 34],
      en: { h: 'Clearer effect warnings and ACTI reasons', b: [
        'Before you answer an optional effect, the sim now warns you about surprising results. Example: The Milano «Ace Rescue» cannot attach another The Milano (UNIQUE), and in BATTLE it may Retreat at once when an opponent\'s effect makes its Power 0. The area buttons show the same warning (report #33).',
        'Tap one of your cards: ACTI effects you cannot use right now are shown greyed out, with the reason. Example: «Ultimate Mode» Spider Suit only works while it is attached to a Character, not when it is CALLed into the BASE (report #34).',
        'Rules note (report #32): «Spider-Archenemy» Mr. Negative has no UNIQUE, so two copies on your FIELD are allowed.'] },
      id: { h: 'Peringatan efek dan alasan ACTI lebih jelas', b: [
        'Sebelum menjawab efek opsional, simulator kini memperingatkan akibat yang mengejutkan. Contoh: The Milano «Ace Rescue» tidak bisa memasang The Milano lain (UNIQUE), dan di BATTLE bisa langsung Retreat bila efek lawan membuat Power-nya 0. Tombol pilihan area juga menampilkan peringatan yang sama (laporan #33).',
        'Ketuk kartu Anda: efek ACTI yang tidak bisa dipakai sekarang ditampilkan redup beserta alasannya. Contoh: «Ultimate Mode» Spider Suit hanya berfungsi saat terpasang pada Karakter, tidak saat di-CALL ke BASE (laporan #34).',
        'Catatan aturan (laporan #32): «Spider-Archenemy» Mr. Negative tidak punya UNIQUE, jadi dua kopi di FIELD Anda diperbolehkan.'] }
    },
    {
      d: '2026-11-19', t: 'improve', v: 'o2.39',
      en: { h: 'Bigger cards on desktop and laptop screens', b: [
        'On laptop screens up to 900 px tall (for example 1366×768), the decision panel now sits at the top of the right column, so the board and the cards are about 20–30% bigger.',
        'Choosing a CALL cost also uses that panel. On big screens (1080p and up) the cards grow up to 124 px wide.'] },
      id: { h: 'Kartu lebih besar di desktop dan laptop', b: [
        'Di layar laptop dengan tinggi sampai 900 px (misalnya 1366×768), panel keputusan kini menempel di atas kolom kanan, sehingga papan dan kartu sekitar 20–30% lebih besar.',
        'Memilih biaya CALL juga memakai panel itu. Di layar besar (1080p ke atas) kartu bisa membesar sampai lebar 124 px.'] }
    },
    {
      d: '2026-11-19', t: 'improve', v: 'o2.38',
      en: { h: 'Counter Step and Counter Phase from your HAND', b: [
        'On phones the board stays visible during Counter Step and Counter Phase: one line in the middle tells you what happens if nobody responds, with a big PASS button.',
        'Cards that can respond glow orange: [COUNTER] cards in your HAND and cards with COUNTER·ACTI on your FIELD or in your BASE. Tap one to COUNTER CALL or activate it. "≡ List" still opens the full list.',
        'The attacked area shows a short ⚔ UNDER ATTACK label instead of a text box, and the turn banner no longer covers your Counter decision.',
        'Online, the Counter window still opens even when you have nothing to play, so your opponent cannot tell. Against the bot it is skipped when you have nothing (change it with "Counter prompts").'] },
      id: { h: 'Counter Step dan Counter Phase dari HAND Anda', b: [
        'Di HP papan tetap terlihat selama Counter Step dan Counter Phase: satu baris di tengah menjelaskan akibatnya bila tidak ada yang merespons, dengan tombol PASS besar.',
        'Kartu yang bisa merespons menyala oranye: kartu [COUNTER] di HAND dan kartu dengan COUNTER·ACTI di FIELD atau BASE. Ketuk untuk COUNTER CALL atau mengaktifkannya. "≡ Daftar" tetap membuka daftar lengkap.',
        'Area yang diserang cukup diberi label pendek ⚔ DISERANG, bukan kotak teks, dan banner giliran tidak lagi menutupi keputusan Counter Anda.',
        'Online, jendela Counter tetap terbuka walaupun Anda tidak punya kartu untuk dimainkan, jadi lawan tidak bisa menebak. Melawan bot, jendela dilewati bila Anda tidak punya apa-apa (ubah lewat "Counter prompts").'] }
    },
    {
      d: '2026-11-19', t: 'improve', v: 'o2.37',
      en: { h: 'Cards first: bigger HAND, cleaner board, START BATTLE', b: [
        'Bigger HAND cards, held like a real hand. Drag a card straight up to play it, with no long press.',
        'Playable HAND cards rise and glow: gold = CALL now, purple = CALL with a cost you can pay, blue = ACTI from HAND. Other cards are dimmed.',
        'Lv, Power and R are small badges in the card corners. "Just placed" is a small blue dot, and your own face-down cards stay visible with a small SET label.',
        'The Action Phase button is now ⚔ START BATTLE (END TURN when there is no Battle Phase), and a phase bar shows Draw › Action › Battle › Counter › End.',
        'Choosing an attack target no longer covers the opponent\'s cards: the frame colour and a short WIN / LOSE / +1 ★ RUSH label show the result.',
        'VOID, RETREAT and Deck are card-shaped piles in the order of the official playmat. Tap a card inside RETREAT or VOID to see its details.'] },
      id: { h: 'Kartu jadi fokus: HAND lebih besar, papan lebih bersih, START BATTLE', b: [
        'Kartu HAND lebih besar dan bertumpuk seperti dipegang. Tarik kartu ke atas untuk memainkannya, tanpa menahan lama.',
        'Kartu HAND yang bisa dimainkan naik dan menyala: emas = bisa langsung di-CALL, ungu = CALL dengan biaya yang tersedia, biru = ACTI dari HAND. Kartu lain diredupkan.',
        'Lv, Power, dan R jadi lencana kecil di sudut kartu. "Just placed" jadi titik biru kecil, dan kartu tertutup milik sendiri tetap terlihat dengan label kecil SET.',
        'Tombol Action Phase kini ⚔ START BATTLE (END TURN bila tidak ada Battle Phase), dan bilah fase menampilkan Draw › Action › Battle › Counter › End.',
        'Saat memilih target serangan, kartu lawan tidak lagi tertutup teks: warna bingkai dan label pendek WIN / LOSE / +1 ★ RUSH menunjukkan hasilnya.',
        'VOID, RETREAT, dan Deck jadi tumpukan berbentuk kartu dengan urutan playmat resmi. Ketuk kartu di RETREAT atau VOID untuk melihat detailnya.'] }
    },
    {
      d: '2026-11-19', t: 'news', v: 'o2.36',
      en: { h: 'Season 0 prize: 1 Booster Box BP02 Doomsday', b: [
        'Ranked Season 0 runs from 23 November to 31 December 2026. The player with the most points on 31 December, 23:59 WIB wins 1 Booster Box BP02 Doomsday (20 packs).',
        'To qualify you need at least 20 rated games in Season 0. The Ranked tab shows your progress and marks every player on the leaderboard who qualifies.',
        'One account per player. Same points: most wins, then whoever reached those points first. Winner announced around 2 January 2027; the box ships to an address in Indonesia once BP02 is available.'] },
      id: { h: 'Hadiah Season 0: 1 Booster Box BP02 Doomsday', b: [
        'Ranked Season 0 berlangsung 23 November sampai 31 Desember 2026. Pemain dengan poin tertinggi per 31 Desember, 23:59 WIB mendapat 1 Booster Box BP02 Doomsday (20 pack).',
        'Syaratnya minimal 20 pertandingan berpoin di Season 0. Tab Ranked menampilkan progres Anda dan menandai setiap pemain di leaderboard yang sudah memenuhi syarat.',
        '1 akun per pemain. Poin sama: menang terbanyak, lalu yang lebih dulu mencapai poin itu. Pemenang diumumkan sekitar 2 Januari 2027; box dikirim ke alamat di Indonesia setelah BP02 tersedia.'] }
    },
    {
      d: '2026-11-19', t: 'improve', v: 'o2.35',
      en: { h: 'New: Learn to Play, Rules tab, and a daily limit for Ranked points', b: [
        'Learn to Play (🎓 Learn tab): 5 short lessons with a coach for new players — the board, your first turn, big Characters with a cost, defending with a COUNTER, and finishing the game. You press the real buttons; the coach tells you what to do next.',
        'Rules (📖 Rules tab): every ruling Battle Sim uses, in English and Indonesian, with where it comes from (official rules, Head Judge, or MHR Deck Lab ruling). Search by keyword or card, filter by topic, and copy a direct link to share a ruling.',
        'Ranked daily limit: from Season 0 you can gain at most +200 net points per day (WIB). After that, your games that day count ±5 at most, so players with less time to play are not left behind. Your progress for today shows on the Ranked tab.'] },
      id: { h: 'Baru: Belajar Bermain, tab Aturan, dan batas harian poin Ranked', b: [
        'Belajar Bermain (tab 🎓 Belajar): 5 pelajaran singkat dengan pelatih untuk pemain baru — papan, giliran pertama, Karakter besar dengan biaya, bertahan dengan COUNTER, dan menyelesaikan permainan. Anda menekan tombol sungguhan; pelatih memberi tahu langkah berikutnya.',
        'Aturan (tab 📖 Aturan): semua ruling yang dipakai Battle Sim, dalam bahasa Inggris dan Indonesia, beserta sumbernya (aturan resmi, Head Judge, atau ruling MHR Deck Lab). Cari dengan kata kunci atau nama kartu, saring per topik, dan salin tautan langsung untuk membagikan sebuah ruling.',
        'Batas harian Ranked: mulai Season 0, poin bersih yang bisa didapat paling banyak +200 per hari (WIB). Setelah itu, pertandingan Anda hari itu paling banyak ±5, supaya pemain yang waktunya terbatas tidak tertinggal. Kemajuan hari ini tampil di tab Ranked.'] }
    },
    {
      d: '2026-11-18', t: 'improve', v: 'o2.33',
      en: { h: 'New 📈 Stats tab for your Find a match games', b: [
        'Your win rate, going first vs second, average game length and last 10 results.',
        'My decks: record and win rate for each deck you played. Tap a deck to filter everything else.',
        'Matchups: your record against each opponent colour combination.',
        'Cards: how often you called each card and your win rate when you did, plus the opponent cards that showed up most in your losses.',
        'Match history with filters, ranked points per game, and Replay / Share.',
        'Only Find a match games count. Opponent decks are read from the game log after the game, never during it.'] },
      id: { h: 'Tab baru 📈 Statistik untuk pertandingan Cari lawan', b: [
        'Win rate, jalan pertama vs kedua, rata-rata durasi game, dan 10 hasil terakhir.',
        'Deck saya: rekor dan win rate tiap deck yang Anda pakai. Ketuk satu deck untuk memfilter semua bagian lain.',
        'Matchup: rekor Anda melawan tiap kombinasi warna lawan.',
        'Kartu: seberapa sering tiap kartu Anda panggil dan win rate saat kartu itu dipanggil, plus kartu lawan yang paling sering muncul saat Anda kalah.',
        'Riwayat pertandingan dengan filter, poin ranked per game, serta Replay / Share.',
        'Hanya pertandingan Cari lawan yang dihitung. Deck lawan dibaca dari log setelah pertandingan selesai, tidak pernah selama pertandingan.'] }
    },
    {
      d: '2026-11-18', t: 'fix', v: 'o2.32', reports: [28, 29, 30, 31],
      en: { h: 'Undo requests, CALL cost spots and mid-size screens', b: [
        'Online: if your connection dropped while your opponent was asking for an undo, the Allow / Decline question now comes back when you reconnect. Before, the request could only wait until it ran out.',
        'Online: the player who asked for an undo can now cancel the request with the Cancel button next to "waiting for … to answer".',
        'CALL with a cost: after the cost is paid, the cards you chose to Retreat also glow if the new card can take their spot. Tap one to place the new card there, including the BASE when it is full. To remove a card from the cost, use the chips in the cost panel.',
        'Phone: the "Look at the board" button works again. Since o2.25 it did nothing, so you could not see the board while deciding in the Counter window or other choice panels.',
        'Desktop windows between 821 and 1199 px wide: the board and cards now shrink to fit, and the decision panel wraps its buttons so options like Yes and No are no longer cut off.'] },
      id: { h: 'Permintaan Undo, tempat kartu biaya CALL, dan layar ukuran sedang', b: [
        'Online: bila koneksi Anda terputus saat lawan meminta Undo, pertanyaan Izinkan / Tolak kini muncul lagi setelah tersambung kembali. Sebelumnya permintaan hanya menunggu sampai waktunya habis.',
        'Online: pemain yang meminta Undo kini bisa membatalkan permintaannya dengan tombol Batal di samping "menunggu jawaban …".',
        'CALL dengan biaya: setelah biaya pas, kartu yang dipilih untuk Retreat ikut menyala bila kartu baru bisa menempati tempatnya. Ketuk salah satunya untuk menaruh kartu baru di sana, termasuk BASE yang sedang penuh. Untuk melepas kartu dari biaya, pakai chip di panel biaya.',
        'HP: tombol "Lihat papan" berfungsi lagi. Sejak o2.25 tombol ini tidak bereaksi, sehingga papan tidak bisa dilihat saat memutuskan di jendela Counter atau panel pilihan lain.',
        'Desktop dengan lebar jendela 821–1199 px: papan dan kartu kini mengecil agar muat, dan panel keputusan membungkus tombolnya sehingga pilihan seperti Ya dan Tidak tidak lagi terpotong.'] }
    },
    {
      d: '2026-11-17', t: 'patch', v: 'o2.31',
      en: { h: 'SD05 & SD06 now use the official Indonesian card text and images', b: [
        'With the card language set to Indonesian, 35 SD05 and SD06 cards now show the official Indonesian text and card images from marvelherorush.com.',
        'SD06-018 「Arcane Explosion」Adam Warlock keeps the fan translation until its official Indonesian version is published.',
        'Card effects in Battle Sim still follow the official English text, so nothing changes in how the cards play.'] },
      id: { h: 'SD05 & SD06 kini memakai teks dan gambar kartu resmi Indonesia', b: [
        'Saat bahasa kartu Indonesia dipilih, 35 kartu SD05 dan SD06 kini menampilkan teks dan gambar resmi Indonesia dari marvelherorush.com.',
        'SD06-018 「Arcane Explosion」Adam Warlock masih memakai terjemahan penggemar sampai versi resmi Indonesianya terbit.',
        'Efek kartu di Battle Sim tetap mengikuti teks resmi Inggris, jadi cara kerja kartu tidak berubah.'] }
    },
    {
      d: '2026-11-17', t: 'improve', v: 'o2.30', reports: [27],
      en: { h: 'Choose an area for an effect by tapping the board', b: [
        'When an effect asks where to place a card (for example 「Spider-Archenemy」Morbius from RETREAT), the possible areas now glow on the board and you can tap them, just like a CALL. The buttons in the panel still work.',
        'If an area is still taken by a card that leaves because of the same effect, its button says so (for example "Falcon leaves first").'] },
      id: { h: 'Pilih area untuk efek dengan mengetuk papan', b: [
        'Saat efek menanyakan tempat untuk sebuah kartu (misalnya 「Spider-Archenemy」Morbius dari RETREAT), area yang bisa dipilih kini menyala di papan dan bisa diketuk, sama seperti CALL. Tombol di panel tetap bisa dipakai.',
        'Bila area itu masih terisi kartu yang akan keluar karena efek yang sama, tombolnya menuliskannya (misalnya "Falcon keluar lebih dulu").'] }
    },
    {
      d: '2026-11-17', t: 'improve', v: 'o2.29', reports: [26],
      en: { h: 'Play-by-play replaces the Timeline, and a better layout for short desktop screens', b: [
        'Desktop: the Timeline box on the board is gone. The Play-by-play now shows what each line is (ATTACK, EFFECT, CALL …), marks what happened since your last move as NEW, and shows who is acting and your CALL / Deploy / COUNTER CALL limits at the top.',
        'Short desktop screens (650 px high or less): the decision panel (attack targets, COUNTER responses, effect choices) sits at the top of the right column instead of over the board. All choices are listed, Pass is always visible, and Hide shrinks the panel so you can read the Play-by-play.',
        'Card choice windows shrink their cards to fit short screens, and Confirm stays visible.',
        'Phone layout is unchanged.'] },
      id: { h: 'Play-by-play menggantikan Timeline, dan tata letak lebih baik untuk layar desktop pendek', b: [
        'Desktop: kotak Timeline di papan dihapus. Play-by-play kini menampilkan jenis tiap baris (ATTACK, EFFECT, CALL …), menandai kejadian sejak langkah terakhir Anda sebagai NEW, dan menampilkan siapa yang beraksi serta batas CALL / Deploy / COUNTER CALL Anda di bagian atas.',
        'Layar desktop pendek (tinggi 650 px ke bawah): panel keputusan (target serangan, respons COUNTER, pilihan efek) berada di atas kolom kanan, tidak lagi menutupi papan. Semua pilihan tersusun ke bawah, Pass selalu terlihat, dan tombol Sembunyikan mengecilkan panel supaya Play-by-play bisa dibaca.',
        'Jendela pilihan kartu mengecilkan kartunya di layar pendek, dan tombol Confirm selalu terlihat.',
        'Tampilan HP tidak berubah.'] }
    },
    {
      d: '2026-11-16', t: 'rules', v: 'o2.28',
      en: { h: 'Ranked: how points work and fair-play rules', b: [
        'Ranked Season 0 starts on 23 November 2026. While the community is small, Find a match pairs everyone with everyone, whatever their rank, so meeting the same players often is normal.',
        'Beating a stronger player gives many points (up to about +44); beating a much weaker player gives few (down to +1). Losing to a weaker player costs more. The full table is under Ranked → How ranked works.',
        'Games that end before turn 4 (an early concede or leave) give no points and do not count as a game.',
        'Net points won from the same opponent are limited to +75 per day and +200 per season. Mixed results between regular opponents never reach this limit.',
        'You cannot win more points than your opponent still has. One account per player.'] },
      id: { h: 'Ranked: cara poin dihitung dan aturan main adil', b: [
        'Ranked Season 0 dimulai 23 November 2026. Selama komunitas masih kecil, Cari lawan mempertemukan siapa saja tanpa melihat rank, jadi sering bertemu pemain yang sama itu wajar.',
        'Mengalahkan pemain yang lebih kuat memberi banyak poin (sampai sekitar +44); mengalahkan pemain yang jauh lebih lemah memberi sedikit (sampai +1). Kalah dari pemain yang lebih lemah mengurangi lebih banyak. Tabel lengkapnya ada di Ranked → Cara kerja ranked.',
        'Pertandingan yang berakhir sebelum giliran ke-4 (menyerah atau keluar terlalu cepat) tidak memberi poin dan tidak dihitung sebagai pertandingan.',
        'Poin bersih dari lawan yang sama dibatasi +75 per hari dan +200 per season. Hasil yang saling bergantian antara lawan langganan tidak akan menyentuh batas ini.',
        'Anda tidak bisa mendapat poin lebih banyak dari sisa poin lawan. Satu akun untuk satu pemain.'] }
    },
    {
      d: '2026-11-16', t: 'improve', v: 'o2.27',
      en: { h: 'See all the cards an effect shows from your Deck', b: [
        '「Thunder Caller」Thor, 「Genius Burden」Iron Man, 「Rebirth of Einherjar」 (SD05-005) and the CALL effect of 「Gunfire Negotiation」 (SP01) now show all 3 top cards in the choice window. Cards you cannot take are dimmed, with the reason and where they go.',
        'When none of the cards can be taken, the 3 cards are still shown in a "Revealed" panel. Your opponent sees the same panel, because these effects show the cards to both players.'] },
      id: { h: 'Lihat semua kartu yang diperlihatkan efek dari Deck', b: [
        '「Thunder Caller」Thor, 「Genius Burden」Iron Man, 「Rebirth of Einherjar」 (SD05-005), dan efek CALL 「Gunfire Negotiation」 (SP01) kini menampilkan ketiga kartu teratas di jendela pilihan. Kartu yang tidak bisa diambil diredupkan, lengkap dengan alasan dan tujuannya.',
        'Bila tidak ada kartu yang bisa diambil, ketiga kartu tetap tampil di panel "Revealed". Lawan melihat panel yang sama, karena efek ini memperlihatkan kartunya ke kedua pemain.'] }
    },
    {
      d: '2026-11-16', t: 'rules',
      en: { h: 'Rulings: UNIQUE, ACTI timing and SD05 / SD06 / PB02 cards', b: [
        'UNIQUE checks the full card name, including the title. 「Echo of Fate」Spider-Man and 「The Web of Destiny」Spider-Man have different names, so both may be on your FIELD. Two copies of the same card cannot. (Report #22)',
        'ACTI effects can only be used in your Action Phase. During the Battle Phase you can only use COUNTER effects. (Report #23)',
        'Wounded (for example 「Peerless Blade」Corvus Glaive): a Character is wounded when its Power is below its printed Power because of a Power-minus effect, from either player.',
        '「Count Me In」Gamora: the total Power of your Characters in BATTLE must be exactly 6500.',
        '「Soul Resonance」Yondu: a matching Lv gives only 1 extra activation per turn.',
        'QUICK ATTACK (「Guardian of Earth」Ancient One): in your turn, this card is not retreated by BOTH LOSE. ONSLAUGHT (「Genius Burden」Thanos): when its attack hits a weakness, you place 1 more Rush Point card (up to 9).',
        'The Lv of a card in HAND, RETREAT or VOID is its printed Lv.',
        'A Character that "can not attack" or "can not move" also cannot be repositioned before the Battle Phase.',
        '「Guardian of Nine Realms」Odin: you draw the extra card only when its Power-X brings that Character to 0 and it is retreated.',
        '「Reborn from Hell」Hela: "discarding of effect" means sent to RETREAT from HAND or Deck by an effect. A CALL cost does not count.',
        '"Enters VOID from RETREAT by your effect" (for example 「To The Rescue」Chitauri Flying Chariots): pruned from RETREAT by an effect of that card\'s owner.'] },
      id: { h: 'Ruling: UNIQUE, waktu ACTI, dan kartu SD05 / SD06 / PB02', b: [
        'UNIQUE memeriksa nama kartu lengkap, termasuk judulnya. 「Echo of Fate」Spider-Man dan 「The Web of Destiny」Spider-Man namanya berbeda, jadi keduanya boleh ada di FIELD Anda. Dua kopi kartu yang sama tidak boleh. (Laporan #22)',
        'Efek ACTI hanya bisa dipakai di Action Phase Anda. Saat Battle Phase, hanya efek COUNTER yang bisa dipakai. (Laporan #23)',
        'Wounded (misalnya 「Peerless Blade」Corvus Glaive): Karakter disebut wounded bila Power-nya di bawah Power cetak karena efek pengurang Power, dari pemain mana pun.',
        '「Count Me In」Gamora: total Power Karakter Anda di BATTLE harus tepat 6500.',
        '「Soul Resonance」Yondu: Lv yang sama hanya memberi 1 aktivasi tambahan per giliran.',
        'QUICK ATTACK (「Guardian of Earth」Ancient One): di giliran Anda, kartu ini tidak di-retreat oleh BOTH LOSE. ONSLAUGHT (「Genius Burden」Thanos): bila serangannya mengenai weakness, Anda menaruh 1 kartu Rush Point lagi (maksimal 9).',
        'Lv kartu di HAND, RETREAT, atau VOID adalah Lv cetaknya.',
        'Karakter yang "can not attack" atau "can not move" juga tidak bisa dipindah posisinya sebelum Battle Phase.',
        '「Guardian of Nine Realms」Odin: kartu tambahan hanya didapat bila Power-X membuat Karakter itu menjadi 0 dan ter-retreat.',
        '「Reborn from Hell」Hela: "discarding of effect" artinya masuk RETREAT dari HAND atau Deck karena efek. Biaya CALL tidak dihitung.',
        '"Enters VOID from RETREAT by your effect" (misalnya 「To The Rescue」Chitauri Flying Chariots): di-prune dari RETREAT oleh efek milik pemilik kartu itu.'] }
    },
    {
      d: '2026-11-16', t: 'improve', v: 'o2.25',
      en: { h: 'See attached cards at a glance, and who owns a borrowed card', b: [
        'Tap a Character on the FIELD to see its attached cards as small pictures. Tap one to read its text, then tap "Attached to …" to go back. No need to search the Play-by-play.',
        'A card that sits on the side of the player who does not own it (for example 「Spider-Archenemy」Green Goblin after it moves to the opponent\'s BASE) gets a teal frame and a ⇄ YOURS / OPP\'S label. Its card details show the owner and who controls it.'] },
      id: { h: 'Lihat kartu ter-attach sekilas, dan pemilik kartu yang "dipinjam"', b: [
        'Ketuk Karakter di FIELD untuk melihat kartu yang ter-attach sebagai gambar kecil. Ketuk salah satunya untuk membaca teksnya, lalu ketuk "Ter-attach pada …" untuk kembali. Tidak perlu mencari di Play-by-play.',
        'Kartu yang berada di sisi pemain yang bukan pemiliknya (misalnya 「Spider-Archenemy」Green Goblin setelah pindah ke BASE lawan) diberi bingkai hijau-biru dan label ⇄ MILIKMU / MILIK LAWAN. Detail kartunya menampilkan pemilik dan pengendalinya.'] }
    },
    {
      d: '2026-11-15', t: 'improve', v: 'o2.24', reports: [24],
      en: { h: 'Clearer choices for effects with a discard cost', b: [
        'Effects such as 「Blessing of Einherjar」New Valkyrie now ask for the card to discard first, then the target, in the same order as the card text.',
        'Every card in a choice window shows where it is: HAND, BATTLE, BASE, RETREAT or VOID.'] },
      id: { h: 'Pilihan lebih jelas untuk efek dengan biaya buang kartu', b: [
        'Efek seperti 「Blessing of Einherjar」New Valkyrie kini menanyakan kartu yang dibuang dulu, baru targetnya, sesuai urutan teks kartu.',
        'Setiap kartu di jendela pilihan menampilkan lokasinya: HAND, BATTLE, BASE, RETREAT, atau VOID.'] }
    },
    {
      d: '2026-11-14', t: 'fix', v: 'o2.23', reports: [18, 19, 20, 21],
      en: { h: 'Fixes from your reports: Thor, UNIQUE and new attack targets', b: [
        '「Thunder Speed」Thor (BP01-011): its first attack can hit a Weakness again. Only the second attack is limited to Characters.',
        'UNIQUE: a second copy can no longer join the FIELD by being attached from HAND, RETREAT or VOID, or by moving out from under a Character (for example 「Symbiotic Suit」Spider-Man).',
        'When a COUNTER CALL removes your Attack Target, the game now shows a button for each new target. You can still tap the target on the board.'] },
      id: { h: 'Perbaikan dari laporan Anda: Thor, UNIQUE, dan target serangan baru', b: [
        '「Thunder Speed」Thor (BP01-011): serangan pertamanya kembali bisa mengenai Weakness. Hanya serangan kedua yang dibatasi ke Karakter.',
        'UNIQUE: kopi kedua tidak bisa lagi masuk FIELD dengan dipasang dari HAND, RETREAT, atau VOID, atau dengan keluar dari bawah Karakter (misalnya 「Symbiotic Suit」Spider-Man).',
        'Saat COUNTER CALL membuat target serangan Anda hilang, permainan kini menampilkan tombol untuk tiap target baru. Mengetuk target di papan tetap bisa.'] }
    },
    {
      d: '2026-11-14', t: 'patch', v: 'o2.22',
      en: { h: 'PB02 now uses the official English card text', b: [
        'All 21 PB02 cards use their official English names and text, e.g. 「Rooted Revival」Groot and 「Sweet and Gentle」Chewie.',
        'Ronan (PB02-014), High Evolutionary (PB02-015) and Adam Warlock (PB02-020) now have the official trait 【The Cabal】, so SD06 effects that look for 【The Cabal】 also count them.',
        'Rush Point cards SD05-019 and SD06-019 are now on the official English card list.'] },
      id: { h: 'PB02 kini memakai teks kartu Inggris resmi', b: [
        'Ke-21 kartu PB02 memakai nama dan teks Inggris resmi, misalnya 「Rooted Revival」Groot dan 「Sweet and Gentle」Chewie.',
        'Ronan (PB02-014), High Evolutionary (PB02-015), dan Adam Warlock (PB02-020) kini memiliki trait resmi 【The Cabal】, jadi efek SD06 yang mencari 【The Cabal】 juga menghitung kartu-kartu ini.',
        'Kartu Rush Point SD05-019 dan SD06-019 kini ada di daftar kartu Inggris resmi.'] }
    },
    {
      d: '2026-11-14', t: 'news',
      en: { h: 'Beta extended to 22 November · Ranked Season 0 starts 23 November', b: [
        'The open beta now runs until 22 November 2026.',
        'Ranked Season 0: 23 November – 31 December 2026. Only Find a match games count.',
        'Season 1 starts on 1 January 2027. Its length will be announced once the 2027 set release date is known.'] },
      id: { h: 'Beta diperpanjang sampai 22 November · Ranked Season 0 mulai 23 November', b: [
        'Open beta kini berlangsung sampai 22 November 2026.',
        'Ranked Season 0: 23 November – 31 Desember 2026. Hanya pertandingan Cari lawan yang dihitung.',
        'Season 1 dimulai 1 Januari 2027. Lamanya diumumkan setelah tanggal rilis set 2027 diketahui.'] }
    },
    {
      d: '2026-11-14', t: 'improve', v: 'o2.20',
      en: { h: 'New phone layout, closer to the tabletop flow', b: [
        'Your BASE is now its own row of cards between your FIELD and HAND.',
        'Pay a CALL cost by tapping cards on the board, then tap the glowing area. No more bottom panel covering your cards.',
        'Attack targets are tapped on the board. Counter choices open in a small panel in the middle.',
        'Tap a card to see it full size with its effect text.',
        'The right side now has only Undo and More (log, sound, hints, menu).'] },
      id: { h: 'Tampilan HP baru, lebih dekat dengan alur bermain di meja', b: [
        'BASE Anda kini menjadi baris kartu sendiri di antara FIELD dan HAND.',
        'Bayar biaya CALL dengan mengetuk kartu di papan, lalu ketuk area yang menyala. Tidak ada lagi panel bawah yang menutupi kartu.',
        'Target serangan diketuk di papan. Pilihan Counter muncul di panel kecil di tengah.',
        'Ketuk kartu untuk melihatnya dalam ukuran penuh beserta teks efeknya.',
        'Sisi kanan kini hanya Undo dan More (log, suara, petunjuk, menu).'] }
    },
    {
      d: '2026-11-14', t: 'improve', v: 'o2.18', reports: [15, 17],
      en: { h: 'Stronger Expert bot with tournament-winning decks', b: [
        'Expert now also weighs your counterattack on the next turn.',
        'Unless you pick its deck, Expert plays one of 9 decks that won 1st place at recent tournaments.',
        'When the cost of a CALL is paid, tapping a cost card in BATTLE places the new card in that area.'] },
      id: { h: 'Bot Expert lebih kuat dengan deck juara turnamen', b: [
        'Expert kini juga menimbang serangan balik Anda di giliran berikutnya.',
        'Kecuali Anda memilihkan deck-nya, Expert memakai salah satu dari 9 deck juara 1 turnamen terbaru.',
        'Saat biaya CALL sudah pas, mengetuk kartu biaya di BATTLE menaruh kartu baru di area itu.'] }
    },
    {
      d: '2026-11-13', t: 'improve', v: 'o2.16',
      en: { h: 'Menu tabs, Ranked in Indonesian', b: [
        'Play, Ranked, History and Tools tabs switch in place, without going back to a menu.',
        'Ranked texts are fully translated into Indonesian.'] },
      id: { h: 'Tab menu, Ranked berbahasa Indonesia', b: [
        'Tab Play, Ranked, History, dan Tools berpindah di tempat, tanpa kembali ke menu.',
        'Teks Ranked kini sepenuhnya berbahasa Indonesia.'] }
    },
    {
      d: '2026-11-13', t: 'fix', v: 'o2.14', reports: [6, 9, 12],
      en: { h: 'Card rule fixes from your reports', b: [
        '「Pym Arrow」Hawkeye (BP01-099): its effect now resolves only once per card, even if two Lv4+ Characters enter together.',
        '「Spider-Archenemy」Mr. Negative (SP01-061): cards flipped by its effect may take a BATTLE-BASE MOVE the same turn.',
        'When an Activated Effect cannot be used, the game now tells you why (condition, cost, or once per turn).',
        'Online games use the same rules as offline games again.'] },
      id: { h: 'Perbaikan aturan kartu dari laporan Anda', b: [
        '「Pym Arrow」Hawkeye (BP01-099): efeknya kini hanya terselesaikan sekali per kartu, walau dua karakter Lv4+ masuk bersamaan.',
        '「Spider-Archenemy」Mr. Negative (SP01-061): kartu yang dibalik efeknya boleh BATTLE-BASE MOVE di turn yang sama.',
        'Saat efek ACTI tidak bisa dipakai, permainan kini menjelaskan sebabnya (syarat, biaya, atau sekali per turn).',
        'Pertandingan online kembali memakai aturan yang sama dengan offline.'] }
    },
    {
      d: '2026-11-13', t: 'improve', v: 'o2.14', reports: [2, 3, 4, 5, 7, 8, 10],
      en: { h: 'Faster battles and clearer choices', b: [
        'Bigger BASE on desktop.',
        'The next attacker is picked for you (FRONT, then WING, then BACK); tap a target to attack.',
        'Pass and End are blue, actions are gold.',
        'Hints can be turned off. Activated Effects can be cancelled before they resolve (offline games).',
        'Effect choices show the card text (for example 「Knull」).',
        'New bot level: Expert.'] },
      id: { h: 'Battle lebih cepat dan pilihan lebih jelas', b: [
        'BASE lebih besar di desktop.',
        'Penyerang berikutnya dipilih otomatis (FRONT, lalu WING, lalu BACK); ketuk target untuk menyerang.',
        'Pass dan End berwarna biru, aksi berwarna emas.',
        'Petunjuk bisa dimatikan. Efek ACTI bisa dibatalkan sebelum terselesaikan (permainan offline).',
        'Pilihan efek menampilkan teks kartu (misalnya 「Knull」).',
        'Level bot baru: Expert.'] }
    }
  ];
  const TYPES = {
    fix: ['FIXED', 'DIPERBAIKI'], improve: ['IMPROVED', 'DIPERBARUI'], patch: ['PATCH', 'PATCH'],
    rules: ['RULES', 'ATURAN'], ban: ['BAN / REGULATION', 'BAN / REGULASI'], news: ['NEWS', 'INFO']
  };
  const API = { list: UPDATES, TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.MHRSimUpdates = API;
})(typeof window !== 'undefined' ? window : this);
