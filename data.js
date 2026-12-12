/* ===================================================================
   MHR DECK LAB — DATA KOMUNITAS
   ===================================================================
   Berkas ini berisi data yang Anda kelola sendiri: daftar deck komunitas,
   hasil Top-N turnamen resmi (v6.26), dan jadwal main mingguan LGS.

   PENTING: berkas ini TIDAK ikut diganti saat index.html diperbarui.
   Jadi deck dan jadwal yang Anda tambahkan di sini aman, tidak akan hilang
   walau index.html diunggah ulang dengan versi baru.
   =================================================================== */

/* ========== DECK KOMUNITAS ==========
   Tambah deck baru dengan menyisipkan satu entri di dalam daftar:
     { nm:'Nama Deck', cr:'Nama Pembuat',
       ds:'',
       cd:'1.<kode dari tombol Salin link deck>' },
   Kode bisa dibuat lewat mode admin: buka situs dengan ?admin=1,
   lalu masuk ke tab Deck Komunitas.
   Hapus deck: hapus tiga baris entrinya. Ubah urutan: pindahkan entrinya. */
window.DECK_KOMUNITAS = [
  { nm:'Merah - Hijau', cr:'Fadhel',
    ds:'',
    cd:'1.TWVyYWggLSBIaWphdQ.A0023A0222A0113A0272A0012A0033A1003A1063A0973A0993A1073A1083H0033H0103A0933A0943H0013H0022' },
  { nm:'Merah - Biru', cr:'Fadhel',
    ds:'',
    cd:'1.TWVyYWggLSBCaXJ1.A0023A0053A0223A0833A0632A0663A0903E0161A0113A0773G0063A0643A0273G0043A0671A0291A0153A0013G0011A0131A0611' },
  { nm:'Biru - Hijau', cr:'Fadhel',
    ds:'',
    cd:'1.QmlydSAtIEhpamF1.A0773A0833A0632A0622A0663G0012G0043A1003A1063B0063A0973A0993A1073A1083H0103A0942H0013H0023' },
  { nm:'Merah - Kuning', cr:'Katalio',
    ds:'',
    cd:'1.TWVyYWggLSBLdW5pbmc.A0081A0232A0023A0263A0142A0013A0153A0343A0543F0053F0082F0093F0103A0423A0433F0043A0372A0313A0462' },
  { nm:'Merah - Biru', cr:'China',
    ds:'',
    cd:'1.TWVyYWggLSBCaXJ1.A0013A0023A0231A0643A0663A0611A0773A0833G0012G0062G0043A0671A0903A0153A0273A0291A0223A0741G0023G0113A0632' },      
  { nm:'Merah - Hijau', cr:'China',
    ds:'',
    cd:'1.TWVyYWggLSBIaWphdQ.A0113A0222A0272A0023A0012A0943A0993A1083H0023A1003A1073H0103H0123H0013A1063A0973A0911A0032A0932' },
  { nm:'Biru - Kuning', cr:'Fadhel',
    ds:'',
    cd:'1.QmlydSAtIEt1bmluZw.F0032F0043F0123F0132A0612G0012A0643A0663A0332G0062A0622A0773G0022G0043A0702A0833A0632A0903G0113A0741A0721A0671' },
  { nm:'Merah - Hijau', cr:'@deteprtm',
    ds:'',
    cd:'1.TWVyYWggLSBIaWphdQ.A0023A0033A0933A0943A0973A1083A1063E0162H0093H0103H0123A1073A1003A0992A0282B0062H0022A0922A0131H0011' },
  { nm:'Biru - Hijau', cr:'@deteprtm',
    ds:'',
    cd:'1.QmlydSAtIEhpamF1.A0773G0143A0622A0663G0012A1073G0043A0632A1003A1063B0063A0973A0993A1083H0103A0942H0013H0023' },
  { nm:'Budget SD Hijau - Biru', cr:'@deteprtm',
    ds:'',
    cd:'1.QnVkZ2V0IFNEIEhpamF1IC0gQmlydQ.G0011G0022G0043G0063G0083G0113G0143G0153G0163G0173H0011H0022H0032H0053H0073H0103H0113H0173H0183' },
  { nm:'Budget SD Kuning - Biru', cr:'@deteprtm',
    ds:'',
    cd:'1.QnVkZ2V0IFNEIEt1bmluZyAtIEhpamF1.G0011G0022G0043G0063G0083G0102G0113G0123G0143G0153G0173G0163F0133F0123F0143F0173F0043F0032F0161' },
  { nm:'Merah Kuning - Ultron', cr:'China',
    ds:'',
    cd:'1.TWVyYWggS3VuaW5nIC0gVWx0cm9uIChDaGluYSk.A0142A0263A0233A0343A0372A0403A0432A0523A0533A0572F0012F0053F0083F0092F0062A0112A0072A0313A0203A0542' },
  { nm:'Merah Biru - F4', cr:'China',
    ds:'',
    cd:'1.TWVyYWggQmlydSAtIEY0IChDaGluYSk.A0723A0733A0743A0753G0143G0043G0063G0113G0163G0012E0153E0163E0183A0213A0273A0022A0221E0053' },
  { nm:'Biru Hijau - BBM', cr:'China',
    ds:'',
    cd:'1.QmlydSBIaWphdSAtIEJCTSAoQ2hpbmEp.A0773A0833G0172A0952A0963A0982A0992A1043A1072A1063A1082A1183A1192G0012G0063G0023H0023H0072H0093H0102' },
  { nm:'Biru Hijau - Loki', cr:'China',
    ds:'',
    cd:'1.QmlydSBIaWphdSAtIExva2kgKENoaW5hKQ.G0012G0063H0012H0023H0073H0093H0183H0163A1103A1063A1002A0992A0942A0773A0763A0703A0633A0972A0962' },
  { nm:'Merah Hijau - Thunder Ally', cr:'China',
    ds:'',
    cd:'1.TWVyYWggSGlqYXUgLSBUaHVuZGVyIEFsbHkgKENoaW5hKQ.A0032A0203A0933A1082A1183E0053E0183E0163E0043E0073A0193A0213A0273H0103H0093H0023A0992A1002' },
  { nm:'Biru Hijau - BBM Control', cr:'China',
    ds:'',
    cd:'1.QmlydSBIaWphdSAtIEJCTSBDb250cm9sIChDaGluYSk.A0972A0983A0993A1032A1043A1063A1073A1141A1162A1182H0022H0062H0072H0093H0122A0941A0951G0052G0182G0013A0903A0773' },
  { nm:'Merah Biru - Aggro', cr:'China',
    ds:'',
    cd:'1.TWVyYWggQmlydSAtIEFnZ3JvIChDaGluYSk.A0643A0773G0013G0043A0833G0163G0183G0063G0133G0083G0113A0023A0113A0263A0013A0052A0663' },
  { nm:'Ultron', cr:'Rob',
    ds:'Personal Grudge Hulk bisa tukar Ultron Army, Pulse Uninstall War Machine, Disintegration Vision',
    cd:'1.VWx0cm9u.A0012A0313A0343A0023A0072A0142A0203A0221A0232A0263A0352A0372A0403A0423A0432A0492A0522A0542F0043F0053F0132' },
];

/* ========== TOURNAMENTS — DEPRECATED sejak v6.65 ==========
   v6.26–v6.64: hasil Top-N turnamen resmi ditempel manual di sini
   (window.TOURNAMENTS), tanpa jalur submission publik.

   v6.65 (Fase 4): dipindah ke tabel Supabase public.tournaments, dikelola
   lewat form admin langsung di halaman Tournaments Deck (login akun admin →
   tombol "+ Tambah turnamen" di situ) — tidak perlu lagi edit data.js atau
   push GitHub tiap ada hasil turnamen baru. Lihat tournaments.js
   (window.MHRTournaments) dan mhr_decklab_v665_tournaments.sql di folder
   internal (migrasi ini juga men-seed ulang turnamen 'Multiverse Battle' di
   bawah ke Supabase, jadi datanya tidak hilang).

   window.TOURNAMENTS TIDAK dibaca lagi oleh index.html — blok di bawah
   cuma arsip/referensi, sengaja tidak dihapus supaya riwayat kode deck-nya
   tetap ada kalau suatu saat dibutuhkan.

window.TOURNAMENTS = [
  {
    nama: 'Multiverse Battle',
    tanggal: '30 Agustus 2026',
    lokasi: 'Gramedia Matraman, Jakarta',
    penyelenggara: 'Marvel Hero Rush Indonesia',
    sumber: 'https://www.instagram.com/marvelherorush.id/',
    top: [
      { pk:'Juara 1', nm:'Merah - Hijau', cr:'', ds:'',
        cd:'1.TWVyYWggLSBIaWphdQ.A0221A0022A0052A0113A0271A0941A0293A0131A0011A0151A1002A1041A1063A0973A0993A1073A1081H0013H0032H0093H0103H0123A0931H0023' },
      { pk:'Juara 2', nm:'Kuning - Biru', cr:'', ds:'',
        cd:'1.S3VuaW5nIC0gQmlydQ.F0133F0043F0123A0332F0032G0012A0671A0701A0773A0833A0902G0022G0043G0113G0133A0622A0632A0643A0663G0062A0612' },
      { pk:'Semifinalis', nm:'Merah - Biru', cr:'', ds:'',
        cd:'1.TWVyYWggLSBCaXJ1.A0081A0223A0232A0023A0113G0012E0062A0013A0152A0672A0773A0833G0043G0113G0133A0621A0632A0643A0663G0061A0612' },
      { pk:'Semifinalis', nm:'Merah - Hijau', cr:'', ds:'',
        cd:'1.TWVyYWggLSBIaWphdQ.A0222A0232A0023A0113A0012H0013A0032A0151E0021A1003A1063H0022B0061A0973A0992A1071A1083H0092H0103H0123A0933A0942' },
    ]
  },
];
*/

/* ========== DAFTAR SET / PRODUK (v6.64) ==========
   Dipakai halaman Set (#set dan #set/<kode>). Urutan di sini = urutan tampil.
     kode      : awalan nomor kartu (SP01, BP01, SD05, ...). Kartu di cards.js
                 (atau spoilers.js) yang nomornya diawali kode ini masuk ke set ini.
     nama      : nama resmi produk (kosongkan kalau belum ada nama resmi)
     tipe      : 'Starter Deck' | 'Expansion Pack' | 'Other'
     status    : 'rilis' (kartu di cards.js) | 'spoiler' (kartu di spoilers.js, belum rilis)
     rilis     : opsional { id:'YYYY-MM-DD', cn:'YYYY-MM-DD' } — tanggal rilis Indonesia / China
                 (v7.02) set 'rilis' yang rilis.id-nya belum lewat = PRE-RELEASE: kartunya
                 sudah di Kartu & Deck Builder, tampil di "Coming soon to Indonesia", dan
                 belum legal di Events (setBelumRilis() di index.html) sampai tanggal itu.
                 (v8.41) rilis.id:'TBA' = belum rilis di Indonesia dan tanggalnya belum diumumkan:
                 diperlakukan sama seperti PRE-RELEASE (belum legal di Events, tidak masuk api/v1).
                 (v6.93) set 'spoiler' yang tanggal cn-nya sudah lewat otomatis tampil
                 "Released in China" di halaman Set; tetap bertag SPOILER + fan translation
                 sampai status-nya diubah ke 'rilis' (kartu dipindah ke cards.js).
     namaSementara : dipakai selama nama resmi belum ada (tampil dengan catatan "nama sementara")
     deskripsi : opsional, 1-2 kalimat isi produk
     berita    : opsional, slug artikel Berita terkait
   Nama resmi diambil dari halaman produk marvelherorush.com (September 2026). */
window.SETS = [
  { kode:'PB03', nama:'', namaSementara:'Promo Pack', tipe:'Other', status:'rilis', rilis:{ id:'TBA' },
    deskripsi:'Chinese promo pack (推广包 PB03), 1 card per pack, 14 PR cards. Not yet released in Indonesia. All text is an unofficial translation of the Chinese card list; images are from the Chinese poster.' },
  { kode:'EB02', nama:'', namaSementara:'Event Pack', tipe:'Other', status:'rilis', rilis:{ id:'TBA' },
    deskripsi:'Chinese event pack (赛事包 EB02), 1 card per pack, 6 ER cards: Black Widow, Spider-Man, Winter Soldier, Mighty Thor, Sentry and Bruce Banner. Not yet released in Indonesia. All text is an unofficial translation of the Chinese card list.' },
  { kode:'BP02', nama:'Doomsday', tipe:'Expansion Pack', status:'rilis', rilis:{ id:'2026-12-16' },
    deskripsi:'Second expansion pack. Indonesian release on 16 December 2026. Cards already published by MHR Indonesia show the official Indonesian card text and images; the other cards are added as they are published and still use the official English text where available (Indonesian text is an unofficial translation) or an unofficial translation of the Chinese spoilers.' },
  { kode:'CB01', nama:'Destined Convergence', tipe:'Other', status:'rilis', rilis:{ id:'2026-11-23' },
    deskripsi:'Spider-Man collector box. 7 CR cards (Symbiotic Suit Spider-Man, Amazing Spider-Man, Spider-Man Noir, Kingpin, Venom, Green Goblin, Mary Jane Watson), each also in a serial-numbered 001/199 version. Official Indonesian and English text.' },
  { kode:'SD05', nama:'', namaSementara:'SOUL', tipe:'Starter Deck', status:'rilis', rilis:{ id:'2026-11-14', cn:'2026-10-16' },
    deskripsi:'Orange starter deck, released in China on 16 Oct 2026; official Indonesian release on 14 Nov 2026. 18 cards, with Odin in UR, MR and SEC versions: Asgard (Odin, Hela, Heimdall, Sif, Valkyrie), Kamar-Taj (Ancient One, Wong, Doctor Strange) and Captain Marvel.',
    berita:'sd05-sd06-pb02-indonesia-release' },
  { kode:'SD06', nama:'', namaSementara:'POWER', tipe:'Starter Deck', status:'rilis', rilis:{ id:'2026-11-14', cn:'2026-10-16' },
    deskripsi:'Purple starter deck, released in China on 16 Oct 2026; official Indonesian release on 14 Nov 2026. 18 cards, with Thanos in UR, MR and SEC versions: Thanos, the Black Order and The Cabal cards.',
    berita:'sd05-sd06-pb02-indonesia-release' },
  { kode:'PB02', nama:'', namaSementara:'Promo Pack', tipe:'Other', status:'rilis', rilis:{ id:'2026-11-14', cn:'2026-10-16' },
    deskripsi:'Promo pack, not sold separately: it only comes with a purchase of SD05 or SD06. Released in China on 16 Oct 2026; in Indonesia from 14 Nov 2026. 21 PR cards (10 Orange, 10 Purple, 1 Yellow).',
    berita:'sd05-sd06-pb02-indonesia-release' },
  { kode:'SP01', nama:'Era of Spiders', tipe:'Expansion Pack', status:'rilis',
    berita:'sp01-teks-resmi-bahasa-indonesia' },
  { kode:'EB01', nama:'Event Pack', tipe:'Other', status:'rilis' },
  { kode:'TB03', nama:'', namaSementara:'Treasure Booster', tipe:'Other', status:'rilis',
    deskripsi:'Promo card from Singapore Comic Con: Chaos Revival Scarlet Witch (TB03-011, TR). Official English text; the Indonesian text is an unofficial translation.' },
  { kode:'TB02', nama:'', namaSementara:'Treasure Booster', tipe:'Other', status:'rilis',
    deskripsi:'Doctor Doom promo cards (TR): Path to Revenge, Path to Repentance and Path to Salvation. TB02-001 and TB02-003 have official English text (Indonesian unofficial); TB02-002 has official Indonesian text (English unofficial).' },
  { kode:'TB01', nama:'Treasure Booster', tipe:'Other', status:'rilis' },
  { kode:'PB01', nama:'Promotion Pack', tipe:'Other', status:'rilis',
    deskripsi:'Combines PB01-A and PB01-B.' },
  { kode:'BP01', nama:'The Avengers', tipe:'Expansion Pack', status:'rilis' },
  { kode:'SD01', nama:'REALITY', tipe:'Starter Deck', status:'rilis' },
  { kode:'SD02', nama:'MIND', tipe:'Starter Deck', status:'rilis' },
  { kode:'SD03', nama:'SPACE', tipe:'Starter Deck', status:'rilis' },
  { kode:'SD04', nama:'TIME', tipe:'Starter Deck', status:'rilis' },
];

/* ========== JADWAL RILIS (v6.63) ==========
   Dipakai kotak "Rilis berikutnya" + hitung mundur di halaman Beranda.
   Yang tampil cuma SATU: rilis terdekat yang tanggalnya belum lewat —
   jadi rilis lama boleh dibiarkan, otomatis tidak tampil lagi.
     nama    : nama produk
     tanggal : 'YYYY-MM-DD' (dihitung dari jam 00.00 WIB, kecuali diisi zona)
     wilayah : opsional, mis. 'China', 'Indonesia'
     berita  : opsional, slug artikel Berita (tombol "Lihat detail" membuka artikel itu)
     link    : opsional, dipakai kalau berita kosong (https://...)
     zona    : opsional, mis. '+08:00' untuk jam China
   Kosongkan daftarnya ([]) untuk menyembunyikan kotak ini. */
window.RILIS = [
  { nama:'SP01 Era of Spiders', tanggal:'2026-10-03',
    wilayah:'Indonesia', berita:'sp01-teks-resmi-bahasa-indonesia' },
  { nama:'SD05 & SD06 Starter Deck + PB02 (Orange & Purple)', tanggal:'2026-10-16',
    wilayah:'China', zona:'+08:00', berita:'preview-sd05-sd06-pb02-orange-purple' },
  { nama:'SD05 & SD06 Starter Deck + PB02 (Orange & Purple)', tanggal:'2026-11-14',
    wilayah:'Indonesia', berita:'sd05-sd06-pb02-indonesia-release' },
  { nama:'BP02 Doomsday', tanggal:'2026-12-16', wilayah:'Indonesia', link:'#set/BP02' },
];

/* ========== DUKUNGAN SUKARELA ==========
   Tombol "☕ Dukung" di header dan tautan di footer hanya muncul kalau bagian
   ini ada dan minimal satu metode terisi di `metode`. Untuk mematikannya
   sementara, cukup beri // di depan tiap barisnya.

   nama       : nama pemilik rekening/akun, tampil sebagai "a.n. <nama>".
   metode     : daftar metode pembayaran, tiap metode = { jenis, label, nomor }
                untuk rekening/e-wallet (nomor bisa disalin lewat tombol "Copy"),
                atau { jenis, label, url } untuk link eksternal seperti Ko-fi
                (tampil sebagai tombol "Open" yang membuka tab baru — lihat
                renderDukungPage() di index.html). jenis dipakai untuk memilih
                ikon (lihat DUKUNG_ICON di index.html); boleh tambah/kurangi
                metode kapan saja.
   emailSaran : alamat email tujuan tombol "Kirim saran/komentar" di halaman Dukung.
   teks       : kalimat yang tampil di footer & sebagai subjudul halaman Dukung —
                silakan diubah kapan saja. en = English (dipakai duluan, situs kini
                satu bahasa), id = Bahasa Indonesia (cadangan kalau en kosong). */
window.DUKUNG = {
  nama: 'Data',
  metode: [
    { jenis: 'gopay', label: 'GoPay', nomor: '081384279992' },
    { jenis: 'kofi',  label: 'Ko-fi', url: 'https://ko-fi.com/data2712' },
    { jenis: 'saweria', label: 'Saweria', url: 'https://saweria.co/deteprtm' },   // 13 Nov 2026
  ],
  emailSaran: 'dataanggi2712@yahoo.co.id',
  teks: {
    id: 'MHR Deck Lab dibuat dan dirawat sendiri untuk teman - teman komunitas Marvel Hero Rush, ' +
        'Dukungan sukarela kamu akan dipakai untuk biaya domain, hosting dan fitur lainnya.',
    en: 'MHR Deck Lab is built and maintained for the community, ' +
        'your voluntary support will go toward developing the next features.'
  }
};

/* ========== JADWAL TURNAMEN LGS ==========
   h  = hari: 1 Senin, 2 Selasa, 3 Rabu, 4 Kamis, 5 Jumat, 6 Sabtu, 7 Minggu
   w  = jam main. Tulis jamnya saja seperti biasa ('19:30 - Close') —
        zona waktu TIDAK perlu diketik di sini, aplikasi menyisipkannya sendiri
        dari field tz, jadi tampil menjadi '19:30 WIB - Close'.
   kota = kota tempat toko berada. Ini yang dipakai untuk lencana kota dan
        untuk baris filter di atas jadwal (filter otomatis muncul kalau kotanya
        lebih dari satu).
   tz = zona waktu kota tersebut: 'WIB' (UTC+7, Sumatera–Jawa–Kalbar/Kalteng),
        'WITA' (UTC+8, Bali–NTB–NTT–Kalsel/Kaltim/Kaltara–Sulawesi),
        'WIT' (UTC+9, Maluku–Papua).
   Satu toko boleh punya beberapa jadwal — tambahkan objek lain di dalam jd.
   n  = catatan opsional untuk satu jadwal (dalam bahasa Inggris, tampil sebagai
        lencana kecil), mis. n:'Starter deck only' kalau sesi itu khusus starter deck.
   Field hp (nomor WhatsApp toko), wa (link grup WhatsApp) dan ig (username
   Instagram toko, tanpa @ dan tanpa URL, mis. ig:'onictcg') opsional —
   tombol WhatsApp otomatis tidak tampil kalau dikosongkan. Khusus tombol Instagram
   SELALU tampil: kalau ig kosong, tombolnya membuka pencarian Google
   "<nama toko> <kota> instagram" (jadi toko baru langsung punya tombol).
   Nomor hp tanpa tanda + dan tanpa spasi, contoh: 6281234567890 */
window.LGS_UPDATE = '10 November 2026';
window.LGS = [
  /* ---------- JAKARTA ---------- */
  { nm:'Ogre Gandaria Neverland', kota:'Jakarta', tz:'WIB',
    ig:'ogre.neverland',
    map:'https://maps.app.goo.gl/7wAqGnKSyeECnt8C6',
    jd:[ {h:1, w:'19:00 - Close'}, {h:5, w:'19:00 - Close'} ] },
  { nm:'Global Hobiz Store', kota:'Jakarta', tz:'WIB',
    ig:'global_hobiz_store',
    map:'https://maps.app.goo.gl/8BQJ1EZJQXPyrMqh8',
    jd:[ {h:3, w:'19:30 - Close'}, {h:6, w:'13:00 - Close'} ] },
  { nm:'TwoStompas', kota:'Jakarta', tz:'WIB',
    ig:'twostompas',
    map:'https://maps.app.goo.gl/ss2chXHcrwmUJAnF9',
    jd:[ {h:4, w:'19:00 - Close'}, {h:6, w:'15:00 - Close'} ] },
  { nm:'ONIC TCG Viridian Vault', kota:'Jakarta', tz:'WIB',
    ig:'onictcg',
    map:'https://maps.app.goo.gl/yLw8FSPnj6wMfDGTA',
    jd:[ {h:7, w:'15:00 - Close'} ] },
  { nm:'Sultan Pokebab', kota:'Jakarta', tz:'WIB',
    ig:'sultanpokebab_',
    map:'https://maps.app.goo.gl/A9TFGEr9SEhDYsmAA',
    jd:[ {h:5, w:'19:30 - Close'} ] },
  { nm:'Goblin Hut Tabletop', kota:'Jakarta', tz:'WIB',
    ig:'goblinhut.tabletop',
    map:'https://maps.app.goo.gl/7MMJ5JAC6KytxzyR7',
    jd:[ {h:3, w:'19:30 - Close'} ] },
  { nm:'Midgard Games', kota:'Jakarta', tz:'WIB',
    ig:'midgardgames.id',
    map:'https://maps.app.goo.gl/4qaneKPyEekasNRc7',
    jd:[ {h:4, w:'19:00 - Close'} ] },
  { nm:'Ogre Kelapa Gading', kota:'Jakarta', tz:'WIB',
    ig:'ogrekelapagading',
    map:'https://maps.app.goo.gl/yxaXVjzpZtRxx3oW6',
    jd:[ {h:2, w:'19:30 - Close'} ] },
  { nm:'Littleroot Town', kota:'Jakarta', tz:'WIB',
    ig:'littleroottown.id',
    map:'https://share.google/C5ByTWR35QvLQHcBM',
    jd:[ {h:2, w:'19:00 - Close'} ] },

   /* ---------- BEKASI ---------- */
  { nm:'Royal Knight Bekasi', kota:'Bekasi', tz:'WIB',
    ig:'royalknightbekasi',
    map:'https://maps.app.goo.gl/py2NMFJ678jVDMxc9',
    jd:[ {h:3, w:'19:30 - Close'} ] },
  { nm:'Papa Roger', kota:'Bekasi', tz:'WIB',
    ig:'paparogercard',
    map:'https://maps.app.goo.gl/XmiEfHf9U5w5VBuw5',
    jd:[ {h:2, w:'19:30 - Close'} ] },
  { nm:'Monopolis', kota:'Bekasi', tz:'WIB',
    ig:'monopolis.bekasi',
    map:'https://maps.app.goo.gl/UKdWFpaSB1seyZgU7',
    jd:[ {h:2, w:'19:00 - Close'} ] },

  /* ---------- TANGERANG ---------- */
  { nm:'Invaders Board Game Station', kota:'Tangerang', tz:'WIB',
    ig:'invadersgs',
    map:'https://maps.app.goo.gl/pWxvL18uXMr5EGBC7',
    jd:[ {h:4, w:'19:00 - Close'} ] },
  { nm:'Alex Hobby Shop', kota:'Tangerang', tz:'WIB',
    ig:'alex_hobby_shop',
    map:'https://maps.app.goo.gl/PLSf5L1EnhnhsGQt8',
    jd:[ {h:5, w:'20:00 - Close'} ] },
  { nm:'Gamba Card Store', kota:'Tangerang', tz:'WIB',
    ig:'gambacardstore',
    map:'https://share.google/aURhCxax8lMfIc7hW',
    jd:[ {h:5, w:'19:00 - Close'}, {h:7, w:'19:00 - Close'} ] },
  { nm:'Hobi.Q', kota:'Tangerang', tz:'WIB',
    ig:'hobi.quarter',
    map:'https://share.google/PWrWDm28sTOzSiNEn',
    jd:[ {h:2, w:'19:30 - Close'}, {h:4, w:'19:30 - Close'} ] },
  { nm:'Gameopoly Board Game Cafe', kota:'Tangerang', tz:'WIB',
    map:'https://maps.app.goo.gl/NQ416aFN7tot1D2J9',
    jd:[ {h:2, w:'19:30 - Close'} ] },

  /* ---------- TANGERANG SELATAN ---------- */
  { nm:'Catnie Hobbies & Games', kota:'Tangerang Selatan', tz:'WIB',
    ig:'catnieshop',
    map:'https://maps.app.goo.gl/MDPiU3MRvqSWybW27',
    jd:[ {h:7, w:'14:00 - Close'} ] },
  { nm:'Draagoons Hobby Shop', kota:'Tangerang Selatan', tz:'WIB',
    ig:'draagoonshobbyshop', hp:'6285899987769',
    map:'https://maps.app.goo.gl/RMWPBowiV2Qg8DXV9',
    jd:[ {h:3, w:'19:30 - Close'}, {h:5, w:'19:30 - Close'}, {h:7, w:'16:00 - Close'} ] },
  { nm:'Meja Main Boardgame', kota:'Tangerang Selatan', tz:'WIB',
    ig:'mejamain',
    map:'https://maps.app.goo.gl/fKxucStFi9jiacvc6?g_st=ic',
    jd:[ {h:5, w:'19:00 - Close'} ] },

  /* ---------- DEPOK ---------- */
  { nm:'Savepoint', kota:'Depok', tz:'WIB',
    ig:'savepointdpk',
    map:'https://maps.app.goo.gl/truvxqDEXS1Wgoo58?g_st=ic',
    jd:[ {h:5, w:'19:30 - Close'}, {h:7, w:'16:00 - Close', n:'Starter deck only'} ] },

  /* ---------- BANDUNG ---------- */
  { nm:'Vega Toys & Hobbies', kota:'Bandung', tz:'WIB',
    ig:'vegatoys',
    map:'https://maps.app.goo.gl/38MA6A2bUwLozKaF6',
    jd:[ {h:2, w:'18:30 - Close'}, {h:4, w:'18:30 - Close'} ] },
  { nm:'Castle Hobby Shop (Pista de Padel)', kota:'Bandung', tz:'WIB',
    ig:'castlehobbyshop',
    map:'https://maps.app.goo.gl/2UEaWH5hX1QibbHa6',
    jd:[ {h:4, w:'19:00 - Close'}, {h:6, w:'19:00 - Close'} ] },
  { nm:'Brotherhood Game Store', kota:'Bandung', tz:'WIB',
    ig:'bgs_bandung62',
    map:'https://maps.app.goo.gl/PjhGFLToUxEP4Hj58',
    jd:[ {h:3, w:'19:00 - Close'} ] },
  { nm:'The Maple', kota:'Bandung', tz:'WIB',
    ig:'maplehobbies',
    map:'https://maps.app.goo.gl/H5rCvcH3hFydCGr26',
    jd:[ {h:6, w:'13:00 - Close'} ] },

  /* ---------- KUNINGAN ---------- */
  { nm:'Arc Entry', kota:'Kuningan', tz:'WIB',
    ig:'arc.entry.kuningan',
    map:'https://maps.app.goo.gl/yo67XvzXbtUywsVZ9',
    jd:[ {h:6, w:'14:00 - Close'} ] },

  /* ---------- CIREBON ---------- */
  { nm:'Hobby Kore', kota:'Cirebon', tz:'WIB',
    ig:'hobbykore.cirebon',
    map:'https://maps.app.goo.gl/QWwEaizPwnYq7Sto6',
    jd:[ {h:6, w:'15:00 - Close'} ] },

   /* ---------- MEDAN ---------- */
  { nm:'Exordium TCG', kota:'Medan', tz:'WIB',
    ig:'exordiumtcg',
    map:'https://maps.app.goo.gl/cm9fCd7vSbVdSzwo9?g_st=ac',
    jd:[ {h:2, w:'19:00 - Close'}, {h:7, w:'14:00 - Close'} ] },

  /* ---------- BATAM ---------- */
  { nm:'Gattchaa One Batam Mall', kota:'Batam', tz:'WIB',
    ig:'gattchaa.hobby.store',
    map:'https://share.google/ufGPacTa06OHPWLfi',
    jd:[ {h:1, w:'19:30 - Close'} ] },
  { nm:'House of Cards', kota:'Batam', tz:'WIB',
    ig:'house.of.cards77',
    map:'https://share.google/D1PSrddxbi4iKLpAY',
    jd:[ {h:3, w:'19:00 - Close'} ] },
  { nm:'Gale Force Games', kota:'Batam', tz:'WIB',
    ig:'galeforce.games',
    map:'https://share.google/aB4TPR379JHjwGvXY',
    jd:[ {h:5, w:'19:00 - Close'}, {h:7, w:'16:00 - Close'} ] },
  { nm:'Gattchaa Mega Mall Batam Center', kota:'Batam', tz:'WIB',
    ig:'gattchaa.hobby.store',
    map:'https://share.google/iUeCNf1jNzVs8x2yo',
    jd:[ {h:6, w:'17:30 - Close'} ] },

  /* ---------- BALI ---------- */
  { nm:'Arnando Garage', kota:'Bali', tz:'WITA',
    ig:'arnando_garage',
    map:'https://maps.app.goo.gl/WhqtYPMQoqB6ZdSt8',
    jd:[ {h:7, w:'18:00 - Close'} ] },

  /* ---------- TANJUNG PINANG ---------- */
  { nm:'Sekte Figure', kota:'Tanjung Pinang', tz:'WIB',
    ig:'sektefigure.id',
    map:'https://maps.app.goo.gl/WKbaPmpWmtRqq1XKA',
    jd:[ {h:5, w:'19:00 - Close'} ] },
];
