# MHR Deck Lab

**Versi saat ini: v8.41** · 12 Desember 2026

Deck builder web untuk **Marvel Hero Rush TCG** — versi Indonesia.
Dibuat karena belum ada deck builder resmi untuk game ini.

🔗 **Live:** https://mhrdecklab.com/ *(domain kustom, aktif sejak 2 September 2026 —
URL GitHub Pages lama `https://data2712-code.github.io/mhr-lab-x7k2m9/` otomatis
redirect ke domain ini, dikonfirmasi)*
📱 **TikTok:** [@deteprtm](https://www.tiktok.com/@deteprtm)

> Fan-made, tidak berafiliasi dengan atau disponsori oleh Marvel maupun penerbit
> Marvel Hero Rush. Seluruh nama kartu, teks efek, dan artwork adalah milik
> pemegang haknya masing-masing. Gambar kartu menggunakan versi ber-watermark SAMPLE.

**Catatan izin (internal, tidak ditampilkan di situs).** Penggunaan gambar kartu
telah mendapat izin **dengan syarat setiap gambar diberi watermark SAMPLE** —
syarat ini wajib dipatuhi untuk semua batch gambar di masa depan, termasuk set baru.
Donasi juga diperbolehkan **sebatas biaya pengembangan** untuk membantu komunitas
menyusun deck dan mempermudah pemain baru. Di luar itu (iklan berbayar, fitur
berlangganan, penjualan gambar) belum tercakup dan perlu izin terpisah.
Simpan bukti tertulis izinnya beserta nama pemberi dan tanggalnya.

---

## Struktur file

```
mhr-lab-x7k2m9/
├── index.html        ← seluruh aplikasi (HTML + CSS + JS)
├── cards.js           ← database 293 kartu (SP01 teks Indonesia resmi sejak v6.60, kecuali SP01-029) — diganti tiap ada set kartu baru
├── data.js             ← deck komunitas, hasil turnamen (sejak v6.26), jadwal LGS, dukungan — diedit sendiri pemilik
├── manifest.json    ← PWA: nama, ikon, warna tema (sejak v6.6)
├── sw.js                 ← PWA: service worker, cache offline (sejak v6.6)
├── icons/               ← ikon PWA berbagai ukuran (sejak v6.6)
├── og-image.jpg      ← gambar preview saat link dibagikan
├── og-faq.jpg · og-errata.jpg ← banner preview link Rules FAQ / Errata (v7.27)
├── og-learn.jpg       ← banner preview link Start Here / learn/ (v8.08)
├── faq/ · errata/     ← halaman statis per poin Rules FAQ (EN & -id) & Errata untuk preview WhatsApp — DIBUAT tools/generate_faq_pages.js, jangan diedit tangan (v7.27)
├── promo-popup.js     ← pop-up iklan carousel kampanye (v6.89; TIDAK dimuat sejak v7.05, disimpan untuk kampanye berikutnya)
├── home-ui.js         ← halaman Beranda (#beranda): perkenalan fitur untuk pengunjung baru, "Welcome back" untuk akun login (v6.63, dirombak v7.16)
├── learn-ui.js        ← halaman Start Here / How to Play (#learn, #learn/<slug>): pelajaran bertahap tanpa login, progres di localStorage, diagram SVG & Walk through one turn (v8.04, v8.05)
├── learn/             ← halaman statis per pelajaran untuk Google & preview link — DIBUAT tools/generate_learn_pages.js, jangan diedit tangan (v8.04)
├── usage.js           ← statistik pemakaian fitur anonim (guest vs login) + laporan "📊 Usage" di 🗼 Control Tower (v7.25; v7.44)
├── binders.js         ← servis Supabase binder kartu 3×3 (v7.06, tanpa DOM)
├── binders-ui.js      ← tab Binders di My Dashboard + halaman publik #binder/<kode> (v7.06)
├── perf.js            ← servis Supabase Performance Analytics: catatan match, archetype, tournament runs, data komunitas (v7.13–v7.15, tanpa DOM)
├── perf-ui.js         ← tab Performance di My Dashboard: catat match, statistik, tren, runs, import Events, share gambar, komunitas, versi deck (v7.13–v7.15)
├── lgs-admin.js       ← jadwal Weekly Rush LGS dari Supabase (tabel lgs_stores) + editor admin di halaman #lgs; data.js = cadangan (v7.31)
├── sim-host.js        ← Battle Sim: penghubung situs ↔ simulator (menu untuk akun login sejak beta O3, iframe, link undangan, laporan Battle Sim untuk 🗼 Control Tower) (v7.29)
├── tower.js           ← 🗼 Control Tower khusus super-admin: Overview, Usage, Battle Sim reports, Binder reports, Verified organizers, Opponent deck list, Admin roles (v7.44)
├── sim/               ← simulator Battle Sim (index.html + 14 skrip) — DIBUAT mhr-simulator\online\site-sim.js, jangan diedit tangan (v7.29)
├── CNAME                 ← domain kustom GitHub Pages, isi: mhrdecklab.com (sejak 2 September 2026)
├── sitemap.xml           ← SEO: sitemap untuk Google Search Console (sejak v6.21)
├── robots.txt            ← SEO: izinkan semua crawler + rujuk ke sitemap.xml (sejak v6.21)
├── images/promo/        ← gambar slide pop-up kampanye (v6.88; sementara)
└── images/ · images/en/  ← gambar kartu, nama = nomor kartu (BP01-001.jpg)
```

**Bahan kerja internal TIDAK disimpan di repo ini** (sejak 24 September 2026).
Repo ini publik dan seluruh isinya ikut ter-publish ke `mhrdecklab.com`, jadi
scan mentah, sumber logo, hasil kerja Claude, dan migrasi SQL disimpan di folder
lokal terpisah di sebelah repo — **jangan dikembalikan ke sini**:

```
Documents\GitHub\mhr-deck-lab-internal\
├── Database Image Kartu\      ← scan kartu mentah (English/ · Indonesia/, termasuk Indonesia\Watermarks Sample\)
├── Icon MHR Deck Lab\         ← sumber logo (termasuk versi Horizontal)
├── Claude outputs\            ← screenshot/berkas kerja sesi Claude
├── mhr_decklab_published_at_migration.sql  ← migrasi Supabase v6.47 (sudah dijalankan)
├── mhr_decklab_v658_hardening.sql          ← pengamanan DB v6.58 (rem login + batas panjang teks)
└── Claude outputs\dari-riwayat-git\        ← skema SQL & catatan lama yang dipulihkan dari riwayat git (v6.58)
```

Situs ini statis (GitHub Pages, di belakang Cloudflare), tapi **sejak v6.30 punya
akun pengguna lewat Supabase** (login, Deck Saya (Akun), galeri komunitas, like/komentar,
koleksi kartu). Deck yang disusun tanpa login tetap tersimpan di browser (localStorage).
Keamanan data akun bergantung pada **Row Level Security (RLS) Supabase** — semua
tabel `public.*` wajib RLS aktif (dicek ulang v6.58).

## Cara update

Repo dikelola lewat **git lokal** di `Documents\GitHub\mhr-lab-x7k2m9` (GitHub Desktop /
Git Bash), bukan lagi upload lewat web.

1. Edit berkas di folder lokal
2. Perbarui bagian **Riwayat Update** di README ini
3. Commit + **Push origin** (GitHub Desktop) — atau `git add -A && git commit -m "..." && git push`
4. Tunggu 1–2 menit sampai GitHub Pages selesai build
5. Cloudflare menyimpan cache sampai ±4 jam — kalau perubahan belum kelihatan,
   dashboard Cloudflare → **Caching → Configuration → Purge Everything**

> Jangan pakai **Add file → Upload files** di web GitHub untuk menghapus/memindah berkas —
> cara itu cuma bisa menambah/menimpa, tidak bisa menghapus.

> **Aturan cache-buster `?v=` (wajib, sejak 20 Oktober 2026):** Cloudflare & browser menyimpan
> berkas JS ±4 jam **per alamat lengkap**, termasuk `?v=`. Jadi:
> 1. **Setiap kali isi berkas JS lokal berubah** — `data.js` (jadwal LGS, deck komunitas, hasil
>    turnamen, SETS), `cards.js`, `spoilers.js`, `events.js`, dll. — angka `?v=` berkas itu di tag
>    `<script>` `index.html` **wajib diganti di commit yang sama**, walau versi situs tidak naik.
>    Cukup tambah akhiran, mis. `data.js?v=7.02` → `data.js?v=7.02-lgs1020` (tanggal/isi singkat).
>    Kalau lupa, pengunjung tetap mendapat isi lama sampai cache kedaluwarsa (±4 jam).
> 2. **Jangan membuka alamat `?v=` yang baru di situs live sebelum GitHub Pages selesai deploy.**
>    Kalau terbuka terlalu cepat, Cloudflare menyimpan isi LAMA di alamat baru itu selama ±4 jam.
>    Cek dulu `index.html` live sudah memuat `?v=` baru (header `last-modified` berubah), baru
>    buka/cek berkas JS-nya.
> 3. Kalau sudah terlanjur: ganti lagi akhiran `?v=` lalu push, atau Purge URL berkas itu di Cloudflare.

> **Aturan migrasi database Supabase — tabel baru wajib `GRANT` (berlaku sejak 30 Oktober 2026):**
> Supabase tidak lagi otomatis memberi akses Data API (supabase-js / PostgREST) ke tabel **baru** di
> schema `public` (email "Final notice: new tables in public need grants from October 30", 20 Okt 2026).
> Tabel yang sudah ada tidak terpengaruh. Jadi setiap migrasi yang membuat tabel baru **wajib**:
> 1. `alter table ... enable row level security;` + policy yang dibutuhkan (seperti biasa).
> 2. Menulis izin secara eksplisit di migrasi yang sama — hanya yang benar-benar dibutuhkan, contoh:
>    ```sql
>    grant select on public.nama_tabel to anon;                                   -- hanya kalau pengunjung tanpa login perlu membaca
>    grant select, insert, update, delete on public.nama_tabel to authenticated;  -- sesuaikan, mis. tanpa update
>    grant select, insert, update, delete on public.nama_tabel to service_role;
>    ```
>    Tabel rahasia (mis. `event_guest_tokens`) justru di-`revoke all ... from public, anon, authenticated`
>    dan hanya disentuh lewat fungsi RPC `security definer`.
> 3. Fungsi RPC baru: `revoke execute ... from public` lalu `grant execute ... to` role yang memang perlu.
> 4. Saat uji lokal, cek dengan `has_table_privilege('anon', 'public.nama_tabel', 'select')` dst. Tanpa
>    `GRANT`, situs akan mendapat error *permission denied* walau RLS-nya benar.
> Migrasi v6.97, v6.98 dan v7.01 sudah mengikuti pola ini (lihat berkas `.sql` di folder internal).

> **Aturan tetap proyek ini — berlaku untuk sesi Claude mana pun, kapan pun:**
> **setiap** perubahan atau pembaruan, sekecil apa pun — baik `index.html`, `cards.js`,
> `data.js` saja, atau cuma teks — **wajib** dicatat sebagai entri baru di § **Riwayat
> Update** di bawah, lengkap dengan tanggal dan apa yang berubah. Ini supaya kalau
> percakapan dipindah ke sesi/obrolan baru (tanpa akses ke riwayat chat sebelumnya),
> Claude di sesi itu tetap bisa membaca **seluruh riwayat perubahan proyek ini cukup
> dari file ini saja**. Jangan pernah melewatkan langkah ini walau perubahannya terasa
> kecil atau "tidak penting dicatat".

### Cara menambah set kartu baru

Sejak v5.2 data kartu ada di `cards.js`, terpisah dari aplikasi. Untuk menambah set:
ganti `cards.js` saja — `index.html` tidak perlu disentuh. Format tiap entri
dijelaskan di komentar kepala berkas itu.

**Sejak v7.81 — thumbnail kartu**: setiap kali menambah atau MENGGANTI gambar kartu (`images/`, `images/en/`), jalankan
dari folder repo, sebelum push:

    powershell -ExecutionPolicy Bypass -File tools\make_thumbs.ps1

Skrip membuat versi kecil 240 px di `images/t/` dan `images/en/t/` (hanya yang baru / berubah). Kalau lupa, situs tetap
tampil benar (otomatis memakai gambar penuh) — hanya tidak hemat. Gambar yang diganti tetap perlu `CACHE_VERSION` di
`sw.js` dinaikkan seperti biasa.

### Dukungan sukarela (halaman "Dukung Kami" di dalam app)

**Sejak v6.30**, tombol "☕ Dukung" di header/footer TIDAK LAGI mendirect keluar
ke Saweria — sekarang membuka halaman internal `#dukung` ("Dukung Kami") yang
menampilkan daftar metode pembayaran (GoPay/Mandiri/BCA, dsb) dengan tombol
salin nomor, plus tombol email untuk kirim saran/komentar. Atur semuanya lewat
`data.js` — bukan di `index.html`:

```javascript
window.DUKUNG = {
  nama: 'Nama Pemilik Rekening',
  metode: [
    { jenis:'gopay',   label:'GoPay',   nomor:'08xxxxxxxxxx' },
    { jenis:'mandiri', label:'Mandiri', nomor:'xxxxxxxxxxx' },
    { jenis:'bca',     label:'BCA',     nomor:'xxxxxxxxxxx' },
  ],
  emailSaran: 'email-tujuan-saran@contoh.com',
  teks: {
    id: 'Kalimat ajakan dalam Bahasa Indonesia…',
    en: 'The English version of the message…'
  }
};
```

- `metode` — daftar metode pembayaran, bebas ditambah/kurangi kapan saja. `jenis`
  dipetakan ke ikon lewat `DUKUNG_ICON` di `index.html` (jenis tidak dikenal jatuh
  ke ikon generik 💳, jadi menambah metode baru tidak butuh ubah kode).
- `emailSaran` — dipakai tombol CTA "Kirim Saran/Komentar" di bagian bawah
  halaman Dukung (link `mailto:`).
- `teks` opsional, sama seperti sebelumnya — dipakai untuk kalimat footer
  **dan** subjudul halaman Dukung. Kalau dikosongkan, dipakai kalimat bawaan.
  Boleh juga berupa teks biasa (satu bahasa saja).

Tombol "☕ Dukung" muncul di header dan keterangan di footer kalau `metode` diisi
minimal satu. Kalau `window.DUKUNG` tidak ada atau `metode` kosong, tombol & halaman
Dukung tidak ditampilkan sama sekali — jadi aman dibiarkan kosong sampai akunnya siap.

Untuk mematikan sementara, cukup beri komentar pada seluruh blok
(`// window.DUKUNG = ...`).

### Bahasa situs & bahasa kartu (sejak v6.46)

Teks antarmuka (menu, tombol, tooltip, dst.) sekarang **satu set string
dwibahasa tunggal** — bukan lagi dua varian ID/EN yang dipilih lewat tombol.
Gayanya "campuran ringan": mayoritas Bahasa Indonesia santai, istilah
kunci/teknis yang memang sudah umum dipakai apa adanya dalam Bahasa Inggris
(`Login`, `Password`, `Logout`, `Filter`, `Deck`, dst.) — supaya pengunjung
luar Indonesia setidaknya sedikit paham tanpa perlu toggle apa pun. Tombol
ganti bahasa situs (🌐 ID/EN) di header **sudah dihapus total**, beserta
seluruh mekanisme di belakangnya (`state.lang`, `store.lang`, parameter
`?lang=`) — lihat § v6.46 di bawah untuk detail lengkap.

**Semua tab (Community Deck, Tournaments Deck, Weekly Rush LGS) sekarang
selalu tampil untuk semua pengunjung**, apa pun asalnya — tidak ada lagi mode
yang menyembunyikannya atau mengalihkan ke halaman Cards. Sesuai arah
pemilik: mayoritas pengunjung/komunitas tetap Bahasa Indonesia, dan itu
bukan masalah — komunitasnya akan terbentuk sendiri.

**Bahasa KARTU** (nama & teks efek per kartu) beda konsep sejak v6.45 — itu
preferensi `state.cardLang` (`'id'`/`'en'`, default `'id'`) yang dipilih lewat
filter `<select id="fCardLang">` di bar filter (Deck Builder & halaman
Kartu), **bukan** bahasa situs. Semua 288 kartu selalu tampil untuk kedua
pilihan — kalau kartu tidak punya teks di bahasa yang dipilih, otomatis
fallback ke bahasa yang tersedia (lihat § v6.45). Link untuk membagikan
preferensi ini:

```
https://mhrdecklab.com/?cardlang=en
```

Bisa digabung dengan hash halaman, mis. `?cardlang=en#build`.

**Panduan Bermain (rulebook)** sengaja tetap Bahasa Indonesia saja sebagai
rujukan resmi — belum diterjemahkan penuh ke Inggris (isinya jauh lebih
panjang dari string UI pendek; lihat § v6.46 untuk alasan & rencana ke
depan).

### Cara menambah teks / gambar bahasa Inggris untuk kartu

Gambar Inggris disimpan di `images/en/` dengan penamaan sama seperti versi
Indonesia (`BP01-001.jpg`, varian `BP01-001_MR.jpg`).

Untuk 16 kartu promo yang belum punya versi Inggris: begitu terbit, tambahkan
`nm_en` dan `e_en` pada entri kartunya di `cards.js`, lalu unggah gambarnya
ke `images/en/`. Kartu itu otomatis ikut tampil untuk pengunjung yang pilih
preferensi bahasa kartu EN — tidak perlu mengubah kode lain.

Menambah teks ANTARMUKA (bukan teks kartu) baru: tambahkan satu baris di
kamus `T` di dalam `index.html` dengan format `kunci: 'satu string
dwibahasa'` (lihat gaya "campuran ringan" di atas), lalu pakai `t('kunci')`
di JavaScript atau `data-i18n="kunci"` di HTML.

### Cara menambah varian artwork (alternate art)

Kartu yang punya lebih dari satu rarity (33 kartu, butuh 40 berkas varian)
bisa dilengkapi gambar alternate art-nya. Penamaan berkas:

| | Contoh |
|---|---|
| Versi utama (rarity pertama pada daftar `ra`) | `images/BP01-001.jpg` |
| Varian | `images/BP01-001_MR.jpg`, `images/BP01-001_SEC.jpg` |

Akhiran memakai kode rarity persis seperti tertulis di database, huruf besar.
Daftar lengkap 40 berkas ada di `DAFTAR_VARIAN_ARTWORK.md`.

Tidak perlu lengkap sekaligus — unggah berapa pun yang sudah ada. Varian yang
berkasnya belum tersedia otomatis ditandai di aplikasi dan tidak bisa dipilih,
jadi tidak akan muncul gambar rusak.

`index.html` tidak perlu diubah saat menambah varian — cukup unggah gambarnya
ke folder `images/`.

### Ekspor lembar decklist (PDF teks)

Tombol **📄 Decklist PDF** di panel deck — **untuk semua pengguna**, bukan admin saja.
Sejak v6.75 tombol ini membuka menu pilihan: **Text list** (lembar teks di bawah) atau
**Full image** (lembar bergambar dengan kurva Level dan QR, lihat riwayat v6.75).
Menghasilkan berkas `decklist-<nama deck>.pdf` berisi teks plus satu gambar saja, yaitu
logo di kop (sejak v6.74), jadi ukurannya hanya sekitar 100 KB dan tetap enak dicetak
di printer hitam-putih.

Isi lembarnya, mengikuti gaya lembar decklist turnamen:

1. Kop berisi **logo MHR Deck Lab** (`icons/logo-header.png`, tanpa latar, dengan kontur gelap ditebalkan khusus cetak) beserta tanggal cetak
2. Nama deck + ringkasan: total kartu, komposisi warna, rata-rata Lv, dan status
   terhadap target ukuran deck
3. **QR code** di kanan nama deck (sejak v6.76, menggantikan kotak "Deck Code" berisi
   kode teks panjang) — dipindai membuka deck itu di Deck Builder, isinya sama dengan
   "Salin link deck", jadi decknya bisa dibuka ulang hanya dari lembar cetaknya
4. Blok **Data Pemain** yang kosong untuk diisi tulisan tangan: Nama Pemain, Tanggal,
   Kontak / WhatsApp, dan Nama Event (empat kotak; baris LGS / Tempat dan Tanda Tangan
   dihapus di v6.74)
5. Tabel kartu **dikelompokkan per warna** dengan kolom Nama Kartu · Seri · Nomor · Lv ·
   Jumlah, ditutup **Subtotal** tiap warna dan **Total** keseluruhan
Kaki halaman sengaja dibiarkan bersih. Nomor halaman hanya ditulis kalau lembarnya
lebih dari satu, supaya urutannya tidak tertukar saat dicetak.

Deck 50 kartu dengan ~21 jenis kartu masih muat satu halaman A4; kalau kartunya lebih
banyak, tabelnya otomatis lanjut ke halaman berikutnya dengan nama deck dan kepala
kolom yang diulang.

Isinya mengikuti **bahasa aktif** (ID/EN), termasuk nama kartu. Karena PDF memakai font
standar, karakter di luar Latin-1 diganti otomatis — mis. nama Inggris `「Top Agent」Black
Widow` dicetak `"Top Agent" Black Widow`, dan emoji pada nama deck dibuang.

Sama seperti cetak proxy, library **jsPDF** dimuat dari CDN hanya saat tombolnya diklik.

> Tombol **Salin daftar** dihapus di v5.8 — **Salin tabel** sudah mencakup kebutuhannya,
> dan untuk versi cetak kini ada Decklist PDF.

### Cetak kartu proxy (semua anggota yang sudah login)

**Sejak v6.39, fitur ini terbuka untuk semua anggota yang punya akun dan
sudah login** — bukan admin-only lagi. Sebelumnya (v6.31–v6.38) fitur ini
sengaja dibatasi hanya untuk akun admin, sebagai keputusan bisnis pemilik
(dikonfirmasi 3 September 2026) supaya tidak membuat orang berhenti membeli
booster pack Marvel Hero Rush resmi. **Keputusan itu sudah dibalik secara
eksplisit oleh pemilik sendiri pada 14 September 2026** — kalau ada sesi
Claude di masa depan yang menemukan catatan lama soal "admin-only forever",
catatan itu sudah tidak berlaku, versi terkini di bagian ini yang jadi acuan.

Pengunjung yang **belum login** tidak melihat panelnya (cuma hint singkat
mengajak masuk akun) — jadi tidak ada perubahan untuk pengunjung anonim,
cuma untuk akun yang sudah daftar dan login.

1. Masuk (login) ke akun — daftar dulu kalau belum punya
2. Susun deck di tab **🛠 Deck Builder** seperti biasa
3. Di **panel deck**, paling bawah, muncul kotak
   **🖨 Cetak kartu proxy** → klik **🖨 Cetak kartu proxy (PDF)**
4. Daftar cetak otomatis terisi dari deck aktif. Bisa disesuaikan: **+ / − / ✕** per
   kartu, cari kartu lain di kolom pencarian, atau **↺ Muat dari deck aktif**
5. Klik **⬇ Buat PDF** → berkas `proxy-<nama deck>.pdf` terunduh

Spesifikasi hasil cetak:

| Hal | Nilai |
|---|---|
| Kertas | A4 210 × 297 mm, potret |
| Ukuran kartu | 63 × 88 mm (ukuran standar TCG, pas masuk sleeve) |
| Per halaman | 9 kartu (grid 3 × 3), otomatis terpusat |
| Margin | 8,5 mm samping · 14,5 mm atas–bawah (pada jarak antar kartu 2 mm) |

Empat opsi sebelum PDF dibuat:

- **Garis potong** — tanda potong tipis di area margin saja, tidak menimpa gambar kartu
- **Jarak antar kartu** — 0 / 2 / 4 mm; makin lega makin mudah dipotong
- **Kartu tanpa gambar dicetak sebagai kartu teks** — berisi nama, level, jarak, power,
  trait, dan teks efek, jadi tetap bisa dipakai bermain. Kalau dimatikan, kartu itu
  dilewati dan jumlahnya dilaporkan
- **Catatan kecil di kaki halaman** — keterangan "proxy SAMPLE (bukan kartu resmi)",
  nama deck, dan nomor halaman

**Sumber gambar** mengikuti bahasa aktif dan pilihan varian artwork, dengan urutan
cadangan: varian pilihan → versi utama bahasa aktif → versi Indonesia → `.png`/`.webp`.
Jadi kalau gambar Inggris atau variannya belum ada, yang dipakai gambar Indonesia versi
utama, bukan kartu teks.

**Penting saat mencetak:** di dialog print pilih skala **100% / "Ukuran asli"**, jangan
"Fit to page" — kalau tidak, ukurannya menyusut beberapa milimeter dan tidak lagi pas
dengan kartu asli. Pengingat ini juga tertulis di dalam panelnya.

Catatan teknis: pembuat PDF memakai library **jsPDF** dari CDN
(`cdnjs.cloudflare.com`), dimuat **hanya saat tombol Buat PDF diklik** — pengunjung biasa
tidak pernah mengunduhnya, jadi kecepatan muat halaman tidak berubah. Konsekuensinya:
fitur ini butuh koneksi internet saat dipakai.

Seperti panel admin lain, `?admin=1` hanya **menyembunyikan dari tampilan**, bukan
pengamanan. Itu memadai: panel ini tidak punya kuasa apa pun atas situs — dia hanya
menyusun PDF dari gambar yang memang sudah publik di folder `images/`.

### Cara menambah deck komunitas

1. Susun deck di aplikasi seperti biasa
2. Buka situs dengan `?admin=1` di belakang alamat, misal
   `https://data2712-code.github.io/mhr-lab-x7k2m9/?admin=1`
   (simpan sebagai bookmark agar tidak perlu mengetik ulang)
3. Buka tab **🏆 Community Deck** → panel admin muncul di atas galeri deck
4. Isi nama dan deskripsi singkat → **Buat kode dari deck aktif** → **Salin**
5. Di GitHub: buka `index.html` → ikon **pensil** (Edit) → `Ctrl+F` cari `DECK_CONTOH`
6. Tempel kode yang disalin ke dalam daftar → **Commit changes**

Format satu entri (field `cr` opsional):

```javascript
  { nm:'Nama Deck', cr:'Nama Pembuat',
    ds:'',
    cd:'1.<kode dari link deck>' },
```

Field `ds` bisa dibiarkan kosong (`ds:''`) — blok deskripsinya otomatis tidak
ditampilkan. Isi kalau suatu saat ingin menjelaskan gaya main decknya.

Menghapus deck contoh: hapus barisnya. Mengubah urutan: pindahkan barisnya.
Panel admin tidak terlihat oleh pengunjung biasa. Ini hanya menyembunyikan dari
tampilan, bukan pengamanan — tapi tombol itu memang tidak punya kuasa apa pun,
karena satu-satunya cara mengubah daftar adalah commit ke repository ini.

**Kalau kode datang dari pengunjung (fitur submission, sejak v6.18):** tab
🏆 Community Deck punya kotak "Kirim deck kamu" yang terlihat untuk semua
pengunjung. Kotak itu memvalidasi deck (harus pas 50 kartu, aturan warna/salinan
terpenuhi) dan mewajibkan nama pembuat, lalu menghasilkan kode dengan format
**persis sama** seperti langkah 4–6 di atas. Pengunjung mengirim kode itu lewat
DM TikTok [@deteprtm](https://tiktok.com/@deteprtm) **atau email ke
`dataanggi2712@yahoo.co.id`** (kanal email ditambahkan di v6.19 — link `mailto:`
di kotak submission sudah otomatis mengisi subjek & placeholder isi pesan) — dari
situ alurnya sama seperti deck buatan sendiri: tinjau, lalu tempel manual ke
`DECK_KOMUNITAS` lewat langkah 5–6. Tidak ada jalur otomatis yang langsung
mengubah `data.js` — validasi di kotak submission cuma memastikan formatnya
benar, bukan menggantikan peninjauan pemilik.

### Cara menambah hasil turnamen (Tournaments Deck, halaman sejak v6.26)

Beda dengan Community Deck, tab **🥇 Tournaments Deck** **tidak punya panel admin
atau kotak submission** — isinya turnamen resmi saja, jadi selalu ditempel manual
oleh pemilik ke `window.TOURNAMENTS` di `data.js`.

1. Susun tiap deck Top-N di aplikasi seperti biasa (mode `?admin=1` untuk membuat
   kodenya lewat tab Community Deck — langkah "Buat kode dari deck aktif" yang
   sama seperti menambah deck komunitas di atas, kodenya format persis sama)
2. Di GitHub: buka `data.js` → ikon **pensil** (Edit)
3. Kalau turnamennya baru (belum ada event-nya), tambah satu objek baru di dalam
   `window.TOURNAMENTS`; kalau menambah deck ke turnamen yang sudah ada, cukup
   sisipkan entri baru di dalam `top[]`-nya

Format satu event turnamen:

```javascript
{
  nama: 'Nama Turnamen',
  tanggal: '30 Agustus 2026',
  lokasi: 'Kota / tempat venue',
  penyelenggara: 'Nama panitia/toko/komunitas penyelenggara',
  sumber: 'https://...',   // link postingan resmi hasil turnamen (opsional)
  top: [
    { pk:'Juara 1', nm:'Merah - Hijau', cr:'', ds:'', cd:'1.<kode dari link deck>' },
    { pk:'Juara 2', nm:'Kuning - Biru', cr:'', ds:'', cd:'1.<kode dari link deck>' },
  ]
}
```

`pk` = label peringkat yang tampil sebagai lencana kecil di kartu deck — teks
bebas ("Juara 1", "Runner-up", "Semifinalis", dst). `cr` = nama pemain/pembuat
**kalau** diketahui dari sumber resmi — kosongkan (`''`) kalau tidak ada
datanya, jangan ditebak. `sumber` boleh dikosongkan (`''` atau dihapus
barisnya) kalau tidak ada link post resmi — link "Sumber" otomatis tidak
ditampilkan.

Menghapus satu deck: hapus entrinya di dalam `top[]`. Menghapus satu turnamen:
hapus satu objek event-nya. Commit changes seperti biasa.

### Cara mengubah jadwal Weekly Rush LGS

> **Sejak v7.31 jadwal diubah dari situs, bukan dari `data.js`.** Login dengan akun admin → Weekly Rush LGS →
> **＋ Add store** atau **✎ Edit** di toko yang bersangkutan. Jadwal tersimpan di tabel Supabase `lgs_stores` dan
> langsung tampil tanpa push. Bagian di bawah ini (format `data.js`) hanya berlaku untuk **cadangan** yang dipakai
> bila Supabase tidak bisa dihubungi; tabel jadwal di bawah juga tidak lagi diperbarui.

Semua jadwal ada di **`data.js`** (bukan `index.html`), jadi aman saat aplikasi
diperbarui. **Setelah mengubah jadwal, ganti juga `?v=` pada `<script src="data.js?v=...">` di
`index.html`** (lihat aturan cache-buster di § Cara update) — kalau tidak, jadwal baru baru
muncul untuk pengunjung setelah ±4 jam. Format tiap toko:

```javascript
  { nm:'Nama Toko', kota:'Batam', tz:'WIB',
    map:'https://maps.app.goo.gl/xxxx',
    hp:'628xxxxxxxxxx',                     // opsional — nomor WhatsApp toko
    wa:'https://chat.whatsapp.com/xxxx',    // opsional — link grup WhatsApp
    jd:[ {h:1, w:'19.30 - Selesai'} ] },
```

| Field | Keterangan |
|---|---|
| `nm` | nama toko |
| `kota` | kota tempat toko berada — dipakai untuk lencana kota dan baris filter |
| `tz` | zona waktu: `WIB` (UTC+7), `WITA` (UTC+8), atau `WIT` (UTC+9) |
| `map` | tautan Google Maps (`maps.app.goo.gl` atau `share.google` sama saja) |
| `hp`, `wa` | opsional — tombol "Chat toko" dan "Grup WA" muncul kalau diisi |
| `jd` | daftar jadwal; `h` = hari, `w` = jam main |

`h` adalah hari: 1 Senin, 2 Selasa, 3 Rabu, 4 Kamis, 5 Jumat, 6 Sabtu, 7 Minggu.
Satu toko boleh punya beberapa jadwal — tambahkan objek lain di dalam `jd`.

**Zona waktu tidak perlu diketik di `w`.** Cukup tulis jamnya (`'19.30 - Selesai'`);
aplikasi menyisipkan sendiri kode zonanya dari field `tz` sehingga tampil menjadi
`19.30 WIB - Selesai`. Teks tanpa angka jam (mis. `'On Demand'`) dibiarkan apa adanya.

**Filter kota muncul otomatis** begitu ada lebih dari satu kota di daftar. Kalau semua
toko berada di satu kota, baris filternya tidak ditampilkan sama sekali.

Jangan lupa ubah `LGS_UPDATE` ke tanggal terakhir jadwal dicek, karena tanggal itu
ditampilkan ke pengunjung sebagai penanda seberapa baru datanya.

Jadwal saat ini — **19 toko, 25 sesi/minggu, 9 kota**:

| Hari | LGS | Kota | Jam |
|---|---|---|---|
| Senin | Ogre Gandaria Neverland | Jakarta | 19.00 WIB – Selesai |
| Senin | Royal Knight Bekasi | Bekasi | 19.30 WIB – Selesai |
| Senin | Gattchaa One Batam Mall | Batam | 19.30 WIB – Selesai |
| Selasa | Papa Roger | Bekasi | 19.30 WIB – Selesai |
| Selasa | Monopolis | Bekasi | 19.00 WIB – Selesai |
| Selasa | Exordium TCG | Medan | 19.00 WIB – Selesai |
| Rabu | Global Hobiz Store | Jakarta | 19.30 WIB – Selesai |
| Rabu | House of Cards | Batam | 19.00 WIB – Selesai |
| Kamis | TwoStompas | Jakarta | 19.00 WIB – Selesai |
| Kamis | Invaders Board Game Station | Tangerang | 19.00 WIB – Selesai |
| Jumat | Ogre Gandaria Neverland | Jakarta | 19.00 WIB – Selesai |
| Jumat | Sultan Pokebab | Jakarta | 19.30 WIB – Selesai |
| Jumat | Alex Hobby Shop | Tangerang | 20.00 WIB – Selesai |
| Jumat | Gale Force Games | Batam | 19.00 WIB – Selesai |
| Jumat | Savepoint | Depok | 19.30 WIB – Selesai |
| Jumat | Sekte Figure | Tanjung Pinang | 19.00 WIB – Selesai |
| Sabtu | Global Hobiz Store | Jakarta | 13.00 WIB – Selesai |
| Sabtu | TwoStompas | Jakarta | 15.00 WIB – Selesai |
| Sabtu | Gattchaa Mega Mall Batam Center | Batam | 17.30 WIB – Selesai |
| Minggu | ONIC TCG Viridian Vault | Jakarta | 15.00 WIB – Selesai |
| Minggu | Catnie Hobbies & Games | Tangerang Selatan | 14.00 WIB – Selesai |
| Minggu | Savepoint | Depok | 16.00 WIB – Selesai |
| Minggu | Exordium TCG | Medan | 14.00 WIB – Selesai |
| Minggu | Gale Force Games | Batam | 16.00 WIB – Selesai |
| Minggu | Arnando Garage | Bali | 18.00 WITA – Selesai |

### Logo & aset brand

**Logo resmi sejak v7.03 (Oktober 2026):** kipas 6 kartu (dari belakang: merah, kuning, biru, hijau, oranye, ungu)
dengan huruf **M** tegak di kartu ungu paling depan, di sebelah tulisan "MHR DECK" putih + "LAB" emas.
Panduan lengkap (varian, warna, ukuran per platform, ruang kosong, larangan, prompt AI) ada di dokumen
**MHR Deck Lab — Panduan Logo**: https://claude.ai/code/artifact/bd3f81db-0de9-4c79-8370-00c3bfe0a6d5

**Lokasi file:**

| Tempat | Isi |
|---|---|
| Repo ini: `icons/` + `og-image.jpg` | Hanya file yang dipakai situs (tabel di bawah) |
| Drive: `Marvel Hero Rush > MHR Deck Lab > Icon MHR Deck Lab > MHR Deck Lab Icon (New) > Web Ready` | Set lengkap dengan nama standar — **sumber utama**. File master & hasil generate per varian ada di subfolder lain di `MHR Deck Lab Icon (New)` |
| Repo internal `mhr-deck-lab-internal`: `Icon MHR Deck Lab/` | Untuk konten sosmed/teaser. Logo lama di `Logo lama (sebelum Okt 2026)/` |

**File yang dipakai situs:**

| File | Ukuran | Dipakai di |
|---|---|---|
| `icons/logo-header.png` | 801 × 220, transparan | Logo header (`<img class="logo">`) |
| `icons/logo-light.png` | horizontal, transparan, untuk latar terang | Kop decklist PDF (`PDF_LOGO_KONTUR = 0`, tanpa kontur) |
| `icons/favicon-16.png`, `icons/favicon-32.png` | 16 / 32 px | Ikon tab browser |
| `icons/apple-touch-icon.png` | 180 × 180 | "Add to Home Screen" iPhone |
| `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png` | 192 / 512 | `manifest.json` (PWA) |
| `og-image.jpg` | 1200 × 630 | Preview link WhatsApp/FB/X (`og:image`) |

**File lain (di Drive `Web Ready`, tidak dipakai situs):** `mhr-logo-horizontal-transparent.png` (latar gelap),
`mhr-logo-horizontal-light-transparent.png` (latar terang), `mhr-logo-watermark-white.png` (watermark),
`mhr-icon-transparent.png` (ikon saja), `mhr-profile-1080.png` (foto profil IG/TikTok/WA), `favicon-48.png`, `favicon.ico`.
Belum ada: versi mono emas transparan, mono hitam, bertumpuk, wordmark saja, dan master vektor (SVG).

**Cara mengganti logo di situs:**
1. Timpa file di `icons/` (atau `og-image.jpg`) dengan **nama yang sama**.
2. Naikkan `?v=` di semua tag yang memuatnya di `index.html`: logo header, favicon, apple-touch-icon,
   `og:image`, dan `img.src` logo PDF (sekarang semua `?v=7.03`). Cloudflare menyimpan gambar ±4 jam per URL,
   jadi tanpa `?v=` baru pengunjung masih melihat logo lama.
3. Jangan generate ulang logo dengan AI dari nol; turunkan varian dari file master supaya bentuknya identik.

### Statistik pengunjung (Cloudflare Web Analytics)

**Sudah aktif sejak v2.7.** Lihat datanya di https://dash.cloudflare.com →
**Analytics & Logs → Web Analytics**.

Yang tercatat: jumlah kunjungan, halaman yang dibuka, negara, jenis perangkat,
dan sumber trafik (termasuk berapa yang datang dari TikTok).

Tanpa cookie dan tidak melacak individu, jadi tidak perlu banner persetujuan cookie.

Catatan:
- Data butuh beberapa menit sampai muncul pertama kali
- Sejak 2 September 2026 situs memakai domain sendiri `mhrdecklab.com`, jadi
  statistik mencakup seluruh situs
- Untuk mematikan: hapus atau beri komentar pada tag `<script>` Cloudflare
  di akhir `index.html`
- GitHub Insights → Traffic **bukan** statistik situs — itu hanya kunjungan
  ke halaman repository

### Cara mengecek versi file

Nomor versi tercatat di tiga tempat di `index.html` — ketiganya wajib dinaikkan bersamaan (plus angka `?v=` di keenam tag `<script>` lokal, lihat § v6.61):

| Lokasi | Cara melihat |
|---|---|
| Komentar di baris awal file | buka file dengan editor teks, atau `Ctrl+U` (view source) di browser |
| `<meta name="version">` | di dalam `<head>` |
| Pojok bawah situs | teks kecil `v6.61` di bawah disclaimer footer |
| Tag `<script>` lokal | `cards.js?v=6.61` dst. (cache-buster, sejak v6.61) |

Kalau teks versi di footer tidak diinginkan, hapus baris `<div ...>v6.61</div>`
di dekat akhir `<footer>` — tidak memengaruhi fungsi apa pun.

Menambah gambar kartu: masuk ke folder `images` dulu, baru Upload files.
Nama file harus persis nomor kartu, huruf besar (`BP01-004.jpg`) — GitHub Pages
bersifat case-sensitive. Lalu jalankan `tools\make_thumbs.ps1` (lihat § Cara menambah set kartu baru).

## Catatan teknis

| Hal | Keterangan |
|---|---|
| Sumber data kartu | API resmi `server.marvelherorush.com/marvel/card/list` (200 kartu) + 8 kartu Hero File SD01–SD04 dari scan kartu + 80 kartu SP01 dari API resmi `en/cards` (versi Inggris; teks Indonesianya fan-translation sesi Claude, belum resmi dari MHR Indonesia/CARDFUN — **sejak v6.45 TETAP TAMPIL di kedua bahasa kartu, tapi diberi tanda `ID*+EN` + peringatan, bukan disembunyikan seperti v6.29–v6.44**, lihat § v6.45) = **288 kartu di database, tampil semua di kedua preferensi bahasa kartu (`state.cardLang`) sejak v6.45**. 16 kartu (dari 208 kartu dasar pra-SP01) belum punya `nm_en` (teks Inggris resmi) — otomatis fallback ke teks Indonesia kalau bahasa kartu EN dipilih. |
| Ukuran gambar kartu | lebar 450 px (SP01: ~568×784, belum di-resize seragam — lihat § v6.28), ber-watermark SAMPLE, ±80–90 KB per file (SP01: ±170 KB, screenshot resolusi lebih tinggi) |
| Varian artwork | ~76 berkas alternate art, penamaan `NOMOR_RARITY.jpg` (mis. `BP01-001_MR.jpg`) |
| Aturan deck | 50 kartu, maksimal 3 salinan **per nama karakter**, maksimal 2 warna (101.1) |
| Rush Deck | 9 Rush Card, tanpa batasan pilihan (101.2) — tidak dikelola di Deck Lab |
| Warna yang ada | Merah, Kuning, Biru, Hijau, **Orange, Purple** (201.5.b) — dua terakhir belum terbit |
| Aturan draw awal | 6 kartu; mulligan = kembalikan ke bawah deck, ambil sejumlah sama dari atas, lalu kocok ulang. Resmi maks 1×, simulator dibebaskan berulang |
| Penyimpanan deck | localStorage, per browser per perangkat |
| Format link deck | `#d=1.<nama-base64url>.<kode kartu>` — versi 1 |
| Navigasi halaman | `#cards` (utama), `#build`, `#meta`, `#tourney` (sejak v6.26), `#lgs`, `#panduan`. `#d=` selalu diperiksa lebih dulu agar link deck lama tidak rusak |
| Batas GitHub Pages | Situs 1 GB, bandwidth 100 GB/bulan (soft limit) |
| Rem darurat | Settings → Pages → **Unpublish site** (reversibel) |
| Nama repository | diacak (`mhr-lab-x7k2m9`) — sisa dari fase uji coba awal, sekarang cuma kosmetik karena `robots.txt` sudah dihapus (situs boleh diindeks penuh, lihat § Riwayat Update 2 September 2026) |

**Kode link deck:** 1 huruf seri + 3 digit nomor + jumlah (basis36).
Seri: `A`=BP01, `B`=PB01, `C`=EB01, `D`=TB01, `E`=SD01, `F`=SD02, `G`=SD03, `H`=SD04, `I`=SP01, `J`=SD05, `K`=SD06, `L`=PB02 (J–L sejak v7.02), `M`=BP02, `N`=CB01, `O`=TB02, `P`=TB03, `Q`=EB02, `R`=PB03 (Q–R sejak v8.39).
Angka versi di depan wajib dipertahankan — kalau format berubah, naikkan ke 2
dan tetap dukung pembacaan versi 1 agar link lama tidak rusak.

---

## Riwayat Update

> Diurutkan dari yang terbaru. Entri tanpa nomor versi (cuma data/dokumentasi)
> ditaruh di atas entri bernomor pada tanggal yang sama.

### v8.41 — EB02 & PB03 ditahan: belum rilis di Indonesia (tanggal TBA), belum legal di Events — 12 Desember 2026 *(`data.js`, `app.js`, `set-ui.js`, `events-ui.js`, `tools/generate_api.js`, `index.html`, `sim/index.html`)*

Keputusan pemilik (12 Des 2026): "hold dulu EB02 dan PB03" + api/v1 ikut ditahan. Menggantikan catatan v8.39 bahwa kedua set dihitung legal.
- `data.js`: `rilis:{ id:'TBA' }` untuk EB02 dan PB03 = belum rilis di Indonesia, tanggal belum diumumkan. Diperlakukan seperti PRE-RELEASE: kartu tetap di Kartu, Deck Builder, dan Battle Sim, tetapi belum legal di Events.
- `app.js`: `setBelumRilis()` mengembalikan `'TBA'`, `tglRilis('TBA')` = "not announced yet" (catatan di detail kartu). `events-ui.js`: pesan decklist "aren't released in Indonesia yet (release date not announced)". `set-ui.js`: lencana PRE-RELEASE, tile pindah ke "Coming soon to Indonesia", fakta "Indonesia release: TBA", catatan "Not released in Indonesia yet". `tools/generate_api.js`: set TBA tidak masuk `api/v1` (API tidak dibuat ulang).
- Cache-buster: `data.js`, `app.js`, `set-ui.js`, `events-ui.js` `?v=8.41-hold`; `sim/index.html` (`data.js?v`) lewat generate ulang `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.97` (skrip sim tidak berubah). Versi situs 8.41.
- Battle Sim tidak menahan set berdasarkan tanggal rilis: EB02/PB03 tetap bisa dimainkan di sim (sama seperti BP02 sebelum rilis).
### v8.40 — BP02 Doomsday: teks & gambar resmi versi Indonesia — 12 Desember 2026 *(`cards.js`, `data.js`, `set-ui.js`, `app.js`, `images/`, `images/t/`, `sw.js`, `index.html`)*

- RILIS PARSIAL — hanya kartu yang sudah dipublish MHR Indonesia (71 kartu + Rush Points 119 & 120 = 73 kartu di situs, dicocokkan dari 16 post IG @marvelherorush.id, 12 Des 2026); 29 kartu lain (001, 008–010, 013, 018–027, 032, 035–037, 041, 049, 062–064, 070, 071, 073, 074, 099) TIDAK disentuh dan tetap seperti sebelumnya. Teks Indonesia 70 kartu BP02 kini teks resmi (dari gambar kartu resmi versi Indonesia, tim MHR Indonesia), apa adanya termasuk salah ketik di kartu, dengan teks pengingat kata kunci (UNIQUE/BLOCK/COUNTER/...) seperti kartu lain karena kartu baru tidak lagi mencetaknya.
- `fan:1` dihapus pada 66 kartu (teks Indonesia & Inggris resmi). 5 kartu `fan:2` (094, 095, 096, 097, 098): teks Indonesia resmi, teks Inggris masih terjemahan penggemar → penanda baru `ido:1` (`fan:2` tetap = teks Inggris fan; Battle Sim & api tidak berubah). UI: `isFanId` tidak lagi menandai kartu `ido:1`, lencana "ID+EN*" (dulu "UNOFFICIAL"), catatan lightbox hanya saat teks Inggris ditampilkan, catatan halaman set BP02 diganti; `set-ui.js?v=8.40-bp02id`.
- Gambar resmi Indonesia menimpa 85 berkas `images/` + `images/t/` (500×698 / lebar 240, sudut transparan diisi hitam); `images/en/` tidak diubah. `sw.js` CACHE_VERSION v22 → v23. `cards.js?v=` & `data.js?v=8.40-bp02id` (`sim/index.html` ikut memakai `8.40-bp02id` lewat generate ulang o2.97 di v8.39); deskripsi set BP02 di `data.js` diperbarui. Rilis PARSIAL: hanya 73 kartu yang sudah dipublish MHR Indonesia (IG @marvelherorush.id); kartu lain tidak disentuh.
- Efek Battle Sim tidak berubah (resolver mengikuti teks Inggris, yang tidak diubah di rilis ini). `api/v1` tidak berubah (BP02 pre-release).

### v8.39 — EB02 (Event Pack, 6 kartu) dan PB03 (Promo Pack, 14 kartu) dari daftar kartu China; Battle Sim o2.97 — 12 Desember 2026 *(`cards.js`, `data.js`, `app.js`, `index.html`, `images/`, `images/t/`, `cards/`, `sitemap.xml`, `sim/`, `sim-host.js`; server Battle Sim)*

Permintaan pemilik (12 Des 2026): "terjemahkan dan update PB03 dan EB02 ini di website dan juga battle sim" (3 poster China 赛事包 EB02 / 推广包 PB03; versi lebih tajam 1320 px dari post Facebook).
- `cards.js`: EB02-001…006 (ER) dan PB03-001…014 (PR), semua `fan:2` (teks Indonesia & Inggris terjemahan penggemar dari teks China, judul 「」 juga). Istilah mengikuti kartu yang sudah ada (【装甲】 = 【Buster】, 永恒泰坦 = Eternal Titan, 阴谋集团 = The Cabal, 破绽 = Weakness). Nomor kartu dari urutan poster (PB03-004 dan EB02-005 terbaca, cocok). Bacaan yang belum pasti dicatat di komentar blok (EB02-006 kata dalam 【】, EB02-005 Prune/buang, EB02-004 Power-2000, kata kunci kedua PB03-012).
- `data.js`: set PB03 dan EB02 (nama sementara "Promo Pack" / "Event Pack"), tanpa tanggal rilis Indonesia → kartunya dihitung legal di Events (belum ada cara menandai "belum rilis, tanggal belum diketahui").
- Kode deck: EB02 'Q', PB03 'R' (`SER2L` di `app.js`, sama dengan mesin simulator).
- Gambar: potongan poster (334×467 / 287×401) → JPEG 500×698, sudut latar hitam, watermark SAMPLE dari poster. Cetakan China → hanya `images/` (+ thumbnail `images/t/`). Berkas baru → `sw.js` tetap.
- `cards/` +20 halaman, `sitemap.xml` +20 URL (port Node `generate_card_pages.py`; 0 halaman lama berubah). `api/v1` tidak dibuat ulang (menunggu keputusan apakah set China belum rilis Indonesia masuk API).
- Cache-buster: dikerjakan bersamaan dengan v8.40 (sesi lain) di working tree yang sama, jadi `cards.js`, `data.js`, `app.js` memakai `?v=8.40-bp02id` (juga di `sim/index.html`) dan penanda versi situs 8.40. `SIM_URL ?v=o2.97`, `sim-host.js?v=8.40-sim97`. **Push v8.39 dan v8.40 bersamaan.**
- Battle Sim o2.97 (riwayat simulator #210, mesin 0.14.26, RS-104, pertanyaan K-58…K-64): efek 20 kartu baru, `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.97`. ⚠ **Server Battle Sim di-deploy dulu sebelum situs di-push**; kalau tidak, deck dengan kartu baru ditolak server di Ranked/Friend online.

### v8.38 — Battle Sim stats: Deck ranking, varian list & decklist + periode "Since BP02 opened" — 12 Desember 2026 *(`sim-meta.js`, `tower.js`, `admin-roles.js`, `index.html`)*

Permintaan pemilik: statistik win rate deck pasca-BP02 (yang sebelumnya dihitung manual di sesi Claude) bisa dilihat kapan saja di 🗼 Control Tower → 🎮 Battle Sim stats.
- **Bagian baru "Deck ranking"** (paling atas, setelah ringkasan): per kombinasi warna → jumlah deck, pemain, porsi pemain terbanyak (⚠ bila ≥ 40%), W-L & **win rate tanpa mirror**, jumlah mirror, deck yang memakai kartu BP02 + win rate-nya, 3 kartu BP02 terbanyak, jumlah list berbeda. Urut win rate / paling banyak dimainkan; "Min. decks" (bawaan 20) menyembunyikan sampel kecil.
- **Klik deck → "Lists"**: varian list (50 kartu persis sama = satu varian) dengan nama deck dari pemain, jumlah game, pemain, W-L, win rate, jumlah kartu BP02, terakhir dimainkan. Urut / filter "Min. games" (bawaan 3).
- **Klik varian → decklist lengkap**: kartu urut Lv dengan gambar thumbnail, label BP02, pemain yang memakainya; tombol **📋 Copy list** (format `3x BP02-071 …`, bisa ditempel di impor teks Deck Builder) dan **↗ Open in Deck Builder** (link `#d=` di tab baru).
- **Periode baru** "Since BP02 opened (9 Dec 2026)" = sejak pertandingan pertama mesin 0.14.23 (9 Des 2026 14:05 UTC / 21:05 WIB). Set berikutnya: tambah baris di `ERAS` dan ganti `NEW_SET` di `sim-meta.js`.
- Tanpa SQL, tanpa `DIG_V` baru (daftar kartu sudah ada di simpanan IndexedDB). Rantai cache-buster: `SIMMETA_SRC` 8.38 → `TOWER_SRC` 8.38 → `admin-roles.js?v=8.38`; versi situs 8.38.

### v8.37 — Battle Sim o2.96: bot Hard & Expert v0.15 belajar dari riwayat pemain — 12 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

- Bot Hard/Expert kini mengurutkan langkah yang dicoba memakai model yang dilatih dari 4.313 pertandingan Battle Sim (riwayat simulator #209). Uji bot-vs-bot: Hard 52,6%, Expert ±52% melawan bot lama. Bot tetap tidak melihat HAND/Deck lawan.
- `SIM_URL ?v=o2.96`, `sim-host.js?v=8.37-sim96`. Mesin tidak berubah (tanpa deploy server).

### v8.36 — Situs lebih cepat (service worker, app.js/app.css) + Battle Sim o2.95: deck meta turnamen untuk bot — 12 Desember 2026 *(`sw.js`, `index.html`, `app.js`, `app.css`, `tools/check_learn.js`, `sim/`, `sim-host.js`)*

- **Service worker:** berkas ber-`?v=` (selain HTML) kini cache-first; salinan versi lama dengan path sama dibuang. Cache skrip `mhr-shell-v22-s2`. **Aturan baru: setiap mengubah berkas ber-`?v=`, WAJIB naikkan `?v=`-nya** (kalau tidak, pengunjung lama tetap memakai salinan lama).
- **index.html:** `<style>` inline → `app.css?v=8.36`, skrip utama inline → `app.js?v=8.36` (isi identik). index.html 861 → 65 KB; `tools/check_learn.js` kini membaca `app.js`. Patch UI di `release-bp02-id.js` (repo internal) juga menulis ke `app.js`.
- **Battle Sim o2.95** (riwayat simulator #208): bot Expert memakai 10 deck meta turnamen (juara terbaru + varian konsensus); deck meta bisa dipilih di daftar deck; kartu menu Sim dari thumbnail `images/en/t/`. `SIM_URL ?v=o2.95`, `sim-host.js?v=8.36-sim95`.
### v8.35 — Battle Sim o2.94: Log Pym Arrow lebih jelas, aura yang diblokir tampil di rincian Power — 12 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Laporan pemain #127, #128, #130; rincian di riwayat simulator #207. Log 「Pym Arrow」Hawkeye menyebut alasan bila biaya (buang 2 kartu HAND) tidak bisa dibayar; detail kartu menampilkan perubahan Power/R/Lv yang tidak berlaku karena kartu kebal terhadap sumbernya (dicoret, "blocked: immune"). Aturan tidak berubah.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.94`; `SIM_URL ?v=o2.94`, `sim-host.js?v=8.35-sim94`, versi 8.35. Tanpa SQL. **`sim.js` berubah (teks log): build `online/build3.js` + deploy (staging dulu, produksi saat 0 pertandingan) setelah push agar log online ikut berubah.** Cek tayang: `index.html` dulu, baru URL ber-`?v=`.

### v8.34 — BP02: Invisible Woman (022) dan Doctor Doom (071) kini UR + MR + SEC — 11 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `sw.js`, `index.html`, `sim/index.html`)*

- Sumber: post IG @marvelherorush.official (instagram.com/p/DgwI2CiEn1F/ dan /p/DgywlhCkjwP/, slide 2). Teks & statistik kedua kartu sudah cocok, tidak diubah. BP02-021 Magneto (post /p/DgtkE_7Eliv/) sudah lengkap sejak v8.21.
- `ra` 022 dan 071: `["UR","MR","SEC"]`. Gambar utama = UR, MR di `_MR`, gambar SEC lama pindah ke `_SEC`. Potongan poster (464×649) → 500×698, watermark SAMPLE tetap.
- Gambar lama ditimpa → `sw.js` `CACHE_VERSION` v21 → v22. `cards.js?v=8.34-bp02v` (juga di `sim/index.html`). `api/v1` tidak berubah (BP02 pre-release).

### v8.33 — Battle Sim o2.93: Undo online satu permintaan per aksi — 11 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Laporan pemain #134; rincian di riwayat simulator #206. Di permainan online, tiap aksi hanya bisa diminta Undo satu kali: setelah ditolak, dibatalkan, atau 20 detik tanpa jawaban, aksi itu tidak bisa diminta lagi. Batas 3 Undo yang diterima per pemain tetap.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.93`; `SIM_URL ?v=o2.93`, `sim-host.js?v=8.33-sim93`, versi 8.33. Tanpa SQL. **Server berubah (`sim-server.js`): perlu build `online/build3.js` + deploy (staging dulu, produksi saat 0 pertandingan) setelah push.** Cek tayang: `index.html` dulu, baru URL ber-`?v=`.

### v8.32 — Battle Sim o2.92: Bar fase Arena utuh, log ikut turun — 11 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Permintaan Data; rincian di riwayat simulator #205. Di layar ≥ 1700 px bar fase di tengah papan ("ACTION PHASE" + tombol) kembali lebar (min. 560 px) dan tidak terpotong; log Play-by-play kembali otomatis turun ke kejadian terbaru walau tinggi kotaknya berubah.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.92`; `SIM_URL ?v=o2.92`, `sim-host.js?v=8.32-sim92`, versi 8.32. Tampilan saja; **tidak perlu SQL atau deploy server**. Cek tayang: `index.html` dulu, baru URL ber-`?v=`.

### v8.31 — Battle Sim o2.91: Layout Arena lebih pas di layar besar — 11 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Permintaan Data; rincian di riwayat simulator #202–#204. Mulai lebar 1700 px: kartu papan maks. 170 px (dulu 120), mat dirapatkan selebar isinya di tengah, kartu HAND lebih besar; ≥ 1800 px panel kanan + pelat pemain diperbesar. Pelat + HAND Anda turun sejajar mat Anda; panel **Card detail** (hover) di celah kolom kiri bila tingginya ≥ 170 px. HP tidak berubah.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.91`; `SIM_URL ?v=o2.91`, `sim-host.js?v=8.31-sim91`, versi 8.31. Tampilan saja; **tidak perlu SQL atau deploy server**. Cek tayang: `index.html` dulu, baru URL ber-`?v=`.

### v8.30 — Battle Sim o2.89: Layout Arena jadi tampilan bawaan di desktop — 11 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Keputusan Data; rincian di riwayat simulator #199 dan #201. Desktop (≥ 821 px) langsung memakai Layout Arena (mat mirror, HAND 2 tingkat, jumlah efek di Order Effects); HP tetap Classic; `?layout=classic` membuka Classic desktop. Panel Order Effects dengan banyak efek bisa digulir dan posisi gulirnya tidak lagi kembali ke atas setelah Skip.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.89`; `SIM_URL ?v=o2.89`, `sim-host.js?v=8.30-sim89`, versi 8.30. Tampilan saja; **tidak perlu SQL atau deploy server**.

### v8.29 — Battle Sim o2.88: poin Ranked "Fair Gap" (selisih poin besar tidak lagi merugikan) — 11 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`; SQL v8.29)*

Feedback pemain; rincian di riwayat simulator #198. Rumus Elo Ranked: skala 1000 (dulu 400), selisih dihitung maks. 400 → lawan 400+ di bawah = menang +14 / kalah −34 (dulu +4 / −44). Tabel "Cara kerja ranked" + Updates ikut berubah.
- **Jalankan dulu** `mhr-deck-lab-internal/mhr_decklab_v829_sim_ranked_fair_gap.sql` di Supabase, baru push. `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.88`; `SIM_URL ?v=o2.88`, `sim-host.js?v=8.29-sim88`, versi 8.29. Mesin tidak berubah; **tidak perlu deploy server**.

### v8.28 — Deck Builder: tombol + Deck tidak lagi membuat daftar kartu berkedip — 11 Desember 2026 *(`index.html`)*

Permintaan pemilik: daftar kartu selalu flicker saat menekan tombol kuning + Deck. Penyebab: `addCard()`/`decCard()` memanggil `renderAll()` yang membangun ulang seluruh `#cards` — semua `<img>` dibuat baru (mulai `opacity:0` lalu fade-in) dan kartu setelah 24 pertama dicicil ulang lewat rAF, sehingga tinggi halaman sempat menyusut dan scroll melompat. Panel deck juga membuat ulang semua gambar strip/grid.
- `renderSetelahUbahDeck()` + `tambalKartuDeck()`: hanya kartu bernama sama (kuota dihitung per nama) yang ditambal — badge ×N dan status tombol + Deck / "Quota full". Render penuh tetap dipakai bila filter "★ Di deck" aktif atau mode Rush Point.
- `setDeckListHTML()`: gambar panel deck yang sudah ter-decode dengan `src` sama dipakai ulang setelah `innerHTML` diganti.
- Badge ×N kartu yang baru ditambah diberi animasi pop 0,28 detik (`.in-deck.bump`; mati di `prefers-reduced-motion`).
- Diuji di server lokal: tampilan grid & list, 0 kartu dibangun ulang, kuota nama kembar (BP01-005 + EB01-013), filter "★ Di deck", tanpa error konsol.
- Penanda versi: komentar kepala (dulu masih 7.94), `<meta name="version">`, footer, dan baris "Versi saat ini" README (dulu masih v8.24) → 8.28. Tidak ada berkas JS/gambar yang berubah, jadi `?v=` dan `sw.js` tetap.

### v8.27 — Battle Sim o2.87: tampilan Layout Arena desktop (uji internal) — 11 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Permintaan pemilik; rincian di riwayat simulator #197. Hanya `?layout=arena` di layar ≥ 821 px: mat lawan mirror dengan mat kita, HAND 2 tingkat, jumlah efek + petunjuk scroll di panel Order Effects.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.87`; `SIM_URL ?v=o2.87`, `sim-host.js?v=8.27-sim87`, versi 8.27. Mesin, `cards.js`, gambar dan `sw.js` tidak berubah; **tidak perlu deploy server**.

### v8.26 — Kartu promo TB02 (3 Doctor Doom) dan TB03 (Scarlet Witch); Battle Sim o2.86, mesin 0.14.25 — 11 Desember 2026 *(`cards.js`, `data.js`, `index.html`, `images/`, `images/t/`, `images/en/`, `images/en/t/`, `cards/`, `sitemap.xml`, `api/v1/`, `sim/`, `sim-host.js`; server Battle Sim)*

Permintaan pemilik: "tambahkan kartu ini ke database website dan battle sim" (4 gambar kartu); rincian di riwayat simulator #196 (RS-103).
- `cards.js`: TB02-001 「Path to Revenge」, TB02-002 「Path to Repentance」, TB02-003 「Path to Salvation」 Doctor Doom, TB03-011 「Chaos Revival」 Scarlet Witch, semua TR. Keputusan pemilik: teks yang belum ada diisi terjemahan fan berlabel — `fan:1` untuk 001/003/TB03-011 (teks Indonesia fan), `fan:3` baru untuk TB02-002 (teks Indonesia resmi, teks Inggris fan; lencana "ID+EN*", `isFanEnOnly()` dan catatan di lightbox).
- `data.js`: set TB02 dan TB03 (nama sementara "Treasure Booster"). Kode deck: TB02 'O', TB03 'P' (`SER2L`, sama dengan mesin simulator).
- Gambar dari kiriman pemilik → JPEG 500×698, sudut latar hitam, **watermark SAMPLE ditambahkan** (syarat izin gambar; TB02-003 sudah ber-watermark). TB02-002 cetakan Indonesia hanya di `images/`; tiga lainnya cetakan Inggris di `images/` dan `images/en/`. Thumbnail lewat `tools/make_thumbs.ps1`. Berkas baru, tidak menimpa → `sw.js` tetap.
- `cards/` 4 halaman + `sitemap.xml`: dibuat dengan skrip Node yang meniru `tools/generate_card_pages.py` (Python tidak terpasang di PC ini; keluaran untuk TB01-001 dicek identik). `api/v1/` dibuat ulang (`node tools/generate_api.js`).
- Cache-buster: `cards.js?v=8.26-tb02` (dulu 8.23-bp02n), `data.js?v=8.26-tb02` (dulu 7.55-cb01), di `index.html` dan `sim/index.html`.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.86`; `SIM_URL ?v=o2.86`, `sim-host.js?v=8.26-sim86`, versi 8.26.
- ⚠ **Server Battle Sim di-deploy (mesin 0.14.25) sebelum situs di-push**; kalau tidak, deck dengan kartu baru ditolak server di Ranked/Friend online.

### v8.25 — Battle Sim o2.85: kartu terpasang yang dilepas ke BATTLE dihitung sebagai gerakan, mesin 0.14.24 — 11 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`; server Battle Sim)*

Laporan pemain #133 (Sniper Beam tidak terpicu saat Groot melepas kartu terpasang ke BATTLE); rincian di riwayat simulator #195 (RS-101).
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.85`; `SIM_URL ?v=o2.85`, `sim-host.js?v=8.25-sim85`, versi 8.25. `cards.js`, gambar dan `sw.js` tidak berubah.
- ⚠ **Server Battle Sim di-deploy (mesin 0.14.24) sebelum situs di-push**, supaya mesin browser dan server sama.

### v8.24 — Battle Sim o2.84: BP02 Doomsday dibuka di semua mode, mesin 0.14.23 — 9 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`; server Battle Sim)*

Permintaan pemilik: "aktifkan set BP02 di battle sim" (riwayat simulator #192; sebelumnya #184: tunggu izin; bila dibuka = semua mode).
- `HIDDEN_SETS` di `sim.js` kini kosong: 100 kartu BP02 dimuat dan bisa dipakai di Practice, Ranked, Friend online, Same device dan Sandbox.
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.84`; `SIM_URL ?v=o2.84`, `sim-host.js?v=8.24-sim84`, versi 8.24. `cards.js`, gambar dan `sw.js` tidak berubah.
- ⚠ **Server Battle Sim WAJIB di-deploy (mesin 0.14.23) sebelum situs di-push**; kalau tidak, deck BP02 diterima di browser tetapi ditolak server di Ranked/Friend online.

### v8.23 — BP02 Doomsday: nomor resmi 8 kartu (dulu nomor sementara) dan nama resmi 8 kartu; Battle Sim o2.83 — 9 Desember 2026 *(`cards.js`, `images/`, `images/t/`, `images/en/`, `images/en/t/`, `cards/`, `sitemap.xml`, `sw.js`, `index.html`, `sim/`, `sim-host.js`)*

- Nomor dan nama resmi diambil dari gambar kartu resmi versi Indonesia (diterima dari tim MHR Indonesia, **belum dipublikasikan**; gambar & teks Indonesia resmi tetap di repo internal sampai ada izin pemilik). Teks efek `e`/`e_en` tidak berubah.
- **Nomor sementara (`np:1`) dihapus.** Pindah nomor: 「Photon Missiles」Captain Marvel 097→**087**, 「Flight in Space」Captain Marvel 098→**088**, 「Photonic Relay」Spectrum 096→**089**, Professor X 089→**094**, Gambit 094→**095**, Nightcrawler 095→**096**, Beast 087→**097**, Iceman 088→**098**. Doombot 090–093 sudah benar.
- **Nama resmi** menggantikan nama penggemar (`fan:2`, teks EN/ID tetap terjemahan penggemar): 008 「Spinning Pile Driver」Red Guardian, 010 「Counter Strike」Shang-Chi, 018 「Master and Integrate」Bruce Banner, 019 「Ability Processor」**Sentinels**, 020 「Devourer of Mutant」**Sentinels**, 094 「Mutant Recruit」Professor X, 096 「Shadow Prowl」Nightcrawler, 097 「Forbidden Specimen」Beast. Trait BP02-074 Thanos → `Eternal Titan` (satu trait, sama dengan kartu Thanos lain).
- Gambar 8 kartu itu dipindah ke nomor barunya (22 berkas di `images/`, `images/t/`, `images/en/`, `images/en/t/`, isi diverifikasi md5) → berkas lama ditimpa kartu lain, jadi **`sw.js` CACHE_VERSION v20 → v21**. `cards/` 14 halaman dibuat ulang + `sitemap.xml` (`tools/generate_card_pages.py`). `cards.js?v=8.23-bp02n` (juga `sim/index.html`). `api/v1` tidak berubah (BP02 pre-release).
- Battle Sim o2.83 (`sim-host.js?v=8.23-sim83`, `SIM_URL` o2.83): kunci resolver 8 kartu ikut nomor resmi, label efek memakai nama resmi, RS-097 diperbarui; BP02-022 Invisible Woman kini boleh ditempel ke Karakter sendiri mana pun selama ada Karakter Lv4 milik sendiri (keputusan pemilik, RS-100); "nama sama" BP02-020 Sentinels dihitung dari nama karakter (RS-095). Riwayat simulator #190–#191. BP02 tetap disembunyikan. Server: `sim-cards-bp02.js` berubah (hanya kartu BP02) → deploy sebelum BP02 dibuka.
- **Migrasi nomor lama:** `index.html` menukar sekali deck di localStorage (isi deck, versi kartu per deck & umum, `cloudCode`; penanda `store.bp02v823`). Data akun ditukar oleh SQL internal `mhr_decklab_v823_bp02_renumber_migrate.sql` (hitungan 9 Des: decks 13, deck_versions 17, deck_shares 4, collection 1), dijalankan tepat sebelum push; cadangan di `bp02_v823_backup`. Link `#d=` yang sudah tersebar di luar situs tidak bisa ditukar.

### v8.22 — Battle Sim o2.82: efek BP02-021 Magneto 「Polarity Inversion」 dan BP02-022 Invisible Woman 「Force Field Smash」 (BP02 100/100, tetap tersembunyi) — 9 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`; server Battle Sim)*

- Efek 2 kartu BP02 terakhir dipasang di Battle Sim (riwayat simulator #188–#189); semua 100 kartu BP02 kini punya efek. Keputusan pemilik K-54 (RS-100): Invisible Woman hanya bisa ditempel ke Karakter milik sendiri dengan Lv saat ini tepat 4. **BP02 tetap disembunyikan.**
- Mesin tidak berubah (0.14.22). `sim/` di-generate ulang (`sim-cards-bp02.js`, `sim-rules.js` RS-100, `sim-updates.js`, `index.html` `?v=o2.82`); `SIM_URL ?v=o2.82`, `sim-host.js?v=8.22-sim82`. `cards.js` dan `sw.js` tidak berubah.
- Server Battle Sim: `sim-cards-bp02.js` berubah, hanya dipakai kartu BP02 → situs boleh di-push dulu; server di-deploy sebelum BP02 dibuka.

### v8.21 — BP02 Doomsday lengkap 100 kartu: +BP02-021 Magneto 「Polarity Inversion」 (UR/MR/SEC) dan BP02-022 Invisible Woman 「Force Field Smash」 (SEC) — 9 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `index.html`, `sim/index.html`)*

- Dua kartu terakhir BP02 dari spoiler resmi Inggris (poster "BP02 New Cards Preview" ASZN/CARDFUN + gambar kartu SEC); nomor terbaca langsung di kartu.
  - **BP02-021 「Polarity Inversion」Magneto** — Biru, Lv6, R-2, Power 1500, Mutant/X-Men/Hellfire Club, UNIQUE, rarity UR + MR + SEC.
  - **BP02-022 「Force Field Smash」Invisible Woman** — Biru, Lv4, R-2, Power 3000, Multiverse/Human/Fantastic Four, rarity **SEC** (hanya varian SEC yang sudah terlihat; rarity reguler belum diketahui, pola BP02-071).
  `fan:1`: nama & teks Inggris resmi. **Teks Indonesia belum ada** (`e:""`), jadi situs menampilkan teks Inggris untuk kedua kartu sampai terjemahan penggemar diisi.
- Total BP02 di situs: **100 kartu** (001–100, tanpa nomor ganda; 10 di antaranya, 087–096, masih bernomor SEMENTARA `np:1`). Rush Point 119/120 tidak dihitung.
- Gambar: 4 sumber dipotong ke batas kartu lalu diubah ke 500×698 → `images/` dan `images/en/` (BP02-021.jpg, _MR, _SEC, BP02-022.jpg), thumbnail 240 px lewat `tools/make_thumbs.ps1`.
  Semua berkas baru, tidak ada yang ditimpa → `sw.js` tetap v20. Sumber disimpan di `mhr-deck-lab-internal/Claude outputs/BP02-021-022/`.
- `cards/BP02-021.html` dan `cards/BP02-022.html` baru; `sitemap.xml` +2 URL (lastmod 2026-12-09). `api/v1` tidak berubah (BP02 pre-release).
- `index.html`: fungsi baru `hasIdText()` dipakai `cardLangInfo()` dan `cardLangBadgeHTML()` — kartu dengan `e:""` dianggap belum punya teks Indonesia, jadi tampil sebagai EN (lencana "EN") tanpa catatan "teks Indonesia di atas terjemahan penggemar" yang sebelumnya muncul padahal teks yang tampil teks Inggris resmi.
- `cards.js?v=8.21-bp02m` (juga di `sim/index.html`). Battle Sim: BP02 tetap tersembunyi; efek 021/022 belum ada di `sim-cards-bp02.js`.

### v8.20 — Battle Sim o2.81: efek BP02-001 Thor 「The Storm Descends」 (BP02 98/98, tetap tersembunyi) — 8 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`; server Battle Sim)*

- Efek BP02-001 Thor dipasang di Battle Sim (riwayat simulator #187): saat Power Karakter lawan di FIELD berkurang, Thor Power+1000; bila Power Karakter itu lebih rendah → di-Prune (ONCE PER TURN). Bacaan RS-099; keputusan pemilik K-53: Karakter lawan yang sudah Retreat (mis. karena Power 0) tetap di-Prune dari RETREAT. **BP02 tetap disembunyikan.**
- Mesin tidak berubah (0.14.22). `sim/` di-generate ulang (`sim-cards-bp02.js`, `sim-rules.js`, `sim-updates.js`, `index.html` `?v=o2.81`); `SIM_URL ?v=o2.81`, `sim-host.js?v=8.20-sim81`. `cards.js` dan `sw.js` tidak berubah.
- Server Battle Sim: `sim-cards-bp02.js` berubah, hanya dipakai kartu BP02 → situs boleh di-push dulu; server di-deploy sebelum BP02 dibuka.

### v8.19 — BP02 Doomsday: +BP02-001 Thor 「The Storm Descends」 (UR/MR/SEC) — 8 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `index.html`, `sim/index.html`)*

- Kartu baru dari spoiler resmi Inggris: **BP02-001 「The Storm Descends」Thor** — Merah, Lv6, R-2, Power 3500, Asgard/Avengers, rarity UR + MR + SEC.
  `fan:1`: nama & teks Inggris resmi, teks Indonesia terjemahan penggemar (format [UNIQUE]/[TRIG] seperti kartu BP02 lain). Total BP02 di situs: **98 kartu**.
- Gambar: 3 sumber (UR, MR, SEC) dipotong bingkai hijau tipisnya lalu diperkecil ke 500×698 → `images/` dan `images/en/` (BP02-001.jpg, _MR, _SEC),
  thumbnail 240 px lewat `tools/make_thumbs.ps1`. Semua berkas baru, tidak ada yang ditimpa → `sw.js` tetap v20.
- `cards/BP02-001.html` baru; `sitemap.xml` +1 URL (lastmod 2026-12-08). `api/v1` tidak berubah (BP02 pre-release).
- `cards.js?v=8.19-bp02l` (juga di `sim/index.html`). Battle Sim: BP02 tetap tersembunyi; efek BP02-001 belum ada di `sim-cards-bp02.js`.

### v8.18 — Beranda: Start Here (Learn to Play) jadi headline untuk yang belum login — 8 Desember 2026 *(`home-ui.js`, `index.html`)*

- Permintaan Data: pengunjung yang **belum login** (tampilan `full` dan `short`) sekarang disambut hero **"New to Marvel Hero
  Rush? Learn to play."** (`learnHeroHTML()`), menggantikan pita Start Here yang dulu ada di bawah hero Battle Sim. Kiri: judul,
  tombol ▶ Start learning (atau ▶ Continue: pelajaran berikutnya bila sudah mulai) + tautan ke Learn to Play di Battle Sim.
  Kanan: daftar pelajaran 0–7 dengan menit baca, pelajaran berikutnya disorot, bar progres, dan tautan Glossary / Rules quiz /
  Which Starter Deck?. Bila `learn-ui.js` gagal dimuat, kanan diganti 4 langkah statis.
- Hero Battle Sim turun ke bagian kedua untuk yang belum login, dalam ukuran ringkas (`bs-user bs-second`).
- Yang **sudah login** tidak berubah: hero Battle Sim tetap headline, kartu kecil Learn to Play tetap di bawah Welcome back.
- Pengunjung belum login yang sudah menyelesaikan semua pelajaran kembali ke urutan lama (hero Battle Sim + kartu Next steps).
- `home-ui.js?v=8.18`.

### v8.17 — K2: bundle 2 pemain jadi SD03 + SD04 — 8 Desember 2026 *(`learn-ui.js`, `index.html`, `tools/generate_learn_pages.js`, `tools/check_learn.js`, `learn/starter-decks.html`)*

- Keputusan Data: pasangan yang direkomendasikan untuk dua pemain = **SD03 (biru) + SD04 (hijau)**, menggantikan "Easiest pair:
  SD01 + SD03". Alasan di halaman: keduanya bertema BATTLE-BASE Move (SD03: 4 kartu, SD04: 5) dan memakai karakter yang sama
  (Captain America, New Captain America, Ant-Man, Hawkeye, Nick Fury). Tidak disebut "easiest": SD04 lebih rumit (RETREAT/
  prune/VOID 6 vs 3), jadi hijau disarankan untuk pemain yang sudah paham dasar. Biru + hijau bisa digabung jadi satu deck
  (maks 2 warna, 101.1). SD05 + SD06 tetap pasangan terbaru.
- Kotak "Not sure? Start here": deck pertama SD03 (3 dari 18), lalu SD01 (4 dari 18); baris baru "Two players" menaut ke
  `#learn/starter-decks/duo` (menggulir ke bagian bundle).
- Tombol beli bundle (`k2-starter`) pindah ke SD03 + SD04 (tampil hanya bila kedua set lolos `CFG.sets`; saklar masih mati).
- `check_learn.js`: jumlah kartu BATTLE-BASE Move SD03/SD04 dihitung ulang dari `cards.js`; rute `duo` dikenali.
  Ringkasan statis `learn/starter-decks.html` ikut diperbarui.
- `learn-ui.js?v=8.17`.

### v8.16 — K2 "Which Starter Deck should you buy?" (#learn/starter-decks) — 8 Desember 2026 *(`learn-ui.js`, `index.html`, `tools/generate_learn_pages.js`, `tools/check_learn.js`, `learn/`, `sitemap.xml`)*

- Halaman baru Start Here (bahasa Inggris, untuk pemula US) lewat mesin `EXTRA` yang sama dengan glossary/quiz/next-steps:
  lead, kotak "Not sure? Start here", tabel perbandingan SD01–SD06 (deck, warna, karakter sampul, gaya, kompleksitas teks;
  di layar ≤640px jadi kartu bertumpuk), satu bagian per deck dengan kartu sampul `-001` (`cardBox`, teks resmi dari
  `cards.js`), bundle 2 pemain (SD05+SD06 terbaru + catatan PB02; pasangan utama diganti SD03+SD04 di v8.17), langkah sesudahnya.
  Rute `#learn/starter-decks/<sd01..sd06>` menggulir ke deck itu.
- Kompleksitas = bacaan kami dari teks kartu, bukan hasil turnamen: jumlah kartu (dari 18) yang memuat RETREAT/prune/VOID
  (SD01=4, SD02=6, SD03=3, SD04=6, SD05=8, SD06=14) dan kartu Hero File tanpa teks (SD01–SD04: 2, SD05/SD06: 0).
  Tanpa harga/stok. SD05/SD06 disebut dengan kode + warna (nama resmi Inggris belum ada).
- Tombol beli: `MHRBuyUS.render('k2-starter', <kode set>)` per deck dan di bundle (v8.17: SD03+SD04); saklar `buy-us.js` masih mati,
  jadi belum tampil.
- Placeholder "Starter Deck guide … coming soon" di Pelajaran 7 dan Next steps diganti tautan ke halaman baru; "Where to
  buy" tetap coming soon (K7). Tile baru "Which Starter Deck?" di "After the lessons"; langkah "Pick a starter deck" di
  Next steps.
- `generate_learn_pages.js`: `learn/starter-decks.html` (ringkasan statis dari `MHRLearn.starters`), tautan MORE di semua
  halaman learn/, sitemap. `check_learn.js`: halaman baru ikut dicek tautannya; jumlah RETREAT/prune/VOID dan Hero File
  dihitung ulang dari `cards.js`, nomor kartu yang disebut wajib ada.
- `learn-ui.js?v=8.16`.

### v8.15 — Site Guide: Play Areas memakai board playmat Pelajaran 2 — 8 Desember 2026 *(`index.html`, `learn-ui.js`)*

- Diagram FRONT/WING/BACK lama (`.pd-field`) dan kotak BASE di bagian Play Areas diganti board playmat yang sama dengan
  Pelajaran 2 (FIELD emas, BATTLE merah, BASE biru, TIMELINE, RUSH POINT DECK, VOID, RETREAT, DECK).
- `svgMat(cap)` di `learn-ui.js` kini menerima keterangan pengganti dan diekspor sebagai `MHRLearn.mat`; `renderPanduan`
  mengisi `[data-pdmat]` setelah GUIDE dirender. Keterangan versi Guide menaut ke Battle Phase dan pelajaran "The board".
  Diagram lama tetap ada sebagai cadangan bila `learn-ui.js` gagal dimuat.
- `learn-ui.js?v=8.15`.

### v8.14 — Site Guide: ringkasan Start Here + cross-check isi — 8 Desember 2026 *(`index.html`, `learn-ui.js`)*

- **Quick Start** (bagian baru paling atas Site Guide, `#pd-cepat`, juga di daftar isi): ringkasan 8 pelajaran
  Start Here dalam 8 kotak, masing-masing dengan tautan ke pelajaran lengkap; plus tautan ke kuis dan Glossary.
- Cross-check Site Guide vs pelajaran K1 vs teks CR 1.03/1.05 (docx di `mhr-deck-lab-internal`). Ditambahkan ke Guide:
  - giliran pertama pemain pertama: Draw Phase (ambil 2) tetap berlaku (303.2.a.2.1);
  - Action CALL: ke posisi BATTLE kosong atau ke BASE;
  - Attack Range: Character di BASE tidak bisa diserang;
  - Counter Step: R jadi 0 / tidak ada target sah dalam R / tidak bisa menyerang → efek diselesaikan, battle selesai
    (303.2.a.4.3.2.5, .2.7, 303.2.a.4.6).
- Pelajaran 5, kotak "R drops to 0": bunyi "R becomes 0 … end the battle" adalah teks CR 1.01 yang direvisi di 1.02.
  Hasilnya tetap sama (battle selesai), tetapi alasan dan rujukan kini mengikuti CR 1.03/1.05
  (303.2.a.4.3.2.5 + .2.7 + 303.2.a.4.6; Select Target 303.2.a.4.3.1.3 + .1.5). Penjelasan soal kuisnya ikut disesuaikan.
- `learn-ui.js?v=8.14`.

### v8.13 — Pelajaran 5: label RUSH POINT DECK di papan walkthrough — 8 Desember 2026 *(`learn-ui.js`, `index.html`)*

- Di papan "Walk through one turn", judul "RUSH POINT DECK" melewati batas kotaknya (lebar 138). Kini dua baris
  ("RUSH POINT" / "DECK"); fungsi `area()` di `walkBoard` menerima judul berupa array. `learn-ui.js?v=8.13`.

### v8.12 — Battle Sim o2.80: cache-buster `SIM_URL` — 8 Desember 2026 *(`sim-host.js`, `index.html`)*

- `SIM_URL` di `sim-host.js` masih `sim/index.html?v=o2.78` (terlewat di o2.79 dan o2.80), sehingga browser/Cloudflare bisa tetap
  memuat Battle Sim lama. Kini `?v=o2.80`; `sim-host.js?v=8.11-sim80` di `index.html`. Isi `sim/` tidak berubah.
- Server o2.80 (mesin 0.14.22) sudah dibangun (`online/build3.js`) dan lolos uji lokal; deploy staging → produksi oleh pemilik
  (riwayat simulator #186).

### v8.11 — Ruling ASSAULT + ONSLAUGHT = 2 Rush Point, Counter Step berhenti saat R jadi 0, Walk through bergaya playmat — 7 Desember 2026 *(`learn-ui.js`, `index.html` (`GUIDE` + CSS), `learn/`, `sim/` (o2.80))*

- **Keputusan Data (mengubah ruling v8.06/v8.07):** Character dengan ASSAULT + ONSLAUGHT yang menyerang Character lain dan
  Wins the Fight **tetap** mendapat +1 Rush Point dari ONSLAUGHT, jadi total **2 Rush Point**. Diperbarui di tabel hasil serangan
  (pelajaran 5, teks + `<desc>`), kata kunci ONSLAUGHT di pelajaran 6, glossary ONSLAUGHT dan Site Guide (`GUIDE`).
  **Battle Sim o2.80 (mesin 0.14.22) ikut diperbarui:** Rules RS-064 + Updates; rincian di riwayat simulator #186. Perlu deploy server.
- **Pelajaran 5, Counter Step:** kotak baru "R drops to 0? The battle is over": bila efek membuat R penyerang jadi 0 di Counter
  Step, efek yang sedang berjalan diselesaikan lalu battle berakhir, tanpa Confirmation Step (303.2.a.4.3.2.5; juga di Select
  Target Step, 303.2.a.4.3.1.3). Diagram alur serangan ikut menyebutnya; soal kuis baru (bank 25 → 26).
- **Walk through one turn (pelajaran 5):** papan dua sisi lama (`boardSVG()`, dihapus) diganti `walkBoard()` dengan format
  playmat pelajaran 2: TIMELINE (jumlah Rush Point) + RUSH POINT DECK (sisa), FIELD emas = panel BATTLE merah + panel BASE biru,
  VOID / RETREAT / DECK / HAND. Sisi lawan diputar 180° sehingga FRONT berhadapan. Slot BATTLE menampilkan **gambar kartu asli**
  (SD01-013, SD01-012, SD02-012, SD02-013, SD03-012, SD02-004) dengan nama + Attack Power; kartu baru masuk FIELD = garis putih
  putus-putus, yang berubah di langkah itu = emas. Layar ≤640px: bisa digeser ke samping.
- Narasi Walk through: 「Hero File」Vision ditulis Lv2 (sesuai `cards.js`), sebelumnya keliru Lv3.

### v8.10 — Pelajaran 3: giliran pertama tetap boleh Base Deployment — 7 Desember 2026 *(`learn-ui.js`, `index.html` (`GUIDE`), `learn/`)*

Permintaan pemilik: pemain pertama di giliran pertamanya selain hanya boleh CALL 1 Character, tetap boleh set kartu face-down
dan draw 1 kartu. Sebelumnya hanya disebut sekilas ("may still do Base Deployment").
- Kotak "The first player's first turn is limited" di pelajaran 3 kini dua bagian: yang dibatasi (CALL 1×, Battle Phase dilewati)
  dan **"Still allowed on that turn"**: Base Deployment = set 1 kartu dari HAND face-down ke BASE lalu draw 1 (303.2.a.3.1.1),
  plus Draw Phase biasa (draw 2, 303.2.a.2.1).
- Soal baru di "Check yourself" pelajaran 3 (bank kuis 24 → 25 soal).
- Pelajaran 4 (One turn, phase by phase): label Base Deployment jadi "once per turn, first turn included".
- Rules (`GUIDE`, kotak giliran pertama): kalimat Base Deployment diperjelas dengan set face-down + draw 1.

### v8.09 — Pelajaran 2: papan bergaya playmat — 7 Desember 2026 *(`learn-ui.js`, `index.html`, `tools/generate_learn_pages.js`, `learn/`)*

Permintaan pemilik: diagram papan lama di pelajaran 2 (dua sisi, kotak polos) kurang informatif untuk pemain baru. Diganti dengan
`svgMat()`, satu sisi meja yang disusun seperti playmat (struktur mengikuti contoh gambar playmat dari pemilik; digambar sendiri
sebagai SVG, bukan salinan art):
- kiri **TIMELINE** ("9 here = you win") dan **RUSH POINT DECK** (9, face-down). Urutan fase **tidak** digambar di sini (sudah dibahas di pelajaran lain);
- tengah **BATTLE** berbentuk belah ketupat: FRONT di atas, WING kiri/kanan, BACK di belakang FRONT, dengan angka besar
  1 · 2 · 2 · 3 = urutan serang (dijelaskan di pelajaran 5). Slot hanya berisi nama + angka, tanpa keterangan posisi;
- bawah **BASE** 6 slot ("Up to 6 Characters or face-down cards. Can't attack or be attacked.");
- kanan **VOID**, **RETREAT** (face-up, public) dan **DECK** ("0 cards = you lose");
- Tiga lapis area: **FIELD** = bingkai putus-putus emas yang membungkus panel **BATTLE** (isian & garis merah) dan panel
  **BASE** (isian & garis biru, slot putus-putus biru); label BATTLE/BASE ikut berwarna merah/biru. HAND tidak ada di meja → satu kalimat di bawah diagram
  (menggantikan deretan chip area lama).
- Tiap area punya keterangan singkat di dalam kotaknya. Teks alternatif (`<desc>`) menjelaskan seluruh tata letak, dan halaman
  statis `learn/the-board.html` memakai teks itu.
- Layar ≤640px: diagram tetap utuh (min. 600px) dan bisa digeser ke samping, dengan petunjuk "Swipe sideways…". Halaman tidak
  melebar dan keterangan gambar tetap terlihat. Fungsi `boardSVG()` dua sisi tetap dipakai "Walk through one turn" di akhir pelajaran 5.

### v8.08 — K1 penutup: Glossary, Final quiz, Next steps + SEO Start Here — 7 Desember 2026 *(`learn-ui.js`, `home-ui.js`, `set-ui.js`, `index.html`, `tools/generate_learn_pages.js`, `tools/generate_card_pages.py`, `cards/*.html`, `tools/check_learn.js` baru, `learn/` (+ `glossary.html`, `quiz.html`, `next-steps.html`), `og-learn.jpg` baru, `sitemap.xml`)*

Semua tanpa login dan tanpa database baru. Bahasa Inggris, fan-made.
- **`#learn/glossary`** (+ `#learn/glossary/<istilah>` untuk tautan langsung): 56 istilah = 8 kata kunci bab 305 CR (COUNTER,
  BLOCK, DOUBLE ATTACK, ASSAULT, AIR STRIKE, UNIQUE, QUICK ATTACK, ONSLAUGHT; nomor pasal ditampilkan) + semua Key terms
  pelajaran (diambil otomatis dari `LESSONS[].terms`, istilah yang sama digabung). Pencarian langsung (saring DOM, fokus
  keyboard HP tetap), filter All / Keywords, tautan balik ke pelajaran asal, dan tautan ke entri **Rules Battle Sim**
  (`#sim/rules/GB-xx|RS-xxx`, 29 entri; judul disalin dari `sim/sim-rules.js`). Key terms di tiap pelajaran kini menaut ke glossary.
- **`#learn/quiz`**: 10 soal acak dari bank "Check yourself" (24 soal): 1 soal per pelajaran + 2 acak. Jawaban + penjelasan per
  soal, skor di akhir, daftar pelajaran yang perlu diulang dan daftar kesalahan. Skor terbaik hanya di `localStorage`
  (`mhr_learn_v1.quiz`), tidak dikirim ke server.
- **`#learn/next-steps`**: Deck Builder, Tournament Decks, Battle Sim (Learn to Play → latihan lawan bot, butuh akun gratis),
  Weekly Rush, dan placeholder "coming soon" Starter Deck guide (K2) dan Where to buy (K7) tanpa tautan.
- **Daftar `#learn`**: blok "After the lessons" (kuis, glossary, next steps); tombol utama ke Next steps setelah semua selesai.
  Kotak akhir pelajaran 7: "Continue: Next steps" + "Take the final quiz".
- **Beranda** (`home-ui.js`): setelah semua pelajaran selesai, pita/kartu ajakan belajar disembunyikan di semua mode
  (termasuk sudah-login) dan diganti kartu kecil "Continue →" ke Next steps.
- **Tautan internal**: popup kartu menampilkan kata kunci 305 di teks kartu (+ COUNTER ACTI) → glossary, plus "How to read a
  card" → pelajaran 1 (popup tertutup saat tautan diklik). Halaman Set starter deck (SD..) dapat tombol "Learn to play".
- **Halaman statis kartu `cards/*.html`** (517 berkas): tautan kedua di bawah "Buka di MHR Deck Lab →", yaitu "New to Marvel Hero
  Rush? Start Here: How to Play →" ke `https://mhrdecklab.com/learn/` (+ gaya `a.learn`). Template di
  `tools/generate_card_pages.py` (`LEARN_URL`) sudah ikut diubah. Karena Python tidak tersedia, berkas ditulis lewat port Node
  1:1 dari `render()`; port itu lebih dulu dicek menghasilkan ke-517 halaman lama byte demi byte. Jadi menjalankan generator
  Python nanti tidak akan mengubah halaman ini lagi. Tiap berkas hanya bertambah 2 baris; `<lastmod>` kartu di sitemap tidak diubah.
  Tambahan: semua 517 halaman (454 karakter + 63 Rush Point) juga mendapat tautan "How to read a card →" ke
  `learn/deck-and-cards.html` (pelajaran 1, yang juga menjelaskan kartu Rush Point; `READ_CARD_URL` di `render()`, tanpa syarat).
  Ditulis dengan port Node yang sama; port lebih dulu dicek identik dengan halaman yang ada.
  Tambahan: semua 517 halaman juga menaut ke "Glossary: keywords and game terms →" (`learn/glossary.html`, `GLOSSARY_URL`).
  Urutan tautan di bawah "Buka di MHR Deck Lab →": Start Here → How to read a card → Glossary.
- **SEO / berbagi**: `share-preview.js` hanya untuk link binder/deck (Worker `/b/`, `/d/`), jadi Start Here tetap memakai
  halaman statis `learn/*.html`. Generator kini: banner baru **`og-learn.jpg`** (1200×630) + `og:image:width/height/alt`,
  `og:locale`, JSON-LD (Course / Article / DefinedTermSet / Quiz), tautan prev/next & "Start Here" antar halaman statis, Key
  terms menaut ke `learn/glossary.html#<id>`, dan 3 halaman baru masuk `sitemap.xml`.
- **`tools/check_learn.js`** (baru): cek id & judul Rules Battle Sim vs `sim/sim-rules.js` dan rute `sim-host.js`, id glossary
  unik, semua tautan `#…` di halaman Start Here menuju halaman yang dikenal, dan bank kuis valid. Jalankan setelah mengubah
  `learn-ui.js`: `node tools/check_learn.js` lalu `node tools/generate_learn_pages.js`.
- **`tools/generate_card_pages.py`**: dulu menulis ulang seluruh `sitemap.xml` hanya dengan beranda + kartu, jadi URL `learn/`
  hilang setiap kali halaman kartu dibuat ulang. Kini `<url>` lain yang sudah ada (bukan beranda, bukan `cards/`) dipertahankan
  apa adanya tepat sesudah beranda (`other_url_blocks()`); jumlah URL di pesan akhir ikut menghitungnya. Python tidak terpasang
  di mesin pengembangan saat ini, jadi logika diuji lewat port 1:1 di Node terhadap `sitemap.xml` sekarang: hasilnya identik,
  idempoten, dan 12 URL `learn/` tetap ada saat kartu baru ditambahkan.

### v8.07 — Ruling K-52: ONSLAUGHT + AIR STRIKE tetap dapat +1 Rush Point — 7 Desember 2026 *(`learn-ui.js`, `index.html` (`GUIDE`), `learn/effects-and-keywords.html`, `learn/battle.html`)*

- **Keputusan Data** (7 Des 2026, pertanyaan K-52 dari pengecekan Battle Sim): Character dengan ONSLAUGHT yang menyerang area berisi Character lewat AIR STRIKE (dihitung sebagai Weakness) tetap mendapat +1 Rush Point. Yang tidak mendapat tambahan hanya Fight yang dimenangkan lewat ASSAULT (v8.06).
- Teks v8.06 "ONSLAUGHT hanya untuk Weakness kosong" diperbaiki di pelajaran 6, tabel hasil serangan (pelajaran 5: "1 more, not on an ASSAULT win") dan Site Guide.
- Battle Sim (repo `mhr-simulator`, mesin 0.14.21 / o2.79) memang sudah memberi +1 untuk AIR STRIKE; hanya catatan ruling di sana yang diperbarui.
- `learn-ui.js?v=8.07`; halaman statis dibuat ulang.

### v8.06 — Ruling terkonfirmasi: BLOCK, Double Attack, target baru, ONSLAUGHT vs ASSAULT — 7 Desember 2026 *(`learn-ui.js`, `index.html` (`GUIDE`), `learn/battle.html`, `learn/effects-and-keywords.html`)*

Jawaban Data atas pertanyaan ruling di laporan v8.05, kini ditulis di pelajaran 5–6, Walk through one turn dan Site Guide (`GUIDE`):
- **BLOCK**: setelah BLOCK memindahkan target, Counter Step tetap berlanjut bergantian sampai kedua pemain pass berturut-turut.
- **Double Attack**: serangan kedua tidak harus langsung; Character lain di kelompok yang sama boleh menyerang dulu (WING 1 → WING 2 → WING 1 lagi), tetapi kesempatan itu hilang begitu giliran serang pindah kelompok (FRONT → WING → BACK).
- **Target baru**: setelah target tidak sah, penyerang boleh memilih Character yang baru di-COUNTER CALL sebagai target baru.
- **ONSLAUGHT vs ASSAULT**: ONSLAUGHT hanya menambah Rush Point bila menyerang Weakness kosong, tidak untuk fight yang dimenangkan lewat ASSAULT.
- **QUICK ATTACK dan ONSLAUGHT** sudah resmi sejak SD05/SD06 rilis.
- Pelajaran 6: kotak NEW "CR 1.03 tidak mencantumkan QUICK ATTACK/ONSLAUGHT" diganti tip "sudah resmi sejak SD05/SD06"; contoh urutan Double Attack; tabel hasil serangan: "ONSLAUGHT: 1 more, empty spot only". Walk through langkah 11 kini menyebut 「Tough Guardian」Hulk yang baru di-COUNTER CALL sebagai target sah (tapi Thor kalah).
- `learn-ui.js?v=8.06`; halaman statis dibuat ulang.

### v8.05 — K1 lanjutan: visual How to Play + pelajaran 6–7 — 7 Desember 2026 *(`learn-ui.js`, `index.html`, `tools/generate_learn_pages.js`, `learn/`, `sitemap.xml`)*

Melengkapi #learn dari v8.04. Interaksi papan sungguhan tetap di Learn to Play Battle Sim (`#sim/learn`, 5 pelajaran di `app/sim-learn.js` repo `mhr-simulator`); halaman ini hanya menaut ke sana dan mengisi yang tidak dibahas di sana (efek & keyword, Counter Step dari sisi penyerang, Counter Phase, End Phase).
- **Diagram SVG inline** (vanilla, warna lewat kelas `.lnv-*` yang memakai variabel CSS situs, tiap diagram punya `<title>`/`<desc>` + satu kalimat caption): papan FRONT/WING/BACK/BASE (pelajaran 2, menggantikan diagram HTML lama), jarak serang FRONT–FRONT = 1 / WING–WING = 3 / BACK–BACK = 5 (pelajaran 5), urutan 6 fase satu giliran (pelajaran 4, menggantikan deretan pil), alur satu serangan Select Target → Counter Step → Confirmation dengan panah "retarget" dan kotak ungu NEW 1.05 (pelajaran 5), tabel hasil menang/kalah/seri/Weakness + QUICK ATTACK/ONSLAUGHT/ASSAULT (pelajaran 5).
- **Kartu beranotasi** (pelajaran 1): SD05-003 「Guardian of Earth」Ancient One, selalu gambar cetakan Inggris `images/en/`, 11 pin bernomor di margin + daftar keterangan (nilai dari `cards.js`, nomor pasal 201.5–201.14).
- **Walk through one turn** (akhir pelajaran 5, disebut dari pelajaran 4): 14 langkah Next/Back dengan narasi dan papan SVG per langkah, tanpa mesin permainan; kartu rilis saja (Hero File Hulk/Iron Man/Thor/Vision, Captain America, Tough Guardian Hulk). Fokus dua momen yang paling membingungkan: Action Phase (fase "sunyi", urutan bebas) dan Counter Step (bertahan dulu, COUNTER CALL ke Weakness → target tidak sah → pilih target lagi, batas COUNTER CALL Battle Phase vs Counter Phase). Tombol ≥44px, tombol panah ← → saat fokus di dalam widget, teks langkah diumumkan lewat `aria-live`. Di halaman statis hanya narasi berupa daftar.
- **Pelajaran 6 Effects and keywords**: cara membaca efek (tipe, lokasi/kondisi, teks), TRIG/AUTO/ACTI/COUNTER ACTI (201.10), "may" = opsional (304.1.a–b), urutan resolusi (304.1.c–g, 304.2.b), kotak NEW 1.04 reveal efek dari HAND (304.1.g.4, 304.2.d), kotak NEW 1.04/1.05 efek yang tak bisa menaruh kartu (304.2.e, 304.1.m), 8 keyword 305.1–305.8 dengan **nama sesuai kartu Inggris** (Double Attack, AIR STRIKE; nama rulebook DOUBLE ATTACK/AIR-ATTACK ditulis dalam kurung), contoh kartu SD02-004, SD04-004, SD02-016, SD01-017, SP01-052, SD06-001.
- **Pelajaran 7 Your first deck**: starter deck SD01–SD06 (satu warna masing-masing) → tautan `#set/SD01`…`#set/SD06` dan `#set`; Deck Builder (`#build`), Tournament Decks, Battle Sim, Weekly Rush, Site Guide/FAQ/Official Rules. Tips deck pertama ditandai sebagai saran, bukan aturan. **Starter Deck guide** (K2) dan **Where to buy** (K7) hanya placeholder "coming soon" tanpa tautan. Kotak akhir 🎉 + `MHRBuyUS.render('k1-start-here')` pindah ke pelajaran 7 (komponen tetap mati).
- Pemain yang sudah menyelesaikan 6 pelajaran v8.04 kini melihat progres 6 dari 8; kartu "Continue learning" di Beranda muncul lagi sampai pelajaran 6–7 selesai.
- `tools/generate_learn_pages.js`: halaman statis kini 8 pelajaran (`learn/effects-and-keywords.html`, `learn/your-first-deck.html` baru) + sitemap; di Node diagram hanya berupa teks deskripsi + caption (tanpa SVG).
- `learn-ui.js?v=8.05`, CSS `.ln-fig`, `.lnv-*`, `.ln-anno`, `.ln-walk*`, `.ln-kw`, `.ln-tag` di `index.html`. `sw.js` tidak diubah (tidak ada berkas baru yang di-precache).

### v8.04 — K1 "Start Here: How to Play Marvel Hero Rush" (halaman belajar bertahap, tanpa login) — 7 Desember 2026 *(`learn-ui.js` baru, `learn/` baru, `tools/generate_learn_pages.js` baru, `home-ui.js`, `index.html`, `sw.js`, `sitemap.xml`)*

Pintu masuk belajar bermain untuk pemula total dan pemain TCG lain (gaya kurikulum: pelajaran pendek, visual, cek pemahaman). Tidak menggantikan Site Guide (`GUIDE`), Learn to Play Battle Sim, maupun tab Rules Battle Sim; halaman ini menaut ke Learn to Play untuk latihan langsung.
- **Rute** `#learn` (daftar tahap + bilah progres + tombol Continue) dan `#learn/<slug>`. Terdaftar di `PAGES`, `setPage` (`learn/<slug>`), hash awal dan `hashchange`. Judul tab dan meta description/og diganti per pelajaran lalu dikembalikan saat keluar (`MHRLearn.leave()` di `setPage`).
- **Isi pelajaran 0–5** (bahasa Inggris sederhana, kata-kata sendiri, nomor pasal CR lewat `pd-ref`): 0 apa itu MHR & cara menang · 1 deck & anatomi kartu · 2 papan (FIELD/BATTLE/BASE + area luar) · 3 memulai permainan · 4 satu giliran (Base Deployment, CALL & biaya Lv4+, BATTLE-BASE MOVE, Counter Phase, End Phase) · 5 bertarung (rearrange, urutan FRONT→WING→BACK, R & jarak, Counter Step, BOTH LOSE, Rush Point). Tiap pelajaran: tujuan, isi, Key terms, Check yourself (3 pilihan ganda + penjelasan), Previous/Next, kotak **Try it** ke `#sim/learn` (pelajaran Learn to Play yang sesuai disebut nomornya; Battle Sim butuh akun). Pelajaran 6–7 masih kerangka ("coming soon").
- Aturan **baru CR 1.05** (303.2.a.4.3.1.7–8 / .2.8–9: penyerang keluar dari BATTLE atau berubah tipe → battle berakhir) ditandai kotak ungu NEW + catatan "CR 1.05 is released in China; CR 1.03 is still the reference for Indonesian events."
- Kartu contoh (SD02-004, SD01-013) digambar dari `cards.js` (gambar thumbnail + `nm_en`/`e_en` resmi), tidak ada teks kartu yang diterjemahkan sendiri.
- **Progres**: `localStorage` `mhr_learn_v1` (`done`, `ans`, `last`). Pelajaran selesai otomatis bila semua soal dijawab benar, atau lewat tombol "Mark as complete".
- **Beranda** (`home-ui.js` `learnHTML`): tampilan full/short = pita "New to Marvel Hero Rush? Learn to play." tepat di bawah hero Battle Sim (4 langkah + Start learning/Continue + "Practise it in Battle Sim" → `#sim/learn`); tampilan user = kartu kecil "Continue learning" yang hilang setelah 6 pelajaran selesai. Aman gagal: tanpa `MHRLearn` pita tetap tampil tanpa progres (user: disembunyikan).
- **Panduan**: kotak tautan "New to Marvel Hero Rush? Start Here" di atas sub-tab Panduan + item pertama "Start Here: Learn to Play" di sub-menu Guide.
- Akhir pelajaran terakhir yang sudah jadi (5) memanggil `MHRBuyUS.render('k1-start-here')` (komponen tetap mati, konfigurasi `buy-us.js` tidak diubah).
- **SEO**: `tools/generate_learn_pages.js` membuat `learn/index.html` + `learn/<slug>.html` (title, meta description, og, isi pelajaran, redirect ke `#learn/<slug>`) dan memperbarui blok `learn/` di `sitemap.xml`. **Jalankan ulang setiap isi/judul pelajaran berubah:** `node tools/generate_learn_pages.js`.
- `learn-ui.js?v=8.04`, `home-ui.js?v=8.04`, `sw.js` STATIC_ASSETS + `./learn-ui.js` (CACHE_VERSION tidak dinaikkan, sama seperti v8.03), CSS `.ln-*` dan `.pd-learn` di `index.html`.
- **Site Guide (`GUIDE`) diperbarui ke kondisi terbaru** (keputusan Data, 7 Des 2026): warna Orange/Purple sudah rilis (SD05/SD06); kata kunci QUICK ATTACK & ONSLAUGHT (305.7–8) ditambahkan dengan **nama dari teks kartu resmi Inggris** (terjemahan CR 1.05 dan PDF ringkasan New & Changed di `mhr-deck-lab-internal` ikut diganti dari QUICK STRIKE/RAMPAGE); kotak ungu NEW 1.04/1.05 untuk: battle berakhir bila penyerang keluar dari BATTLE/berubah tipe, kartu HAND wajib di-reveal (304.1.g.4, 304.2.d), efek yang tak bisa menaruh kartu tidak boleh dipakai (304.1.m, 304.2.e), 304.2.f, aturan loop (304.1.n, 304.3, 304.4), Attached Card = [Card] (301.25.o), GAINED/Lose versi 1.04/1.05 (301.32–33); ACTI dipakai oleh *controller* (201.10.f.2). Ruling yang dikonfirmasi Data ditulis eksplisit: batas COUNTER CALL 1× per giliran untuk semua Counter Step digabung + 1× terpisah di Counter Phase; Lv4+ boleh langsung ke slot BATTLE yang dikosongkan biayanya (301.43, juga COUNTER CALL); nama dengan gelar = nama berbeda untuk batas 3 kopi (「Hero File」Hulk vs 「Tough Guardian」Hulk, 201.7.b). Tautan ke `#learn` di paragraf pembuka. Tab Official Rules 1.03 tidak diubah. CSS `.pd-box.new`, `.pd-new`.
- **Dokumen CR 1.05 buatan kita** (repo `mhr-deck-lab-internal`, bukan repo ini): `Marvel_Hero_Rush_Comprehensive_Rules_V1.05_EN.docx` (terjemahan tidak resmi) dan `MHR_CR_1.05_New_and_Changed_Rules.pdf` (ringkasan CR 1.05 vs 1.03, 8 hlm.) kini memakai nama keyword resmi (QUICK ATTACK, ONSLAUGHT) dan nama kartu resmi Inggris (「Genius Burden」Thanos, 「Sweet and Gentle」Chewie, 「Power Barrage」 dan 「Elegant Choice」). PDF dibuat ulang dengan script baru **`tools/cr105-new-and-changed/build.js`** di repo internal: teks aturan dibaca langsung dari docx, nama kartu dari `cards.js` repo ini (`../mhr-lab-x7k2m9/cards.js`), dicetak ke PDF lewat Chrome/Edge headless (Node 22+, tanpa paket npm). Jalankan `node tools/cr105-new-and-changed/build.js` dari root repo internal setiap docx, `build.js`, atau nama kartu di `cards.js` berubah. PDF jangan diedit langsung; aturannya tercatat di `CLAUDE.md` repo internal.

### v8.03 — Komponen "Buy in the US" + label afiliasi (MATI secara default) — 7 Desember 2026 *(`buy-us.js` baru, `set-ui.js`, `index.html`, `sw.js`)*

Persiapan teknis Minggu 0 rencana promosi US. Belum ada yang tampil di situs: komponen dimatikan sampai link afiliasi G4F resmi ada dan produk MHR benar-benar dijual di sana.
- `buy-us.js` (baru): `window.MHRBuyUS` dengan `config` (`enabled:false`, `url:''`, `retailer:'Goods4Fans'`, `sets:null`), `render(campaign, setKode)` dan `buildUrl(campaign)`. Selama `enabled:false` atau `url` kosong, `render()` mengembalikan string kosong.
- Saat aktif: tombol **🛒 Buy in the US** (`rel="sponsored nofollow noopener"`, tab baru) + label *"Affiliate link to Goods4Fans, a US retailer. We may earn a commission when you buy through this link, at no extra cost to you."* (G4F ditulis "US retailer", bukan official partner/authorized distributor).
- UTM otomatis: `utm_source=mhrdecklab`, `utm_medium=affiliate`, `utm_campaign=<halaman>` (mis. `set-sd01`); parameter yang sudah ada di link afiliasi dipertahankan. Hanya URL `https:` yang diterima.
- `sets:[...]` membatasi tombol ke set yang benar-benar distok toko (mis. `['SD01','BP01']`); `null` = semua set non-spoiler.
- Terpasang di halaman Set (`set-ui.js`, baris `st-actions`, tidak tampil untuk set spoiler). Halaman K1/K2/K3/K4/K7 nanti memanggil `MHRBuyUS.render('k2-starter')` dst.
- **Cara mengaktifkan** (oleh Data, setelah G4F mengirim link): edit `buy-us.js` → `url:'https://…'`, `enabled:true`, isi `sets` bila perlu, naikkan `?v=` script, lalu commit + push.
- `buy-us.js?v=8.03`, `set-ui.js?v=8.03`, `sw.js` (daftar STATIC_ASSETS; `CACHE_VERSION` tidak dinaikkan karena bukan gambar), CSS `.buyus`/`.buyus-btn`/`.buyus-note` di `index.html`.

### v8.02 — Events: Export CSV untuk organizer terverifikasi (standings, hasil match, decklist) — 7 Desember 2026 *(`events.js`, `events-ui.js`, `index.html`)*

Fitur baru: organizer terverifikasi bisa mengekspor data event yang sudah selesai ke CSV, untuk arsip dan laporan ke toko/sponsor.
- Tombol **⬇ Export CSV** di bar Organizer halaman detail event, hanya untuk event `finished` dan hanya untuk **organizer terverifikasi pemilik event** atau **admin**. Pembuat event yang belum terverifikasi melihat catatan bahwa fitur ini khusus organizer terverifikasi. Tidak tampil di event draft/registration/running, untuk pengguna biasa, tamu, atau organizer lain.
- Menu tiga pilihan, masing-masing satu berkas `mhr-<slug-event>-<YYYY-MM-DD>-<jenis>.csv`:
  **Players & standings** (`standings`: Place, Player, Points, Wins, Losses, Draws, Byes, OMW%, GW%, OGW%, Dropped, Dropped after round, Registration = Online/Guest/Walk-in) ·
  **Match results** (`matches`: Round, Round name, Stage = Swiss/Top cut/3rd place, Table, Player 1, Player 2, Score, Winner, Bye) ·
  **Decklists** (`decklists`, format panjang: Player, Deck name, Card number, Card name (EN), Qty; hanya organizer event itu / admin, sama dengan RLS `event_decklists`).
- Pemisah **koma** (default) atau **titik koma** (Excel dengan pengaturan regional Indonesia; persen ikut memakai koma desimal), diingat di `localStorage` (`mhr_csv_sep`).
- CSV: BOM UTF-8 (emoji & huruf non-Latin terbaca di Excel), CRLF, sel berisi pemisah/kutip/baris baru dikutip, perlindungan CSV injection (teks diawali `=` `+` `-` `@` diberi awalan `'`). Skor ditulis `2 - 1` supaya Excel tidak mengubahnya jadi tanggal.
- Privasi: hanya nama tampilan pemain seperti yang dimasukkan di event; tidak ada email, user id, atau data akun.
- Fungsi murni di `events.js` (`MHRSwiss.Export`: `csvCell`, `toCSV`, `standingsRows`, `matchRows`, `decklistRows`, `csvFileName`), bisa di-require di Node. Tanpa SQL baru: data diambil dari yang sudah dimuat halaman lewat RLS yang ada.
- Catatan RLS: `mhr_can_manage_event` = `organizer_id = auth.uid()` atau admin, jadi pembuat event yang belum terverifikasi pun bisa membaca semua data event miliknya (termasuk decklist) lewat API; gerbang "verified" untuk ekspor adalah aturan produk di UI, bukan RLS. Pemain & match event non-draft memang publik.
- `events.js?v=8.02`, `events-ui.js?v=8.02`, CSS `.ev-xlist`/`.ev-xitem` di `index.html`.
- Uji: 11 tes unit Node (kutip, koma, baris baru, emoji/non-Latin, nama diawali `=`, event kosong, pemain bye, drop, Bo1 draw/DL/pending, decklist, parse ulang, regresi Swiss tanpa rematch). Browser lokal dengan data tiruan: tombol tampil hanya untuk organizer terverifikasi pemilik (event selesai) & admin, tidak untuk draft/running, pengguna biasa, tamu, pembuat non-verified, atau organizer lain (10/10); tiga CSV diunduh dengan nama benar, diawali BOM, diparse ulang benar, pemisah `;` diingat; HP 390 px tanpa scroll horizontal; tanpa error JS.

### v8.01 — Gambar BP02 lebih tajam: 46 gambar di-upscale EDSR — 7 Desember 2026 *(`images/`, `images/en/`, `images/t/`, `images/en/t/`, `sw.js`, `index.html`)*

Pemilik (7 Des 2026): "upscale juga gambar lain di BP02 yang kualitasnya masih kurang bagus".
- Sumber gambar BP02 dari poster IG multi-kartu hanya ±306–340 px lebar, jadi sebelumnya sekadar diperbesar (Lanczos). Kini diproses ulang dengan model super-resolusi **EDSR x2** (OpenCV `dnn_superres`): perkecil ke ±340 px, EDSR x2, resize ke 500×698, unsharp ringan. Hasilnya teks efek dan garis lebih bersih, tetapi tetap terbatas oleh resolusi sumber (bukan setara scan asli).
- Dipilih lewat metrik keburaman (PSNR setelah diperkecil lalu diperbesar). 36 kartu buram: 028 029 030 033 034 038 039 040 046 047 048 053 055 056 057 058 059 060 061 065 066 067 068 069 075 076 077 079 080 081 082 097 098 100 119 120 (119 & 120 = Rush Point, tanpa `images/en`); ditambah 10 kartu bernomor sementara 087–096.
- Untuk kartu `fan:1` yang punya `images/en/`, berkas `images/en/` identik dengan `images/` (selisih piksel 0), jadi keduanya diperbarui sama. Thumbnail 240 px ikut dibuat ulang.
- `sw.js` CACHE_VERSION **v19 → v20** (gambar cache-first, wajib naik). Tidak ada perubahan `cards.js`, `api/v1`, atau Battle Sim.
- Model EDSR_x2.pb (±38 MB) diunduh di workspace sementara, TIDAK masuk repo.

### v8.00 — Battle Sim o2.78: efek 10 kartu BP02 bernomor SEMENTARA (087–096), BP02 97/97, mesin 0.14.20 — 7 Desember 2026 *(`sim/` (semua skrip), `sim-host.js`, `index.html`; server Battle Sim)*

Permintaan: pasang efek 10 kartu BP02 bernomor sementara dari v7.99 di Battle Sim (riwayat simulator #182).
- **Efek BP02: 97 dari 97 kartu.** Baru: 087 Beast, 088 Iceman, 089 Professor X, 090 / 091 / 092 / 093 Doombot, 094 Gambit, 095 Nightcrawler, 096 Spectrum.
  Resolver ada di satu blok "NOMOR SEMENTARA BP02-087…096" di akhir `sim-cards-bp02.js`.
- ⚠ **Nomor sementara:** begitu nomor resmi diketahui, kunci resolver di `sim-cards-bp02.js`, `cards.js`, gambar, dan halaman `cards/` harus diganti bersamaan.
- ⚠ **fan:2 (belum resmi):** 087, 088, 089, 094, 095 (terjemahan penggemar dari spoiler China).
- Rules **RS-097**: bacaan Claude (#182), lalu keputusan pemilik untuk 087 / 089 / 090 / 091 / 096 di hari yang sama (riwayat simulator #183). Updates o2.78 (EN/ID).
- **Mesin 0.14.20** (#183): event kenaikan Power membawa sumbernya (aura baru / efek lain) untuk 096 Spectrum; kartu lain tidak terpengaruh.
- Uji: `tests/bp02.js` 430 lulus (termasuk cakupan 97/97); 210 permainan bot: 0 aksi ilegal, 0 error, replay identik, 87/87 judul efek, ketujuh efek TRIG/ACTI baru benar-benar terpicu. Regresi: sp01 251, t6 68, cb01 35, bp01 198, s4 84, sd234 183, effects 127, run 97, manual 53, sandbox 37, oppturn 36, match 22, o247–o274 (o260 19.662), o0server 987.941, o2shadow 1.825.848 — semua lulus.
- Sesudah #183: `tests/bp02.js` 450 lulus, bot 210 game 0 ilegal / 0 error, regresi lulus (rincian di riwayat simulator #183).
- `sim/` digenerate dengan `node online/site-sim.js ..\mhr-lab-x7k2m9 o2.78` dari `mhr-simulator\app`: semua 22 skrip `?v=o2.78`.
  `SIM_URL ?v=o2.78`, `sim-host.js?v=8.00-sim78`, versi 8.00. `cards.js` (`?v=7.99-bp02k`), gambar, dan `sw.js` tidak berubah. **BP02 tetap disembunyikan.**
- **Server Battle Sim:** perubahan mesin 0.14.20 hanya dipakai kartu BP02, jadi situs boleh di-push lebih dulu. Sebelum BP02 dibuka server harus di-deploy (mesin 0.14.20 + `sim-cards-bp02.js`):
  `online\deploy-staging.cmd`, uji 1 game, lalu `online\deploy-production.cmd` saat 0 pertandingan berjalan. Selama BP02 tersembunyi, belum mendesak.

### v7.99 — BP02 Doomsday: +10 kartu bernomor SEMENTARA (087–096) — 7 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `sw.js`, `index.html`, `sim/index.html`)*

Pemilik (7 Des 2026): "cek di file pdf tersebut sepertinya ada kartu bp02 yang belum masuk ke website" → opsi 2: tampilkan dengan nomor sementara.
- **10 kartu dari PDF spoiler yang sebelumnya disembunyikan (nomor resmi belum diketahui) kini tampil dengan nomor sementara BP02-087…096, field baru `np:1` di `cards.js`**:
  087 Beast 「Forbidden Experiment」 · 088 Iceman 「Absolute Zero」 · 089 Professor X 「Mutant Recruitment」 · 094 Gambit 「Shape of My Heart」 · 095 Nightcrawler 「Shadow Strike」 (kelimanya `fan:2`, terjemahan penggemar dari spoiler China, gambar hanya di `images/`) ·
  090 Doombot 「Bot Clone」 · 091 「Mystic Absorption」 · 092 「Clone Transfer」 · 093 「Prototype」 · 096 Spectrum 「Photonic Relay」 (`fan:1`, teks resmi EN). Semuanya Purple, rarity R. Urutan 087–096 hanya pengisi nomor kosong, BUKAN nomor resmi.
- Detail kartu menampilkan peringatan "Provisional card number" (kunci `npNote`, tampil bila `c.np`). Total BP02 di situs: **97 kartu**.
- **Saat nomor resmi diketahui**: ganti `no`, nama berkas gambar (+ thumbnail, `_MR` bila ada), halaman `cards/`, hapus `np`. Deck/binder tersimpan yang memakai nomor sementara akan salah kartu atau hilang, jadi perlu migrasi. Gambar 087/088 dinaikkan dari 306×428 ke 500×698 (`sw.js` v18 → v19); semua gambar baru hasil upscale biasa (bukan EDSR) dari potongan poster resolusi rendah.
- Battle Sim: BP02 tetap tersembunyi, tetapi 10 kartu ini belum punya efek di sim (cicilan efek 87 kartu dari v7.98 tidak mencakupnya). `cards.js?v=7.99-bp02k` (juga di `sim/index.html`).
- `cards/` +10 halaman; `sitemap.xml` +10 URL (lastmod 2026-12-07). `api/v1` tidak berubah.

### v7.98 — Battle Sim o2.77: efek BP02 cicilan 4 — semua 87 kartu, Anti-Venom vs Wolverine/Doctor Strange, mesin 0.14.19 — 6 Desember 2026 *(`sim/sim.js`, `sim/sim-cards-bp02.js`, `sim/sim-cards-sp01.js`, `sim/sim-rules.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`; server Battle Sim)*

Pemilik (6 Des 2026): "lanjut kerjakan 9 kartu yang butuh tambahan mesin" (riwayat simulator #180).
- **Efek BP02: 87 dari 87 kartu.** Baru: 011 Wolverine, 020 Sentinel, 026 Human Torch, 031 Loki, 044 Doctor Strange, 081 & 083 Doombot, 086 Jean Grey, 097 Captain Marvel.
- ⚠ **fan:2 (belum resmi):** BP02-008, 009, 010, 018, 019, 020.
- **Mesin 0.14.19** (`sim.js`): kartu terpasang kehilangan efek (`def.muteAtt`), event kartu HAND diperlihatkan efek (`REVEALED`) dan TIMELINE bertambah
  (`TIMELINE_UP`), +1 kesempatan menyerang (`gr.xatk`), kehilangan kemampuan giliran ini (`gr.no_block`), aura larangan biaya CALL lawan (`def.oppNoCost`).
  Hanya dipakai kartu BP02; log lama diputar ulang dengan hasil sama.
- **Keputusan pemilik RS-096:** Anti-Venom SP01-067 yang dipasang ke 011 Wolverine / 044 Doctor Strange saling meniadakan; pengendali Wolverine/Doctor Strange
  memilih SEKALI (saat Anti-Venom baru dipasang) efek siapa yang aktif. `sim-cards-sp01.js` (TRIG baru di Anti-Venom) + mesin (`gr.cancel`).
- Rules **RS-095** (bacaan 9 kartu terakhir) dan **RS-096**. Updates o2.77 (EN/ID).
- Uji: `tests/bp02.js` 375 lulus (termasuk RS-096); 210 permainan bot (35 deck BP02, 7 pasangan warna): 0 aksi ilegal, 0 error, replay identik, 80/80 judul efek. Regresi: sp01 251, t6 68, cb01 35, bp01 198, s4 84, sd234 183, effects 127, run 97, manual 53, sandbox 37, oppturn 36, match 22, o247–o274 (o260 19.662), o0server 987.941, o2shadow 1.825.848 — semua lulus.
- `sim/` disalin manual dari `mhr-simulator\app` (CRLF; hash isi 22 berkas bersama = app): `sim.js`, `sim-cards-bp02.js`, `sim-cards-sp01.js`, `sim-rules.js`, `sim-updates.js` `?v=o2.77`.
  `SIM_URL ?v=o2.77`, `sim-host.js?v=7.98-sim77`, versi 7.98. `cards.js` dan `sw.js` tidak berubah. **BP02 tetap disembunyikan.**
- **Server Battle Sim — perlu deploy (mesin berubah):** situs boleh di-push lebih dulu, tetapi server wajib memakai mesin 0.14.19 + `sim-cards-bp02.js` + `sim-cards-sp01.js` ini
  **sebelum BP02 dibuka**: `online\deploy-staging.cmd`, uji 1 permainan, lalu `online\deploy-production.cmd` **hanya saat 0 pertandingan berjalan**. Claude tidak men-deploy.

### v7.97 — Battle Sim o2.76: efek BP02 cicilan 3 (78/87, BP02 tetap tersembunyi), mesin 0.14.17 — 6 Desember 2026 *(`sim/sim.js`, `sim/sim-cards-bp02.js`, `sim/sim-rules.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`; server Battle Sim)*

Pemilik (6 Des 2026) menjawab Q1–Q5 dan melampirkan PDF `MHR_BP02_Doomsday_English (6 Des siang).pdf` (riwayat simulator #179).
- **PDF vs `cards.js`**: 87 kartu bernomor cocok (teks Inggris, Lv/R/Power, fitur sama). 10 kartu `BP02-0??` (Doombot R ×4, 5 X-Men, Spectrum) hanya ada di PDF.
- **Efek BP02: 78 dari 87 kartu.** Baru: 003 New Black Widow, 025 Scarlet Witch, 041 Sentry, 048 Wolverine, 058 Shang-Chi (keputusan Q1–Q5), dan kartu v7.96
  032 Doctor Doom, 073 Captain Marvel, 074 Thanos, 099 Clea. **Diperbaiki:** resolver lama BP02-099 ditulis untuk Spectrum; nomor itu kini milik Clea, jadi
  resolver Spectrum dibuang. Belum (9, butuh tambahan mesin): 011 & 044 (kartu terpasang kehilangan efek), 020 & 031 (trigger TIMELINE bertambah),
  026 & 081 (trigger kartu HAND di-reveal), 083 (+1 kesempatan menyerang, juga 031), 086 (aura larangan biaya CALL), 097 (hilang BLOCK giliran ini).
- ⚠ **fan:2 (belum resmi):** BP02-008, 009, 010, 018 (+019). Tidak berubah.
- **Mesin 0.14.17** (`sim.js`): "activation+1" (batas ONCE/TWICE PER TURN dihitung, `x.ap`), Power-reduction +1000 di FRONT lawan (`st.redUp` di `redFn`),
  lewati Counter Step (`def.noCounter`), jarak dari penyerang diubah kartu yang diserang (`def.distIn`). Hanya dipakai kartu BP02; log lama diputar ulang
  dengan hasil sama. Log "Counter Step." tidak berubah untuk kartu lain.
- Rules **RS-094** (keputusan pemilik Q1–Q5). Updates o2.76 (EN/ID).
- Uji: `tests/bp02.js` 316 lulus (tes per kartu cicilan 3 + kasus tepi); 210 permainan bot, 35 deck BP02 dari 7 pasangan warna (termasuk Orange & Purple):
  0 aksi ilegal, 0 error, replay identik, 71/71 judul efek muncul di log. Regresi: sp01 251, t6 68, cb01 35, bp01 198, s4 84, sd234 183, effects 127, run 97, manual 53, sandbox 37, oppturn 36, match 22, o247–o274 (o260 19.662), o0server 987.941, o2shadow 1.825.848 — semua lulus.
- `sim/` disalin manual dari `mhr-simulator\app` (CRLF; hash isi 22 berkas bersama = app; generator tidak dijalankan): `sim.js`, `sim-cards-bp02.js`,
  `sim-rules.js`, `sim-updates.js` `?v=o2.76`; skrip lain tetap `?v=o2.74`. `SIM_URL ?v=o2.76`, `sim-host.js?v=7.97-sim76`, versi 7.97.
  `cards.js` (`?v=7.96-bp02j`) dan `sw.js` tidak berubah. **BP02 tetap disembunyikan** (`HIDDEN_SETS` tidak diubah).
- **Server Battle Sim — perlu deploy (mesin berubah):** situs boleh di-push lebih dulu (klien online tidak membandingkan hash dan aturan kartu lama
  tidak berubah), tetapi server wajib memakai mesin 0.14.17 + `sim-cards-bp02.js` ini **sebelum BP02 dibuka**: `online\deploy-staging.cmd` dulu, uji 1
  permainan di staging, lalu `online\deploy-production.cmd` **hanya saat 0 pertandingan berjalan** (lihat `mhr-simulator\online\BACA-SAYA.md`). Claude tidak men-deploy.

### v7.96 — BP02 Doomsday: +4 kartu resmi (Doctor Doom UR, Captain Marvel GR, Thanos GR, Clea R) + koreksi nomor 099 — 6 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `sw.js`, `index.html`, `sim/index.html`)*

Pemilik (6 Des 2026): "cek IG marvelherorush.official untuk spoiler BP02 terbaru, update pdf dan database website" (post IG `DgkA8cIElso`, `Dgl1pogkgsH`).
- **Baru (teks resmi EN, `fan:1`, teks Indonesia terjemahan penggemar, + versi MR)**: BP02-032 「Sovereign of Battleworld」Doctor Doom (UR/MR, Hijau, UNIQUE) ·
  073 「Binary Form」Captain Marvel (GR/MR, Purple) · 074 「Legion Commander」Thanos (GR/MR, Purple, UNIQUE) · 099 「Dimensional Interference」Clea (R/MR, Purple).
- **Koreksi**: nomor BP02-099 ternyata milik Clea. Kartu Spectrum 「Photonic Relay」 yang sebelumnya terbaca 099 dihapus dari situs; nomor resminya belum diketahui (BP02-0??, disembunyikan). Nomor 097, 098, 100 berasal dari poster buram dan belum dicek ulang.
- Total BP02 di situs: **87 kartu**. Gambar baru 500×698 + thumbnail 240 px di `images/`, `images/en/`, `images/t/`, `images/en/t/` (biasa + `_MR`). `images/(en/)(t/)BP02-099.jpg` menimpa gambar Spectrum, jadi `sw.js` `CACHE_VERSION` v17 → v18.
- `cards/` +3 halaman baru, 099 diperbarui; `sitemap.xml` +3 URL (lastmod 2026-12-06). `api/v1` tidak berubah (BP02 pre-release).
- PDF spoiler BP02 diperbarui (97 kartu; `MHR_BP02_Doomsday_English (6 Des siang).pdf`).
- `cards.js?v=7.96-bp02j` (juga di `sim/index.html`; mesin Battle Sim tidak berubah, BP02 tetap tersembunyi di sim), versi situs 7.96.

### v7.95 — Battle Sim o2.75: efek BP02 cicilan 2 (BP02 tetap tersembunyi) — 6 Desember 2026 *(`sim/sim-cards-bp02.js`, `sim/sim-rules.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Pemilik (5 Des 2026): "lanjut kerjakan dulu 57 kartu, Q1-Q5 akan saya jawab nanti" (riwayat simulator #178).
- **Efek BP02: 70 dari 84 kartu yang tampil** (cicilan 1: 12, cicilan 2: +58 = 57 kartu dari audit + 009 & 013 karena TWICE PER TURN ternyata sudah
  didukung mesin). Belum: 003, 025, 041, 048, 058 (menunggu keputusan aturan Q1–Q5), 011, 020, 026, 031, 044, 081, 083, 086, 097 (butuh tambahan mesin).
- ⚠ **fan:2 (belum resmi, cek ulang saat teks Inggris resmi terbit):** BP02-008 Red Guardian, 009 U.S. Agent, 010 Shang-Chi, 018 Bruce Banner (+019 Sentinel dari cicilan 1).
- **BP02 tetap disembunyikan** (`HIDDEN_SETS = ['BP02']` di `sim.js` tidak diubah). Tidak ada pola uji internal lewat parameter URL untuk set
  tersembunyi; efek diuji di Node (`tests/bp02.js` membuka BP02 hanya di proses uji).
- Rules **RS-093** (bacaan "different name", TRIG tanpa "may", Heimdall, Red Guardian, Hazareth Blast, Ghost). Updates o2.75 (EN/ID).
- Uji: `tests/bp02.js` 259 lulus (tes per kartu + kasus tepi: BATTLE penuh, target tidak ada, UNIQUE); 210 permainan bot dengan deck BP02 dari
  7 pasangan warna (termasuk Orange & Purple): 0 aksi ilegal, 0 error, replay identik, 65/65 judul efek muncul di log. Suite lain tetap lulus.
- `sim.js` (mesin 0.14.16) **tidak berubah**. `sim/` disalin manual dari `mhr-simulator\app` (CRLF, hash isi dicek sama; generator tidak dijalankan):
  `sim-cards-bp02.js`, `sim-rules.js`, `sim-updates.js` `?v=o2.75`; skrip lain tetap `?v=o2.74`. `SIM_URL ?v=o2.75`, `sim-host.js?v=7.95-sim75`, versi 7.95.
  `cards.js` tidak berubah (`?v=7.94-bp02i`); `sw.js` tidak berubah.
- **Server Battle Sim:** belum wajib di-deploy (mesin sama dan BP02 masih tersembunyi). Tetapi `sim-cards-bp02.js` ikut dimuat server, jadi
  **sebelum BP02 dibuka** server harus di-deploy dengan berkas ini: **staging dulu**, lalu **produksi hanya saat 0 pertandingan berjalan**
  (lihat `mhr-simulator\online\BACA-SAYA.md`).
- PDF spoiler BP02 terbaru tidak ditemukan di komputer saat audit (6 Des 2026), jadi pencocokan daftar kartu dengan PDF belum dilakukan.

### v7.94 — BP02 Doomsday: +2 kartu resmi (Hawkeye SR, Sentry UR) — 5 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `index.html`, `sim/index.html`)*

Pemilik (5 Des 2026): "cek IG marvelherorush.official untuk spoiler BP02 terbaru, update pdf dan database website" (post IG 4 Des malam, `DgjQ4EhElT9`).
- **Baru (teks resmi EN, `fan:1`, teks Indonesia terjemahan penggemar, + versi MR)**: BP02-035 「Grapple Arrow」Hawkeye (SR/MR, Hijau, UNIQUE) ·
  BP02-041 「The Void」Sentry (UR/MR, Orange, UNIQUE). Total BP02 di situs: **84 kartu**.
- Gambar: post resmi → 500×698 + thumbnail 240 px di `images/`, `images/en/`, `images/t/`, `images/en/t/` (versi biasa + `_MR`). Hanya berkas baru, jadi `sw.js` tidak berubah (`CACHE_VERSION` tetap v17).
- `cards/` +2 halaman; `sitemap.xml` +2 URL (lastmod 2026-12-05). `api/v1` tidak berubah (BP02 pre-release).
- PDF spoiler BP02 diperbarui (93 kartu; `MHR_BP02_Doomsday_English (5 Des siang).pdf`).
- `cards.js?v=7.94-bp02i` (juga di `sim/index.html`; mesin Battle Sim tidak berubah), versi situs 7.94.

### v7.93 — BP02 Doomsday: +10 kartu resmi, Blink & Psylocke jadi teks resmi — 4 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `sw.js`, `index.html`, `sim/index.html`)*

Pemilik (4 Des 2026): "cek IG marvelherorush.official untuk spoiler terbaru BP02, lalu update di file PDF dan update juga database di mhrdecklab.com".
- **Baru (teks resmi EN, `fan:1`, teks Indonesia terjemahan penggemar)**: BP02-006 「Ability Drain」Sentinels (SR) · 012 「Genesis Awakening」Ultron (UR) ·
  013 「Ultron Reconstructed」Jocasta (GR) · 023 「Time Traveler」Captain America (GR) · 024 「Boulder Bash」The Thing (GR) · 026 「Flame Burst」Human Torch (SR) ·
  027 「Multiversal Calculation」Mr.Fantastic (SR) · 062 「Through The Storm」Mighty Thor (R) · 042 「Sniper Beam」Cyclops (UR) · 072 「Hidden Strategist」Professor X (UR).
  042 dan 072 sebenarnya sudah rilis di post 2 Des tetapi belum masuk situs. Total BP02 di situs: **82 kartu**.
- **Naik dari `fan:2` ke `fan:1`**: BP02-016 Blink (dulu 「Tactical Teleport」 → resmi 「Tactical Transmission」) dan BP02-078 Psylocke (dulu 「Psychic Foresight」 →
  resmi 「Psychic Riposte」); teks Inggris resmi, gambar reguler resmi menggantikan gambar China (`images/` dan `images/en/`). Varian `_MR` keduanya masih gambar lama.
- Varian MR kartu baru **belum ada gambarnya**, jadi `ra` hanya berisi rarity utama (tambahkan `"MR"` + `_MR.jpg` begitu potongan MR tersedia).
- Gambar: post resmi → 500×698 + thumbnail 240 px di `images/`, `images/en/`, `images/t/`, `images/en/t/`. Karena gambar 016 & 078 ditimpa, `sw.js` `CACHE_VERSION` **v16 → v17**.
- `cards/` +10 halaman, 2 diperbarui (016, 078); `sitemap.xml` +10 URL (lastmod 2026-12-04). `api/v1` tidak berubah (BP02 pre-release). PDF spoiler BP02 diperbarui (91 kartu).
- `cards.js?v=7.93-bp02h` (juga di `sim/index.html`; mesin Battle Sim tidak berubah), versi situs 7.93.

### v7.92 — Battle Sim o2.74: penalti keluar lebih awal, jam lebih ramah, Silk & Echo of Fate (laporan #117–#122) — 4 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`; server Battle Sim; SQL v7.92)*

Keputusan pemilik atas laporan Battle Sim #117–#122 (riwayat simulator #177). **Mesin berubah (0.14.16): server Battle Sim perlu
di-deploy** (staging dulu, lalu produksi saat 0 permainan) **dan SQL `mhr_decklab_v792_sim_ranked_early_quit.sql` dijalankan** sesudahnya.
- **#117/#122 Ranked — keluar lebih awal:** menyerah / keluar / timeout sebelum giliran ke-4 = kalah poin biasa untuk yang keluar
  (dihitung, catatan `early_quit`), lawannya ±0 dan tidak dihitung (`quit_opp`). Dulu ±0 untuk keduanya. Hanya untuk pertandingan
  sesudah SQL dijalankan. Teks "Cara kerja ranked" diperbarui.
- **#122 AFK sejak awal:** pemain yang belum pernah bertindak kalah pada timeout ke-2 (abandon) dan tidak memakai cadangan waktu;
  AFK pemain pertama selesai ±4:00 (dulu ±5:45). Aksi otomatis server ditandai `auto:1` di log. Pemain yang sudah bertindak tetap 3 timeout.
- **#121 jam:** +5 dtk per jawaban pilihan efek di giliran sendiri (maks. sisa 3:00); waktu giliran habis di Action Phase → Battle
  Phase mendapat 0:45 (dulu semua serangan otomatis batal). Peringatan waktu = pita tipis satu baris di tepi atas (dulu kotak besar di atas HAND).
- **#118 Silk:** sesudah dipakai sekali, trigger Silk lain dari Prune yang sama tidak ditanyakan lagi (RS-090). **#120 Echo of Fate:**
  alasan ACTI dari HAND tidak bisa dipakai disebutkan (RS-091). **#119 Peni Parker:** bukan bug, -1000 Groot dari Gwen Stacy (RS-092).
- Log lama tetap diputar dengan aturan lama (`st.lg1416`). Patch notes o2.74.
- `sim/` o2.74 (`online/site-sim.js`), `SIM_URL ?v=o2.74`, `sim-host.js?v=7.92-sim74`, versi 7.92. `cards.js` tidak berubah.

### v7.91 — BP02 Doomsday: +2 kartu resmi (Wolverine UR, Storm SR) — 2 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `sw.js`, `index.html`, `sim/index.html`)*

Pemilik (2 Des 2026): "update BP02 di pdf kita dan update juga database di website" (gambar post resmi Inggris).
- **Baru (teks resmi EN, `fan:1`, teks Indonesia terjemahan penggemar)**: BP02-011 「Berserker Rage」Wolverine (UR/MR, Kuning, ASSAULT) ·
  BP02-085 「Tempest Surge」Storm (SR/MR, Purple). Total BP02 di situs: 72 kartu.
- Nomor 085 dulu dipakai Gambit terjemahan penggemar (tersembunyi sejak v7.60). `images/(t/)BP02-085.jpg` dan `cards/BP02-085.html` kini milik
  Storm, jadi `sw.js` `CACHE_VERSION` **v15 → v16**.
- Gambar: post resmi (552×772) → 500×698 + thumbnail 240 px, di `images/` dan `images/en/` (versi biasa + MR).
- `cards/` +1 halaman (BP02-011) + 1 diperbarui (BP02-085); `sitemap.xml` +2 URL (lastmod 2026-12-02).
- PDF spoiler BP02 diperbarui (81 kartu; `MHR_BP02_Doomsday_English (2 Des).pdf` di Downloads). `api/v1` tidak berubah (BP02 pre-release).
- `cards.js?v=7.91-bp02g` (juga di `sim/index.html`; mesin Battle Sim tidak berubah), versi situs 7.91.

### v7.90 — Battle Sim o2.73: Counter tidak lagi ter-skip tanpa sebab — 2 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Laporan #112 (Counter "tiba-tiba ter-skip" di HP, online; riwayat simulator #175). Mesin tidak berubah (tetap 0.14.15).
- Bila Counter di-Pass otomatis karena **Counter prompts OFF** padahal pemain punya COUNTER CALL / ACTI yang bisa dipakai,
  muncul pesan dan tombol "Counter prompts" berkedip (online dan lawan bot).
- Tombol **PASS** di window Counter mengabaikan ketukan dalam 0,6 detik pertama sesudah window terbuka (ghost touch / tombol
  bulat HP yang berganti fungsi di tempat yang sama).
- `sim/` o2.73 (`online/site-sim.js`), `SIM_URL ?v=o2.73`, `sim-host.js?v=7.90-sim73`, versi 7.90. Patch notes o2.73.

### v7.89 — Battle Sim o2.72: Red Goblin Lv tercetak, Venom 2099 selalu terpicu, nama kartu di log bisa diketuk — 2 Desember 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Keputusan pemilik atas laporan #113–#116 (riwayat simulator #174). **Mesin berubah (0.14.15): server Battle Sim perlu
di-deploy** (staging dulu, lalu produksi saat 0 permainan; lihat `mhr-simulator\online\BACA-SAYA.md`).
- **#113 (RS-088):** 「Spider-Archenemy」Red Goblin menghitung X dari Lv **tercetak** kedua kartu yang di-prune
  (「Cold Shadow」New Black Panther di BASE tetap Lv3). Target lawan tetap memakai Lv saat ini.
- **#115:** 「Spider-Archenemy」Venom 2099 terpicu lagi saat aura Power- lawan kembali berlaku (mis. 「Ancestral Plane」New
  Black Panther Retreat lalu kembali lewat 「Turn The Tide」). Dulu pengurangan kedua dianggap "tidak berubah".
- **#114 (RS-089):** aturan Phage dicatat di Rules (butuh area BATTLE kosong; CALL ke BASE). Mesin tidak berubah.
- **#116:** nama kartu di Play-by-play bisa diketuk → detail kartu cetakan (gambar, Lv/R/Power tercetak, trait, teks efek).
- Log lama tetap diputar dengan aturan lama (`st.lg1415`). Patch notes o2.72 di tab Updates.
- `sim/` disalin dengan `online/site-sim.js` (semua skrip `?v=o2.72`), `SIM_URL ?v=o2.72`, `sim-host.js?v=7.89-sim72`, versi 7.89.

### v7.88 — Form laporan Battle Sim: link replay / kode log di pesan tidak lagi terpotong — 2 Desember 2026 *(`sim/sim-report.js`, `sim-host.js`, `index.html`)*

Laporan #113: pemain menempel link replay (±11.000 karakter) di pesan, lalu terpotong di batas pesan 4.000 karakter
sehingga pertandingannya tidak bisa diputar ulang (riwayat simulator #173).
- Saat pemain menempel (atau mengetik) link replay `…#sim/replay/MHRSIM1.…`, `#replay=MHRSIM1.…`, atau kode `MHRSIM1.…`
  di pesan, kodenya dipindahkan otomatis ke lampiran kode log (`log_code`, batas 200.000), dan di pesan diganti
  `[replay / log code attached]`. Muncul catatan "✓ … attached separately (N characters)".
- Kode yang ditempel lebih diutamakan daripada log permainan yang sedang berjalan. Kalau ada lebih dari satu, yang
  terpanjang dipakai.
- Pesan tidak lagi dipotong diam-diam di 4.000 karakter; bila terlalu panjang muncul peringatan untuk mempersingkat.
- `sim/sim-report.js?v=o2.71`, `SIM_URL ?v=o2.71`, `sim-host.js?v=7.88-sim71`, versi situs 7.88. Mesin tidak berubah (0.14.14).

### v7.87 — Battle Sim reports bisa diunduh sebagai .json — 2 Desember 2026 *(`sim-host.js`, `index.html`)*

Permintaan pemilik (riwayat simulator #172): laporan bug & feedback Battle Sim bisa dilampirkan langsung di chat
Claude tanpa Claude membuka situs.
- 🗼 Control Tower → 🐞 Battle Sim reports: tombol **⬇ Download reports (.json)** di atas daftar (SEMUA laporan sesuai
  filter New & triaged / All, bukan hanya 100 yang tampil; per 200 baris sampai 2.000) dan tombol **⬇ Download** di tiap
  laporan.
- Isi berkas: `exported_at`, `site_version`, `filter`, `count`, `note`, lalu `reports[]` berisi id, waktu, status,
  jenis, username, kontak, pesan, mode, room, match_id, mesin, perangkat, bahasa, `log_code`, `server_log`. `user_id`
  tidak ikut. Status laporan tidak diubah oleh unduhan.
- Nama berkas: `mhr-battle-sim-reports_<open|all|report-xxxxxxxx>_<tanggal_jam>.json`.
- Ubah status massal: **✓ Mark all new as triaged** (semua `new` → `triaged`) dan **✕ Close all open** (semua `new` +
  `triaged` → `closed`). Selalu minta konfirmasi dengan jumlahnya dulu. Hanya laporan yang masuk sampai laporan terbaru
  di daftar yang sedang dibuka; laporan yang masuk sesudahnya tidak ikut. Daftar dimuat ulang sesudahnya.
- Perbaikan bug lama: pilihan filter **All** di Battle Sim reports selalu kembali ke New & triaged (filter dibaca sesudah
  daftar diganti "Loading…"). Sekarang filter dibaca lebih dulu.
- `sim-host.js?v=7.87c-sim70` (7.87b: alamat 7.87-sim70 sempat tersimpan isi lama di cache Cloudflare; 7.87c: perbaikan filter) (isi `sim/` tidak berubah); versi situs 7.87.

### v7.86 — Request baca Supabase yang identik disatukan — 1 Desember 2026 *(`auth.js`, `index.html`)*

Riwayat simulator #169. Setelah v7.79, request "segarkan akun" turun ±50% tetapi masih ±55% dari semua request
Supabase. Diukur dengan akun login: satu kali muat Beranda = 24 request, 9 jenis terkirim 2× (status login dicek dua
kali saat halaman dibuka, lalu tiap bagian ikut memuat ulang).
- `auth.js`: Supabase client memakai `dedupFetch` (opsi `global.fetch`). GET ke `/rest/v1/` (bukan RPC / auth / storage)
  yang identik — URL + header Authorization/Range/Prefer/Accept — dan sedang berjalan atau selesai < 2 detik lalu dipakai
  bersama (tiap pemanggil dapat salinan respons). Request selain GET mengosongkan simpanan; respons gagal tidak disimpan.
- `auth.js?v=7.86`; versi situs 7.86.

### v7.85 — Control Tower: alamat tab langsung (#tower/…) jalan lagi + Battle Sim stats kunjungan pertama lebih cepat — 1 Desember 2026 *(`tower.js`, `sim-meta.js`, `admin-roles.js`, `index.html`)*

Hasil uji v7.84 di situs tayang (riwayat simulator #167).
- **Regresi v7.82 diperbaiki**: membuka alamat seperti `#tower/simmeta` selalu jatuh ke tab Overview, karena `tower.js`
  kini dimuat belakangan dan router sudah lewat. `refreshTower()` sekarang membaca tab dari `location.hash`.
- `sim-meta.js`: bila > 300 pertandingan belum tersimpan di browser (kunjungan pertama / `DIG_V` baru), baris lengkap
  diambil dengan halaman 1.000 baris (±8 detik) alih-alih batch per 100 id (±25 detik). Sedikit pertandingan baru tetap
  lewat batch id.
- Rantai cache-buster: `SIMMETA_SRC` 7.85 → `TOWER_SRC` 7.85 → `admin-roles.js?v=7.85`; versi situs 7.85.

### v7.84 — Battle Sim stats: simpanan browser, tidak lagi mengunduh semua log tiap kali — 1 Desember 2026 *(`sim-meta.js`, `tower.js`, `admin-roles.js`, `index.html`)*

Riwayat simulator #166. Tab 🗼 Control Tower → 🎮 Battle Sim stats dulu mengunduh semua baris `sim_matches`
TERMASUK kode log setiap kali dibuka (2.488 pertandingan ≈ 19 MB, ±8 detik, ikut egress Supabase).
- `sim-meta.js`: hasil olahan tiap pertandingan disimpan di **IndexedDB** browser (`mhr_simmeta` / `games`, kunci = id
  pertandingan; ±4 KB per pertandingan). Tiap buka: unduh daftar `id,winner` saja, lalu baris lengkap + log hanya untuk
  pertandingan baru (per 100 id, 4 permintaan sekaligus). Kunjungan pertama di browser baru tetap ±8 detik; berikutnya
  ±0,5 detik + pertandingan baru. Baris info menampilkan "N downloaded, M from this browser".
- Isi `digest()` diubah → naikkan `DIG_V` di `sim-meta.js` supaya simpanan lama dibuat ulang.
- Rantai cache-buster: `SIMMETA_SRC` (tower.js) 7.84 → `TOWER_SRC` (admin-roles.js) 7.84 → `admin-roles.js?v=7.84`.

### v7.83 — BP02 Doomsday: +2 kartu poster China (Blink, Psylocke), Spider-Man 「Web-Lock」 dinomori ulang ke BP02-014 — 1 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `images/t/`, `images/en/t/`, `cards/`, `sitemap.xml`, `sw.js`, `index.html`, `sim/index.html`)*

Pemilik (1 Des 2026): "tambahkan update kartu BP02 ke file pdf dan juga database web" (2 poster "BP02 新卡预览" China).
- **Baru (`fan:2`, terjemahan penggemar ID & EN dari teks China)**: BP02-016 「Tactical Teleport」Blink (SR/MR, Kuning, UNIQUE) ·
  BP02-078 「Psychic Foresight」Psylocke (GR/MR, Purple). Judul 「」 diterjemahkan sendiri (战术传送, 灵能见切). Total BP02 di situs: 70 kartu.
- **Dinomori ulang**: 「Web-Lock」Spider-Man (post IG 27 Nov) BP02-016 → **BP02-014**. Nomor di post resmi buram (dulu dibaca 016);
  poster China jelas menunjukkan BP02-016 = Blink. Gambar Spider-Man disalin ke `images/(en/)(t/)BP02-014.jpg`; `BP02-016.jpg` di keempat
  folder kini Blink. Deck pra-rilis yang sempat memakai BP02-016 otomatis berisi Blink.
- Gambar: tangkapan poster (467×652) → 500×698 + thumbnail 240 px (`images/t/`, sesuai v7.81), watermark SAMPLE tetap. Versi MR untuk keduanya.
- `sw.js` `CACHE_VERSION` **v14 → v15** (gambar BP02-016 ditimpa; `images/**` cache-first).
- `cards/` +2 halaman (BP02-014, 078) + 1 diperbarui (BP02-016); `sitemap.xml` +2 URL (lastmod 2026-12-01 hanya untuk 3 halaman itu + halaman utama).
- PDF spoiler BP02 diperbarui (79 kartu; `MHR_BP02_Doomsday_English (1 Des).pdf` di Downloads). `api/v1` tidak berubah (BP02 pre-release).
- `cards.js?v=7.83-bp02f`, versi situs 7.83.

### v7.82 — Control Tower & Battle Sim stats hanya dimuat untuk super-admin — 1 Desember 2026 *(`admin-roles.js`, `tower.js`, `index.html`)*

Lanjutan optimasi (riwayat simulator #158, #165).
- `tower.js` (🗼 Control Tower, ±18 KB) dan `sim-meta.js` (🎮 Battle Sim stats, ±38 KB) dihapus dari tag `<script>`
  `index.html`. `admin-roles.js` memuat `tower.js` hanya bila akun terbukti super-admin; `tower.js` memuat
  `sim-meta.js` saat tab Battle Sim stats dibuka. Pengunjung biasa tidak mengunduh keduanya.
- **Cache-buster pindah**: `tower.js` → konstanta `TOWER_SRC` di `admin-roles.js`; `sim-meta.js` → `SIMMETA_SRC` di
  `tower.js`. Mengubah salah satu berkas itu = naikkan angka di konstanta tersebut (dan `admin-roles.js?v=` di
  `index.html` bila `TOWER_SRC` berubah).
- Router `index.html`: `#tower` untuk akun yang sudah dicek dan bukan super-admin → Home (dulu dilakukan `tower.js`).
  `window.MHRAdminRoles.checked` menandai status sudah dicek.
- `admin-roles.js?v=7.82`; versi situs 7.82.

### v7.81 — Thumbnail kartu untuk tampilan kecil — 1 Desember 2026 *(`images/t/`, `images/en/t/`, `tools/make_thumbs.ps1`, `index.html`, `home-ui.js`, `perf-ui.js`)*

Lanjutan optimasi (riwayat simulator #158–#160). Gambar kartu penuh rata-rata ±110 KB (450×620) padahal di banyak tempat
tampil 24–105 px.
- **1.125 thumbnail** lebar 240 px, JPEG kualitas 82, rata-rata **±28 KB** (`images/t/` 18 MB, `images/en/t/` 16 MB),
  dibuat `tools/make_thumbs.ps1` (PowerShell + System.Drawing, tanpa instal apa pun).
- `artThumb(no, rar)` di `index.html` = `artFile()` dengan folder `t/`. Dipakai di: kartu terkait di lightbox, versi
  koleksi, daftar cetak proxy, sampul kecil daftar deck, kartu yang kurang / perbandingan, thumbnail Performance, dan
  semua gambar kartu di Beranda (kipas kartu hero memakai `srcset` 240w/450w supaya layar Retina mendapat gambar penuh).
- **Tetap gambar penuh**: grid kartu utama (234–348 px), grid koleksi, daftar deck (strip & grid), sampul deck besar,
  lightbox, semua ekspor canvas/PDF/share.
- Cadangan: penangan `error` fase capture — thumbnail yang belum ada langsung diganti gambar penuhnya (onerror bawaan
  tidak ikut jalan untuk kegagalan thumbnail).
- Cache-buster `home-ui.js?v=7.81`, `perf-ui.js?v=7.81`; versi situs 7.81. `sw.js` tidak berubah (berkas baru di
  `images/**` otomatis cache-first).

### v7.80 — Halaman lebih ringan: logo header kecil, html2canvas saat dibutuhkan, cache papan Ranked — 1 Desember 2026 *(`icons/logo-header-sm.png`, `index.html`, `home-ui.js`)*

Paket optimasi cepat dari pemeriksaan efisiensi (riwayat simulator #158–#159).
- **Logo header**: berkas baru `icons/logo-header-sm.png` 400×110 (**45 KB**, dulu memakai `logo-header.png` 801×220
  **167 KB** untuk tampilan 160×44 / 204×56). `logo-header.png` TETAP dipakai kop PDF, gambar share, dan halaman statis
  (butuh resolusi tinggi) — jangan dihapus.
- **html2canvas** (±200 KB, CDN) tidak lagi dimuat di setiap kunjungan; dimuat saat tombol "Download PNG" deck ditekan
  (`ensureHtml2canvas()`, pola sama dengan `pxEnsureJsPDF()`).
- **Papan Ranked di Beranda** (`home-ui.js`): hasil `sim_ratings` disimpan sementara 3 menit (memori + sessionStorage,
  kunci `mhr_rank_cache_v1`) dan dua render bersamaan memakai satu request. Dulu ±300 request/jam.
- Cache-buster `home-ui.js?v=7.80`; versi situs 7.80.

### v7.79 — Hemat kuota Supabase: pindah tab tidak lagi memuat ulang data akun — 1 Desember 2026 *(`auth.js`, `index.html`)*

Temuan pemeriksaan dashboard (riwayat simulator #156–#157): kuota **Log Ingestion** Supabase 206% (2,07 dari 1 GB).
Penyebab utama: Supabase SDK mengirim ulang event `SIGNED_IN` **setiap kali tab situs kembali terlihat**, dan
`TOKEN_REFRESHED` ±tiap jam. Semua listener `onAuthChange` ikut jalan → ±9 request dalam satu detik (profiles,
admin_users, super_admins ×4, decks, …) tiap pindah tab/jendela.
- `auth.js`: event `SIGNED_IN` / `TOKEN_REFRESHED` / `INITIAL_SESSION` tidak diteruskan ke listener bila akunnya sama
  dengan event sebelumnya. Login, logout, ganti akun, `USER_UPDATED`, `PASSWORD_RECOVERY` tetap diteruskan. Sinkron
  deck awan tetap jalan lewat penangan `visibilitychange`-nya sendiri (maks. sekali per 60 detik).
- Cache-buster `auth.js?v=7.79`; versi situs 7.79.

### v7.78 — BP02 Doomsday: +2 kartu resmi (Marvel Girl, Heimdall) + 2 Rush Point BP02 — 1 Desember 2026 *(`cards.js`, `images/`, `images/en/`, `cards/`, `sitemap.xml`, `index.html`, `sim/index.html`)*

Pemilik (1 Des 2026): "cek update terbaru BP02 di IG marvelherorush.official lalu tambahkan di file pdf kita dan update juga di database mhrdecklab.com".
- Sumber: post IG @marvelherorush.official 30 Nov (instagram.com/p/DgY9ujGG73P/, 4 slide), teks & gambar resmi Inggris. PDF spoiler BP02 diperbarui
  ke versi 1 Des (77 kartu; `MHR_BP02_Doomsday_English (1 Des).pdf` di Downloads).
- **Baru (teks resmi EN, `fan:1`, teks Indonesia terjemahan penggemar)**: BP02-004 「Phoenix Host」Marvel Girl (GR/MR, Merah) ·
  BP02-051 「Bifrost Crossing」Heimdall (SR/MR, UNIQUE, Orange). Total BP02 di situs: 68 kartu.
- **Rush Point BP02 pertama** di `window.RUSH_POINTS`: BP02-119 (SOUL) dan BP02-120 (POWER), masing-masing C + SEC (`images/<no>.jpg` = C,
  `_SEC` = SEC). Tanpa `id` (belum ada versi Indonesia), jadi labelnya "EN".
- Gambar: tangkapan post IG → 500×698, watermark SAMPLE tetap. Karakter di `images/` + `images/en/` (versi biasa + MR); Rush Point di `images/`.
- `cards/` +4 halaman (BP02-004, 051, 119, 120); `sitemap.xml` +4 URL (lastmod 2026-12-01 hanya untuk halaman tersebut + halaman utama).
- `api/v1` tidak berubah (BP02 masih pre-release). Battle Sim: `sim/index.html` memakai `cards.js?v=7.78-bp02e`; mesin tidak berubah.
- `cards.js?v=7.78-bp02e`, footer, komentar versi & `<meta name="version">` 7.78.

### Dokumentasi — penanda versi `index.html` disamakan ke 7.77 — 30 November 2026 *(`index.html`)*

Temuan pemeriksaan kesehatan sistem: komentar baris awal dan `<meta name="version">` masih 7.39 (13 Nov) sementara
footer dan cache-buster sudah 7.77. Keduanya disamakan; tidak ada perubahan fungsi.

### v7.77 — Data: SD06-018 teks & gambar resmi Indonesia + BP02 +8 kartu resmi (post 27–29 Nov) — 30 November 2026 *(`cards.js`, `images/`, `images/en/`, `cards/`, `sitemap.xml`, `api/v1/`, `sw.js`, `index.html`, `sim/index.html`)*

Pemilik (30 Nov 2026): "SD06-018 ini adalah versi indonesia yang masih belum lengkap di database kita, lalu update juga kartu BP02 yang baru saja kamu update hari ini".
- **SD06-018** 「Arcane Explosion」Adam Warlock: `e` = teks resmi Indonesia dari gambar kartu yang dikirim pemilik; `fan:1` dihapus (lencana ID+EN). Gambar resmi
  Indonesia (PNG 744×1039, watermark SAMPLE) → JPEG 500×698 progresif latar hitam, menimpa `images/SD06-018.jpg` (cetakan China). `images/en/` tetap.
  Karena gambar lama ditimpa (`images/**` cache-first), `sw.js` `CACHE_VERSION` **v13 → v14**.
- **BP02 +8 kartu** (teks & gambar resmi Inggris dari post IG @marvelherorush.official 27–29 Nov, sama dengan PDF spoiler BP02 versi 30 Nov;
  `fan:1`, teks Indonesia terjemahan penggemar): 002 「Lord of the Nine Realms」Odin (UR/MR, Merah) · 031 「Time Quest」Loki (UR/MR, Hijau) ·
  045 「Asgardian Lineage」Angela (GR/MR), 046 「Chaos Surge」Wiccan (GR), 047 「Pass The Torch」Professor X (GR), 048 「Instant Strike」Wolverine (GR),
  052 「Awaken of Einherjar」Valkyrie (SR/MR) (Orange) · 075 「The Conqueror」Kang (GR, Purple). Total BP02 di situs: 66 kartu.
- Gambar 12 cetakan (8 + 4 MR, tangkapan post IG → 500×698) di `images/` dan `images/en/`.
- `cards/` +8 halaman (BP02-002, 031, 045–048, 052, 075); `sitemap.xml` +8 URL (lastmod 2026-11-30 hanya untuk halaman tersebut + halaman utama).
  Halaman SD06-018 tidak berubah (nama sama).
- `api/v1` dibuat ulang (`node tools/generate_api.js`): hanya SD06-018 yang berubah (teks resmi, `fan_translation` false); BP02 masih pre-release.
- Battle Sim: `sim/index.html` memakai `cards.js?v=7.77-bp02d`; mesin tidak berubah (BP02 tetap tersembunyi, efek SD06-018 mengikuti teks Inggris).
- `cards.js?v=7.77-bp02d`, footer v7.77.

### v7.76 — Battle Sim o2.70: Lv kartu yang keluar FIELD memakai Lv tercetak (laporan #110, RS-087) — 30 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Keputusan pemilik: efek yang memeriksa Lv kartu yang masuk RETREAT dari FIELD atau kalah bertarung memakai Lv tercetak; perubahan Lv di FIELD (mis. Venom 2099 Lv-3) tidak dihitung. 「Turn The Tide」Captain America tidak lagi mengembalikan 「Antimatter」Iron Man Lv6 yang kena Lv-3. Berlaku juga untuk 「Thunder Resonance」Thor.
- Mesin 0.14.14; replay log lama memakai aturan lama. `sim/` dibangun ulang (o2.70). Server Battle Sim perlu di-deploy.

### v7.75 — Battle Sim o2.69: log efek opsional ONCE PER TURN lebih jelas (laporan #109) — 30 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Laporan #109 ("Winter Soldier dipakai 2 kali?"): Hostile Focus hanya dipakai sekali; dua kali sebelumnya ditolak (RS-002: menolak tidak
  menghabiskan jatah ONCE PER TURN). Log kini menulis "not used yet this turn" / "still available this turn" / "its ONCE PER TURN is now used".
- `sim/` o2.69, `sim-host.js?v=7.75-sim69`, `sim-meta.js?v=7.75` (`sim/sim.js?v=o2.69`), footer v7.75. Detail: mhr-simulator riwayat #153.
  **Server Battle Sim perlu di-deploy** (teks log online).

### v7.74 — Battle Sim o2.68: ruling Phage, Pym Arrow, dua Hela (keputusan pemilik) — 30 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Keputusan pemilik (laporan #97, #99/#104, #100): Phage yang TIDAK terpasang tidak kebal kartu Lv1 (RS-071 diubah); 「Pym Arrow」Hawkeye
  tidak terpicu oleh kartu yang dipasang (RS-086); dua 「Reborn from Hell」Hela yang dibuang efek bersamaan sama-sama terpicu dan keduanya
  bisa kembali (RS-085, mesin sudah begitu — dikunci uji).
- `sim/` o2.68, `sim-host.js?v=7.74-sim68`, `sim-meta.js?v=7.74` (`sim/sim.js?v=o2.68`), footer v7.74. Detail: mhr-simulator riwayat #152.
  **Server Battle Sim perlu di-deploy** (mesin 0.14.13).

### v7.73 — Battle Sim o2.67: laporan #93–#108, panel target serangan di layar besar — 30 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Layar besar (tangkapan layar pemilik 1920 px, laporan #105, kemungkinan #103): panel "CHOOSE TARGET" tidak lagi melebar keluar sisi kiri
  layar (tombol target panel itu sendiri dulu terhitung sebagai kolom BATTLE).
- CALL: area tempat Karakter langsung Retreat karena Power 0 (mis. FRONT saat 「Ancestral Plane」New Black Panther lawan di WING) diberi
  tanda ⚠ dan perlu ditekan dua kali; 「Supreme Watcher」Captain America yang Retreat begitu tidak lagi bertanya (laporan #95, #96, #106–#108).
- Online: "Skip all optional" berfungsi (#101/#102); Phoenix Host tanpa target yang bisa dikenai tidak lagi meminta kartu HAND (#98);
  pesan cadangan waktu hanya 5 detik (#102).
- `sim/` o2.67, `sim-host.js?v=7.73-sim67`, `sim-meta.js?v=7.73` (`sim/sim.js?v=o2.67`), footer v7.73. Detail: mhr-simulator riwayat #151.
  **Server Battle Sim perlu di-deploy** (mesin 0.14.12).

### v7.72 — Battle Sim o2.66: Layout Arena (disimpan, belum opsi pemain) — 27 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`)*

- Layout papan Arena (desktop) **disimpan untuk review pemilik, belum menjadi opsi pemain**: tidak ada tombol; hanya terbuka lewat
  `sim/index.html?layout=arena` (uji internal). Detail: mhr-simulator riwayat #150. Mesin tidak berubah — server tidak perlu di-deploy.

### v7.71 — BP02 Doomsday: +14 kartu resmi (6 SR post 26 Nov + 8 GR post 27 Nov), 4 Doombot R disembunyikan — 27 November 2026 *(`cards.js`, `images/`, `images/en/`, `cards/`, `sitemap.xml`, `index.html`)*

Pemilik (27 Nov 2026): "cek update terbaru BP02 … tambahkan di file pdf yang sudah kita buat, tambahkan juga ke website dan database kita
untuk kartu BP02 yang belum masuk".
- Sumber: post IG @marvelherorush.official 26 Nov (instagram.com/p/DgMoCwXmzXq/) dan 27 Nov (instagram.com/p/DgOqhAUmzlG/), teks &
  gambar resmi Inggris. PDF spoiler BP02 diperbarui ke versi 27 Nov (67 kartu; `MHR_BP02_Doomsday_English (27 Nov).pdf` di Downloads).
- **Baru (teks resmi EN, `fan:1`, teks Indonesia terjemahan penggemar)**:
  - SR (post 26 Nov): BP02-050 「Lightning of Judgment」Odin (Orange) · 079 「The Nightsword」Hela, 080 「Heir to Death」Angela,
    081 「Conversion Protocol」Doombot (UNIQUE), 082 「Hazareth Blast」Doombot, 083 「Dimensional Clone」Doombot (Purple).
  - GR (post 27 Nov, rarity GR pertama di BP02): BP02-003 「Reboot」New Black Widow (Merah) · 016 「Web-Lock」Spider-Man (Kuning) ·
    033 「End of Time」Sylvie (UNIQUE), 034 「Behind Enemy Lines」Ghost (Hijau) · 043 「Sorcerer Supreme」Wong (UNIQUE),
    044 「Necromantic Possession Spell」Doctor Strange (Orange) · 076 「Rend the Mind」Doombot, 077 「Wreckage Barrier」Doombot (Purple).
- **Disembunyikan** (mengikuti pola v7.60): 4 Doombot R yang dulu dibaca BP02-080…083 (「Bot Clone」, 「Mystic Absorption」, 「Clone
  Transfer」, 「Prototype」; post IG 19 Nov, nomornya buram). Post 26 Nov menunjukkan BP02-080 = Angela dan 081–083 = Doombot SR,
  jadi nomor resmi keempat Doombot R itu belum diketahui (mungkin 090–093). Datanya tetap ada di riwayat git (v7.54) dan PDF spoiler;
  masukkan lagi saat nomornya terkonfirmasi. Halaman `cards/BP02-080…083.html` dan gambar `images/(en/)BP02-080…083.jpg` kini
  milik kartu SR baru. Deck pra-rilis yang sempat memakai nomor 080–083 otomatis berisi kartu SR baru.
- Total BP02 di situs: 58 kartu (48 − 4 + 14). Gambar 14 kartu baru: tangkapan post IG (±612×856) → 500×698, watermark SAMPLE tetap.
- `tools/generate_card_pages.py`: 10 halaman baru + 4 diperbarui (`cards/BP02-003, 016, 033, 034, 043, 044, 050, 076, 077, 079` baru;
  `080–083` diperbarui); `sitemap.xml` +10 URL (lastmod 2026-11-27 hanya untuk 14 halaman BP02 tersebut + halaman utama).
- `api/v1` tidak dibuat ulang (BP02 masih pre-release, tidak masuk API). Battle Sim tidak berubah: BP02 tetap tersembunyi, dan
  `sim-cards-bp02.js` tidak punya resolver untuk nomor-nomor yang berubah (dicek).
- `cards.js?v=7.71-bp02c`, footer v7.71.

### v7.70 — Battle Sim o2.65: Kartu Terpasang tidak bisa dipasangi — 27 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- CR 301.25.a/301.26.a: Groot yang terpasang di Milano tidak bisa lagi memasang kartu ke dirinya (RS-084). Detail: mhr-simulator riwayat #149.
  **Server Battle Sim perlu di-deploy** (mesin 0.14.11).

### v7.69 — Battle Sim o2.64: panel keputusan di kanan papan — 27 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`)*

- Di desktop panel keputusan pindah dari tengah papan ke sisi kanan (di antara kedua BASE). Detail: mhr-simulator riwayat #148.
  Mesin tidak berubah — server tidak perlu di-deploy.

### v7.68 — Ruling Head Judge Drax × Milano (F-28) + Battle Sim o2.63 — 27 November 2026 *(`rules-faq.js`, `faq/F-28*.html`, `sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Head Judge menegaskan ulang: trigger turunan tetap diselesaikan tepat setelah efeknya (RS-016). Pengecualian v7.67 dihapus; F-28 EN/ID
  kini memakai contoh Drax × Drax BOTH LOSE + Milano dari Head Judge (Drax A mem-Prune Drax B; Milano B turun tanpa lampiran).
- Battle Sim o2.63 (mesin 0.14.10, RS-083). Detail: mhr-simulator riwayat #147. **Server Battle Sim perlu di-deploy.**

### v7.67 — Aturan urutan trigger turunan (F-28) + Battle Sim o2.62 — 27 November 2026 *(`rules-faq.js`, `faq/F-28*.html`, `sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Keputusan pemilik: trigger turunan tidak mendahului efek pemain lain yang masih menunggu (contoh Drax × Drax BOTH LOSE + Milano kedua
  pemain: Milano A → Milano B → Drax A → Drax B). FAQ F-28 EN/ID ditambah pengecualian & contoh.
- Battle Sim o2.62 (mesin 0.14.9, RS-082). Detail: mhr-simulator riwayat #146. **Server Battle Sim perlu di-deploy.**

### v7.66 — Battle Sim o2.61 — 27 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Laporan #89: tombol "Skip all optional" dan "No to all" untuk banyak efek opsional sekaligus (Silk × Spider-Punk).
- Laporan #90/#92: Death And Rebirth Ultron tidak bisa lagi memilih kartu bernama sama. Laporan #91: teks Red Goblin menyebut ada/tidaknya target.
- Mesin 0.14.8. Detail: mhr-simulator riwayat #145. **Server Battle Sim perlu di-deploy.**

### v7.65 — Battle Sim o2.60 — 26 November 2026 *(`sim/`, `sim-host.js`, `sim-meta.js`, `index.html`; server Battle Sim)*

- Laporan #80: menyusun ulang BATTLE di awal Battle Phase bukan perpindahan (CR 303.2.a.4.2.1.1) — Karakter "cannot move" (Star-Lord
  PB02-007, Thor BP01-050) boleh disusun ulang.
- Laporan #83: tombol "Cancel effect" juga online (tanpa izin lawan, tidak memakai jatah Undo) dan untuk efek opsional yang sudah dijawab Yes.
- Pertanyaan efek di laptop / monitor kecil muncul di tengah layar (dulu pojok kanan atas). Mesin 0.14.7. Detail: mhr-simulator riwayat #144.
  **Server Battle Sim perlu di-deploy.**

### v7.64 — Perbaikan 🎮 Battle Sim stats (halaman kosong) + Battle Sim o2.59 — 26 November 2026 *(`sim-meta.js`, `index.html`, `sim-host.js`, `sim/`; server Battle Sim)*

- Battle Sim stats tampak kosong: label bar memakai kelas `.lb` (= lightbox situs, `position:fixed` layar penuh) dan sel tabel `.n`.
  Semua kelas di `sim-meta.js` kini berawalan `sm-`. Data sudah terhitung benar (1.472 pertandingan saat dicek).
- Battle Sim o2.59 (mesin 0.14.6): kemampuan aura dari kartu terpasang (Nebula di Groot), peringatan Time Abduction tanpa target, info Lv
  untuk Red Goblin. Detail: mhr-simulator riwayat #143. **Server Battle Sim perlu di-deploy.**

### v7.63 — Text Differences TD-13…TD-19 (PB02) + aturan "ikuti teks Inggris" — 26 November 2026 *(`rules-faq.js`, `errata/TD-13…19.html`, `faq/F-41*.html`, `index.html`)*

- Permintaan pemilik 26 Nov 2026: beda makna PB02 versi Indonesia vs Inggris (lihat v7.62) masuk Text Differences, semua "ikuti teks Inggris":
  TD-13 PB02-013 (ACTI【BATTLE】, bukan FIELD), TD-14 PB02-015 (karakter siapa saja), TD-15 PB02-016 (DOUBLE ATTACK hanya giliran ini),
  TD-16 PB02-019 (Prune karakter sendiri; retreat kartu Lv1 lawan), TD-17 PB02-020 (karakter Anda), TD-18 PB02-008 (mengambil kartu wajib),
  TD-19 PB02-001 (melepas kartu terpasang opsional).
- Pengantar Errata, pengantar Part 2 (Text differences) dan F-41 (EN & ID) kini menegaskan: saat teks berbeda, pemain selalu merujuk versi
  Inggris; kasus teks Indonesia yang benar hanya SP01-026 「Vigil of Love」 (teks Inggrisnya sudah dierrata, E-13) dan BP01-054
  「Ultron-Spawn Rebuild」 (TD-11; dikonfirmasi pemilik 26 Nov 2026).
- Halaman statis baru `errata/TD-13…TD-19.html`; `faq/F-41.html` & `faq/F-41-id.html` diperbarui (tools/generate_faq_pages.js).
- Battle Sim sudah mengikuti teks Inggris untuk ketujuh kartu ini (dicek di sim-cards-t6.js), tidak ada perubahan.

### v7.62 — PB02: teks & gambar kartu INDONESIA resmi — 25 November 2026 *(`cards.js`, `images/PB02-001…021.jpg`, `api/v1/`, `index.html`)*

- Sumber: 21 gambar kartu PB02 versi Indonesia dari pemilik (folder "Sample PB02", 744×1039 PNG).
- `cards.js`: teks Indonesia `e` 21 kartu PB02 diganti teks resmi dari kartu (ditulis apa adanya, termasuk salah ketik di kartu,
  mis. PB02-007 "tidak dapat tidak dapat"); `fan:1` dihapus → lencana "ID*" & peringatan terjemahan penggemar hilang. UNIQUE / COUNTER
  memakai teks pengingat standar (seperti SP01/SD03). Nama, statistik, trait & rarity (PR) sudah sama dengan kartu.
- `images/PB02-0xx.jpg` = cetakan Indonesia (500×698, sudut transparan diisi hitam); `images/en/` tetap cetakan Inggris.
- `api/v1` dibuat ulang (hanya PB02 berubah). Halaman `cards/PB02-*.html` tidak berubah isinya.
- Beda makna ID vs EN yang ditemukan (belum dijadikan Text Differences, menunggu keputusan pemilik; Battle Sim tetap mengikuti teks Inggris,
  RS-018): PB02-013 ACTI【FIELD】 (ID) vs 【BATTLE】 (EN); PB02-015 "karakter Anda" vs "of the characters"; PB02-016 tanpa "this turn";
  PB02-019 "karakter lawan di RETREAT" vs "your characters", "karakter Lv1 lawan" vs "opponent's cards"; PB02-020 "1 karakter" vs "your";
  PB02-008 "Anda bisa mengambil" (opsional) vs "you move"; PB02-001 "lepaskan" vs "you may remove".

### v7.61 — 🎮 Battle Sim stats di Control Tower + jendela "Lawan ditemukan" (Battle Sim o2.58) — 25 November 2026 *(`sim-meta.js` BARU, `tower.js`, `index.html`, `sim-host.js`, `sim/`)*

- Tab baru 🗼 Control Tower → **🎮 Battle Sim stats** (super-admin; keputusan pemilik: admin saja). Sumber: semua pertandingan ONLINE
  di `sim_matches` (Find a match + room privat; latihan lawan bot & 1 perangkat tidak tersimpan) + kode log tiap pertandingan.
  Filter periode (7/14/30/90 hari/semua) & mode; tombol ↻ Reload dan ⬇ CSV per pertandingan.
  - **Warna & deck**: % pemakaian warna, win rate per warna (garis 50%), kombinasi warna (jumlah, share, W-L, win rate), tabel
    matchup 8 kombinasi teratas (baris vs kolom), tren pemakaian warna per minggu.
  - **Hasil & durasi**: ringkasan (jumlah, pemain, per hari, rata-rata & median menit/giliran, win rate jalan pertama, menyerah, seri),
    pertandingan per hari, jam ramai, cara berakhir, distribusi durasi + durasi per cara berakhir.
  - **Keseimbangan**: win rate jalan pertama vs kedua, simpan tangan vs mulligan, selisih Rush Point pemenang, timeout, undo, per mode & jam.
  - **Kartu**: play rate, rata-rata kopi, win rate (biru/merah = ≥3 poin di atas/bawah rata-rata), Called / Activated / Attacks per game.
  - **Mulligan** (permintaan pemilik): kartu yang paling sering DISIMPAN dan paling sering dikembalikan dari tangan awal 6 kartu, terpisah
    untuk pemain jalan pertama (1st turn) dan kedua (2nd turn).
  - **Pemain**: 20 pemain paling aktif (jumlah, W-L, win rate, warna utama).
  - Tanpa SQL baru (super-admin sudah bisa membaca semua `sim_matches`). Mesin `sim/sim.js` dimuat saat tab dibuka untuk memetakan kartu.
    Diuji dengan data asli 1.102 pertandingan.
- Battle Sim o2.58: saat Find a match menemukan lawan, muncul jendela besar di tengah layar (nama lawan, hitung mundur besar, tombol
  Terima/Tolak besar, getar di HP). Detail: mhr-simulator riwayat #142.

### v7.60 — BP02 Doomsday: +6 kartu SR X-Men resmi, 5 kartu X-Men fan disembunyikan, gambar BP02 dipertajam — 25 November 2026 *(`cards.js`, `images/`, `images/en/`, `cards/`, `sitemap.xml`, `index.html`, `sim-host.js`, `sim/`)*

- Sumber: PDF "MHR_BP02_Doomsday_English 25 Nov" (teks & gambar resmi Inggris dari post IG @marvelherorush.official 25 Nov).
- **Baru (SR, teks resmi EN, `fan:1`)**: BP02-053 「Mind Takeover」Phoenix, 054 「Veil of Mind」Professor X, 055 「Sneak Card Steal」Gambit,
  056 「Assisted Strike」X-23 (Orange), BP02-084 「Tempest Unleashed」Storm, 086 「Limit Break」Jean Grey (Purple). Teks Indonesia
  terjemahan penggemar. Total BP02 di situs: 48 kartu.
- **Disembunyikan** (keputusan pemilik): 5 kartu X-Men terjemahan penggemar yang dulu memakai BP02-084–088 (Professor X 「Mutant
  Recruitment」, Gambit 「Shape of My Heart」, Nightcrawler, Beast, Iceman) — nomor resminya belum diketahui (084/086 ternyata Storm &
  Jean Grey). Halaman `cards/BP02-085/087/088.html` + gambarnya dihapus; masuk lagi saat versi resminya terbit.
- 43 kartu lain: teks/statistik di PDF sama dengan situs (dicek otomatis), tidak berubah.
- **Gambar**: potongan poster 306×428 (images/ & images/en/) di-upscale 2× dengan super-resolution EDSR lalu dipertajam ke 500×698
  (ukuran standar situs). 6 kartu baru dari gambar resmi 612×856 → 500×698. Watermark SAMPLE tetap ada.
- Battle Sim o2.57: resolver Iceman (dulu BP02-088) dilepas; BP02 tetap tersembunyi. Detail: mhr-simulator riwayat #141.

### v7.59 — Battle Sim o2.56: perbaikan laporan #66–#79 — 25 November 2026 *(`index.html`, `sim-host.js`, `sim/`; server Battle Sim)*

- Panel biaya CALL di laptop (tinggi ≤ 900 px) tidak lagi mendorong tombol "Confirm cost" / tujuan ke luar layar (laporan #67/#68).
- Mesin 0.14.5 (RS-079): R+X / Power+X "giliran ini" tidak hilang saat Karakter hanya pindah area BATTLE walau ada efek AUTO
  "menjadi" (mis. Loki SD04-001 + Tombstone, laporan #74). Log lama tetap diputar dengan aturan lama.
- 「Phoenix Host」Jean Grey: pilihan BASE diberi catatan bahwa TRIG【BATTLE】 tidak aktif di sana (laporan #66).
- [ASSAULT] dilihat saat menang bertarung (Agony/Knull, RS-080); Venom 2099 UNIQUE tidak bisa dipakai berulang (#75); Sif, Heimdall,
  Leviathan tetap boleh membuang walau tidak ada yang bisa dipindah (#78).
- Power 0 diperiksa saat itu juga, juga di tengah efek (ruling pemilik #79, RS-081: Milano/Supreme Watcher vs Ancestral Plane); Chewie tidak
  bisa memasang Chewie lawan (UNIQUE, F-13).
- `sim/` dibuat ulang o2.56, `sim-host.js?v=7.59-sim56`. Detail: mhr-simulator riwayat #138–#140. **Server Battle Sim perlu di-deploy.**

### v7.58 — Versi kartu (MR/SEC/HR…) disimpan per deck + chip versi di daftar deck; dipakai Battle Sim o2.55 — 24 November 2026 *(`index.html`, `sim-host.js`, `sim/`; server Battle Sim)*
Pemilik (24 Nov 2026), dari feedback pemain: bisa memakai kartu rarity di atas UR di Battle Sim, dan cara memilih versi yang lebih mudah.
Pemilik memilih: versi **disimpan di deck** (ikut link/kode & akun, lawan online ikut melihat) + **chip versi di daftar deck**.
- **Kode deck** `encodeDeck(deck, nama, art)`: segmen ke-4 opsional `.<L><nnn><RAR>-…` (mis. `.I027MR-I021HR_616`). Pembaca lama
  (situs/sim sebelumnya, `cariKodeDeckDibagikan`) mengabaikannya → kode lama & baru saling terbaca. Versi utama (`ra[0]`) tidak ditulis.
  `encodeDeck()` tanpa argumen ke-3 = tanpa versi (pembanding isi deck di sinkron akun tetap sama).
- **Per deck**: `store.deckArt[namaDeck][nomor]`; versi efektif `deckRar()` = pilihan deck → pilihan umum `store.art` (popup kartu) → versi
  utama. `deckCodeOf()` dipakai untuk link/kode deck, PDF, simpan versi (riwayat deck) dan **sinkron akun** (`codeOf`), jadi ganti versi =
  deck di akun ikut diperbarui. Deck yang dibuka dari link/akun/galeri memakai versi dari kodenya (`adoptDeckArt`); duplikat/rename/hapus
  deck ikut membawa versinya.
- **Daftar deck**: tampilan List = chip versi aktif (mis. "SEC ⟳"), diketuk = versi berikutnya; tampilan Grid = semua versi
  (`varChips`, `setDeckRar`). Gambar di daftar deck memakai versi deck (`data-rar`, `altArtFile(no, rar)`).
- **Battle Sim o2.55** (riwayat simulator #137): versi dari kode deck → `ui.arts`; gambar kartu `images/en/<no>_<RAR>.jpg` lalu versi utama
  bila berkas tidak ada. Online: server menyimpan `room.arts` dan mengirim `arts` di setiap pesan state (lawan melihat versi Anda);
  `deck_codes` hasil pertandingan ikut versi. Hanya tampilan: mesin, log, hash & replay tidak berubah. **Server Battle Sim perlu di-deploy**
  (sekaligus CB01 dari v7.57).
- `sim-host.js?v=7.58-sim55`, `SIM_URL ?v=o2.55`, footer v7.58. Dicek: Playwright Deck Builder (chip List & Grid, link deck berisi versi,
  dibaca balik) dan Battle Sim (kartu tampil `_MR`), tanpa error.

### v7.57 — Battle Sim o2.54: kartu CB01 Destined Convergence bisa dimainkan — 24 November 2026 *(`sim-host.js`, `index.html`, `sim/` + berkas baru `sim/sim-cards-cb01.js`)*
- Pemilik (24 Nov 2026): "buat efek CB01 di sim". Ketujuh kartu CB01 ternyata cetak ulang (ilustrasi baru) kartu yang sudah ada:
  CB01-001 = SP01-027, 002 = SP01-026, 003 = SP01-025, 004 = SP01-043, 005 = SP01-023, 006 = SP01-042, 007 = PB02-021 (nama, Lv, R, Power,
  warna, trait & efek sama). `sim-cards-cb01.js` memakai resolver kartu aslinya; CB01 dikeluarkan dari `HIDDEN_SETS` (sisa: BP02).
  Batas 3 per nama dan UNIQUE menghitung kartu CB01 bersama kartu aslinya (nama sama). CB01-003 hanya saat dipanggil (TD-12 / RS-078).
- Entri Updates "CB01 Destined Convergence cards are playable". Riwayat simulator #136. **Server Battle Sim perlu di-deploy** (cards.js
  baru + berkas mesin baru) supaya CB01 bisa dipakai di permainan online.
- `sim-host.js?v=7.57-sim54`, `SIM_URL ?v=o2.54`, footer v7.57.

### v7.56 — Text Differences TD-12: CB01-003 / SP01-025 「Gunfire Negotiation」 ikuti teks Inggris — 24 November 2026 *(`rules-faq.js`, `index.html`, berkas baru `errata/TD-12.html`)*
- Pemilik (24 Nov 2026): "untuk CB01-003 gunakan versi inggris sudah saya konfirmasi". EN: efek kedua terpicu "when this card enters the field
  **by calling**"; ID: "Saat kartu ini **ditempatkan** ke FIELD" (termasuk karena efek). Ikuti EN: hanya saat dipanggil. SP01-025 = kartu yang sama
  (nama & teks sama), jadi TD-12 berlaku untuk keduanya. Battle Sim sudah begitu untuk SP01-025 (`calledEnter`); CB01 masih disembunyikan.
- Temuan dari pengecekan teks ID vs EN 24 Nov 2026 (PDF internal `mhr-deck-lab-internal\Rules FAQ & Errata\MHR Perbedaan Teks ID vs EN (24 Nov 2026).pdf`).
- `tools/generate_faq_pages.js` dijalankan: halaman baru `errata/TD-12.html` (halaman lain tidak berubah isi). `rules-faq.js?v=7.56`, footer v7.56.

### v7.55 — CB01 Destined Convergence (7 kartu, teks resmi ID & EN) + halaman kartu BP02/CB01 + API; Battle Sim o2.53 — 24 November 2026 *(`cards.js`, `data.js`, `index.html`, `sim-host.js`, `sim/`, `sitemap.xml`, `api/v1/*`, 54 halaman baru `cards/`, 28 gambar baru `images/CB01-*` + `images/en/CB01-*`)*
Pemilik (24 Nov 2026): "tambahkan CB01" (LP01 tidak ditambahkan — pemilik mengecek ulang dulu; LP01 di situs resmi Inggris =
cetak ulang 72 karakter SD01–SD04/BP01 dengan beberapa perbaikan kalimat, plus 33 Rush Point).
- **CB01 「Destined Convergence」** (kotak koleksi Spider-Man, kategori Others): 7 kartu rarity resmi **CR**, tiap kartu juga punya
  cetakan bernomor seri **001/199** (kode `CR_199`, label "CR /199"). Sumber: API resmi `marvel/card/list` (id & en) + gambar resmi.
  Rilis Indonesia **23 Nov 2026** (daftar produk resmi) → langsung legal di Events, bukan pre-release.
- Teks Indonesia mengikuti gambar kartu resmi bila data situs berbeda: CB01-004 `[Archenemy]` (data situs `[Nemesis]`), CB01-007
  "di FRONT" (data situs "di area BACK"). Beda resmi ID/EN yang dibiarkan: CB01-003 "ditempatkan ke FIELD" vs "enters the field by calling".
- Gambar: `images/en/<no>.jpg` + `images/en/<no>_CR_199.jpg` (14); `images/` 001/003/004/005 = cetakan CR Indonesia, 002/006/007 =
  cetakan /199 Indonesia (`_CR_199`); cetakan yang belum ada versi Indonesianya = salinan gambar Inggris (7 berkas, ganti bila terbit). CB01-007 Indonesia memakai ilustrasi lain (potret).
  Diambil dari situs resmi lewat browser (500×698, ber-watermark SAMPLE).
- `index.html`: `RARITY_INFO.CR`, `RARITY_ORDER` + CR, `VARIANT_LABEL.CR_199`, huruf link deck `SER2L` CB01 → `'N'`.
- `tools/generate_card_pages.py` dijalankan: 54 halaman baru (`cards/CB01-*` 7 + `cards/BP02-*` 47, yang terlewat di v7.54);
  halaman lama tidak berubah isi (hanya akhir baris), jadi tidak ikut di-commit; `sitemap.xml` +54 URL.
- `tools/generate_api.js` dijalankan: `api/v1` kini 525 versi kartu dari 13 set — SD05, SD06, PB02 (sudah rilis 14 Nov) dan CB01 masuk;
  BP02 tidak (pre-release).
- **Battle Sim o2.53** (riwayat simulator #134): CB01 **disembunyikan** dulu (`HIDDEN_SETS = ['BP02','CB01']`) sampai efeknya dibuat;
  pesan kartu tersembunyi kini "their card effects are still being added". Huruf link deck CB01 'N' juga di simulator.
- `cards.js?v=7.55-cb01`, `data.js?v=7.55-cb01`, `sim-host.js?v=7.55-sim53`, `SIM_URL ?v=o2.53`, footer v7.55.

### v7.54 — BP02 Doomsday cicilan 1 (47 kartu pra-rilis) + hitung mundur rilis BP02 di Home; Battle Sim o2.52 (BP02 disimpan) — 24 November 2026 *(`cards.js`, `data.js`, `set-ui.js`, `sim-host.js`, `index.html`, `sim/`, 83 gambar baru `images/BP02-*.jpg` + `images/en/BP02-*.jpg`)*
Pemilik (24 Nov 2026): "mulai cicil menambahkan set BP02 ke website dari kartu yang sudah ada"; rilis Indonesia **16 Desember 2026**;
"untuk bp02 simpan dulu jangan dikeluarkan di battle sim … tambahkan juga countdown di menu home untuk set bp02".
- `cards.js`: 47 kartu BP02 (8 SR, 38 R, 1 SEC) di akhir daftar. **fan:1** (36 kartu) = teks Inggris resmi, teks Indonesia
  terjemahan tidak resmi; **fan:2** (11 kartu: BP02-008…010, 018…020, 084…088) = terjemahan tidak resmi spoiler China, gambar cetakan China.
  Reminder kata kunci baru: UNIQUE, BLOCK, DOUBLE ATTACK. Kartu sisanya ditambahkan saat terungkap.
- `data.js`: `SETS` BP02 Doomsday (Expansion Pack, `rilis.id` 2026-12-16 → **PRE-RELEASE**: sudah di Cards & Deck Builder, belum
  sah di Events sampai 16 Des); `RILIS` + `{ nama:'BP02 Doomsday', tanggal:'2026-12-16', wilayah:'Indonesia', link:'#set/BP02' }`
  → kotak **Next release** + hitung mundur di Home menunjuk BP02 (tombol "See details →" ke halaman set).
- `index.html`: huruf link deck `SER2L` BP02 → `'M'` (huruf lama tidak berubah). `set-ui.js`: catatan "Partly unofficial" untuk set
  campuran teks resmi + terjemahan (bila semua kartu fan:2 tetap catatan "Unofficial translation").
- **Battle Sim o2.52** (riwayat simulator #133): BP02 **disembunyikan** (`HIDDEN_SETS = ['BP02']`) — kartu BP02 tidak dimuat,
  deck berisi BP02 ditolak dengan pesan "Cards from BP02 are not available in the simulator yet". Efek kartu dicicil di berkas baru
  `sim/sim-cards-bp02.js` (cicilan 1: 13 kartu). Huruf link deck BP02 'M' juga di simulator.
- `cards.js?v=7.54-bp02a`, `data.js?v=7.54-bp02a`, `set-ui.js?v=7.54-bp02a`, `sim-host.js?v=7.54-sim52`, `SIM_URL ?v=o2.52`, footer v7.54.
  Server Battle Sim tidak wajib di-deploy sekarang (BP02 tetap tersembunyi di server lama maupun baru).

### v7.53 — Battle Sim o2.51: perbaikan God Of Story (#59), Groot (#60), tampilan #63–#65 — 24 November 2026 *(`sim-host.js`, `index.html`, `sim/`)*
- 「God Of Story」Loki: kartu set lawan kurang dari X → semua yang ada bisa di-Retreat. 「Rooted Revival」Groot: buang 1 kartu
  tetap boleh walau BATTLE penuh. Riwayat simulator #132. Perlu deploy server Battle Sim.
- Tampilan Battle Sim (#63–#65): ✓ Confirm cost sebelum memilih area CALL, lencana Lv▼/Lv▲, pilih target langsung di papan,
  selesai Find a match kembali ke Find a match, keterangan kartu tetap terbuka saat lawan beraksi.
- `sim-host.js?v=7.53-sim51`, `SIM_URL ?v=o2.51`, footer v7.53.

### v7.52 — Battle Sim o2.50: tombol Find a match di tab Ranked — 23 November 2026 *(`sim-host.js`, `index.html`, `sim/`)*
- Laporan pemain: tombol Find a match tidak ada di tab Ranked setelah punya rank. Kartu rank (season berjalan) kini punya tombol
  "⚔️ Find a match". Riwayat simulator #130.
- `sim-host.js?v=7.52-sim50`, `SIM_URL ?v=o2.50`, footer v7.52.

### v7.51 — Battle Sim online lewat domain sendiri sim.mhrdecklab.com (o2.49) — 23 November 2026 *(`home-ui.js`, `tower.js`, `sim-host.js`, `index.html`, `sim/`)*
Laporan pemain (23 Nov 2026): Battle Sim online hanya bisa dipakai dengan VPN / DNS 1.1.1.1. Server lama
`mhr-battle-sim-test.dataanggi2712.workers.dev` diblokir DNS sebagian ISP Indonesia (`*.workers.dev`).
- Cloudflare: Worker `mhr-battle-sim-test` diberi **Custom Domain `sim.mhrdecklab.com`** (server & data sama; alamat lama tetap hidup).
- `sim/sim-online.js` (o2.49), `home-ui.js` (widget Battle Sim di Home), `tower.js` (Control Tower → maintenance) memakai alamat baru.
- `home-ui.js?v=7.51`, `tower.js?v=7.51`, `sim-host.js?v=7.51-sim49`, `SIM_URL ?v=o2.49`, footer v7.51. Riwayat simulator #129.

### v7.50 — Daftar & masuk dengan username + PIN (tanpa email) + Battle Sim o2.48 — 23 November 2026 *(`index.html`, `auth.js`, `tower.js`, `sim-host.js`, `sim/`; SQL `mhr_decklab_v750_pin_login.sql`, `mhr_decklab_v750_sim_ranked_shortwin.sql`)*
Pemilik (23 Nov 2026, seperti RushDee):
- **Sign Up → "With PIN (no email)"**: username + PIN 6–12 angka (PIN mudah seperti 111111 / 123456 ditolak). `auth.js`
  `signUpPin()` membuat akun dengan alamat pengganti acak `p<16 hex>@pin.mhrdecklab.com` (tidak pernah dikirimi email; form email
  menolak domain ini), lalu `mhr_pin_set_recovery()` → **kode pemulihan** `XXXX-XXXX-XXXX` tampil sekali (Copy / I saved it).
- Masuk tetap di form Login ("Password or PIN") lewat `verify_login`; akun PIN terkunci 15 menit setelah 5 PIN salah.
- **Lupa PIN**: Forgot password → "Signed up with a PIN? Reset it with your recovery code" → username + kode + PIN baru
  (`mhr_pin_reset`) → kode pemulihan baru. Panel akun PIN: "🔑 Change PIN" dan "🧾 New recovery code" (tombol email reset disembunyikan).
- **Control Tower → 🔑 PIN accounts**: super-admin membuat kode pemulihan baru untuk pemain yang kehilangan kodenya (`mhr_admin_pin_reset`).
- Battle Sim o2.48 (riwayat simulator #128): tier rank di atas & mendatar, leaderboard 20 per halaman, tab Stats & History,
  menang sah sebelum giliran ke-4 dihitung (SQL shortwin).
- `auth.js?v=7.50`, `tower.js?v=7.50`, `sim-host.js?v=7.50-sim48`, `SIM_URL ?v=o2.48`, footer v7.50.

### v7.49 — Battle Sim o2.47 (mesin 0.14.4): laporan #51–#56 + feedback pemain — 23 November 2026 *(`sim-host.js`, `index.html`, `sim/`)*
- Permainan online macet setelah kartu sendiri ditutup di BASE lawan (Electro, laporan #55/#56) → diperbaiki di `sim-ui.js` (`canSee`).
- Urutan efek menyebut kartu yang dimaksud + asal efek (feedback Silk), Hostile Focus bisa "tetap" (#54), penyerang yang kembali
  ke FIELD = kartu baru (#52, RS-074), Multiple Hits saat BATTLE penuh (#53, RS-075), Swarming Assault tanpa target (#51, RS-076).
  Rincian di riwayat simulator #127. **Server Battle Sim perlu di-deploy** (mesin berjalan di server).
- `sim-host.js?v=7.49-sim47`, `SIM_URL ?v=o2.47`, footer v7.49.

### v7.48 — Login with Google + pemeriksaan email di form Daftar & Lupa kata sandi — 23 November 2026 *(`index.html`, `auth.js`)*
Email Supabase 23 Nov 2026: tingkat bounce email project tinggi, pengiriman email bawaan bisa dibatasi. Cek database: 664 akun,
konfirmasi email MATI (tidak ada email konfirmasi terkirim), 10 email reset kata sandi dalam 7 hari — jadi bounce datang dari
email reset ke alamat yang salah/palsu yang lolos saat daftar.
- `emailCheck()` / `emailGate()`: format rusak dan domain contoh/sekali pakai (example.com, test.com, mailinator, yopmail, …)
  ditolak; salah ketik domain populer (gmial.com, gmail.con, gmail.co.id, yaho.com, hotmial.com, outlok.com, akhiran .con/.cm …,
  atau jarak edit 1–2 dari gmail/yahoo/hotmail/outlook/icloud/proton) → "Did you mean …? Use it". Menekan tombol lagi dengan alamat
  yang sama = tetap dipakai. Dipasang di form Sign Up dan Forgot password.
- Catatan baru di bawah kolom email Sign Up: email dipakai untuk reset kata sandi.
- `acctSignupOk` diperbaiki: tidak lagi menyuruh cek email verifikasi (konfirmasi email memang mati).
- **Login with Google** (pemilik 23 Nov 2026; dulu dicabut di v6.31). Tombol "Continue with Google" di atas tab Login/Sign Up
  (disembunyikan di form lupa/reset kata sandi). `auth.js`: `signInWithGoogle()` (implicit flow, `prompt=select_account`,
  halaman asal disimpan di sessionStorage `mhr.oauthBack` lalu dibuka lagi sesudah kembali), `providers()`, `isTempUsername()`,
  `setUsername()`. Akun baru dari Google mendapat username sementara `player_xxxxxxxx` (trigger `handle_new_user`) → modal akun
  terbuka otomatis dengan form "Choose a username" (RLS profiles "users can update own profile", constraint `username_format`,
  unique index `lower(username)`). Akun yang hanya punya login Google tidak melihat tombol ganti kata sandi. Akun lama dengan
  Gmail yang sama otomatis tersambung oleh Supabase. Tanpa SQL. **Perlu provider Google aktif di Supabase** sebelum push
  (kalau belum, tombol menampilkan "Google login is not available yet").
- `auth.js?v=7.48`, footer v7.48.

### v7.47 — Battle Sim o2.46: Ranked (leaderboard lengkap, tangga tier, hadiah peringkat 4) + alias Battle Sim — 23 November 2026 *(`sim-host.js`, `index.html`, `sim/`; SQL `mhr_decklab_v747_sim_alias.sql`; server Battle Sim)*
Permintaan pemilik:
- **Leaderboard menampilkan semua pemain**: pemain ber-rank seperti sebelumnya, ditambah pemain yang masih placement sebagai baris
  sendiri di bawah (tanpa nomor urut, lencana "Placement x/5"). Dulu hanya ditulis sebagai satu kalimat kecil.
- **Hadiah Season 0 jadi 4 peringkat**: + peringkat 4 = 1 Booster Box SP01 Era of Spiders (`PRIZES`, `PRIZE_N = 4`, teks "4 pemain teratas", syarat "peringkat 1–4").
- **Kotak "Tingkatan rank"**: 8 tier Recruit → Genius Burden dengan ikon, rentang poin, jumlah pemain per tier, dan tier pemain sendiri ditandai.
- **Alias Battle Sim**: tabel `sim_aliases` (RLS: hanya pemilik akun yang bisa membaca barisnya). Akun super-admin tampil sebagai
  "Uatu the Watcher" di Battle Sim (Playing as, lawan, leaderboard). Login, deck, News, dan Control Tower tetap memakai username.
  `sim-host.js` `session()` memakai alias bila ada; server (`authUser` di `server-tail.min.js`) membaca alias yang sama untuk nama
  di pertandingan online, sedangkan catatan "set by" maintenance tetap memakai username asli. Perlu SQL v7.47 + deploy server.
- `sim-host.js?v=7.47-sim46`, `SIM_URL ?v=o2.46`, footer v7.47.

### v7.46 — 🗼 Control Tower → 🔧 Battle Sim server (maintenance) + Battle Sim o2.45 (laporan #40, #41, #43, #44/#45, #49; jam + cadangan waktu) — 23 November 2026 *(`tower.js`, `index.html`, `sim-host.js`, `sim/`)*
Permintaan pemilik: kontrol maintenance server Battle Sim dipindah ke Control Tower; perbaikan laporan pemain.
- **Tab baru 🔧 Battle Sim server** di Control Tower (super-admin): status maintenance (terbuka / dijadwalkan / aktif), jumlah
  permainan berjalan & pemain mencari (GET `/api/queue`, segar tiap 30 detik), pesan untuk pemain + perkiraan lama, tombol
  Umumkan 30 / 15 menit lagi, Mulai sekarang, End maintenance (POST `/api/admin/maint` dengan token login), dan pilihan server
  STAGING per perangkat (localStorage `mhrsim.server`, dipakai Battle Sim di perangkat itu setelah dimuat ulang). Panel lama di
  Battle Sim → Online · private room dihapus (diganti satu baris petunjuk); banner kuning untuk pemain tetap.
- **Battle Sim o2.45 / mesin v0.14.3** (riwayat simulator #125, RS-069–073): Top Agent menganggap UNIQUE & [COUNTER] sebagai AUTO
  (Groot bisa di-Retreat) dan tidak menawarkan target yang kebal; Phage kebal efek kartu Lv1 juga saat tidak terpasang; Hostile
  Focus bisa mengalihkan serangan AIR STRIKE; Spider Suit bisa diaktifkan tanpa terpasang (Power+1000 hanya bila terpasang);
  Life-and-Death Bond Rocket membandingkan nama kartu lengkap (Galaxy Scout Rocket boleh diambil).
- **Jam Standar (Find a match) opsi B** (laporan #48/#50): 2:30 per giliran / 0:45 per respons + cadangan waktu 1:00 per pemain
  per game (dipakai otomatis setelah jam habis, sebelum timeout), jam kuning ≤30 dtk / merah ≤10 dtk, getar sekali di 10 dtk, dan pita
  peringatan besar di bawah layar. Jam berjalan di server (`online\server-tail.min.js`).
- **Server Battle Sim perlu di-deploy ulang** setelah push (mesinnya dibangun dari `sim/` situs): nyalakan maintenance di tab baru,
  tunggu 0 permainan, jalankan `online\deploy-production.cmd`, lalu End maintenance.
- `tower.js?v=7.46`, `sim-host.js?v=7.46-sim45`, `SIM_URL ?v=o2.45`, footer v7.46.

### Battle Sim o2.44 — laporan #37 (mesin v0.14.2) — 20 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- Online: kilasan RUSH POINT / pertarungan lama tidak muncul lagi di setiap aksi. Prompt urutan efek: tombol Skip + tanda "tidak ada target".
- Turn The Tide pada karakter yang diambil (Phage) kini menaruhnya ke FIELD pemakai TTT.
- `SIM_URL ?v=o2.44`, `sim-host.js?v=7.45-sim44`. Server perlu deploy (mesin).

### Battle Sim o2.43 — ACTI dari RETREAT/VOID tidak menutupi HAND di HP — 20 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- Di HP, ACTI dari RETREAT/VOID (mis. Jean Grey SP01-003) ditandai dengan tumpukan yang menyala ⚡, bukan panel yang menutupi HAND.
- `SIM_URL ?v=o2.43`, `sim-host.js?v=7.45-sim43`.

### Battle Sim o2.42 — hadiah Ranked 3 teratas, mode maintenance, server staging — 20 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- Ranked: hadiah Season 0 untuk peringkat 1–3 (Box BP02 Doomsday, Playmat Spider-Man CB01, Card Sleeve Spider-Man CB01).
- Banner pemberitahuan update server + panel Admin maintenance; admin bisa menguji di server staging.
- `SIM_URL ?v=o2.42`, `sim-host.js?v=7.45-sim42`.

### Battle Sim o2.41 — laporan pemain #35 & #36 (mesin v0.14.1) — 20 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- RS-068: 「The Web of Destiny」Spider-Man tidak memicu efek BASE-nya sendiri (hanya kartu [Web] lain). Log lama tetap diputar dengan aturan lama.
- Kartu yang tidak bisa di-CALL (PB02-004, SD05-012) tidak lagi menyala di HAND; tombol CALL redup + alasan.
- `SIM_URL ?v=o2.41`, `sim-host.js?v=7.45-sim41`. Server online perlu deploy ulang (mesin).

### Battle Sim o2.40 — laporan pemain #32–#34 — 20 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- Peringatan akibat efek sebelum menjawab efek opsional / memilih area (mis. The Milano tidak bisa dipasang karena UNIQUE, langsung Retreat karena Power 0).
- ACTI yang tidak bisa dipakai ditampilkan redup beserta alasannya (mis. Spider Suit hanya berfungsi saat terpasang).
- `SIM_URL ?v=o2.40`, `sim-host.js?v=7.45-sim40`. Server online perlu deploy ulang (mesin).

### Battle Sim o2.39 — kartu FIELD desktop lebih besar — 19 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- Panel keputusan & panel biaya CALL menempel di kolom kanan untuk layar ≤ 900 px tinggi; kartu 1366×768 66 → 77 px, 1920×1080 98 → 106 px (maks. 124 px).
- `SIM_URL ?v=o2.39`, `sim-host.js?v=7.45-sim39`.

### Battle Sim o2.38 — Counter Step / Counter Phase berpusat di HAND (feedback pemain, Tahap C) — 19 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- HP: papan tetap terlihat saat Counter; satu baris petunjuk + tombol PASS; kartu yang bisa merespons (COUNTER CALL dari HAND, COUNTER·ACTI di FIELD/BASE) menyala oranye; "≡ List" membuka daftar lama.
- Area yang diserang = label "⚔ UNDER ATTACK"; banner giliran tidak menutupi keputusan Counter.
- `SIM_URL ?v=o2.38`, `sim-host.js?v=7.45-sim38`.

### Battle Sim o2.37 — kartu jadi fokus (feedback pemain): HAND besar, papan bersih, START BATTLE — 19 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*
- HAND lebih besar & bertumpuk, drag langsung ke atas; highlight emas (CALL), ungu (CALL berbiaya), biru (ACTI), lainnya redup.
- Lencana Lv/Power/R di sudut kartu; "just placed" = titik; kartu tertutup sendiri tetap terlihat (label SET).
- Tombol ⚔ START BATTLE / END TURN; bilah fase Draw › Action › Battle › Counter › End.
- Target serangan: warna bingkai + label pendek, tidak menutupi kartu lawan.
- Tumpukan VOID–RETREAT–Deck berbentuk kartu (urutan playmat); kartu di RETREAT/VOID bisa diketuk untuk detail.
- `SIM_URL ?v=o2.37`, `sim-host.js?v=7.45-sim37`.

### Battle Sim o2.36 — info hadiah Season 0 (1 Booster Box BP02 Doomsday) di tab 🏆 Ranked — 19 November 2026 *(`sim/sim-ranked.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*
Permintaan pemilik: hadiah dan syarat di poster Ranked Season 0 belum tercantum di situs.
- **Kotak 🎁 Hadiah Season 0** di tab Ranked (juga saat ranked belum dibuka sampai 23 Nov): 1 Booster Box BP02 Doomsday (20 pack) untuk
  poin tertinggi per 31 Des 2026 23:59 WIB, pemain yang sedang memimpin (teratas yang memenuhi syarat), progres "pertandingan berpoin
  Anda x/20", dan daftar syarat (min. 20 pertandingan berpoin, 1 akun per pemain, tie-break, pengumuman ±2 Jan 2027, kirim ke alamat
  Indonesia setelah BP02 tersedia). Isi sama dengan poster `Konten Sosmed/Teaser Ranked Season 0 Nov 2026`.
- **Leaderboard Season 0**: tiap pemain diberi tanda `✓ 20+` (memenuhi syarat, 🎁 untuk pemimpin) atau `x/20`; ringkasan menambah
  jumlah pemain yang memenuhi syarat. "Pertandingan berpoin" = kolom `games` di `sim_ratings` (game sebelum giliran ke-4 tidak dihitung).
- Entri baru di Updates (o2.36). Dibuat ulang di atas o2.35 dari perangkat lain (Learn to Play, Rules, batas harian) setelah konflik repo; isi o2.35 tetap. Hanya tampilan; tidak ada SQL baru. Pemenang tetap dicek manual oleh admin.
- `SIM_URL ?v=o2.36`, `sim-host.js?v=7.45-sim36`.

### v7.45 — Laporan Battle Sim di 🗼 Control Tower → 📊 Usage + statistik pemakaian Battle Sim (o2.34) — 19 November 2026 *(`usage.js`, `sim-host.js`, `index.html`, `sim/sim-ui.js`, `sim/index.html`; SQL baru `mhr_decklab_v745_sim_usage.sql` di folder internal)*
Permintaan pemilik: monitoring pemakaian Battle Sim di fitur Usage (super-admin).
- **Bagian baru "⚔️ Battle Sim — online games"** di bawah tabel Usage (`MHRUsage.renderSim`, RPC `mhr_sim_usage_report(30)`, khusus
  super-admin; hari = WIB). Angka gabungan dari `sim_matches`: game hari ini / 7 / 30 hari (Find a match vs room privat), pemain unik
  (hari ini / 7 / 30 hari, pemain Find a match, pemain baru = game pertama), rata-rata giliran & menit per game, Ranked season berjalan
  (punya rank / masih placement), laporan Battle Sim yang masih terbuka, grafik harian (batang game per mode + garis pemain), cara game
  berakhir (9 RP, deck habis, menyerah, …), dan 10 pemain teraktif. Tidak menampilkan isi pertandingan.
- **Tabel Usage + grup ⚔️ Battle Sim** (perangkat unik guest / login, sama seperti fitur lain): membuka Battle Sim (`page_sim`),
  mulai Practice vs Bot, main online, pass-and-play, custom game, Sandbox, menyelesaikan game offline, menonton replay. Simulator o2.34
  mengirim nama fitur lewat `MHRSimHost.mark()` (hanya `sim_*`, diteruskan ke `MHRUsage.mark`); tidak ada data akun atau isi game.
  Pemakaian offline (Practice, Sandbox, dll.) sebelumnya tidak terlihat sama sekali di server.
- **Wajib jalankan `mhr_decklab_v745_sim_usage.sql` di Supabase** (menambah 8 fitur ke `mhr_usage_features()` + fungsi laporan). Sebelum
  dijalankan, fitur baru diabaikan server dan bagian Battle Sim menampilkan pesan "isn't switched on yet".
- `usage.js?v=7.45`, `sim-host.js?v=7.45-sim34`, `SIM_URL ?v=o2.34`, footer v7.45. Mesin & server Battle Sim tidak berubah.

### Battle Sim o2.35 — Learn to Play, tab Rules, batas harian poin Ranked — 19 November 2026 *(`sim/` + `sim/sim-rules.js`, `sim/sim-learn.js`, `sim-host.js`, `index.html`; SQL internal `mhr_decklab_v745_sim_ranked_daycap.sql`)*
- **Learn to Play** (tab 🎓 Learn + ajakan di hero Play): 5 pelajaran interaktif dengan pelatih (papan, giliran pertama, CALL berbiaya, COUNTER, menang) memakai kartu Hero File tanpa efek; lawan diatur skrip; kemajuan di localStorage `mhrsim.learn.v1`.
- **Rules** (tab 📖 Rules): 70 ruling (9 dasar permainan GB-xx + ruling RS-xxx dari `ruling-simulator.md`), Inggris + Indonesia, label sumber (Aturan resmi / Head Judge / Ruling MHR Deck Lab), cari, saring topik, tautan langsung `#sim/rules/RS-023` (VIEW_RE sim-host diperluas).
- **Ranked**: batas harian +200 poin bersih per hari WIB; setelahnya menang +5 / kalah −5 (catatan `day_cap`), baris "Hari ini +X / +200" di kartu Ranked. Butuh SQL v7.45 dijalankan di Supabase sebelum Season 0 (23 Nov).
- `SIM_URL ?v=o2.35`, `sim-host.js?v=7.45-sim35`. (VIEW_RE juga menerima `stats`.)

### Battle Sim o2.33 — tab 📈 Stats: statistik & riwayat Find a match untuk analisa pemain — 18 November 2026 *(`sim/` (berkas BARU `sim/sim-stats.js`), `sim-host.js`, `index.html`)*
Permintaan pemilik: pemain bisa melihat statistik deck yang dipakai dan riwayat permainan untuk analisa. Keputusan pemilik: tab
sendiri, **hanya pertandingan online Find a match** (`sim_matches.mode = 'queue'`); pertandingan offline tetap di My Lab → Performance.
- Tab baru **📈 Stats** di bilah Battle Sim (Play · Ranked · Stats · History · …): filter periode / deck saya / warna lawan; ringkasan
  (jumlah game, win rate, jalan pertama vs kedua, rata-rata giliran, poin ranked, 10 hasil terakhir + streak); **Deck saya** (rekor,
  win rate, 1st/2nd per deck, ketuk = filter); **Matchup** per kombinasi warna lawan; **cara game berakhir**; **Kartu** (per deck:
  dipanggil di berapa game, jumlah panggilan & serangan, win rate saat dipanggil vs tidak; tanpa deck: kartu paling sering dipanggil)
  + **ancaman lawan** (kartu lawan yang paling sering dipanggil saat pemain kalah); **riwayat** dengan filter hasil, poin ranked per
  game, Replay / Share.
- Tanpa tabel / SQL / deploy server baru: membaca `sim_matches` (RLS milik sendiri, maks. 300 terakhir) dan `sim_rating_log`. Deck
  kedua pemain dibaca dari kode log setelah pertandingan; statistik kartu dihitung di perangkat (pemetaan iid → kartu lewat
  `createGame` dengan seed log, tanpa memutar ulang game).
- `SIM_URL ?v=o2.33`, `sim-host.js?v=7.44-sim33`.

### Battle Sim o2.32 — laporan #28–#31: Undo online, tempat kartu biaya CALL, layar sedang — 18 November 2026 *(`sim/`, `sim-host.js`, `index.html`; server Battle Sim perlu deploy untuk tombol Batal Undo)*
- #28: setelah sambung ulang, pertanyaan Izinkan/Tolak Undo muncul lagi (dulu server hanya mengirim state tanpa `undo_ask`).
- #30: peminta Undo bisa membatalkan permintaannya (tombol Batal → pesan `undo_cancel`, server `Match.undoCancel`).
- #31: CALL Lv4+ — setelah biaya pas, kartu biaya yang tempatnya sah ikut menyala; ketuk = kartu baru ke tempat itu (termasuk BASE penuh). HP: tombol Lihat papan berfungsi lagi (sejak o2.25 bentrok dengan `data-act="peek"` intip lampiran → kini `attPeek`).
- #29: desktop 821–1199 px — ukuran kartu mengikuti lebar & tinggi jendela, tombol panel keputusan dibungkus (Ya/Tidak tidak terpotong).
- `SIM_URL ?v=o2.32`, `sim-host.js?v=7.44-sim32`.

### Data — SD05 & SD06: teks & gambar resmi Bahasa Indonesia (35 kartu, 39 cetakan) + Battle Sim o2.31 — 17 November 2026 *(`cards.js`, `index.html`, `sw.js`, 39 gambar di `images/`, `sim/index.html`, `sim/sim-updates.js`, `sim-host.js`)*

Permintaan pemilik: SD05 dan SD06 versi Indonesia sudah ada di https://www.marvelherorush.com/id/cards → ambil data & gambarnya.
Sumber: API resmi `server.marvelherorush.com/marvel/card/list?language=id` (422 kartu; SD05 20 cetakan, SD06 19 cetakan). Salinan
mentah disimpan di `mhr-deck-lab-internal\Data Resmi SD05 SD06 PB02\2026-11-17-id.json`.
- **`e` (teks Indonesia) = teks resmi** untuk SD05-001..018 dan SD06-001..017; `fan:1` dihapus (lencana kartu jadi "ID+EN" tanpa *).
  Format disamakan dengan kartu resmi lain di database: label efek `[TRIG BACK]` → `[TRIG](BACK)`, `[ACTI BATTLE / ONCE PER TURN]` →
  `[ACTI](BATTLE/ONCE PER TURN)`, `[COUNTER.ACTI …]` → `[COUNTER-ACTI](…)`, `[AUTOBATTLE]` → `[AUTO](BATTLE)`; teks pengingat
  kata kunci menempel (`[QUICK ATTACK](…)`, `[ONSLAUGHT](…)`) supaya filter tetap membuangnya; baris baru → spasi; spasi setelah koma
  yang hilang; salah ketik "Tunjukan" → "Tunjukkan". Isi kalimat tidak diubah. Teks pengingat UNIQUE/COUNTER/BLOCK yang dulu ditulis
  di terjemahan lama tidak ada di teks resmi Indonesia, jadi ikut hilang.
- **SD06-018** 「Arcane Explosion」Adam Warlock belum ada di situs resmi Indonesia → tetap `fan:1` (terjemahan penggemar) dan gambar China.
- **Data resmi yang TIDAK diikuti** (salah ketik/salah data di situs resmi; database memakai bentuk yang benar): nama SD05-003
  "Guardian of Earths" (gambar resmi: Guardian of Earth), SD05-018 "Anitmate the Dead", SD06-009 "TDrain the CosmosJ"; **Lv SD05-012**
  ditulis 6 di data Indonesia, tetapi gambar kartu Indonesia dan data Inggris = **Lv3** (tetap 3). Nama, Lv, R, Power, warna, trait, dan
  rarity lain sama dengan database.
- **Gambar**: 39 gambar resmi Indonesia (PNG 744×1039 ber-watermark SAMPLE) → JPEG 500×698 progresif, latar hitam (sama dengan
  `images/en/`), menimpa `images/<no>.jpg` (cetakan China): UR = `<no>.jpg`, MR = `_MR`, SEC = `_SEC` untuk SD05-001 & SD06-001.
  Karena gambar lama ditimpa dan `images/**` cache-first, `sw.js` `CACHE_VERSION` **v12 → v13**.
- **Filter Mechanic**: `draw` kini juga mengenali "draw 1 kartu" (teks resmi SD06-009/014) dan `debuff` mengenali "Power-1000" tanpa
  spasi (SD05-015). Catatan: chip area VOID/RETREAT untuk beberapa kartu SD05/SD06 berkurang karena teks resmi tidak lagi menulis
  "ke VOID"/"ke RETREAT" secara eksplisit (mis. "Prune … dari RETREAT Anda"); filter area membaca kata di teks apa adanya.
- Cache-buster `cards.js?v=7.44-sd56id`. `cards/` & `sitemap.xml` tidak berubah (nama kartu sama). `api/v1/` tidak berubah (SD05/SD06
  belum ada di API). Battle Sim **o2.31**: `sim/` dibuat ulang (cards.js baru), entri patch di Updates; efek tetap mengikuti teks Inggris.
  `SIM_URL ?v=o2.31`, `sim-host.js?v=7.44-sim31`.
- Dicek: `node --check cards.js`; halaman Kartu (salinan lokal) SD05-003 menampilkan teks & gambar resmi Indonesia, lencana ID+EN, tanpa error JS.

### Data — Battle Sim o2.30: efek yang menanyakan area — area menyala di papan & bisa diketuk (laporan #27) — 17 November 2026 *(`sim/sim-ui.js`, `sim/sim-i18n.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #109. Laporan #27 (bug, custom, desktop 1440×765): "Morbius effect but not come to battle". Log diputar ulang: ACTI
「Spider-Archenemy」Morbius (SP01-076) dari RETREAT sudah memilih Falcon untuk di-retreat lalu menunggu pertanyaan kedua "Choose an
empty area in your BATTLE" (WING 2 / BACK); log berhenti di sana. Mesin benar (memilih W2 atau B → Falcon ke RETREAT, Morbius ke
BATTLE). Penyebab kebingungan: pilihan area efek hanya berupa tombol di panel, area di papan tidak menyala/tidak bisa diketuk (beda
dengan CALL), dan WING 2 masih terisi Falcon saat ditanya.
- `sim-ui.js`: `pickSlots()` — prompt `pick` yang semua pilihannya area (FRONT/WING/BACK/BASE) → area milik pemain itu menyala
  (`.slot.hl.pickhl`, juga BASE) dan bisa diketuk (`onSlot` → aksi `pick`); tombol panel tetap, ditambah keterangan "<kartu> leaves
  first" bila area masih terisi; petunjuk "Tap a glowing area on the board, or a button." Berlaku untuk semua efek yang menanyakan area.
- Preview disetujui pemilik 17 Nov 2026. Hanya tampilan; mesin & server tidak berubah (tidak perlu deploy). Cache-buster `sim/` →
  `?v=o2.30`, `SIM_URL` → `?v=o2.30`, `sim-host.js?v=7.41-sim30`.

### Data — Battle Sim o2.29: Timeline digabung ke Play-by-play (desktop) + tata letak layar desktop pendek (laporan #26) — 17 November 2026 *(`sim/sim-ui.js`, `sim/sim-i18n.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #108. Laporan #26 (feedback, desktop 1280×497): jendela pilih target & pilihan respons terlalu kecil (harus di-scroll)
dan menutupi tengah papan saat Battle Phase. Keputusan pemilik 17 Nov 2026 setelah melihat preview:
1. **Timeline dihapus dari papan (desktop)** dan isinya masuk Play-by-play: label jenis kejadian di tiap baris, penanda NEW sejak langkah
   terakhir pemain, lencana "x new since your last move", dan baris status (siapa yang beraksi · CALL / Deploy / COUNTER CALL) di atas.
   HP tidak berubah (Timeline satu baris di garis tengah tetap, karena Play-by-play HP ada di menu More).
2. **Layar desktop pendek (lebar > 820 px, tinggi ≤ 650 px)**: panel keputusan yang berisi pilihan (bukan panel bayar biaya CALL)
   menempel di atas kolom kanan (`.abar.dock`), pilihan tersusun ke bawah dan ringkas, Pass selalu terlihat, tombol ▾ Hide / ▸ Show.
   Jendela pilihan kartu: ukuran kartu mengikuti tinggi layar, baris Confirm menempel di bawah.
3. Panel keputusan di desktop normal tetap di tengah papan (keputusan pemilik).
- Hanya tampilan; mesin & server tidak berubah (tidak perlu deploy). Cache-buster `sim/` → `?v=o2.29`, `SIM_URL` → `?v=o2.29`,
  `sim-host.js?v=7.41-sim29`.

### v7.44 — 🗼 Control Tower: menu terpisah khusus super-admin (Usage, Battle Sim reports, Binder reports, Verified organizers, Opponent deck list, Admin roles) — 17 November 2026 *(`index.html`, berkas BARU `tower.js`, `admin-roles.js`, `sim-host.js`, `binders-ui.js`, `events-ui.js`, `perf-ui.js`, `usage.js`)*

Permintaan pemilik: alat super-admin tidak lagi digabung ke My Lab, tapi menu sendiri sebagai "control tower". Keputusan pemilik:
**hanya super-admin** yang melihat menu ini (admin biasa tidak lagi melihat Usage, Battle Sim reports, Binder reports, Verified
organizers, dan daftar archetype), dan ikut dipindah: ringkasan/inbox, Binder reports, Verified organizers, daftar archetype.
- **Tab nav baru 🗼 Control Tower** (`[data-page="tower"]`, label HP "Tower"), tersembunyi kecuali super-admin. Status super-admin tetap
  dari tabel `super_admins` (`admin-roles.js` → `window.MHRAdminRoles.isSuper`), yang sekarang memanggil `window.refreshTower()`.
  **Selain super-admin (admin biasa, user, tamu), Control Tower tidak terlihat sama sekali**: tombol nav tetap tersembunyi, halaman
  tidak menggambar apa pun, dan `#tower` / `#tower/<tab>` dialihkan ke Home setelah status akun dicek (juga saat logout di halaman ini).
- **Halaman `#tower`** (`#towerPage`, digambar `tower.js`), tab: Overview · Usage · Battle Sim reports · Binder reports ·
  Verified organizers · Opponent deck list · Admin roles. Hash `#tower/<tab>` (`usage`, `simrep`, `binders`, `org`, `arch`, `roles`);
  tab terakhir diingat di `localStorage` `mhr_ct_tab`. Tab Battle Sim reports / Binder reports diberi lencana merah berisi jumlah
  yang belum ditangani.
- **Overview**: angka Battle Sim reports yang belum `closed`, binder yang perlu ditinjau, draft News, jumlah verified organizer, dan
  jumlah admin (klik = buka tabnya; draft News membuka `#berita`), plus pintasan ke alat admin yang tetap di halamannya sendiri
  (News, Weekly Rush LGS, Tournament Decks, Events, User Decks, Battle Sim).
- **Dipindah dari tempat lama** (logika & RPC tidak berubah, hanya tempat tampilnya):
  - 📊 Usage (dulu kartu di My Lab) — `MHRUsage.renderAdmin(el)`; kartu `#usageBox` & pendengarnya dihapus dari `index.html`.
  - 🐞 Battle Sim reports (dulu kartu di My Lab) — `MHRSimHost.renderReports()` kini diekspor; kartu `#simRepBox` dihapus.
  - 🛡 Binder reports (dulu di My Lab → Binders) — `MHRBindersUI.renderAdmin()` diekspor; tombol Hide / Show again ditangani
    pendengar `#bdAdmin [data-badm]` sendiri.
  - 🏟 Verified organizers (dulu di halaman Events) — `window.MHREventsAdmin.render(el)`; pendengar klik Events kini juga menerima
    `#evAdmin`.
  - 📈 Opponent deck list / archetype (dulu di bawah My Lab → Performance) — `MHRPerfUI.renderAdmin(el)` (memuat daftar bila belum ada).
  - 👑 Admin roles (dulu item menu My Lab yang membuka modal) — kini `MHRAdminRoles.renderInto(el)` di dalam halaman; item `#labSuper`
    di My Lab dihapus.
- Keamanan tidak berubah: semua data tetap dijaga RLS / RPC di server; menyembunyikan menu hanya soal tampilan. Tanpa perubahan SQL.
- `?v=`: `admin-roles.js`, `binders-ui.js`, `events-ui.js`, `perf-ui.js`, `usage.js` → 7.44, `sim-host.js` → 7.44-sim29 (simulator
  `sim/` tidak berubah), `tower.js?v=7.44` baru. Versi footer → v7.44.
- Diuji lokal (Playwright 1280 px & 390 px, tanpa koneksi Supabase, status super-admin disimulasikan): semua tab terbuka tanpa error,
  tanpa scroll mendatar, My Lab & Events tetap normal. **Belum diuji** dengan akun super-admin sungguhan (angka & isi tab).

### v7.43 — Weekly Rush LGS (Hero Base) dirombak: By day / By store, strip hari & chip kota yang menempel, kartu ringkas, favorit, pencarian — 17 November 2026 *(`index.html`, `lgs-admin.js`)*

Permintaan pemilik: halaman makin padat (37 toko di 12 kota). Di HP tingginya ±10.000 px karena tiap toko tampil sampai tiga kali
(panel Today, kartu 7 hari, daftar toko) dan dropdown kota ikut tergulir. Mockup disetujui pemilik sebelum dikerjakan.
- **Satu tampilan aktif**, dipilih lewat tab **By day / By store** (`[data-lgs-view]`). Panel "Today", kartu per hari, dan daftar toko
  yang ditumpuk (`#lgsToday`, `#lgsDays`, `#lgsStores`) dihapus, diganti `#lgsBar` + `#lgsList`. Tinggi halaman di HP turun ke ±2.000 px.
- **Strip hari** (`#lgsStrip`, Mon–Sun): hari ini terpilih otomatis dan bertitik hijau, tiap hari menampilkan jumlah sesi (mengikuti
  filter kota / favorit). Di HP, geser kiri / kanan di daftar = pindah hari.
- **Filter kota jadi chip multi-pilih** (`#lgsChips`, menggantikan dropdown `#lgsFilterSel`) + chip **★ Favorites**.
  Bar (`.lgs-bar`) menempel di atas saat scroll (`top:42px` desktop, `top:0` di ≤920px karena nav di bawah).
- **By day**: sesi dikelompokkan Morning (<12:00) / Afternoon (<18:00) / Evening / Other times (tanpa jam, mis. "On Demand"), urut jam,
  favorit di atas. Label status untuk sesi hari ini dihitung menurut **zona waktu toko** (`lgsKini()`): "Starts in 2h 30m" (≤6 jam
  sebelum mulai), "● Live now" (sudah mulai), "Ended" + kartu diredupkan (hanya kalau jadwal punya jam selesai; "Close" tidak punya).
- **Kartu ringkas yang bisa dibuka** (`.lgs-card`, tap kepala kartu / Enter / Spasi): jadwal lengkap toko + tombol Location, Chat store,
  WA Group, Instagram (sama seperti sebelumnya). Membuka kartu tidak merender ulang daftar.
- **By store**: kotak cari (nama toko / kota) dan kotak hari main M T W T F S S (hari ini bergaris hijau).
- **Favorit ☆/★** per toko (kunci = nama toko), tampil paling atas di kedua tampilan.
- **Diingat di perangkat**: tampilan, kota terpilih, favorit, dan "favorit saja" di `localStorage` `mhr_lgs_ui` (tanpa login, tidak
  ikut akun). Hari yang dipilih dan kata cari tidak disimpan.
- **`lgs-admin.js`**: tombol **✎ Edit** kini dipasang lewat `data-lgs-id` di tiap kartu (di dalam `.lgs-acts`, terlihat setelah kartu
  dibuka), bukan lagi dicocokkan lewat urutan + nilai dropdown kota. Bar ADMIN / ＋ Add store tetap di atas (`#lgsFilter` kini hanya jangkar).
- CSS lama `.lgs-today`, `.lgs-days`, `.lgs-day`, `.lgs-item`, `.lgs-store` dihapus (tidak dipakai berkas lain; `home-ui.js` punya
  kelasnya sendiri). `?v=` `lgs-admin.js` → 7.43, versi footer → v7.43. Tanpa perubahan data / SQL.
- Diuji lokal (Playwright, 390 px dan 1280 px, data cadangan `data.js`): tanpa error halaman, tanpa scroll mendatar, pilihan tersimpan
  setelah muat ulang. **Belum diuji**: tombol Edit dengan akun admin sungguhan dan gestur geser di HP sungguhan.

### Data — Battle Sim o2.28: ranked main adil (anti-farming) + penjelasan mekanisme poin — 16 November 2026 *(`sim/sim-ranked.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`; SQL baru `mhr_decklab_v742_sim_ranked_antifarm.sql` di folder internal)*

Riwayat simulator #107 (dikerjakan bersamaan dengan o2.27 dari device lain). Hadiah Season 0 (1 Booster Box BP02 untuk poin tertinggi) bisa memancing farming poin dengan teman. Karena
komunitas masih kecil, antrean tetap tanpa batas rank dan bertemu lawan yang sama itu wajar; yang dibatasi adalah poin satu arah:
- berakhir **sebelum giliran ke-4** → ±0, tidak dihitung;
- poin **bersih dari lawan yang sama** maks. **+75/hari (WIB)** dan **+200/season** (kekalahan lawan ikut dikurangi);
- pemenang tidak bisa mendapat lebih dari sisa poin lawan; menang/kalah minimal **±1** (dulu ±4);
- Elo tetap: rank rendah mengalahkan rank tinggi = poin besar (sampai ±44), sebaliknya kecil.
- **Battle Sim** menjelaskan semuanya di Ranked → "Cara kerja ranked" (EN/ID, tabel contoh poin), layar hasil menampilkan alasan bila
  poin dibatasi, entri RULES di Updates & Patch Notes.
- **SQL `mhr_decklab_v742_sim_ranked_antifarm.sql` dijalankan di Supabase sebelum push** (kolom `sim_rating_log.note`, `mhr_sim_rank_apply`
  baru, `mhr_sim_rank_suspects(season)` untuk peninjauan admin). Diuji di Postgres 16 lokal.
- Syarat hadiah Season 0: minimal 20 pertandingan berpoin, 1 akun per pemain, tie-break menang terbanyak lalu yang lebih dulu mencapai
  poin itu, pengumuman ±2 Jan 2027, kirim ke alamat di Indonesia setelah BP02 tersedia; riwayat pertandingan pemenang ditinjau admin.
- Mesin & server tidak berubah. Cache-buster `sim/` → `?v=o2.28`, `SIM_URL` → `?v=o2.28`, `sim-host.js?v=7.41-sim28`.

### Data — Battle Sim o2.27: efek "show the top 3 cards" menampilkan semua kartunya + panel Revealed untuk kedua pemain — 16 November 2026 *(`sim/sim.js`, `sim/sim-cards-bp01.js`, `sim/sim-cards-sp01.js`, `sim/sim-cards-t6.js`, `sim/sim-ui.js`, `sim/sim-i18n.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #105. Pertanyaan pemilik: efek 「Thunder Caller」Thor / 「Genius Burden」Iron Man tidak menampilkan kartunya dulu.
- Sebelumnya: jendela pilihan hanya berisi kartu yang memenuhi syarat; bila tidak ada yang cocok, tidak ada jendela sama sekali dan
  ketiga kartu langsung ke RETREAT (hanya di log). Lawan hanya melihat log.
- Mesin (`sim.js`, versi tetap 0.14.0): `ask()` meneruskan `show` (semua kartu yang diperlihatkan) + `why` (keterangan kartu yang tidak
  bisa dipilih) ke prompt; API baru `showCards(cards, label)` = satu baris log `reveal` yang membawa nomor kartu (`nos`, `pp`, `src`),
  diteruskan `logFor()` (juga ke lawan di online). Urutan aksi/jawaban tidak berubah → log lama tetap bisa diputar ulang.
- Kartu: BP01-021 Thor & BP01-034 Iron Man (`lookAdd`), SP01-025 「Gunfire Negotiation」 (efek CALL), SD05-005 「Rebirth of Einherjar」.
- Tampilan: jendela pilihan menampilkan ketiga kartu; yang tidak bisa diambil diredupkan + lencana "not 【Human】 · to RETREAT".
  Panel **REVEALED** (tombol Continue, hanya di perangkat itu) untuk lawan, dan untuk pemilik efek bila tidak ada kartu yang bisa dipilih.
- **Server perlu deploy** (mesin berubah). Cache-buster `sim/` → `?v=o2.27`, `SIM_URL` → `?v=o2.27`, `sim-host.js?v=7.41-sim27`.

### Data — Battle Sim o2.26: Updates & Patch Notes — entri RULES pertama (ruling yang belum diumumkan) — 16 November 2026 *(`sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #104. Permintaan pemilik: perbarui Updates & Patch Notes berdasarkan ruling terbaru yang belum diinformasikan ke pemain.
Entri `t: 'rules'` (16 Nov 2026, EN/ID), berisi keputusan pemilik yang sudah dipakai mesin tetapi belum pernah diumumkan:
- UNIQUE dihitung dari nama lengkap termasuk judul (laporan #22, keputusan 15 Nov).
- ACTI hanya di Action Phase; di Battle Phase hanya efek COUNTER (laporan #23).
- Wounded (SD06-002 「Peerless Blade」Corvus Glaive) = Power di bawah Power cetak karena efek pengurang Power dari pemain mana pun (K-48, dikoreksi #84).
- 「Count Me In」Gamora (PB02-004): total Power BATTLE tepat 6500 (K-49).
- 「Soul Resonance」Yondu (PB02-018): Lv sama hanya +1 aktivasi per giliran (K-50).
- QUICK ATTACK / ONSLAUGHT (K-47) dan lima bacaan kecil SD05/SD06/PB02 (K-51: Lv di luar FIELD = Lv cetak, "can not attack/move" juga melarang pindah posisi, Odin, Hela, SD06-014/015/016) — disetujui pemilik 16 Nov 2026.
- Hanya teks; mesin & server tidak berubah. Cache-buster `sim/` → `?v=o2.26`, `SIM_URL` → `?v=o2.26`, `sim-host.js?v=7.41-sim26`.

### Data — Battle Sim o2.25: intip kartu ter-attach + penanda kartu milik lawan — 16 November 2026 *(`sim/sim-ui.js`, `sim/sim-i18n.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #103. Dua masukan pemain (log: pertandingan online regilure vs ferdyzephyr, 16 Nov 2026).
- **Intip attachment**: ketuk Karakter di FIELD → bagian **ATTACHED · n** berisi gambar kecil kartu yang ter-attach (nama pendek tanpa
  judul). Ketuk salah satunya → popover pindah ke kartu itu (teks lengkap) dengan tombol **← Attached to …** untuk kembali. Bagian ini
  ditaruh di atas rincian Power supaya langsung terlihat di HP. Menggantikan baris teks "Attached:" di bawah teks efek.
- **Penanda kartu milik lawan**: kartu di FIELD yang dikendalikan pemain lain dari pemiliknya (mis. 「Spider-Archenemy」Green Goblin
  SP01-042 setelah ACTI-nya memindahkannya ke BASE lawan) mendapat bingkai hijau-biru dan pita **⇄ YOURS / OPP'S** (ID: MILIKMU / MILIK
  LAWAN); tayangan ulang & dua manusia satu perangkat: nama pemilik. Di pelat BASE HP: pita tipis ⇄. Detail kartu menampilkan
  "Owner: … · controlled by …".
- Hanya tampilan; mesin & server tidak berubah (versi mesin 0.14.0, **tidak perlu deploy server**).
- `sim-updates.js`: entri improve o2.25. Cache-buster `sim/` → `?v=o2.25`, `SIM_URL` → `?v=o2.25`, `sim-host.js?v=7.41-sim25`.

### Data — Battle Sim o2.24: laporan #22–#24 (urutan biaya → target, lencana lokasi di jendela pilihan) — 15 November 2026 *(`sim/sim-cards-t6.js`, `sim/sim-cards-bp01.js`, `sim/sim-ui.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #99. Tiga laporan baru (Practice, desktop), dicek dengan memutar ulang lognya.
- **#22** "bot can call 2 unique cards": bukan bug. Bot punya 「Echo of Fate」Spider-Man dan 「The Web of Destiny」Spider-Man (judul
  berbeda) + satu kopi tertutup di BASE. **Keputusan pemilik 15 Nov 2026: UNIQUE tetap dihitung dari nama lengkap (dengan judul).**
- **#23** ingin memakai ACTI New Valkyrie di Battle Phase: bukan bug (ACTI hanya di Action Phase). Peringatan saat END ACTION
  tidak dikerjakan dulu (keputusan pemilik).
- **#24** "can't choose my target" (「Blessing of Einherjar」New Valkyrie SD05-013): resolver menanyakan target dulu baru kartu buangan,
  dan pemain punya kartu bernama sama di HAND dan BATTLE. Perbaikan: 7 efek berbiaya buang kartu kini menanyakan **kartu buangan dulu,
  lalu target** (urutan teks kartu): SD05-003, SD05-011, SD05-013, SD05-014, SD05-015, PB02-001, BP01-096. Jendela pilihan menampilkan
  **lencana lokasi** tiap kartu (HAND / FRONT / WING / BASE / RETREAT / VOID) dan lokasi di depan kalimat petunjuk bila semua pilihan
  dari satu tempat.
- Catatan: urutan jawaban di log berubah untuk 7 efek itu, jadi replay pertandingan lama yang memakai efek tersebut bisa berhenti di
  aksi itu ("Action #n was rejected"). Versi mesin tetap 0.14.0.
- `sim-updates.js`: entri improve o2.24. Cache-buster `sim/` → `?v=o2.24`, `SIM_URL` → `?v=o2.24`, `sim-host.js?v=7.41-sim24`.
  `mhr-simulator\app` ikut diperbarui.
- Dicek: skenario Sandbox New Valkyrie (buang dulu → pilih Sif → R+1, Power+2000); 90 + 40 pertandingan bot: 0 ilegal, 0 error;
  Playwright: jendela pilihan dengan lencana, tanpa error JS. **Server online perlu deploy** setelah push (bundel
  `online\dist\worker.js`).

### v7.41 — Events: pertandingan perebutan juara 3; Tournament Decks lebih ringkas (filter, kartu turnamen yang bisa dibuka, statistik per periode) — 15 November 2026 *(`events.js`, `events-ui.js`, `perf-ui.js`, `index.html`; migrasi SQL baru `mhr_decklab_v741_events_third_place.sql` di folder internal)*

Permintaan pemilik: top cut sekarang hanya menentukan juara 1 dan 2 (posisi 3–4 cuma "Top 4"), perlu opsi pertandingan juara 3;
dan bagian kartu terpopuler per turnamen makin panjang.
- **Events — opsi "3rd place match"** (kotak centang di form event, berlaku untuk Top 4 / 8 / 16). Kolom baru `events.third_place`
  (boolean, default false) dan `event_matches.stage` kini boleh `'third'`. Setelah semifinal, "Pair next top-cut round" membuat
  ronde **Final & 3rd place**: Final (meja 1, stage `top`) + perebutan juara 3 antara dua kalah semifinal (stage `third`, ditulis
  "3rd" di kolom meja). Event selesai setelah kedua hasil masuk. Peringkat akhir: 1st, 2nd, **3rd, 4th**, lalu Top 8 / Top 16 seperti
  biasa; label ini juga dipakai saat Publish ke Tournament Decks. Pertandingan juara 3 tidak dihitung ke poin Swiss / tiebreaker,
  tanpa hasil seri / DL (sama seperti top cut), dan masuk Performance sebagai pertandingan top cut. Re-pair / Undo ikut menangani
  ronde ini. Event lama (tanpa opsi) tidak berubah. Chip event: "Top 4 cut + 3rd place match".
- **Tournament Decks**: "📊 Most frequently used cards" di tiap turnamen kini `<details>` yang tertutup (tombol Show ▾ / Hide ▴);
  Meta Statistics gabungan di atas tidak berubah (sudah menampilkan Orange & Purple).
- **Tournament Decks lebih ringkas** (rekomendasi yang dipilih pemilik: no. 2, 1, 4):
  - **Filter** di atas (`#tnyFilters`): Period (All time / Last 30 days / Last 90 days / tiap bulan), Venue (lokasi atau penyelenggara,
    muncul bila ada >1), dan chip warna "Colour in Top decks" (turnamen yang Top-nya memakai warna itu). Pilihan disimpan per
    perangkat (`localStorage` `mhr_tny_ui`), tombol Reset filters. Hasil kosong → pesan + reset.
  - **Tiap turnamen = kartu ringkas** (`<details class="tny-event">`): nama, tanggal, tempat, dan deck juara (bar warna + nama + pemain)
    + "Show N decks ▾"; turnamen teratas (terbaru) terbuka. Sumber Instagram dan tombol admin pindah ke dalam kartu.
  - **Meta Statistics ikut filter**: warna, kartu terpopuler, dan tren bulanan dihitung dari turnamen yang sedang tampil (`tnyView()`);
    keterangan filter ditulis di subjudul. Badge jumlah di menu tetap total semua deck turnamen.
  - Dicek Playwright (desktop 1280 + iPhone 13, data uji 3 turnamen): turnamen teratas terbuka, filter Purple → 1 turnamen,
    Last 30 days → 2 turnamen dan statistik ikut berubah, tanpa error JS.
- SQL `mhr_decklab_v741_events_third_place.sql` **sudah dijalankan** di Supabase (15 Nov 2026): kolom `events.third_place` (boolean,
  default false) dan `event_matches_stage_check` kini swiss/top/third.
- Cache-buster `events.js?v=7.41`, `events-ui.js?v=7.41`, `perf-ui.js?v=7.41`, footer v7.41.
- Dicek: logika bracket di Node (Top 4 + juara 3: final + meja juara 3 dipasangkan dari kalah semifinal, event belum selesai sebelum
  kedua hasil, peringkat 1st/2nd/3rd/4th/5th…, poin Swiss tidak berubah; tanpa opsi = hanya final); halaman Tournament Decks (salinan
  lokal, data uji): bagian tertutup default, Show/Hide berfungsi, Meta Statistics menampilkan Orange & Purple, tanpa error JS.

### Data — Battle Sim o2.23: perbaikan laporan #18–#21 (Thor, UNIQUE, pilih target baru) — 14 November 2026 *(`sim/sim.js`, `sim/sim-ui.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #98. Empat laporan baru di `sim_feedback` (Practice vs Bot Expert, desktop), dicek dengan memutar ulang lognya.
- **#19 (bug mesin)** 「Thunder Speed」Thor BP01-011: serangan PERTAMA ke Weakness langsung batal ("No valid Attack Target within R")
  karena batas "serangan kedua hanya ke Karakter" sudah berlaku begitu serangan pertama dinyatakan (`atkN` sudah 1 saat target
  dicek ulang). `targetsFor()` kini tidak menghitung serangan yang sedang berjalan. Serangan kedua tetap hanya ke Karakter.
- **#21 (bug mesin)** UNIQUE (RS-029): kopi kedua 「Symbiotic Suit」Spider-Man masuk FIELD lewat dipasang dari HAND lalu dilepas ke
  BATTLE. `attach()` dari luar FIELD dan `detachToBattle()` kini menolak kartu bila ada kartu lain bernama sama di FIELD
  (kartu tetap di tempat asalnya, log menulis alasannya).
- **#18 & #20 (tampilan)** "freeze" saat lawan COUNTER CALL ke area yang diserang: mesin meminta target baru (303.2.a.4.3.2.2), tetapi
  panel hanya berisi teks. Kini ada tombol per target ("Attack … · FRONT" / "Weakness · FRONT", dengan hasil WIN/LOSE) dan petunjuk
  "Your target is gone · choose a new one"; mengetuk papan tetap bisa. AIR STRIKE ke area terisi tetap menanyakan pilihan.
- Versi mesin tetap 0.14.0. `sim-updates.js`: entri baru (fix o2.23). Cache-buster `sim/` → `?v=o2.23`, `SIM_URL` → `?v=o2.23`,
  `sim-host.js?v=7.40-sim23`. Sumber `mhr-simulator\app` ikut diperbarui.
- Dicek: log #19 dibangun ulang, mesin lama = serangan batal, mesin baru = Counter Step lalu Weakness +1 Rush; serangan kedua Thor
  tanpa target Karakter = tidak ada target. Uji UNIQUE (posisi Sandbox): pasang kopi kedua dari HAND ditolak. 150 pertandingan bot
  (random/greedy/hard, deck juara turnamen) + 12 Expert vs Hard: 0 aksi ilegal, 0 error, 0 kopi UNIQUE ganda. Playwright desktop
  1440 dan iPhone 13: tombol target tampil, klik → target baru, tanpa error JS.
- **Server online perlu deploy** (bundel `online\dist\worker.js`, 644.751 byte, SHA-256 `a3c6b1d2…bffc1bc`) setelah push.

### Data — Artikel News rilis SD05/SD06/PB02 di Indonesia + koreksi cara mendapat PB02 — 14 November 2026 *(`data.js`, `index.html`, `sim/index.html`, `images/news/sd05-sd06-pb02-indonesia-release/cover.jpg`)*

- **Koreksi dari pemilik:** PB02 **hanya** didapat dengan membeli SD05 atau SD06, tidak dari Weekly Rush di LGS. Deskripsi set
  PB02 di `data.js` diperbaiki ("it only comes with a purchase of SD05 or SD06"). Deskripsi SD06: "Cabal" → "The Cabal".
- **Artikel baru** (Supabase `news`, kategori Rilis Set, sudah terbit), slug `sd05-sd06-pb02-indonesia-release`: "SD05, SD06 and
  PB02 Are Out in Indonesia: Official English Text Now on MHR Deck Lab". Isi: ringkasan tiap set, galeri kartu, dua kata kunci
  baru (teks resmi), perubahan dari terjemahan fan (ONSLAUGHT, QUICK ATTACK, The Cabal, Goose → Chewie), dan fitur situs.
- Tautan "Lihat detail" set SD05, SD06, PB02 dan jadwal rilis Indonesia 14 Nov di `data.js` kini membuka artikel baru.
- Cover 1200×630 `images/news/sd05-sd06-pb02-indonesia-release/cover.jpg` (tampil setelah di-push). Halaman statis `news/`,
  `rss.xml` dan `news-sitemap.xml` dibuat otomatis oleh GitHub Actions `news-pages.yml` (Pull origin dulu sebelum push berikutnya).
- Cache-buster `data.js?v=7.40-pb02only` di `index.html` dan `sim/index.html`.
- Materi sosmed (gambar statis IG 4:5 + TikTok 9:16 berbahasa Indonesia, carousel IG 8 slide berbahasa Inggris, caption) disimpan di
  `G:\My Drive\TCG\Marvel Hero Rush\Medsos\MHR_SD05_SD06_PB02_Release_14Nov2026`.

### Data — Battle Sim o2.22: label efek PB02 memakai judul resmi + catatan di Updates — 14 November 2026 *(`sim/sim-cards-t6.js`, `sim/sim-updates.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #97, lanjutan entri PB02 di bawah.
- `sim/sim-cards-t6.js`: label efek, teks pilihan, dan log PB02 memakai judul resmi (Rooted Revival, Chewie, Galaxy Scout,
  Bewildering Dance, Life-and-Death Bond, Soul-Shattering Assault, Power of Stones, Photon Blast, Power Barrage,
  Soul Resonance, Slayer of Fodder, Hesitation, Fleeting Illusion). Isi efek tidak berubah.
- `sim/sim-updates.js`: entri baru "PB02 now uses the official English card text" (EN/ID) di bagian Updates tab Play,
  termasuk dampak trait 【The Cabal】 pada efek SD06.
- Cache-buster: skrip `sim/` → `?v=o2.22`, `SIM_URL` → `?v=o2.22`, `sim-host.js?v=7.40-sim22`.
- Sumber `mhr-simulator\app` ikut diperbarui (sama persis kecuali akhir baris).
- Dicek: 60 pertandingan bot vs bot deck SD06+PB02 ungu melawan SD05+PB02 oranye: 60 selesai, 0 aksi ilegal, 0 error;
  log memakai judul baru. Bundel server `worker.js` dibangun dengan `build3.js` dari berkas ini (643.852 byte, SHA-256
  `a2084784…2b26dda`) dan termuat sebagai modul (`MatchRoom` + `default`). **Deploy server menunggu push** (bundel dirakit
  dari berkas situs yang sudah di-push lalu dicocokkan SHA-nya).

### Data — PB02: nama, teks & gambar versi Inggris resmi; SD05/SD06 dicek ulang — 14 November 2026 *(`cards.js`, `index.html`, `sim/index.html`, `sitemap.xml`, 16 halaman `cards/`, 21 gambar baru di `images/en/`)*

Permintaan pemilik: SD05, SD06 dan PB02 versi Inggris sudah ada gambar dan terjemahan resminya di
https://www.marvelherorush.com/en/cards. Data diambil dari API daftar kartu resmi (`language=en`, 668 kartu) lewat
browser bawaan.
- **PB02-001..021**: `nm_en` dan `e_en` = teks resmi Inggris; `fan:2` → `fan:1` (lencana "ID*+EN": teks Inggris resmi, teks
  Indonesia masih terjemahan belum resmi). `nm` Indonesia ikut judul Inggris resmi. Sekarang tidak ada kartu `fan:2` lagi.
  Lv, R, Power, warna dan rarity sama dengan data resmi.
- **Nama berubah** untuk 16 dari 21 kartu, mis. PB02-001 「Forced Regrowth」→「Rooted Revival」Groot, PB02-002
  「Sweet and Obedient」Goose →「Sweet and Gentle」**Chewie**, PB02-006 → 「Galaxy Scout」, PB02-016 → 「Power Barrage」,
  PB02-019 → 「Slayer of Fodder」, PB02-021 → 「Fleeting Illusion」.
- **Trait**: 【Cabal】 → **【The Cabal】** (PB02-014, 015, 020), sama seperti SD06. PB02-015 memakai
  **Knights of Wundargore** sesuai kartu dan database resmi (sebelumnya Wundagore), mengikuti preseden Niffleheim.
  Dampak di Battle Sim offline: efek SD06 yang mencari 【The Cabal】 kini juga menghitung Ronan, High Evolutionary dan
  Adam Warlock dari PB02 (sesuai teks resmi).
- Tata letak teks mengikuti aturan 12 Nov: baris baru → spasi, "：" → ":", 【UNIQUE】/【COUNTER】 di awal baris ditulis polos.
  Teks lain dipakai apa adanya (mis. 【Double Attack】, "activation+1").
- **Gambar**: 21 gambar resmi Inggris (PNG 744×1039, ber-watermark SAMPLE) → `images/en/PB02-0xx.jpg` (JPEG 500×698).
  `images/` (cetakan China) tetap untuk tampilan Indonesia.
- **SD05 & SD06**: dicek ulang terhadap data resmi hari ini. Tidak ada perubahan selain salah ketik situs resmi yang sudah
  dibetulkan 12 Nov. Rush Point SD05-019 / SD06-019 kini ada di daftar resmi Inggris → field `cn` dihapus (keterangan
  bahasa di tab Rush Point berubah dari "China" ke "Inggris").
- Cache-buster `cards.js?v=7.40-pb02en` di `index.html` dan `sim/index.html` (sumber simulator mengambil versi yang sama
  dari `index.html` situs lewat `site-sim.js`). `tools/generate_card_pages.py`: 16 halaman `cards/PB02-*` berubah judul;
  `<lastmod>`-nya di `sitemap.xml` diperbarui.
- **Belum**: label efek PB02 di `sim-cards-t6.js` masih memakai judul lama (mis. "Forced Regrowth"); server Battle Sim online
  masih memakai data kartu saat deploy terakhir.
- Dicek: `node --check cards.js`; halaman lokal mode Inggris membuka PB02-002 dengan nama, teks dan gambar resmi, lencana
  ID*+EN, tanpa error JS.

### v7.40 — Battle Sim o2.21: beta sampai 22 Nov, Ranked Season 0 / Season 1, bagian Updates & Patch Notes — 14 November 2026 *(`home-ui.js`, `sim-host.js`, `index.html`, `sim/` (+ berkas baru `sim/sim-updates.js`); SQL baru `mhr_decklab_v740_sim_season0.sql` di folder internal)*

Riwayat simulator #96. Keputusan pemilik 14 Nov 2026.
- **Beta diperpanjang sampai 22 November 2026** (dulu 18 Nov): kotak beta di tab Play ("11–22 Nov 2026", sisa hari), tag BETA
  di tab menu situs (`sim-host.js`), judul Battle Sim.
- **Ranked Season 0 = 23 Nov – 31 Des 2026** (kode `S00`); **Season 1 mulai 1 Jan 2027** (kode `S01`), lamanya ditentukan
  setelah tanggal rilis set 2027 diketahui. Ranked mulai menghitung 23 Nov 00:00 WIB (dulu 19 Nov). Dulu Season 1 = kode
  `2026-12` lalu bulanan; belum ada data ranked, jadi tidak ada migrasi data.
  - `sim/sim-ranked.js`: `START`, `seasonNow()`, `seasonLabel()`, teks "How ranked works" (EN/ID).
  - `home-ui.js` (Home): `rkSeason()`, `RK_START`, label season, teks "Ranked is coming".
  - `sim/sim-modes.js` (subjudul Find a match = Ranked mulai 23 Nov), `sim/sim-online.js` (kalimat ranked).
  - **SQL `mhr_decklab_v740_sim_season0.sql` harus dijalankan di Supabase sebelum 19 Nov** (fungsi lama akan mulai
    menghitung 19 Nov dengan kode `2026-12`). Berkas menolak berjalan bila tabel ranked sudah berisi data.
- **Bagian "Updates & Patch Notes" di tab Play** (permintaan pemilik): bug/feedback yang diselesaikan, patch Battle Sim,
  aturan baru, dan kartu ban di official regulation. Data di `sim/sim-updates.js` (EN + ID, terbaru di atas, jenis
  FIXED / IMPROVED / PATCH / RULES / BAN / NEWS, nomor laporan pemain). Tampil 3 entri terakhir + "Show all". Isi awal 6 entri
  dari o2.14–o2.20 + pengumuman beta/season. Jenis BAN belum dipakai (belum ada pengumuman resmi); daftar ini hanya
  pengumuman, deck dengan kartu ban belum ditolak otomatis.
- Sumber: `mhr-simulator\app` → `site-sim.js … o2.21` (daftar berkas + `sim-updates.js`). `SIM_URL ?v=o2.21`,
  `sim-host.js?v=7.40-sim21`, `home-ui.js?v=7.40`, versi situs v7.40. Server online tidak perlu diubah.
- Dicek: tab Play desktop 1280 & HP 390 (EN/ID, Show all), panel Ranked "dimulai 23 November 2026", permainan penuh di HP,
  20 pertandingan bot tanpa error.

### Data — Battle Sim o2.20: tampilan HP Tahap 2 (alur RushDee) — petunjuk di garis tengah, panel Counter di tengah, kartu tampil penuh — 14 November 2026 *(`sim/index.html`, `sim/sim-ui.js`, `sim-host.js`, `index.html`)*

Riwayat simulator #95. Lanjutan o2.19 (Tahap 1). **Hanya layar ≤ 820 px; desktop, mesin, dan server tidak berubah.**
- **Petunjuk pindah ke garis tengah:** gelembung petunjuk yang menutupi area BACK lawan dihapus. Saat giliran Anda memutuskan,
  petunjuk (judul + satu kalimat) menggantikan baris kejadian terakhir di garis tengah; saat menunggu lawan, baris kejadian
  terakhir yang tampil.
- **Counter Step / Counter Phase = panel di tengah papan** bila ada yang bisa dipakai (COUNTER CALL / ACTI): kalimat akibat,
  tombol tiap kartu, Pass, dan "Look at the board". HAND dan BASE tetap terlihat. Bila hanya bisa Pass: tetap tombol bulat PASS.
- **Ketuk kartu = tampilan kartu penuh:** gambar besar, teks efek, tombol besar (CALL, Base Deployment, Activate, Move, Close);
  ketuk di luar kartu untuk menutup. Menggantikan lembar bawah.
- Yang masih memakai lembar bawah di HP: pilihan efek (Yes/No, pilih salah satu), urutan efek, pilihan AIR STRIKE, CALL ke BASE
  vs Base Deployment setelah seret, dan pesan "tidak boleh".
- Dicek (Playwright, sentuhan, 360×780 dan 360×640): tampilan kartu dan tutup dengan ketuk di luar; panel Counter dengan satu
  pilihan ACTI + Pass, Look at the board / Show choices, Pass melanjutkan permainan; permainan penuh 390×844 tanpa error JS;
  desktop 1440 tidak berubah. Belum diuji di HP sungguhan.
- Sumber: `mhr-simulator\app` → `site-sim.js … o2.20`. Semua skrip `?v=o2.20`; `SIM_URL ?v=o2.20`; `sim-host.js?v=7.39-sim20`.

### Data — Battle Sim o2.19: tampilan HP Tahap 1 (alur RushDee) — BASE jadi baris, keputusan di papan, sisi kanan ringkas — 14 November 2026 *(`sim/index.html`, `sim/sim-ui.js`, `sim/sim-i18n.js`, `sim-host.js`, `index.html`)*

Riwayat simulator #94. Permintaan pemilik: interaksi di HP terlalu banyak di bagian bawah layar (menutupi BASE dan HAND) dan ikon di
sisi kanan terlalu banyak; tiru dan modifikasi alur RushDee karena pemain sudah terbiasa. Tahap 1 dari dua tahap. **Hanya layar
≤ 820 px; desktop, mesin, dan server tidak berubah.**
- **BASE sendiri = baris 6 kartu** di antara FIELD dan HAND (dulu 6 kotak kecil di pelat pemain). Kartu terbaca (Lv/R/Power),
  bisa diketuk dan menjadi tujuan seret. BASE lawan tetap kecil di pelat atas.
- **Biaya CALL dipilih di papan:** ketuk karakter di BATTLE atau kartu di baris BASE; satu baris ramping di garis tengah
  menampilkan `Lv x/y`, Clear / Change cost, Cancel. Begitu pas, area tujuan menyala (termasuk area kartu biaya) dan diketuk.
  Panel chip biaya o2.17 tidak tampil lagi di HP (tetap di desktop) — keputusan pemilik 14 Nov 2026.
- **Tujuan dan target serangan diketuk di papan:** lembar bawah berisi tombol tujuan / daftar target dihapus di HP; label hasil
  (WIN / LOSE / WEAKNESS) di papan tetap. Yang tersisa di baris ramping: Other attacker; No attack tetap di tombol bulat.
- **Sisi kanan:** hanya Undo dan "⋯ More" (berlabel). Log, Sound, Counter prompts, Hints, Concede, Menu, Report ada di dalam More.
- Tinggi baris BASE menyesuaikan layar pendek; di HP 360×640 kartu BATTLE jadi ±20% lebih kecil dari sebelumnya (harga untuk
  baris BASE). Belum diubah (Tahap 2): lembar kartu saat mengetuk HAND, panel Counter Step, gelembung petunjuk di area lawan.
- Dicek (Playwright, sentuhan): CALL Lv6 dengan 4 kartu BASE diketuk di baris BASE lalu area WING 1; menu More; permainan penuh
  di 390×844 tanpa error JS; tata letak 320×568, 360×640, 412×915, 768×1024; desktop 1440 tidak berubah. Belum diuji di HP sungguhan.
- Sumber: `mhr-simulator\app` → `site-sim.js … o2.19`. Semua skrip `?v=o2.19`; `SIM_URL ?v=o2.19`; `sim-host.js?v=7.39-sim19`.

### Data — Sinkronisasi sumber Battle Sim: `mhr-simulator\app` = `sim/` o2.18 — 14 November 2026 *(`sim/index.html`, `sim/sim-modes.js`; di luar repo: `mhr-simulator\app\`, `mhr-simulator\online\site-sim.js`)*

Riwayat simulator #93. Permintaan pemilik: sinkronkan berkas. Di komputer pemilik `mhr-simulator\app` masih versi lama (sebelum
#86), padahal `sim/` sudah o2.18.
- `mhr-simulator\app` ditulis ulang dari `sim/` o2.18 (16 skrip + `index.html` dengan jalur lokal `../../mhr-lab-x7k2m9/`).
  `tests\`, `sim-server.js`, `BACA-SAYA.md` di `app\` tidak disentuh.
- `site-sim.js`: daftar berkas ditambah `sim-cards-t6.js` dan `sim-ranked.js`.
- `sim/` dibuat ulang dengan `site-sim.js … o2.18` dan dicocokkan: 15 skrip identik byte demi byte; `index.html` hanya berbeda
  di `?v=` (semua skrip kini `o2.18`); `sim-modes.js`: gambar kartu hero memakai `MHRSIM_BASE` (bukan `../` tetap) supaya juga
  tampil saat dibuka dari `app\`. Tampilan dan perilaku tidak berubah.
- Mulai sekarang alurnya kembali: ubah di `app\` → `node online/site-sim.js <repo situs> <versi>` → push.

### Data — Battle Sim o2.18: Bot Expert v0.14 + deck juara turnamen; ketuk area kartu biaya untuk CALL — 14 November 2026 *(`sim/sim-bot.js`, `sim/sim-modes.js`, `sim/sim-online.js`, `sim/sim-ui.js`, `sim/sim-i18n.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #92. Dari laporan beta #14–#17 dan rekaman RushDee dari pemilik.
- **Bot Expert v0.14 (laporan #15):** penilaian memakai dua cakrawala (akhir giliran sendiri + akhir giliran lawan berikutnya),
  waktu berpikir sampai ±1,2 dtk. Uji dengan 9 deck juara: 53% melawan Expert lama (800 pertandingan), 57% melawan Hard (200).
  Peningkatan dari pencarian saja kecil; varian lain (sampel/kandidat lebih banyak, penilaian v2) tidak lebih baik.
- **Deck bot Expert = deck juara turnamen:** 9 deck juara 1 dari menu Tournament Decks (Agu–Okt 2026), dipilih acak, dipakai di
  Practice (bila deck bot = Random) dan bot saat menunggu di Find a match. Nama pemain tidak ditampilkan (nama deck = warna +
  turnamen). Uji 100 pertandingan pada level yang sama: deck juara menang 62–38 melawan deck uji. Daftar `WINNER_DECKS` di
  `sim-modes.js` statis; perlu diperbarui manual bila ada turnamen baru.
- **CALL berbiaya (laporan #17), pelengkap panel biaya o2.17:** saat biaya sudah pas, mengetuk kartu biaya yang ada di BATTLE
  langsung menaruh kartu baru di area itu (seperti RushDee). Sebelumnya ketukan itu melepas kartu dari biaya, walau areanya menyala.
  Melepas kartu biaya: lewat chip di panel atau Clear.
- Laporan #14 (Spore of Consciousness): bukan bug. Ultron Army menawarkan BACK dan BASE (FRONT/WING penuh); efek Spore bertanda
  TRIG【BATTLE】 sehingga tidak aktif dari BASE, dan bila ditaruh di BACK semua area BATTLE penuh sehingga tidak ada yang bisa ditempatkan.
- **Catatan sumber:** perubahan ini dibuat langsung di `sim/`. Di komputer ini `mhr-simulator\app` masih versi lama (belum terlihat
  hasil sinkronisasi yang disebut entri o2.17), jadi sebelum menjalankan `site-sim.js` lagi, salin dulu 5 berkas di atas ke `app\`.
- Cache-buster: 5 berkas skrip di atas `?v=o2.18`; `SIM_URL ?v=o2.18`; `sim-host.js?v=7.39-sim18`. Server tidak perlu diubah.

### Data — Battle Sim o2.17: bayar biaya CALL Lv4+ langsung di panel (lebih ringkas, terutama di HP) — 13 November 2026 *(`sim/sim-ui.js`, `sim/sim-i18n.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #91. Permintaan pemilik: CALL / COUNTER CALL karakter Lv4+ terasa tidak mulus — pemain harus membuka
"Look at the board" untuk melihat kartu di BASE, memilih biaya, lalu menekan "Next: destination" dan mengetuk area.
- **Biaya dipilih di panel:** semua kartu FIELD yang boleh jadi biaya tampil sebagai chip (Lv, nama, BATTLE/BASE;
  kartu tertutup = Lv1 + nama aslinya). Ketuk untuk memilih/melepas, penghitung `Lv x/5`, tombol Clear dan Cancel.
  Di HP chip berupa kisi 4 kolom di lembar bawah, jadi BASE tidak perlu dilihat di papan.
- **Quick picks (optional):** sampai 3 kombinasi sah dari mesin (BASE & kartu tertutup lebih dulu, lalu Power terendah).
  Sesuai keputusan pemilik **tidak pernah dipilih otomatis**, termasuk bila hanya ada satu kombinasi.
- **Tujuan di panel yang sama:** begitu total Lv pas, tombol `CALL to FRONT / WING 1 / WING 2 / BACK / BASE` muncul
  (area yang kosong karena kartunya jadi biaya ikut aktif) dan area di papan menyala — langkah "Next: destination" hilang.
- **Seret dulu tetap bisa:** bila kartu Lv4+ di-drag ke area, panel hanya menampilkan tombol CALL ke area itu.
- Perbaikan: di HP kartu HAND terpilih tidak lagi menutupi tombol di lembar bawah. Teks baru diterjemahkan (ID).
- Alur di HP: 7–8 ketukan → 4 (kartu → CALL → Quick pick/chip → tujuan). Mesin tidak berubah (v0.14.0); server tidak perlu
  di-deploy.
- Sumber simulator disinkronkan: `mhr-simulator\app` sebelumnya masih versi riwayat #85; kini disamakan dengan `sim/` o2.16
  (#86–#90) sebelum perubahan ini, lalu `sim/` dibuat ulang dengan `site-sim.js` (daftar berkas kini termasuk `sim-ranked.js`).
- Cache-buster: semua skrip `sim/` `?v=o2.17`; `SIM_URL ?v=o2.17`; `sim-host.js?v=7.39-sim17`.

### Data — Battle Sim o2.16: tab menu tanpa pindah halaman, tombol PLAY panjang, Ranked berbahasa Indonesia — 13 November 2026 *(`sim/sim-modes.js`, `sim/sim-ranked.js`, `sim/sim-online.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Riwayat simulator #90. Permintaan pemilik:
- **Tab menu Battle Sim berpindah di tempat:** bilah tab (Play · 🏆 Ranked · History · Sandbox · Tools · Feedback) dipindah ke luar
  `#home` (`#simNav`) sehingga selalu tampil di semua layar menu; tab aktif menyala sesuai layar (Practice / Online / Find a match /
  Same device termasuk tab Play). Tombol "← Menu" di Ranked, History, dan Tools disembunyikan; panel muncul dengan transisi
  pudar singkat; halaman tidak lagi melompat ke atas setiap ganti tab (hanya bila bilah tab sudah tergulir keluar layar).
- **Tombol PLAY berlabel panjang** (CREATE OR JOIN A ROOM, SET UP THE GAME, FIND A MATCH) tidak lagi keluar dari tombol: kelas
  `.pbplay.long` (huruf lebih kecil, boleh dua baris). Dicek di lebar 1128, 1440, 390, dan 320.
- **Ranked dalam bahasa Indonesia lengkap:** kalimat yang memuat angka atau teks tebal (cara kerja ranked, kartu rank, leaderboard,
  label season, baris ranked di Cari lawan, perubahan poin di layar hasil) kini dibuat langsung dalam bahasa aktif; ganti EN/ID
  menggambar ulang panel. Nama tier tetap bahasa Inggris (nama resmi).
- Cache-buster: `sim-modes.js`, `sim-ranked.js`, `sim-online.js` `?v=o2.16`; `SIM_URL ?v=o2.16`; `sim-host.js?v=7.38-sim16`.
  Server tidak perlu diubah.

### Data — Battle Sim o2.15: gambar kartu di hero menu — 13 November 2026 *(`sim/sim-modes.js`, `sim/index.html`, `sim-host.js`, `index.html`)*

Permintaan pemilik: tiga kartu polos (merah, biru, kuning) di hero menu Battle Sim ("CALL. ATTACK. RUSH.") diganti gambar kartu
asli, dari kiri ke kanan: **SP01-021_MR**, **SD06-001_SEC**, **SD01-001_SEC** (gambar Inggris `images/en/`, sudah ada di repo).
- `sim/sim-modes.js`: daftar `FAN_CARDS`; bila gambar gagal dimuat, gradasi warna lama tetap tampil sebagai cadangan.
- `sim/index.html`: gambar mengisi bingkai kartu (`object-fit: cover`); teks hero diberi bayangan dan label "Engine" diberi latar
  gelap supaya tetap terbaca di atas gambar. Dicek di desktop 1440 dan HP 390.
- Cache-buster: `sim-modes.js?v=o2.15`, `SIM_URL ?v=o2.15`, `sim-host.js?v=7.38-sim15`. Server tidak perlu diubah.

### v7.39 — Home: narasi Battle Sim jadi sarana latihan & uji deck, bukan pengganti permainan meja — 13 November 2026 *(`home-ui.js`, `index.html`)*

Permintaan pemilik: Battle Sim tidak diposisikan sebagai permainan yang menggantikan versi tabletop, melainkan sarana
latihan dan uji deck sebelum turnamen offline / Weekly Rush di LGS, untuk pemain baru yang ingin belajar dan pemain
yang tidak punya akses ke komunitas di daerahnya. Pemilik memilih opsi D dari empat alternatif.
- **Hero Battle Sim**: kicker "Battle Sim · Practice & deck testing", judul **"Practise here. Win at the table."**,
  lead "Learn the rules, test a new deck or warm up before your Weekly Rush… even when there is no playgroup near you."
  Tombol **⚔️ Start practising** + tautan **Find a Weekly Rush near you →** (#lgs). Kartu akun: "Your practice record".
- Ubin mode Find a match: "Practise vs a real player".
- Kartu fitur Battle Sim (label "Practise", lencana "● PRACTICE"), langkah 1 "Why make a free account?", FAQ "What is
  Battle Sim?" (ditambah: tempat persiapan, bukan pengganti bermain di meja), jalur Competitive player ("Test your deck
  before a tournament"), CTA penutup ("Ready for your next Weekly Rush?" + tombol jadwal Weekly Rush), pintasan Welcome
  back ("Practise & test decks").
- **Ranked**: tetap ada, dibingkai sebagai cara melacak progres latihan; tombol "Play ranked" → "Practise in Find a match".
- `?v=` naik: `home-ui.js?v=7.39`.

### Data — Battle Sim o2.14: perbaikan dari laporan beta (bug + alur seperti RushDee + Bot Expert) — 13 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Riwayat simulator #88. Permintaan pemilik: cek semua laporan Battle Sim (tabel `sim_feedback`, 13 laporan), bahas, lalu
perbaiki. Keputusan pemilik dicatat di riwayat #88 (folder `mhr-simulator`).
- **Mesin (`sim/sim.js`, `sim/sim-cards-bp01.js`, `sim/sim-cards-sp01.js`):**
  - **Pym Arrow (BP01-099), laporan #6:** efeknya hanya terselesaikan **satu kali per kartu**. Bila dua karakter Lv4+ lawan
    masuk bersamaan, trigger kedua dari kartu yang sama dibatalkan setelah yang pertama selesai (log: "… has already
    resolved — its other trigger is cancelled"). Trigger yang belum terselesaikan tetap berjalan walau Pym Arrow sudah keluar
    dari field (mis. dipilih sebagai target Retreat/Prune). Dua Pym Arrow di field = masing-masing satu kali. Penanda umum
    `single: true` pada trigger.
  - **Mr. Negative (SP01-061), laporan #12:** kartu yang dibalik oleh efeknya **boleh BATTLE-BASE MOVE** pada turn itu walau
    baru masuk BASE turn itu (penanda `bbmOk`; label "just placed" tidak tampil untuk kartu itu).
  - **Alasan ACTI lebih jelas, laporan #9:** dulu hanya "cannot be activated now"; sekarang menyebut sebabnya (zona salah,
    sudah dipakai turn ini, atau syarat/biaya di kartu belum terpenuhi + teks kartunya). Jean Grey di laporan #9 memang
    tidak memenuhi syarat (karakter BATTLE 2 vs 1).
  - Laporan #13 (Antimatter vs Thor) dan #9 sudah sesuai aturan; tidak diubah. Versi mesin tetap 0.14.0.
- **Tampilan (`sim/sim-ui.js`, `sim/index.html`), mengikuti interaksi RushDee:**
  - **BASE lebih besar di desktop** (laporan #3/#4/#5/#8): satu baris 6 tempat, kartu ±80% ukuran kartu BATTLE, Power/R
    terbaca. BASE lawan rata atas, BASE sendiri rata bawah. HP tidak berubah (BASE tetap di pelat).
  - **Alur battle lebih cepat** (laporan #8): penyerang dipilih otomatis FRONT → WING 1 → WING 2 → BACK; mengetuk target
    yang menyala (atau tombol target) **langsung menyerang** (AIR STRIKE ke area terisi tetap bertanya dulu). "Other
    attacker" tetap ada; Undo tetap bisa di latihan.
  - **Warna tombol** (laporan #8): Pass / End Action Phase = biru (lanjut), aksi (COUNTER CALL, Attack, Yes) = emas. Tombol
    bulat di HP ikut biru untuk Pass/End. Pass tanpa pilihan lain berbunyi "Pass · let it through".
  - **Hints ON/OFF** (laporan #2): tombol 💡 di bilah alat. OFF menyembunyikan pratinjau hasil serangan (WIN/LOSE di papan
    dan di tombol target) serta kalimat panduan; tombol, sorotan kartu, dan pesan "tidak boleh" tetap. Disimpan per perangkat.
  - **Cancel effect** (laporan #5): selama memilih target/pilihan untuk ACTI yang baru diaktifkan, tombol "Cancel effect"
    mengembalikan permainan ke sebelum aktivasi (aman karena semua pilihan ditanya sebelum perubahan pertama). Hanya
    permainan lokal; online belum (undo online butuh persetujuan lawan).
  - **Panel pilihan kartu** (laporan #7 Knull): menampilkan kartu sumber + teks efeknya, daftar "Read the card texts" untuk
    semua kartu pilihan (terbuka otomatis bila pilihannya tentang efek), dan tombol "👁 Look at the board".
  - **HAND lawan tidak dihitung dua kali** (laporan #2): angka di rel kiri dihapus, cukup ✋ di pelat pemain.
  - **Seret di HP** (laporan #2): kartu di papan (Reposition, serangan, pindah) langsung bisa diseret tanpa tahan lama.
  - Bilah alat desktop: teks tombol tidak lagi terpotong keluar panel.
- **Bot Expert (`sim/sim-bot.js` v0.13), laporan #10:** level baru setelah Hard (menu Practice, Find a match → bot saat
  menunggu). Lebih banyak kandidat & sampel, ikut menimbang pilihan efek, susunan Reposition, dan urutan efek; penilaian Rush
  Point bertingkat. Tetap jujur (tidak melihat HAND lawan / urutan Deck). Uji 80 pertandingan: Expert vs Hard 49–31 (61%).
- Dicek: 300 pertandingan random vs greedy + 150 greedy vs hard + 40 expert vs hard (14 deck uji, termasuk SD05/SD06) tanpa
  aksi ilegal atau error; log laporan #6 diputar ulang (trigger kedua Pym Arrow batal); skenario Mr. Negative; uji tampilan
  desktop 1280/1440/1920 dan HP 390×844 (permainan penuh tanpa error JS); Cancel effect di Sandbox.
- Cache-buster: semua skrip `sim/` `?v=o2.14`; `SIM_URL` → `?v=o2.14`; `sim-host.js?v=7.38-sim14`.
- **Server Battle Sim belum diubah.** Pertandingan online tetap memakai aturan lama di server (Pym Arrow & Mr. Negative)
  sampai server di-deploy ulang dengan `sim.js`, `sim-cards-bp01.js`, `sim-cards-sp01.js` terbaru (bersama `cards.js` dan
  `sim-cards-t6.js` terbaru, lihat entri o2.11). Perubahan tampilan dan Bot Expert langsung berlaku setelah push.
- Masih terbuka: laporan #11 (permainan online macet) tanpa log, belum bisa ditelusuri. Saran dukungan anonim (laporan #8)
  sudah terjawab oleh Saweria (entri di bawah).

### Data — Dukungan: tambah Saweria di halaman Support — 13 November 2026 *(`data.js`, `index.html`)*

Permintaan pemilik: link Saweria sebagai opsi lain untuk memberi dukungan. `data.js` → `window.DUKUNG.metode` mendapat
`{ jenis:'saweria', label:'Saweria', url:'https://saweria.co/deteprtm' }` (tombol **Open**, tab baru, sama seperti Ko-fi).
`index.html`: ikon 🧡 untuk jenis `saweria` di `DUKUNG_ICON`; `data.js?v=7.38-saweria`.

### v7.38 — Ranked: tier Myth, Cosmic, Genius Burden + ikon rank; Season 1 sampai 31 Desember — 12 November 2026 *(`home-ui.js`, `sim-host.js`, `index.html`, `sim/sim-ranked.js`, `sim/index.html`, 9 berkas baru `images/rank/*.svg`; fungsi SQL di `mhr_decklab_v737_sim_ranked.sql` diperbarui + migrasi kecil `mhr_decklab_v738_sim_ranked_tiers.sql`)*

Permintaan pemilik (lanjutan v7.37):
- **Tier baru setelah Legend:** Myth → Cosmic → Genius Burden. Urutan lengkap:
  - Recruit (< 900), Agent (900), Hero (1.200), Avenger (1.500), Legend (1.800), Myth (2.100), Cosmic (2.400) — masing-masing
    divisi III/II/I, 100 poin per divisi;
  - **Genius Burden** (2.700+) = tier puncak, tanpa divisi;
  - Unranked selama placement.
- **Season 1 diperpanjang:** 19 Nov – 31 Des 2026 (kode season `2026-12`, label "Season 1 · 19 Nov – 31 Dec 2026"). Mulai
  Januari 2027 season bulanan (`2027-01`, …).
- **Ikon rank:** 9 SVG orisinal (Unranked + 8 tier) di `images/rank/`, dibuat dari nol (tidak menyalin ikon game lain dan tidak
  memakai logo/karakter Marvel). Prinsipnya mengikuti sistem rank game online: bentuk dan warna makin megah di tier lebih tinggi.
  - Recruit: perisai baja, 1 chevron.
  - Agent: heksagon biru, 2 chevron + bintang.
  - Hero: perisai hijau, bintang, sayap kecil.
  - Avenger: perisai merah, dua bilah bersilang, sayap.
  - Legend: perisai emas, mahkota, daun laurel.
  - Myth: cincin rune magenta dengan nyala api.
  - Cosmic: bola galaksi cyan dengan cincin orbit.
  - Genius Burden: bola ungu dengan mahkota emas berat dan lingkaran cahaya.
  - Ikon dipakai di lencana tier (Home & Battle Sim), baris 8 tier, dan kartu rank. URL memakai `?v=1`.
- SQL: `mhr_sim_season()` (Season 1 → `2026-12`) dan `mhr_sim_tier()` (8 tier) — sudah dijalankan di Supabase lewat `mhr_decklab_v738_sim_ranked_tiers.sql` (12 Nov 2026). Belum ada data ranked,
  karena ranked baru dihitung mulai 19 Nov, jadi tidak perlu hitung ulang.
- Versi 7.38, `home-ui.js?v=7.38`, `sim-host.js?v=7.38-sim13`, `sim/` `SIM_URL ?v=o2.13`, `sim-ranked.js?v=o2.13`.
- Dicek:
  - fungsi SQL di PostgreSQL lokal: batas 899…4000, dan season 19 Nov / 31 Des → `2026-12`, 1 Jan 2027 → `2027-01`;
  - UI dengan data tiruan setelah 19 Nov (desktop & HP): lencana Genius Burden / Cosmic / Myth, kartu rank, baris 8 tier;
    tanpa error JS.

### v7.37 — Battle Sim RANKED: poin, tier & leaderboard (season bulanan) — 12 November 2026 *(`home-ui.js`, `sim-host.js`, `index.html`, `sim/` o2.12 + berkas baru `sim/sim-ranked.js`; migrasi SQL baru `mhr_decklab_v737_sim_ranked.sql` di folder internal)*

Permintaan pemilik: sistem poin dan leaderboard ala ranked match di game online, dengan tier rank. Karena pemain masih sedikit,
antrean tidak memakai poin: semua pemain bisa bertemu pemain berpoin lebih tinggi atau lebih rendah. Riwayat simulator #87.

**Ranked aktif setelah beta** (keputusan pemilik): hanya pertandingan yang selesai mulai **19 Nov 2026 00:00 WIB** yang dihitung
(`mhr_sim_ranked_start()` di SQL, `START` di `sim-ranked.js`, `RK_START` di `home-ui.js`). Sebelum itu:
- Home menampilkan "🏆 Ranked is coming" (tanpa leaderboard);
- menu 🏆 Ranked menampilkan "Ranked starts on 19 November 2026" + aturan;
- Find a match berlabel "Standard clock" + "Ranked points start on 19 November 2026";
- layar hasil tidak menampilkan poin.

Semuanya berganti otomatis tanpa push. Season pertama (November 2026) hanya 19–30 Nov.

**Keputusan pemilik (12 Nov 2026):**
- Yang ranked **hanya Find a match**. Room privat = casual; lawan bot tidak dihitung.
- **Poin dinamis ala Elo:**
  - mulai 1000 poin; K = 48 (menang lawan setara ±+24);
  - 5 pertandingan pertama tiap season = placement (K = 96);
  - menang minimal +4, kalah minimal −4, poin tidak bisa di bawah 0.
  - Menyerah, keluar, atau timeout ke-3 = kalah (sama dengan hasil yang dicatat server).
- **Tier bertema hero**, divisi III/II/I masing-masing 100 poin:
  - Recruit (< 900), Agent (900), Hero (1200), Avenger (1500), Legend (1800);
  - Cosmic (2100+, tanpa divisi);
  - selama placement: Unranked.
- **Season bulanan** (WIB, kode `YYYY-MM`). Soft reset: poin awal = 1000 + ½ × (poin akhir season lalu − 1000).

**Perubahan teknis:**
- **Supabase** (`mhr_decklab_v737_sim_ranked.sql`):
  - tabel `sim_ratings` (publik, hanya baca) dan `sim_rating_log` (perubahan poin per pertandingan; akun hanya membaca miliknya);
  - fungsi `mhr_sim_tier`, `mhr_sim_season`, `mhr_sim_rank_apply`, `mhr_sim_rank_rebuild` (hanya SQL Editor), `mhr_sim_seasons`;
  - **trigger AFTER INSERT di `sim_matches`**: poin dihitung saat server Battle Sim menyimpan hasil (`mode = 'queue'`, dua akun
    berbeda, ada pemenang/seri).
  - Kegagalan hitung poin tidak pernah menggagalkan penyimpanan pertandingan. Idempotent (satu pertandingan dihitung sekali).
  - Migrasi juga menghitung ulang pertandingan Find a match yang sudah ada di season berjalan.
  - **Server Battle Sim tidak diubah.**
- **Battle Sim (`sim/` o2.12):**
  - menu baru **🏆 Ranked**: kartu rank saya (tier, poin, W/L, peak, beruntun, sisa poin ke divisi berikut, posisi), leaderboard
    season (pilih season), daftar pemain yang masih placement, dan penjelasan aturan;
  - Find a match diberi label Ranked dan baris "RANKED · tier · poin";
  - layar hasil online menampilkan "+24 points → 1,072 · Agent II" (data `sim_rating_log`; room privat tidak menampilkan apa-apa);
  - `sim-i18n.js` mendapat `add()` untuk kamus modul lain.
- **Home:**
  - papan **🏆 Ranked leaderboard** (5 teratas season ini, rank akun, ikon 6 tier, tombol Play ranked) tepat di bawah hero
    Battle Sim;
  - bagian ini disembunyikan bila migrasi belum dijalankan.
  - `#sim/ranked` membuka menu Ranked.
- Versi 7.37, `home-ui.js?v=7.37`, `sim-host.js?v=7.37-sim12`, `sim/` `?v=o2.12`.

**Dicek:**
- SQL di PostgreSQL 16 lokal dengan skema tiruan:
  - backfill hanya menghitung Find a match dua akun berbeda; room, lawan diri sendiri, bot, dan tanpa pemenang dilewati;
  - Elo/placement, seri, soft reset ke season berikut, batas tier, RLS (anon membaca leaderboard tetapi tidak log; akun tidak
    bisa menulis atau memanggil rebuild).
- UI di salinan lokal (desktop 1280 & HP 390) dengan data tiruan: Home, menu Ranked, baris Find a match, teks hasil; tanpa error JS.

### v7.36 — Tab menu Battle Sim selalu tampil, juga tanpa login — 12 November 2026 *(`index.html`, `sim-host.js`)*

Permintaan pemilik (lanjutan v7.35, untuk menaikkan traffic): tab **⚔️ Battle Sim** kini tampil untuk semua pengunjung.
Dulu tab ini disembunyikan bila belum login.
- Halaman Battle Sim tetap meminta login sebelum bermain: tanpa login, iframe tidak dimuat dan yang tampil ajakan login.
  Server tetap memeriksa token (`AUTH = "user"`).
- `index.html`: atribut `hidden` di tombol tab dihapus. `sim-host.js`: `refreshSimNav` tidak lagi menyembunyikan tab.
- HP: tab utama jadi 7. Tombol dirapatkan di layar ≤ 920 px (padding 1 px, huruf 10,5 px, lencana BETA lebih kecil)
  supaya tetap muat tanpa digeser di HP 360 px. Dicek di 390 px, 360 px dan desktop 1280 px.
- Versi 7.36, `sim-host.js?v=7.36-sim11`.

### v7.35 — Home: Battle Sim jadi hero utama — 12 November 2026 *(`home-ui.js`, `sim-host.js`, `index.html`)*

Permintaan pemilik: Battle Sim dijadikan highlight di Home karena menjadi daya tarik utama untuk menaikkan traffic.
Pilihan pemilik: Battle Sim jadi hero utama di ketiga tampilan Home, ditambah jumlah pemain live, 4 mode permainan, dan
rekor online akun.
- **Hero Battle Sim** paling atas di tampilan pengunjung baru, pengunjung lama dan yang sudah login:
  - judul "Play Marvel Hero Rush online" dan dua mockup HP berisi screenshot asli (gambar artikel
    `images/news/battle-sim-open-beta/`);
  - tombol **Play now** (`#sim`);
  - 4 ubin mode yang langsung membuka layar mode itu: Practice vs Bot, Find a match, Friend online, Same device.
  - Tanpa login muncul catatan "Free · just log in with a free account" dan tombol Log in / sign up.
- **Jumlah pemain live**: `GET /api/queue` server Battle Sim (batas 5 detik), "N players in a game now · M searching for
  a match". **Hanya tampil bila angkanya > 0** (keputusan pemilik), tidak menahan bagian lain bila server lambat.
- **Rekor online akun** (yang login): dari `MHRPerf.simMatches()` (tabel `sim_matches`). Tampil di hero ("Your online
  record: N games · W–L · win rate", menuju Performance) dan di pintasan pertama Welcome back (pintasan jadi 5 kolom).
- Hero deck builder lama pindah ke bagian kedua dan dibuat lebih ringkas (`.nh-hero2`).
- Battle Sim juga ditambahkan di tempat lain di Home:
  - kartu fitur pertama, lebar 2 kolom; grid fitur desktop jadi 4 kolom dan teks "Swipe to see all 7";
  - alasan #1 di "Why make a free account?";
  - FAQ "What is Battle Sim?";
  - jalur per peran: "Practice against a bot" dan "Test your deck in Battle Sim";
  - CTA penutup "Ready for your next game?";
  - saran "You haven't tried yet" untuk yang belum pernah membuka #sim.
- **`sim-host.js`: link langsung ke layar mode** `#sim/practice`, `#sim/find`, `#sim/online`, `#sim/custom`,
  `#sim/history`. Iframe dibuka dengan `#<layar>` (rute yang sudah ada di `sim/sim-modes.js`, simulator tidak diubah).
  Tanpa login, layar itu dibuka sesudah login. Ajakan login di halaman Battle Sim diberi satu baris penjelasan.
- Versi 7.35 (komentar, meta, footer), `home-ui.js?v=7.35`, `sim-host.js?v=7.35-sim11`.
- Dicek di salinan lokal (desktop 1280 dan HP 390):
  - tampilan pengunjung baru dan pengunjung lama; jumlah pemain disimulasikan;
  - klik ubin mode membuka layar yang benar di iframe (Practice, History);
  - tidak ada error JS dari berkas yang diubah.
  - Tampilan login (rekor online) belum diuji dengan akun sungguhan.

### Data — Battle Sim o2.11: SD05 & SD06 memakai teks Inggris resmi — 12 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Riwayat simulator #86. Permintaan pemilik: kartu SD05 dan SD06 di Battle Sim memakai teks Inggris resmi yang masuk
`cards.js` hari ini (entri di bawah).
- **Wajib di-push bersama `cards.js` baru**: `sim/sim-cards-t6.js` lama mencari trait `Cabal`, sedangkan `cards.js` baru
  menulis `The Cabal`. Tanpa perbaikan ini, 6 efek SD06 yang memakai 【The Cabal】 (SD06-007, 008, 009, 010, 016, 017)
  tidak pernah aktif di mode offline. Dicek: 180 pertandingan bot vs bot (SD05/SD06) dengan kode lama + teks lama dan kode
  baru + teks baru hasilnya identik; kode lama + teks baru berbeda (efek The Cabal mati).
- `sim/sim-cards-t6.js`: trait 【The Cabal】; label efek dan teks pilihan memakai nama kartu resmi (mis. Super Hunter,
  Drain the Cosmos, Black Tongue); SD06-002 "wounded"; QUICK ATTACK / ONSLAUGHT di komentar. Isi efek tidak berubah.
- **SD06-004** (keputusan pemilik): Power-1000 / -3000 tetap "this turn" sesuai teks China, walaupun teks resmi Inggris
  tidak menulisnya.
- `sim/sim.js`: log "ONSLAUGHT — 1 more Rush Point card" (dulu RAMPAGE). Versi mesin tetap 0.14.0 (perilaku sama).
- Cache-buster: `sim/index.html` → `../cards.js?v=7.32-sd56en2` (sebelumnya masih `7.28-sp065`, jadi simulator bisa
  memakai salinan `cards.js` lama dari cache) dan semua skrip `?v=o2.11`; `SIM_URL` → `?v=o2.11`, `sim-host.js?v=7.34-sim11`.
- **Server Battle Sim belum diubah.** Pertandingan online dijalankan server dengan data kartu dan resolver yang tertanam
  saat deploy terakhir (teks pra-rilis), jadi tetap jalan seperti sebelumnya. Saat server di-deploy ulang, `cards.js` baru
  dan `sim-cards-t6.js` baru harus ikut bersamaan.

### Data — SD05 & SD06: nama, teks & gambar versi Inggris resmi — 12 November 2026 *(`cards.js`, `index.html`, `sitemap.xml`, 32 halaman `cards/`, 40 gambar baru di `images/en/`)*

Permintaan pemilik: teks Inggris SD05 dan SD06 sudah terbit di https://www.marvelherorush.com/en/cards. Pemilik menyimpan
data resmi (respons daftar kartu + halaman lengkap dengan gambarnya) ke `mhr-deck-lab-internal\Database Image Kartu\English\
SD05_English` dan `SD06_English`; isinya dipindahkan ke database. PB02 belum ada versi Inggrisnya, jadi tidak diubah.

- **36 kartu (40 cetakan)** SD05-001..018 dan SD06-001..018: `nm_en` dan `e_en` = teks resmi Inggris; `fan:2` → `fan:1`
  (lencana kartu sekarang "ID*+EN": teks Inggris resmi, teks Indonesia masih terjemahan belum resmi sampai versi Indonesia
  terbit). Lv, R, Power, warna, dan rarity semuanya sudah sama dengan data resmi (tidak ada yang berubah).
- **Nama kartu berubah** untuk 32 dari 36 kartu (judul terjemahan lama diganti judul resmi), mis. SD06-001 「Curse of
  Wisdom」→「Genius Burden」 Thanos, SD06-011 「Swarm Assault」Chitauri Soldier →「Swarming Assault」Chitauri Infantry,
  SD06-013 War Envoy → Warbringer, SD06-014 Chitauri Chariot → Chitauri Flying Chariots. `nm` (Indonesia) ikut memakai judul
  Inggris resmi, karena kartu resmi Indonesia selalu memakai judul Inggris.
- **Kata kunci baru resmi**: 猛袭 = **ONSLAUGHT** (SD06-001; dulu RAMPAGE*), 速攻 = **QUICK ATTACK** (SD05-003; dulu QUICK
  STRIKE*). Teks Indonesia dan filter "Key ability" di halaman Kartu ikut memakai nama resmi (tanpa tanda *).
- **Trait**: 【Cabal】 → **【The Cabal】**, sesuai teks resmi: trait SD06-011..018, dan teks efek kedua bahasa yang
  menyebutnya (SD06-007..010, SD06-016, SD06-017).
- **Salah ketik di situs resmi yang dibetulkan** (preseden pemilik SP01-005 / SD04-005: database memakai bentuk yang benar):
  SD05-001 "charactes" → "characters"; SD06-003 "If you doand" → "If you do and"; SD05-018 judul 「Anitmate the Dead」 →
  「Animate the Dead」; trait SD05-016..018 tetap **Niffleheim** mengikuti database resmi (sebelumnya Niflheim). Tata letak: baris baru → spasi, "：" → ":",
  【UNIQUE】/【COUNTER】/【BLOCK】 di awal baris ditulis polos seperti kartu resmi lain.
- **Perbedaan isi yang perlu diketahui**: SD06-004 versi resmi Inggris tidak menulis "this turn" untuk Power-1000 (terjemahan
  lama menulis "in this turn"); teks Indonesia belum diubah karena masih menunggu teks resmi Indonesia.
- **Gambar**: 40 gambar resmi Inggris (PNG 744×1039 dari situs resmi, ber-watermark SAMPLE) → `images/en/<no>.jpg`,
  `_MR`, `_SEC` (JPEG 500×698). `images/` (cetakan China) tetap dipakai untuk tampilan Indonesia. Berkas baru, jadi
  `sw.js` tidak perlu diubah.
- Kartu Rush Point SD05-019/SD06-019 tidak diubah (masih `cn:1`). SD05/SD06 tetap belum legal di Events sampai
  14 November 2026.
- Cache-buster `index.html` → `cards.js?v=7.32-sd56en`. `api/v1/` tidak berubah (SD05/SD06 belum masuk API).
  `tools/generate_card_pages.py` dijalankan: 32 halaman `cards/` diperbarui (judul berubah) dan `<lastmod>`-nya di
  `sitemap.xml`; halaman lain tidak disentuh.
- Dicek: `node --check cards.js`; halaman Kartu (salinan lokal) mode Inggris menampilkan nama resmi dan gambar
  `images/en/`, mode Indonesia memakai gambar China, filter Key ability menampilkan ONSLAUGHT (1) dan QUICK ATTACK (1),
  tanpa error JS.

### Data — Battle Sim o2.10: riwayat online default Find a match, jumlah pemain yang sedang main, grafik jam ramai — 12 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Riwayat simulator #85; rincian di `mhr-simulator\`. Permintaan pemilik 12 Nov 2026:
- **Match history** kini membuka tab **Online (account)** lebih dulu, dengan pilihan **Find a match** (default) / Private room /
  All online. Pembedanya kolom baru `sim_matches.mode` (migrasi v7.34 di bawah); pertandingan lama tanpa mode tampil sebagai
  room privat.
- **Pemain yang sedang main**: layar Find a match dan panel Play menampilkan "N player(s) in a game now · M searching now"
  (angka gabungan dari server Battle Sim, `GET /api/queue`).
- **Grafik jam ramai** ("Busiest hours") di layar Find a match: pertandingan online yang dimulai per jam, 14 hari terakhir,
  waktu setempat pemain (RPC `mhr_sim_busy_hours`, hanya angka gabungan).
Semua bagian aman bila migrasi / server baru belum terpasang (bagian itu tidak ditampilkan). `sim/` disalin ulang (o2.10),
`SIM_URL` → `?v=o2.10`, `sim-host.js?v=7.34-sim10`. Server Battle Sim perlu deploy (riwayat simulator #85).

### v7.34 — Performance: hasil online Battle Sim sebagai kelompok tersendiri; rapikan hak akses `admin_users` — 12 November 2026 *(`perf.js`, `perf-ui.js`, `index.html`; migrasi SQL baru `mhr_decklab_v734_sim_stats.sql` di folder internal)*

Permintaan pemilik: "hasil pertandingan online masuk ke Performance, tetapi dibedakan antara yang simulator dan yang bukan
simulator".
- **Sakelar sumber** di atas tab Performance: **🃏 Tabletop** (catatan `match_logs`, persis seperti semula) dan
  **⚔️ Battle Sim** (pertandingan online dari tabel `sim_matches`, tersimpan otomatis oleh server simulator). Sakelar hanya
  tampil kalau akun itu punya pertandingan online. Pilihan terakhir diingat.
- Kelompok Battle Sim memakai statistik yang sama (win rate, giliran 1st/2nd, My decks, How games end, Matchups, tren,
  detail deck / matchup, CSV) dengan pilihan **All online / Find a match / Private room**. Deck lawan dikenali otomatis
  dari isi deck lawan (`classifyDeck`); cara berakhir: 9 RP, Deck out, Time (waktu habis / 3 timeout), Concede (menyerah /
  lawan pergi). Hanya baca: tidak ada tombol catat, edit atau hapus.
- **Tidak pernah digabung**: kotak ringkasan dashboard, data komunitas dan statistik Tabletop tetap hanya dari match meja
  (keputusan O-15 simulator). Baris Battle Sim tidak pernah ditulis ke `match_logs`.
- `perf.js`: `MHRPerf.simMatches()` (baca `sim_matches` milik akun; kolom `mode` opsional).
- **Migrasi `mhr_decklab_v734_sim_stats.sql`** (jalankan sekali di Supabase SQL Editor): kolom `sim_matches.mode`
  (`queue` / `room`), RPC `mhr_sim_busy_hours` (untuk grafik jam ramai), dan **hak akses `admin_users` dirapikan**: peran
  `anon` tidak punya hak apa pun, akun login hanya `SELECT` (RLS: barisnya sendiri); menulis tetap hanya lewat RPC
  super-admin (v7.33) atau SQL Editor. Sebelum migrasi dijalankan situs tetap jalan (tanpa pilihan Find a match / room dan
  tanpa grafik).
- `?v=` naik: `perf.js?v=7.34`, `perf-ui.js?v=7.34`. Diuji lokal: 27 cek Performance (desktop + HP), SQL di Postgres lokal.

### Data — Battle Sim o2.9: kartu SD05, SD06, PB02 tampil + efeknya; Siaga dihapus; tag BETA hilang sesudah 18 Nov — 12 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Riwayat simulator #82; rincian di `mhr-simulator\`. Permintaan pemilik 12 Nov 2026:
- **57 kartu SD05 (Orange), SD06 (Purple), PB02 kini bisa dipakai di Battle Sim** (sebelumnya disembunyikan sejak #48), dengan
  efek otomatis dari **terjemahan pra-rilis yang ada di `cards.js`** (`fan:2`). Mesin v0.14.0, berkas baru
  `sim/sim-cards-t6.js`. Ruling: "damaged" = Power di bawah Power cetak karena efek minus (dari siapa pun), Gamora aktif saat total
  Power tepat 6500, Yondu hanya 1 aktivasi tambahan per giliran (keputusan pemilik); QUICK STRIKE / RAMPAGE dari CR 1.05
  masih sementara (`mhr-simulator\ruling-simulator.md`). Bila teks resmi berbeda, `cards.js` dan resolver diganti.
- Deck uji **SD05 (Orange)** dan **SD06 (Purple)** ditambahkan ke pilihan deck bot / satu perangkat.
- **Siaga dihapus** dari room privat (Play a friend online) dan mode satu perangkat (Find a match sudah sejak o2.8). Perubahan
  server sudah di-deploy (versi `27f59029`, riwayat simulator #82–#83).
- **Beta berakhir 18 Nov 2026**: mulai 19 Nov tag BETA (tab menu, judul, spanduk) dan kotak beta hilang sendiri; tombol
  lapor bug / feedback tetap ada. Tidak perlu push lagi untuk itu.
`sim/` disalin ulang (o2.9), `SIM_URL` → `?v=o2.9`, `sim-host.js?v=7.33-sim9`.

### Data — Battle Sim o2.8: "Your deck" hanya deck akun + tempel kode; Find a match tanpa Siaga — 12 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Riwayat simulator #80; rincian di `mhr-simulator\`. Permintaan pemilik: menu **Your deck** (Practice vs Bot, Play a friend
online, Find a match) kini hanya berisi deck yang pemain simpan ke akunnya + "Paste a deck link / code…" — Tournament Decks,
User/Community decks dan Test decks dihapus dari menu itu (deck bot tetap deck uji). Find a match: mode Siaga dihapus
(perubahan **server**, perlu `wrangler deploy`; room privat dan satu perangkat tetap memakai Siaga). `sim/` disalin ulang
(o2.8), `SIM_URL` → `?v=o2.8`, `sim-host.js?v=7.33-sim8`. `tourneyDecks()` di `sim-host.js` tidak dipakai lagi oleh simulator.
Juga di o2.8 (riwayat simulator #81): **menu Battle Sim baru, opsi A "Play Blade"** pilihan pemilik — panel Play di kanan
(MODE → ubin deck akun + tempel kode → PLAY / FIND A MATCH), pintasan Play · History · Sandbox · Tools · Feedback di kiri;
menggantikan menu hub #76 yang terlalu mirip rushdee.app.

### Data — Battle Sim o2.7: pengaturan "Counter prompts" On / Auto / Off — 12 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Riwayat simulator #79; rincian di `mhr-simulator\`. `sim/` disalin ulang (o2.7): tombol Counter prompts di papan (pass
otomatis di window Counter). Hanya sisi layar; server tidak berubah. `SIM_URL` → `?v=o2.7`, `sim-host.js?v=7.32-sim7`.

### Data — Battle Sim o2.6: Find a match (antrean + tawaran bot) — 11 November 2026 *(`sim/`, `sim-host.js`)*

Riwayat simulator #77; rincian di `mhr-simulator\`. `sim/` disalin ulang (o2.6), `SIM_URL` → `?v=o2.6` (o2.5 belum sempat
tayang, jadi `sim-host.js?v=7.32-sim6` tetap). **Server lebih dulu**: Find a match butuh Worker `mhr-battle-sim-test`
versi baru (rute `/api/queue/…`); dengan server lama tombolnya menampilkan pesan gagal, fitur lain tetap jalan.

### Data — Battle Sim o2.5: menu baru, tag BETA (11–18 Nov 2026), link replay — 11 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Permintaan pemilik (riwayat simulator #76; rincian di `mhr-simulator\`).

- `sim/` disalin ulang (o2.5): menu "hub" baru, kotak beta + lapor bug/feedback, status simpan di layar hasil online,
  tombol Share replay. Server tidak berubah.
- `sim-host.js`: tag **BETA** di layar ajakan login, link replay `#sim/replay/KODE` (kode log di alamat; penerima harus
  login), `replayUrl()` di jembatan. `index.html`: tag BETA di tombol menu Battle Sim + gaya `.sim-beta`.
- Cache-buster: `SIM_URL` → `?v=o2.5`, `sim-host.js?v=7.32-sim6`. Versi situs tetap 7.32.

### Data — Battle Sim o2.4: log ikut turun, penjelasan Battle Phase tanpa serangan, tombol Concede — 11 November 2026 *(`sim/`, `sim-host.js`, `index.html`)*

Masukan pemilik dari pertandingan online pertama di beta (riwayat simulator #74; rincian di `mhr-simulator\`).

- `sim/` disalin ulang (o2.4). Cache-buster: `SIM_URL` → `?v=o2.4`, `index.html` → `sim-host.js?v=7.32-sim5`. Versi situs tetap 7.32.
- **Server lebih dulu**: tombol Concede butuh Worker `mhr-battle-sim-test` versi baru; bila situs di-push lebih dulu, Concede
  di permainan online ditolak server ("Unknown message type") — fitur lain tetap jalan.

### Data — Battle Sim beta O3: menu terbuka untuk semua akun login — 11 November 2026 *(`sim-host.js`, `index.html`)*

Keputusan pemilik setelah uji O2 lulus (riwayat simulator #69–#70; rincian di `mhr-simulator\`).

- Menu dan halaman **Battle Sim** kini tampil untuk **semua akun yang login** (dulu hanya admin). Tanpa login: menu
  tersembunyi; link undangan `#sim/room/KODE` menampilkan ajakan login. Kartu **Battle Sim reports** di My Lab tetap admin.
- **Harus berbarengan dengan server**: variabel `AUTH` di Worker `mhr-battle-sim-test` diubah dari `admin` ke `user`.
  Bila situs di-push lebih dulu, akun non-admin melihat menu tetapi ditolak saat membuat/bergabung room (mode offline tetap jalan).
- Isi `sim/` tidak berubah (tetap o2.3). Cache-buster `index.html` → `sim-host.js?v=7.32-sim4`. Versi situs tetap 7.32.

### v7.33 — Peran super-admin + kelola admin dari My Lab (👑 Admin roles) — 11 November 2026 *(`index.html`, berkas BARU `admin-roles.js`; migrasi SQL baru `mhr_decklab_v733_super_admin.sql` di folder internal)*

Permintaan pemilik: akun **data2712** menjadi **super-admin** (peran tertinggi), dan super-admin bisa memberi akun lain peran
admin dari situs, lewat menu My Lab. Sebelumnya admin hanya bisa ditambah lewat SQL Editor Supabase.

- **Tabel baru `super_admins`** (RLS: akun hanya membaca barisnya sendiri; tanpa kebijakan tulis — super-admin hanya bisa
  ditambah/dihapus lewat SQL Editor). Migrasi memasukkan `data2712` ke tabel ini dan memastikan akun itu tetap ada di
  `admin_users`. Fungsi `mhr_is_super_admin()`.
- **RPC khusus super-admin** (security definer, menolak akun lain dengan `NOT_ALLOWED`): `mhr_admin_roles_list` (daftar admin +
  20 perubahan terakhir), `mhr_admin_roles_search` (cari username, min. 2 huruf, maks. 10 hasil), `mhr_admin_roles_set`
  (jadikan / cabut admin berdasarkan username). Super-admin tidak bisa dicabut adminnya lewat situs (`IS_SUPER_ADMIN`).
  Tabel `admin_users` tidak diubah dan tetap tanpa kebijakan tulis, jadi RPC ini satu-satunya jalan menulis dari situs.
- **Tabel baru `admin_role_log`**: siapa memberi / mencabut admin siapa dan kapan (hanya super-admin yang bisa membaca).
- **My Lab → 👑 Admin roles** (hanya tampil untuk super-admin, di bawah empat menu My Lab): daftar admin (tanggal sejak kapan,
  label Super-admin, tombol **Remove admin**), kolom cari username dengan tombol **Make admin**, dan riwayat perubahan.
  Setiap tombol perlu diklik dua kali (konfirmasi). Perubahan berlaku saat akun itu membuka / memuat ulang situs.
- Sebelum migrasi dijalankan, menu tidak muncul (tabel `super_admins` belum ada). Versi situs 7.33 (`index.html`: header,
  `meta version`, footer, `admin-roles.js?v=7.33`).
- Sebelumnya hari ini, atas permintaan pemilik, peran admin akun `donsingkong` dicabut langsung di Supabase
  (`delete from admin_users`), sehingga admin tersisa hanya `data2712`.
- Dicek: SQL dijalankan dua kali di PostgreSQL lokal dengan skema tiruan — akun biasa ditolak di semua RPC dan tidak bisa
  menulis `admin_users` / `super_admins`; super-admin bisa mencari, memberi, dan mencabut admin; super-admin tidak bisa dicabut;
  riwayat tercatat. Situs di salinan lokal dengan Supabase tiruan (Playwright, desktop & HP).

### Perbaikan v7.32 — link berbagi masih format lama di tab yang sudah terbuka — 11 November 2026 *(`share-preview.js`, `index.html`)*

- Laporan pemilik: sesudah Worker dipasang, Copy link binder / deck masih menghasilkan `/#binder/…` dan `/#d=…`, jadi
  thumbnail WhatsApp tidak berubah. Penyebab: hasil cek Worker (`/b/__ping`) disimpan di `sessionStorage` per tab,
  **termasuk hasil negatif** — tab yang dibuka sebelum Worker aktif terus memakai link lama walau dimuat ulang.
- Sekarang hanya hasil positif yang disimpan; hasil negatif dicek ulang setiap halaman dimuat. Cache-buster
  `share-preview.js?v=7.32b`. Worker dan Supabase tidak berubah (sudah dicek: `/b/76813836b244` dan `/d/1.UkIgVG9vbHM…`
  membalas judul & deskripsi yang benar).

### Data — Battle Sim o2.3: kartu tertutup digelapkan + alur di HP lebih ringkas — 11 November 2026 *(`sim/index.html`, `sim/sim-ui.js`, `sim/sim-i18n.js`, `sim-host.js`, `index.html`)*

Masukan pemilik dari uji di HP (riwayat simulator #65–#66). Tetap hanya admin yang melihat Battle Sim.
- **Kartu tertutup milik sendiri** (Base Deployment) kini digelapkan, diberi garis miring dan label **FACE-DOWN**
  (di pelat BASE HP: gelap + bingkai putus-putus). Sebelumnya terlihat sama dengan kartu terbuka.
- **Spanduk pergantian giliran** ("YOUR TURN" / giliran lawan), hilang sendiri dan tidak menghalangi ketukan.
- **Petunjuk pendek di HP** untuk Action Phase, Reposition, memilih penyerang, dan jendela Counter. Di Counter Step akibatnya
  ditulis dari sudut pandang pemain ("If nobody responds: your Character loses the Fight and Retreats").
- **Alasan singkat** saat mengetuk sesuatu yang tidak bisa dipakai (area yang salah, penyerang yang belum bisa menyerang).
- Teks baru tersedia dalam EN dan ID. `sim/` dibuat ulang dengan `site-sim.js` versi **o2.3**; `sim-host.js` →
  `sim/index.html?v=o2.3`; cache-buster `index.html` → `sim-host.js?v=7.32-sim3`. Versi situs tetap 7.32.

### v7.32 — Thumbnail WhatsApp untuk link binder & link deck (gambar pratinjau binder / deck) — 11 November 2026 *(`index.html`, `binders-ui.js`, berkas BARU `share-preview.js`, `404.html`, `tools/share-worker.js`; migrasi SQL baru `mhr_decklab_v732_share_previews.sql` dan panduan Worker di folder internal)*

Permintaan pemilik: saat link binder / link deck dibagikan di WhatsApp, thumbnail-nya harus pratinjau binder / deck itu,
bukan gambar umum situs. Keputusan pemilik: pakai **Cloudflare Worker** (dipasang pemilik sendiri), dan gambar pratinjau
deck **hanya untuk akun login** (guest tetap dapat judul & deskripsi deck yang benar, dengan gambar umum).

- **Kenapa perlu Worker:** crawler WhatsApp tidak menjalankan JavaScript dan tidak melihat bagian `#…` dari URL, jadi
  link lama `/#binder/<kode>` dan `/#d=<kode>` selalu dibaca sebagai halaman depan (`og-image.jpg`).
- **Link baru:** `https://mhrdecklab.com/b/<kode binder>` dan `https://mhrdecklab.com/d/<kode deck>` (akun login:
  `…/d/<kode deck>?i=<id>`). Worker `tools/share-worker.js` (rute `mhrdecklab.com/b/*` dan `mhrdecklab.com/d/*`)
  membalas HTML kecil berisi `og:title`, `og:description`, `og:image` yang sesuai, lalu langsung mengalihkan pengunjung
  ke link hash lama, jadi situs membukanya persis seperti dulu. Binder privat / disembunyikan / tidak ada → judul umum
  + `og-image.jpg`. Jalur lain tidak lewat Worker.
- **Aman sebelum Worker dipasang:** situs memeriksa `GET /b/__ping` (Worker membalas `{"mhr":"share"}`); selama belum
  ada jawaban itu, semua tombol tetap membagikan link hash lama. `404.html` baru juga mengalihkan `/b/<kode>` →
  `/#binder/<kode>` dan `/d/<kode>` → `/#d=<kode>` kalau Worker suatu saat dimatikan. Link lama tetap berfungsi selamanya.
- **Gambar pratinjau (1200×630 JPEG, ≤ 380 KB)** digambar di browser (canvas, gaya template konten sosmed) lalu diunggah
  ke bucket Storage publik **`share-previews`**:
  - **binder** `binder/<share_code>.jpg` — oleh pemilik saat membuka 🔗 Share (link aktif) atau menyalakan link; diperbarui
    otomatis ±8 detik sesudah binder yang sudah punya gambar disimpan lagi; dihapus saat link dimatikan. Isi: logo, jenis
    binder, nama, pemilik, jumlah kartu (tanpa yang terjual), halaman, lokasi, dan halaman binder pertama yang berisi kartu
    (3×3, harga untuk For sale / trade bila harga ditampilkan, kartu terjual abu-abu + SOLD).
  - **deck** `deck/<id>.jpg` — oleh akun login saat "Copy deck link" (id dari tabel baru `deck_shares` lewat RPC
    `mhr_deck_share_make`, satu id per akun per kode deck; deck yang sama tidak diunggah ulang). Isi: nama deck, jumlah
    kartu, pemilik, jumlah per warna, kurva Level, dan 8 kartu kunci (jumlah terbanyak lalu Level tertinggi) dengan ×N.
  - Tombol "Copy deck link" menampilkan "⏳ Preparing link…" selama pembuatan id + unggah (maks. ±7 detik, sisanya lanjut
    di latar belakang). Salin memakai `ClipboardItem` berisi Promise supaya tetap jalan di Safari/iPhone.
- **Kode deck tetap utuh di dalam link baru**, jadi Import from text, Events (decklist), Tournament admin, dan pembaca
  link lain tetap menemukan `1.xxx.yyy` di dalamnya (dicek dengan `cariKodeDeckDibagikan`).
- **Supabase** (`mhr_decklab_v732_share_previews.sql`): tabel `deck_shares` (RLS: pemilik membaca miliknya; tulis hanya
  lewat RPC, maks. 200 link baru per akun per hari), RPC `mhr_deck_share_make` (authenticated) dan `mhr_deck_share_get`
  (anon, dibaca Worker), bucket `share-previews` (publik, JPEG, maks. 400 KB), fungsi `mhr_share_preview_owner` +
  4 kebijakan Storage: hanya pemilik binder / pemilik baris `deck_shares` yang boleh menulis berkasnya. GRANT eksplisit.
  Worker memakai anon key yang sama dengan `auth.js`. Sebelum migrasi dijalankan, akun login mendapat link `/d/<kode>`
  seperti guest.
- Versi situs 7.32 (`index.html`: header, `meta version`, footer, `binders-ui.js?v=7.32`, `share-preview.js?v=7.32`).
  Battle Sim (`sim/`) tidak diubah; perubahan pilihan "Your deck" diserahkan ke sesi simulator lewat brief terpisah.
- Dicek: situs di salinan lokal dengan Supabase tiruan (Playwright) 23/23 lulus — tanpa Worker link tetap format lama;
  guest `/d/<kode>` tanpa unggah; login `/d/<kode>?i=<id>` + satu unggahan JPEG; migrasi belum jalan → `/d/<kode>`;
  binder `/b/<kode>`, unggah sekali, tidak unggah ulang bila tidak berubah, dihapus saat link dimatikan; `404.html`
  mengalihkan; tanpa error JS. Worker di Node dengan Supabase tiruan 14/14 (judul di-escape, gambar ber-`?v=`, id milik kode
  lain tidak dipakai, kode rusak → beranda, jalur lain diteruskan). SQL dijalankan dua kali di PostgreSQL lokal dengan
  skema auth/storage tiruan: akun lain tidak bisa menulis gambar binder/deck orang lain, anon hanya bisa `mhr_deck_share_get`.

### v7.31 — Weekly Rush LGS: jadwal disimpan di Supabase + admin bisa menambah / mengubah / menghapus dari situs — 10 November 2026 *(`index.html`, berkas BARU `lgs-admin.js`, migrasi SQL baru `mhr_decklab_v731_lgs_stores.sql` di folder internal)*

Permintaan pemilik: jadwal baru bisa dimasukkan sendiri dari menu Weekly Rush LGS, hanya oleh admin. Keputusan pemilik:
admin bisa **menambah, mengubah, dan menghapus**; **semua toko dipindahkan ke Supabase**, `data.js` jadi cadangan.

- **Tabel baru `lgs_stores`** (satu baris = satu toko; kolom sama dengan field `data.js`: `nm`, `kota`, `tz`, `map`, `ig`,
  `hp`, `wa`, `jd`, plus `sort` untuk urutan tampil). RLS: semua orang membaca, hanya akun di `admin_users` menulis.
  SQL sekaligus mengimpor 34 toko dari `data.js` (hanya bila tabel masih kosong). **Dijalankan pemilik di Supabase.**
- **`lgs-admin.js`** (dimuat sesudah `data.js`): mengambil jadwal dari Supabase dan mengganti isi `window.LGS` di tempat,
  jadi halaman Weekly Rush LGS, panel "Weekly Rush today" di Home, dan angka jumlah toko ikut memakai data terbaru.
  Salinan terakhir disimpan di browser supaya halaman tidak berkedip dari data lama ke data baru.
  **Kalau Supabase tidak bisa dihubungi atau tabel belum dibuat/kosong, situs tetap memakai `data.js`** seperti sebelumnya.
- **Untuk admin** di halaman `#lgs`: bilah "ADMIN" dengan tombol **＋ Add store**, dan tombol **✎ Edit** di tiap toko.
  Formulir: nama toko, kota (saran dari kota yang sudah ada; zona waktu ikut terisi), zona waktu, link Google Maps,
  Instagram, nomor WhatsApp toko, link grup WhatsApp, dan daftar jadwal (hari, jam, catatan opsional; bisa lebih dari
  satu). **Delete store** harus diklik dua kali. Perubahan langsung tampil untuk semua pengunjung, tanpa push.
  Pengunjung dan akun bukan admin tidak melihat bilah maupun tombol itu.
- Toko baru di kota yang sudah ada ditaruh sesudah toko terakhir kota itu; kota baru ditaruh paling akhir.
- Tanggal "last updated" di bawah jadwal sekarang diambil dari perubahan terakhir di database.
- Keamanan isian: teks dibersihkan dari `< > " \``, link wajib `https://`, Instagram hanya username, nomor hanya angka;
  batas yang sama dipasang sebagai CHECK di tabel dan diperiksa lagi saat data ditampilkan.
- `data.js` tidak diubah. Jadwal di `data.js` sekarang hanya **cadangan** (keadaan 10 November 2026) — lihat
  § Cara mengubah jadwal Weekly Rush LGS. Versi situs 7.31 (`index.html`: header, `meta version`, footer, `lgs-admin.js?v=7.31`).
- Dicek di salinan lokal dengan Supabase tiruan (Playwright, desktop 1366 px & HP): 50/50 lulus — tabel belum ada →
  cadangan `data.js` + keterangan untuk admin; tamu & akun biasa melihat data Supabase tanpa kontrol admin; admin
  menambah / mengubah / menghapus (validasi, urutan kota, tombol Edit tetap cocok saat difilter per kota), tanpa error JS.

### Data — Jadwal Weekly Rush LGS: Littleroot Town (Jakarta) ditambahkan — 10 November 2026 *(`data.js`, `index.html`, `sim/index.html`)*

- Toko baru **Littleroot Town** (Jakarta, WIB — Jl. Kemuning No.33A, Jatipulo, Jakarta Barat): **Selasa 19:00 - Close**
  (`jd:[ {h:2, w:'19:00 - Close'} ]`), Instagram `littleroottown.id`, peta https://share.google/C5ByTWR35QvLQHcBM — permintaan pemilik.
  Kota dibaca dari alamat pada tautan tersebut; ditaruh di grup Jakarta sesudah Ogre Kelapa Gading.
- `LGS_UPDATE` → 10 November 2026; cache-buster `index.html` → `data.js?v=7.02-lgs1110` (`sim/index.html` dibuat ulang
  supaya memakai `?v=` yang sama; isi simulator tidak berubah).

### v7.30 — Navigasi dikelompokkan: 11 tab → 6 (Cards / Decks / Community jadi sub-menu) — 10 November 2026 *(`index.html`)*

Permintaan pemilik: tab di atas terlalu banyak; pengguna baru bingung harus mulai dari mana, dan di HP sebagian tab
(Events, Weekly Rush LGS, Guide) baru terlihat setelah bar bawah digeser. Struktur disetujui pemilik lewat draf simulasi.
- **Tab sekarang:** My Lab ▾ · Home · **Cards ▾** (All Cards, Sets) · **Decks ▾** (Deck Builder, User Decks, Tournament
  Decks) · **Community ▾** (News, Events, Weekly Rush LGS) · Guide ▾. My Lab tetap paling kiri (keputusan pemilik v7.17).
- Sub-menu baru memakai tampilan `.lab-menu` yang sama dengan My Lab / Guide: judul + keterangan satu baris per item,
  hover di desktop, klik/Enter, panah atas/bawah, Esc; di HP tampil sebagai panel di atas bar bawah (satu kolom).
  Hanya satu sub-menu terbuka sekaligus (membuka My Lab / Guide menutup menu grup dan sebaliknya).
- **Tab grup menyala** (`data-on="true"`) saat halaman aktif ada di dalam grupnya, mis. di Deck Builder → tab Decks.
- **Tidak ada hash / halaman yang berubah:** tombol tab lama tetap ada di DOM dengan atribut `data-grouped`
  (disembunyikan CSS), jadi `setPage()`, penghitung (`#navCard`, `#navDeck`, …), statistik `usage.js` dan semua link
  lama (`#cards`, `#build`, `#lgs`, `#berita`, …) bekerja seperti sebelumnya. Angka penghitung di tab tidak lagi tampil.
- Kode: markup tombol `data-group` + tiga `<div class="lab-menu grp-menu">`; CSS blok "v7.30 — NAV GROUPS"; JS blok
  "v7.30 — NAV GROUPS" (membungkus `setPage` untuk menandai tab grup; `window.closeNavGroups()`).
- **Battle Sim (v7.29) tetap tab sendiri** (keputusan pemilik), dipindah ke antara Decks dan Community; tetap hanya terlihat
  oleh admin selama masa uji (`refreshSimNav()` di `sim-host.js` tidak berubah). Admin melihat 7 tab, pengunjung lain 6.
- Catatan nomor versi: dikerjakan sebagai v7.29 bersamaan dengan Battle Sim (v7.29) di sesi lain; saat digabung dinomori
  ulang jadi **v7.30**.
- **Untuk menambah halaman ke grup:** beri tombol tab lamanya `data-grouped` dan tambah satu `<button data-go="<halaman>">`
  di menu grupnya. Tidak ada perubahan database / Supabase / `sw.js`. Versi 7.30 (komentar, meta, footer).
- Dicek: Playwright desktop 1366 px & HP 390 / 360 / 320 px — 6 tab terlihat, ketiga menu terbuka dan membuka halaman yang
  benar (hash tetap), tab grup menyala, keyboard (panah, Esc), My Lab & Guide tetap jalan dan saling menutup, link
  langsung `#lgs` / `#build` / `#faq/F-23`, tanpa error JS, tanpa scroll horizontal halaman.

### v7.29 — Battle Sim O2 (uji tertutup, khusus admin): main online, offline, hasil & replay, lapor bug — 10 November 2026 *(`index.html`, berkas BARU `sim-host.js`, folder BARU `sim/`, migrasi SQL `o2-battle-sim.sql` di folder `mhr-simulator\online\sql`)*

Tahap O2 simulator (riwayat simulator #63). Keputusan pemilik 10 Nov 2026: kode simulator ditaruh di repo ini (folder
`sim/`), dan selama masa uji **hanya akun admin** (`admin_users`) yang melihat menu dan bisa bermain. Pengunjung lain
tidak melihat perubahan apa pun.

- **Menu Battle Sim** (`#sim`) di antara Tournament Decks dan Events, tersembunyi kecuali untuk admin. Non-admin yang
  membuka `#sim` hanya melihat keterangan "closed testing"; simulator tidak dimuat.
- **`sim/`** — salinan simulator (`index.html` + 14 skrip, versi `o2.1`) yang dimuat lewat iframe. Data kartu dan gambar
  dibaca dari situs (`../cards.js`, `../data.js`, `../images/`), jadi tidak ada data kartu ganda. Halaman `sim/` diberi
  `noindex`. **Jangan diedit tangan**: dibuat ulang dengan `node online/site-sim.js <folder repo ini> <versi>` dari folder
  `mhr-simulator`.
- **`sim-host.js`** — penghubung situs ↔ simulator: sesi login, Deck Saya dari akun, deck turnamen, link undangan
  `#sim/room/KODE`, layar penuh saat bermain di HP, dan kartu admin **Battle Sim reports** di My Lab (daftar laporan,
  ubah status, salin log).
- **Main online**: room pribadi dengan kode/link undangan, lewat server uji Cloudflare Worker
  `mhr-battle-sim-test` (wasit di server; kartu tersembunyi lawan tidak pernah dikirim ke browser). Mode offline
  (lawan bot, latihan, sandbox) tetap ada di halaman yang sama. "Find a match" belum aktif.
- **Supabase** — dua tabel baru, dibuat dengan `o2-battle-sim.sql` (dijalankan pemilik di SQL Editor): `sim_matches`
  (hasil + log pertandingan online; hanya server yang menulis, pemain membaca pertandingannya sendiri) dan `sim_feedback`
  (laporan bug & feedback; akun login mengirim, maks. 5 per menit; hanya admin membaca). RLS aktif di keduanya.
- Versi situs 7.29 (`index.html`: header, `meta version`, footer, `sim-host.js?v=7.29`). `cards.js`, `data.js`, `sw.js`,
  dan `api/v1/` tidak berubah.
- Dicek di salinan lokal (Supabase tiruan + server lokal): uji situs 19/19 lulus (menu khusus admin, link undangan,
  Deck Saya, layar penuh HP, kartu laporan), uji layar online 26/26, 100 pertandingan penuh lewat server tanpa kebocoran
  kartu tersembunyi, dan seluruh uji layar simulator lama tetap lulus.

### Deploy — Terbitkan ulang perbaikan SP01-065 — 10 November 2026 *(`README.md`)*

Commit `fe369b4` (7 Nov, perbaikan teks Inggris SP01-065 di bawah) sudah ter-push, tetapi langkah *Deploy to GitHub Pages*
pada workflow "pages build and deployment" gagal ("Timeout reached, aborting!"; build Jekyll sendiri sukses), sehingga
mhrdecklab.com masih menayangkan versi 6 November (`bce92a0`). Entri ini hanya catatan; push-nya memicu deploy baru.
Tidak ada perubahan kode atau data lain.

### Data — Teks Inggris SP01-065 「Echo of Fate」Spider-Man diperbaiki — 7 November 2026 *(`cards.js`, `index.html`)*

Temuan saat pengerjaan simulator Tahap 4 (pertanyaan K-36): `e_en` SP01-065 berisi salinan teks Inggris SP01-064
「Dual Destiny」Scarlet Spider (ACTI swap + AIR STRIKE, TRIG awal giliran lawan swap + BLOCK). Pemilik mengecek kartu fisik:
teks cetak SP01-065 sama persis dengan EB01-014 (cetak ulang bernama sama); gambar `images/en/SP01-065.jpg` dan
`images/en/EB01-014.jpg` juga menunjukkan teks yang sama. Perbaikan disetujui pemilik.
- **Sesudah** — EN: `e_en` SP01-065 = `e_en` EB01-014 (UNIQUE; TRIG【FIELD】 saat dipasang → 1 karakter 【Web】 dari RETREAT/VOID
  ke HAND; ACTI【HAND】 bila punya Weakness → prune 5 karakter 【Web】 di RETREAT, tempatkan kartu ini ke BATTLE, retreat 1
  karakter lawan). Teks Indonesia SP01-065 sudah benar sejak awal, tidak diubah.
- Cache-buster `index.html` → `cards.js?v=7.28-sp065`. Tanpa gambar baru (`sw.js` tetap), tanpa perubahan `api/v1/`
  (API hanya memuat teks Indonesia).
- Dicek: `node --check cards.js`; selain `e_en` SP01-065 tidak ada bagian lain yang berubah.

### v7.28 — Text Differences TD-11: BP01-054 Ultron-Spawn Rebuild — 6 November 2026 *(`rules-faq.js`, `index.html`, `errata/TD-11.html`)*

Keputusan pemilik (6 Nov 2026, dari pengerjaan simulator BP01): teks Inggris BP01-054 「Ultron-Spawn Rebuild」Ultron menulis
"…characters with Lv4 or above and 【Ultron】 in their **features**", padahal tidak ada kartu dengan fitur 【Ultron】 (kartu
Ultron berfitur 【Machine】). Yang dimaksud adalah **nama** Ultron, sama dengan teks Indonesia ("bernama [Ultron]") dan kartu
Ultron BP01 lain (BP01-014, -037, -043). Tanpa perubahan database / Supabase; teks kartu di `cards.js` tetap sesuai sumber resmi.

- **Errata & Text Differences**: poin baru **TD-11** di Part 2. Karena teks Inggris tidak bisa diterapkan apa adanya, poin
  ini menyebut terang-terangan bahwa ini pengecualian dari aturan umum "ikuti teks Inggris" (F-41), dan ditandai sebagai
  bacaan MHR Deck Lab, bukan erratum resmi.
- **Halaman statis** `errata/TD-11.html` dibuat dengan `node tools/generate_faq_pages.js` (112 halaman, 1 baru); preview
  WhatsApp untuk link Copy link TD-11 langsung berfungsi setelah push.
- Versi situs 7.28 (`index.html`: header, `meta version`, footer, `rules-faq.js?v=7.28`).

### v7.27 — Preview WhatsApp per poin Rules FAQ & Errata — 5 November 2026 *(`rules-faq.js`, `index.html`, `faq/`, `errata/`, `og-faq.jpg`, `og-errata.jpg`, `tools/generate_faq_pages.js`)*

Masukan komunitas lewat pemilik: link "Copy link" di Rules FAQ (mis. `https://mhrdecklab.com/#faq/F-01`) saat dibagikan di
WhatsApp hanya menampilkan preview umum situs (logo). Penyebab: crawler preview tidak menjalankan JavaScript dan tidak mengirim
bagian `#...` ke server, jadi selalu membaca `index.html`. Tanpa perubahan database / Supabase.

- **Halaman statis per poin** (pola yang sama dengan `cards/<NO>.html` dan `news/`), folder rata:
  - `faq/F-01.html` … `faq/F-44.html` — Rules FAQ bahasa Inggris → redirect ke `#faq/en/F-xx`;
  - `faq/F-01-id.html` … — Rules FAQ Bahasa Indonesia → `#faq/id/F-xx`;
  - `errata/E-01.html` … `errata/TD-10.html` — Errata & Text Differences → `#errata/<ID>`.
  Isinya: `og:title` = nomor + pertanyaan (mis. "F-01 · What are the deck building rules?"), `og:description` = cuplikan
  jawaban (±200 karakter), `og:image` = banner baru **`og-faq.jpg`** / **`og-errata.jpg`** (1200×630). Badan halaman memuat
  pertanyaan + jawaban lengkap (untuk Google / tanpa JavaScript), lalu langsung redirect ke poin itu di aplikasi.
  Total 111 halaman (44 EN + 44 ID + 23 errata). Poin di `HIDDEN` tidak dibuatkan halaman.
- **Copy link** (`rules-faq.js` → `linkFor`) di `mhrdecklab.com` kini menyalin alamat halaman statis itu (bahasa FAQ ikut:
  `-id` untuk Bahasa Indonesia). Di luar domain itu (uji lokal) tetap memakai link `#faq/...`. Link lama `#faq/...` tetap jalan.
- **`tools/generate_faq_pages.js`** membaca `RF_DATA`, `RF_FAQ_ID`, `HIDDEN` langsung dari `rules-faq.js`, menulis halaman
  (CRLF, hanya kalau isinya berubah) dan menghapus halaman poin yang sudah tidak ada. **Wajib dijalankan ulang setiap
  `rules-faq.js` berubah:** `node tools/generate_faq_pages.js` (sesi Claude yang mengubah FAQ/Errata menjalankannya dan ikut
  mengirim `faq/` & `errata/`). Kalau poin baru belum dibuatkan halamannya, Copy link poin itu akan 404.
- **Opsional — otomatis lewat GitHub Actions:** berkas workflow `faq-pages.yml` (disimpan di folder internal
  `mhr-deck-lab-internal\Rules FAQ & Errata\`, tidak bisa ditulis Claude ke folder `.github`) bisa disalin pemilik ke
  `.github/workflows/`. Workflow itu menjalankan generator setiap push yang mengubah `rules-faq.js` lalu commit `faq/` &
  `errata/`; seperti workflow Berita, setelah ia membuat commit lakukan "Pull origin" dulu di GitHub Desktop.
- Catatan: WhatsApp menyimpan preview per alamat. Link `#faq/...` yang sudah pernah dibagikan tetap menampilkan logo; link baru
  dari Copy link (setelah versi ini online) yang menampilkan pertanyaan.
- Cache-buster `index.html` → `rules-faq.js?v=7.27`.

### Data — Errata E-14 (SP01-061 Mr. Negative): ruling "flip" mengikuti teks Inggris — 3 November 2026 *(`rules-faq.js`, `index.html`)*

- Poin **E-14** ditambah bagian ruling: teks Inggris "you flip all your cards in BASE" = **semua** kartu di BASE dibalik (karakter dibuat
  tertutup lebih dulu, lalu kartu tertutup dibuat terbuka, CR 301.2.a.2), bukan hanya "menjadi terbuka" seperti terbaca di teks Indonesia.
  Dikonfirmasi Head Judge (keterangan pemilik). Contoh 2 karakter + 2 kartu tertutup, dampak ke kartu terpasang (CR 301.25.l), tautan ke F-11.
- Teks kartu di `cards.js` tidak diubah. Cache-buster `index.html` → `rules-faq.js?v=7.26-faq1103c` (lalu `…faq1103d` saat contoh kasus F-13 dihapus).

### Data — Rules FAQ: daftar istilah (ID) diperjelas + contoh kasus F-11, F-13, F-23 — 3 November 2026 *(`rules-faq.js`, `index.html`)*

Permintaan pemilik (revisi isi FAQ, EN & ID; nomor poin tidak berubah):
- **"📖 Istilah yang dipakai" (versi ID) ditulis ulang**: satu istilah per poin dengan penjelasan lengkap. Poin lama "tukar (swap), Weakness — area
  BATTLE yang kosong" (dua istilah tergabung dan terbaca seolah sama) dipisah: **Tukar (swap)** = menukar posisi 2 kartu beserta keadaan &
  kartu terpasangnya (CR 301.18); **Weakness** = area BATTLE yang kosong, menyerangnya memberi 1 Rush Point ke Timeline (CR 301.20, 303.2.a.4.3.3.2).
  Istilah baru: Membalik (flip), Area permainan (termasuk BASE maks. 6 & Timeline); CALL/menempatkan/kartu tertutup/kartu terpasang/retreat/buang/Prune
  diperjelas dengan contoh dan rujukan ke F-11, F-36, F-37, F-39.
- **F-11**: ditambah aturan bahwa kartu tertutup **hanya** bisa dibalik oleh efek (membalik tanpa efek tidak legal, CR 301.22.a–c) dan contoh
  SP01-061 「Spider-Archenemy」 Mr. Negative: "flip all your cards in BASE" = karakter di BASE dibuat tertutup lebih dulu, lalu kartu tertutup dibuat
  terbuka (CR 301.2.a.2; ruling mengikuti teks Inggris, dikonfirmasi Head Judge). Kartu yang dibalik tidak "masuk ke FIELD", tetap boleh
  BATTLE-BASE MOVE; TRIG Mr. Negative sendiri tetap terpicu.
- **F-13**: ditambah poin "kartu terpasang juga dihitung" untuk UNIQUE (CR 305.6.a + 301.25.k): kartu yang akan melanggar UNIQUE tidak bisa
  dipasang, dipanggil, atau ditempatkan. (Contoh kasus SP01-021 / SP01-033 sempat ditambahkan lalu dihapus atas permintaan pemilik.)
- **F-23**: ditambah contoh urutan Counter Step 8 langkah (A menyerang → B pass → A counter → B counter → A counter → B pass → A pass → hasil
  pertarungan), plus catatan COUNTER CALL hanya sekali per Battle Phase (tautan ke F-24).
- Cache-buster `index.html` → `rules-faq.js?v=7.26-faq1103b` (huruf `b`: contoh Mr. Negative dilengkapi di hari yang sama). Versi Inggris tetap acuan; versi ID diterjemahkan dengan istilah yang sama.

### Data — Jadwal Weekly Rush LGS: Meja Main Boardgame (Tangerang Selatan) ditambahkan — 3 November 2026 *(`data.js`, `index.html`)*

- Toko baru **Meja Main Boardgame** (Tangerang Selatan, WIB — Jl. Merpati No.54B, Sawah Lama, Ciputat, Bintaro): **Jumat 19:00 - Close**
  (`jd:[ {h:5, w:'19:00 - Close'} ]`), Instagram `mejamain`, peta https://maps.app.goo.gl/fKxucStFi9jiacvc6?g_st=ic — permintaan pemilik.
  Kota dibaca dari alamat Google Maps tautan tersebut; ditaruh di grup Tangerang Selatan sesudah Draagoons Hobby Shop.
- `LGS_UPDATE` → 3 November 2026; cache-buster `index.html` → `data.js?v=7.02-lgs1103`.

### Data — Errata & Text Differences: TD-04 (BP01-035 Hulk Buster) dihapus permanen — 3 November 2026 *(`rules-faq.js`, `index.html`)*

Hasil konfirmasi ulang pemilik: **BATTLE Move** adalah perpindahan antar area BATTLE (FRONT, WING, BACK — CR 301.23),
bukan BATTLE-BASE MOVE (CR 301.24). Teks BP01-035 「MK44-The Commander」 Hulk Buster ("that character may take BATTLE
Move once") sudah benar, jadi poin TD-04 bukan perbedaan teks dan dihapus.
- `rules-faq.js`: entri TD-04 dihapus dari `RF_DATA`; `HIDDEN` kembali kosong. Nomor **TD-04 tidak dipakai ulang**
  (dicatat di komentar), TD-05 dst. tidak berubah. Link lama `#errata/TD-04` tetap aman (membuka halaman Errata).
- Cache-buster `index.html` → `rules-faq.js?v=7.24-td04b`.
- Teks kartu di `cards.js` (EN & ID) tidak diubah.

### v7.26 — Rules FAQ versi Bahasa Indonesia (pilihan English / Bahasa Indonesia) — 3 November 2026 *(`index.html`, `rules-faq.js`)*

Permintaan pemilik: versi Bahasa Indonesia untuk Rules FAQ (permintaan terbanyak pengguna Indonesia), dicek teliti supaya
tidak ada beda arti. Tanpa perubahan database / Supabase.
- **Terjemahan 44 poin** (F-01…F-44, nomor & urutan sama dengan versi Inggris) di draf internal
  `mhr-deck-lab-internal/Rules FAQ & Errata/03 - Rules FAQ (ID).md`; hasil pengecekan EN↔ID per poin di
  `04 - Review terjemahan Rules FAQ (EN-ID).md`. Istilah mengikuti teks kartu Indonesia resmi (dipanggil, ditempatkan,
  kartu tertutup, terpasang, buang, tarik, Prune, RETREAT…); nama area/fase/kemampuan tetap bahasa Inggris seperti di
  kartu. Halaman menyebut bahwa **versi bahasa Inggris tetap menjadi acuan** bila ada beda arti. Versi ID punya daftar
  "📖 Istilah yang dipakai" (bisa dibuka-tutup).
- **Tombol bahasa** English / Bahasa Indonesia di atas FAQ; pilihan disimpan per pengunjung (`localStorage`
  `mhr-faq-lang`, aman bila storage diblokir). Ganti bahasa mempertahankan jawaban yang sedang terbuka.
- **Link:** `#faq/id`, `#faq/id/F-23`, `#faq/en/F-23`; **Copy link selalu menyertakan bahasa** (penerima melihat bahasa
  yang sama dengan pengirim). Link lama `#faq/F-23` tetap jalan (memakai bahasa pilihan terakhir, default English).
  Label tombol, pencarian, "Sumber", "Salin link" ikut bahasa yang dipilih; pencarian punya indeks per bahasa.
- Pengaman: kalau nomor/urutan poin versi ID tidak sama dengan versi Inggris, versi ID otomatis dimatikan (peringatan
  di console) supaya tidak ada jawaban yang tertukar.
- Halaman Errata & Text Differences dan Official Rules tetap bahasa Inggris. Sub-menu Guide: keterangan Rules FAQ jadi
  "Common rules questions · English & Indonesian". CSS `.rf-lang`, `.rf-gloss`.
- `rules-faq.js?v=7.26`; versi 7.26 (komentar, meta, footer).
- Dicek: Playwright (21 tes) — default English, ganti ke ID (hash `#faq/id`, 44 poin, istilah, label "Sumber"/"Salin link"),
  jawaban terbuka tetap terbuka, Copy link `#faq/id/F-23` & `#faq/en/F-31`, pencarian "kartu tertutup", pilihan bahasa
  diingat setelah pindah halaman, `#faq/id/F-44` & link lama `#faq/F-02`, Errata tetap 23 poin, chip kartu membuka popup,
  HP 390 px tanpa scroll horizontal, tanpa error JS.

### Data — Errata & Text Differences: TD-04 (BP01-035 Hulk Buster) disembunyikan sementara — 2 November 2026 *(`rules-faq.js`, `index.html`)*

Permintaan pemilik: poin **TD-04** (BP01-035 「MK44-The Commander」 Hulk Buster — tercetak "BATTLE Move", menurut Head
Judge maksudnya BATTLE-BASE MOVE) disembunyikan dulu karena pemilik sedang melakukan konfirmasi ulang.
- `rules-faq.js`: daftar baru `HIDDEN = ['TD-04']` di awal renderer. Isi poin tetap tersimpan di `RF_DATA`; poin yang
  ada di daftar ini tidak digambar dan nomornya tidak dikenali, jadi link lama `#errata/TD-04` cukup membuka halaman
  Errata tanpa menyorot apa pun. Untuk menampilkan lagi: hapus `'TD-04'` dari `HIDDEN`. Nomor poin lain tidak berubah.
- Cache-buster `index.html` → `rules-faq.js?v=7.24-td04`.
- Dicek: halaman Errata tampil 23 poin tanpa TD-04, `#errata/TD-04` membuka halaman Errata tanpa error, TD-03/TD-05
  tetap tampil.

### Data — Errata V.1 BP01-043 「Reinstall」 Vision dilengkapi (teks Indonesia + gambar ID) — 2 November 2026 *(`cards.js`, `index.html`, `sw.js`, `images/BP01-043.jpg`, `api/v1/`)*

Temuan saat menyusun draf halaman **Errata & Text Differences**: teks Indonesia BP01-043 di situs baru memuat sebagian
errata V.1. Dicocokkan ke dokumen resmi **MHR ERRATA V.1** (kolom "Post Errata"), bagian akhirnya belum ada. Perbaikan
disetujui pemilik.
- **Sebelum** — ID: `...ambil 1 kartu dari atas deck lalu tempatkan 1 karakter Lv3 atau lebih rendah Anda.`
- **Sesudah** — ID: `...lalu tempatkan 1 karakter Lv3 atau lebih rendah Anda dengan Trait [Machine] dari HAND ke FIELD Anda.`
  (dokumen resmi menulis `Trait (Machine)`; situs memakai kurung siku seperti trait lain di `cards.js`). Teks Inggris
  sudah benar sejak awal, tidak diubah. `er` tetap `"V.1"`.
- **Gambar `images/BP01-043.jpg` ikut diperbaiki** (gambar hasil edit v6.13 juga berhenti di "…atau lebih rendah Anda."):
  teks efek lama dihapus (inpainting), lalu paragraf ditulis ulang dalam **5 baris** dengan font yang sama (Liberation
  Sans Bold, sedikit lebih kecil, jarak baris 18,6 px) supaya baris ke-5 tidak menabrak bar R/Power. Lencana TRIG/FIELD
  tidak disentuh. Hanya blok JPEG area teks (x 16–416, y 448–560) yang diganti (`jpegtran -drop`, tabel kuantisasi asli);
  piksel di luar area itu identik. Gambar Inggris tidak diubah.
- Cache-buster `index.html` → `cards.js?v=7.02-er1102`; `sw.js` `CACHE_VERSION` **v11 → v12** (gambar cache-first).
- `api/v1/` dibuat ulang (`node tools/generate_api.js`): hanya kolom `effect` BP01-043-SR yang berubah; `updated`
  2026-11-02, hash `76a1eabfd3853347`.
- Dicek: `node --check cards.js`; diff piksel gambar hanya di area teks; teks API sama dengan `cards.js`.

### v7.25 — Statistik pemakaian fitur anonim: guest vs login per fitur + kartu 📊 Usage (admin) — 2 November 2026 *(`index.html`, berkas BARU `usage.js`, `perf-ui.js`, `binders-ui.js`, migrasi SQL baru `mhr_decklab_v725_usage.sql` di folder internal)*

> Catatan nomor versi: fitur ini awalnya disiapkan sebagai v7.24 di sesi lain, bersamaan dengan Rules FAQ
> (v7.24). Saat digabung (stash bentrok di `index.html` & `README.md`) dinomori ulang jadi **v7.25**; konflik
> diselesaikan dengan memakai keduanya (`rules-faq.js?v=7.24` + `perf-ui.js?v=7.25`).

Permintaan pemilik: tahu berapa guest dan berapa user login yang memakai Deck Builder, My Decks, Binders, Collection dan
Performance. Keputusan pemilik: hitung **perangkat unik**, laporan di **kartu 📊 Usage My Lab (admin)**, simpan **180 hari**.
- **Cara kerja (`usage.js`)**: ID perangkat **anonim** (UUID acak di localStorage `mhr_dev`, tanpa cookie, tidak terhubung
  ke akun/email/IP). Tiap fitur dicatat **paling banyak sekali per hari per perangkat per status** (catatan "sudah dikirim
  hari ini" di `mhr_usage_sent`), dikirim satu paket ±3 detik kemudian / saat tab disembunyikan lewat RPC `mhr_track`.
  Status guest/login **ditentukan server** (`auth.uid()`). Browser dengan **Global Privacy Control / Do Not Track tidak
  dicatat**. Kalau migrasi belum jalan, pencatatan berhenti diam-diam (situs tidak terganggu).
- **Yang dicatat** (daftar sama di `usage.js` & `mhr_usage_features()`): buka halaman `page_<halaman>` (13 halaman, dari
  `setPage`), buka tab My Lab `tab_decks/coll/bind/perf` (`setDashTab`), Deck Builder `bld_add` (tambah kartu, `addCard`),
  `bld_full` (deck tepat 50 kartu), `bld_share` (Salin link / Salin tabel), `bld_export` (Decklist PDF teks/gambar, Unduh
  HD / PNG), `mydecks_sync` (deck tersimpan ke akun), `coll_edit` (`collSetQty`), `binder_edit` (simpan binder),
  `perf_log` (match/ronde tersimpan), `perf_run` (run tersimpan). Isi deck/kartu **tidak** dikirim.
- **Supabase** (`mhr_decklab_v725_usage.sql`): tabel `usage_daily (day, feature, role guest|user, device)` dengan PK
  gabungan (kirim ulang tidak dobel), RLS aktif **tanpa policy** + semua hak dicabut (tidak bisa dibaca/ditulis langsung);
  `mhr_track` (anon & authenticated; fitur di luar daftar diabaikan, maks 40 per panggilan, rem 300.000 baris/hari,
  bersih otomatis > 180 hari ±2% panggilan); `mhr_usage_report(hari)` **khusus admin** (`mhr_is_admin()`): perangkat unik
  per fitur guest/login (hari ini, 7 hari, 30 hari), total seluruh situs, dan perangkat per hari.
- **Kartu 📊 Usage** di bawah tab My Lab (hanya akun admin, `<details>` dimuat saat dibuka): tabel per kelompok (Deck
  Builder, My Decks, Card Collection, Binders, Performance, halaman lain) + grafik perangkat per hari (guest kuning, login biru).
- **Batasan**: dihitung per browser/perangkat, bukan per orang (HP + laptop = 2; incognito / data browser dihapus =
  perangkat baru). Data baru terkumpul sejak migrasi dijalankan; hari = tanggal UTC server.
- `usage.js?v=7.25` (sesudah `auth.js`), `binders-ui.js?v=7.25`, `perf-ui.js?v=7.25`; versi 7.25 (komentar, meta, footer).
- Dicek: tes SQL di PostgreSQL 16 lokal (guest/user dari `auth.uid()`, fitur asing diabaikan, duplikat tidak dobel, anon
  tidak bisa membaca tabel/laporan, non-admin `NOT_ALLOWED`, > 40 fitur ditolak, jendela 1/7/30 hari & baris 200 hari lalu
  tidak dihitung, migrasi bisa dijalankan dua kali) + Playwright 17 tes (guest: page_build/bld_add sekali, UUID tersimpan,
  bld_full saat 50 kartu, bld_share, tidak dikirim ulang setelah reload, page_lgs; GPC = tidak ada pengiriman & tidak ada
  ID; tanpa migrasi = satu panggilan gagal lalu berhenti tanpa error; admin: tab_* tercatat, kartu Usage tampil & angka
  sesuai, non-admin kartu tersembunyi). Satu error `clipboard.writeText` di tes berasal dari tombol Salin tabel yang memang
  butuh HTTPS (bukan perubahan ini).

### v7.24 — Guide jadi sub-menu + halaman baru Rules FAQ & Errata & Text Differences — 2 November 2026 *(`index.html`, `rules-faq.js` baru)*

Permintaan pemilik: FAQ ruling untuk pemain baru (pertanyaan yang berulang di grup komunitas) dan halaman khusus errata &
perbedaan teks. Isi disusun sebagai draf dulu dan disetujui pemilik **per poin** (2 Nov 2026); draf ada di folder
internal `mhr-deck-lab-internal/Rules FAQ & Errata/`. Tanpa perubahan database / Supabase.
- **Tab Guide → sub-menu** seperti My Lab (blok JS "GUIDE MENU", memakai kelas `.lab-menu` yang sama): **Site Guide ·
  Rules FAQ · Errata & Text Differences · Official Rules 1.03**. Hover di desktop, klik/keyboard (panah, Esc), HP 2×2
  di atas bar navigasi bawah. Membuka sub-menu Guide menutup sub-menu My Lab dan sebaliknya. Sub-tab di halaman Guide
  (`#pdTabs`) ikut jadi 4.
- **Hash baru:** `#faq`, `#faq/F-23`, `#errata`, `#errata/E-04` / `#errata/TD-02`, `#rules` (Official Rules). `#panduan`
  tetap = Site Guide (link lama tetap jalan). Pindah sub-tab memperbarui hash (`replaceState`). Nomor poin yang tidak
  dikenal (mis. `#faq/F-99`) cukup membuka halaman FAQ.
- **Rules FAQ** (44 poin, F-01…F-44, 8 bagian): sumber hanya **CR 1.03** dan pernyataan **Head Judge of Marvel Hero Rush
  Indonesia** yang disetujui pemilik; keputusan pemilik khusus simulator tidak dimasukkan. Setiap jawaban berupa
  akordeon dengan baris **Source** dan tombol **🔗 Copy link** (menyalin `…/#faq/F-xx`, ada cadangan `prompt` kalau
  clipboard ditolak). Ada kotak pencarian (semua kata harus cocok; jawaban yang cocok otomatis terbuka), tombol Expand
  all / Collapse all, dan tombol lompat ke tiap bagian.
- **Errata & Text Differences** (24 poin): Errata V.1 (E-01…E-11, dokumen resmi MHR ERRATA V.1, teks Indonesia sebelum
  → sesudah), Errata V.2 (E-12…E-14, October 2026 — "V.2" label MHR Deck Lab; nomor versi naik setiap set baru), dan
  perbedaan teks tanpa errata resmi (TD-01…TD-10, termasuk SP01-005 Buster/Armor, SP01-043 Archenemy/Nemesis,
  SP01-018 Kraven, SP01-038 Boomerang). Tiap poin: gambar kecil kartu (klik = popup kartu; errata teks Indonesia
  memakai printing Indonesia, E-13 printing Inggris), tombol Copy link (`#errata/<no>`).
- Kode kartu di kedua halaman jadi chip `.nw-chip` (sama dengan artikel News): klik membuka popup kartu tanpa
  meninggalkan halaman, hover menampilkan pratinjau gambar (desktop).
- **`rules-faq.js`** (baru, `window.MHRRules`): data halaman (HTML siap tampil, dibuat dari draf yang disetujui) +
  renderer. Nomor poin dipakai sebagai link yang dibagikan — jangan diganti/diurutkan ulang; poin baru selalu nomor
  baru. Kalau berkas ini gagal dimuat, sub-tab FAQ/Errata jatuh ke Site Guide. `sw.js` tidak diubah (pola sama
  dengan `promo-popup.js`/`binders-ui.js`: berkas JS lokal network-first).
- CSS blok "v7.24 — GUIDE MENU … RULES FAQ & ERRATA". Versi 7.24 (komentar, meta, footer); `rules-faq.js?v=7.24`.
- Dicek: Playwright desktop 1280 & HP 390 (29 tes) — `#faq/F-23` membuka & menyorot F-23, 44 jawaban, pencarian &
  pesan kosong, Copy link menyalin URL yang benar, chip kartu membuka popup tanpa pindah halaman, `#errata/E-04`
  (24 poin, E-04 tersorot), link intro → `#faq/F-41`, sub-tab → `#rules`/`#panduan`, sub-menu Guide (klik, hover,
  digantikan sub-menu My Lab), `#faq/F-99` aman, halaman lain tetap jalan, HP tanpa scroll horizontal & sub-menu di
  dalam layar, tanpa error JS.

### v7.23 — Binders: pilih warna sampul tiap binder (default hitam) — 2 November 2026 *(`index.html`, `binders.js`, `binders-ui.js`, migrasi SQL baru `mhr_decklab_v723_binder_color.sql` di folder internal)*

Permintaan pemilik: pengguna bisa memilih warna tiap binder; kalau tidak memilih, warnanya **hitam**.
- **10 warna**: Black (default), Red, Orange, Yellow, Green, Teal, Blue, Purple, Pink, Grey — pilihan kotak warna di
  **＋ New binder** dan **⚙ Settings** binder. Warna dipakai di sampul rak binder, tag tipe di editor, ikon halaman
  publik `#binder/<kode>`, dan cahaya bawah gambar "Save pages as image" (binder hitam tetap memakai cahaya tipe
  binder seperti sebelumnya). **Tipe binder (My collection / For sale / Wishlist) tidak lagi menentukan warna**; label
  tipe tetap tampil di sampul. Binder hitam diberi garis tepi tipis supaya tetap terlihat di latar gelap.
- **Binder lama ikut jadi hitam** (default kolom) sampai pemiliknya memilih warna lain di Settings.
- **Supabase** (`mhr_decklab_v723_binder_color.sql`): kolom `binders.color text not null default 'black'` + check
  10 nilai; `mhr_binder_get` ikut mengembalikan `color` (isi lain sama dengan versi yang sedang dipakai). Tabel sudah
  punya GRANT & RLS pemilik dari v7.06, jadi tidak ada GRANT baru.
- **Sebelum migrasi dijalankan** `binders.js` otomatis jatuh ke kolom lama (`colorMissing`, error 42703 / PGRST204):
  binder tetap bisa dibuka, dibuat dan disimpan, semua tampil hitam, dan pilihan warna disembunyikan.
- Sekalian diperbaiki: tombol radio di form binder (Type, Start with) ikut `width:100%` dari `.bd-f input` sehingga
  tampil di tengah/melebar — sekarang lebar normal dan rata kiri.
- `binders.js?v=7.23`, `binders-ui.js?v=7.23`; versi 7.23 (komentar, meta, footer).
- Dicek: Playwright (18 tes) — binder tanpa warna tampil hitam, binder ungu tetap ungu, form New binder 10 warna dengan
  Black terpilih, buat binder merah → tersimpan `red` dan tag editor merah, Settings ganti ke teal → tersimpan & rak ikut
  teal, ikon halaman publik ikut warna; mode sebelum migrasi (rak tampil, tanpa pilihan warna, buat & simpan tetap jalan);
  HP 390 px tanpa scroll horizontal; tanpa error JS.

### v7.22 — Binders: Duplicate (salin kartu beserta semua isiannya ke kantong kosong lain) — 2 November 2026 *(`index.html`, `binders-ui.js`)*

Permintaan pemilik: kartu yang sudah ada di binder bisa di-copy / diduplikat ke kantong kosong lain di binder yang sama,
membawa semua keterangannya. Tanpa perubahan database / Supabase.
- **Cara pakai:** ✏️ Edit → ketuk kartu → tombol baru **⧉ Duplicate** (di sebelah Move ▶) → muncul bar biru
  "⧉ Copying <nama kartu>" dan semua kantong kosong ditandai ⧉. Ketuk kantong kosong mana pun untuk menaruh salinan —
  **boleh berkali-kali dan di halaman mana pun** (pindah halaman / ＋ Add page tetap bisa selama mode salin). Selesai
  dengan **✓ Done copying**, tombol **✓ Done** (keluar dari Edit), atau **Esc**. Mengetuk kantong yang sudah terisi tidak
  mengubah apa pun (status: "That pocket is taken — tap an empty pocket.").
- **Isi salinan = salinan penuh kantong asal**: kartu & versi, jumlah, harga + mata uang, nego, kondisi, catatan; untuk
  kartu foto (v7.10) juga nama, rarity, set dan **foto yang sama** (tidak mengunggah ulang, tidak menambah hitungan
  20 foto). Dua pengecualian: salinan mendapat **`sid` baru** (id kantong untuk riwayat penjualan `binder_sales`), dan
  salinan selalu mulai **belum terjual** (tanda SOLD tidak ikut, supaya tidak tercatat sebagai penjualan baru).
- **Foto yang dipakai bersama aman:** `removePhotos()` sekarang melewati berkas yang masih dipakai kantong lain di binder
  mana pun milik akun (`photoInUse()`), jadi menghapus salah satu salinan, menandai Sold, mengganti foto, atau menghapus
  binder tidak menghapus foto yang masih dipakai salinan lain. Foto baru benar-benar dihapus saat kantong terakhir yang
  memakainya hilang. Konfirmasi "Its photo is deleted for good" tidak muncul kalau fotonya masih dipakai kantong lain.
- CSS `.bd-copybar`, `.bp-paste`, `.bp-pasted` (blok "v7.22 — mode Duplicate"). `binders-ui.js?v=7.22`; versi 7.22
  (komentar, meta, footer).
- Dicek: Playwright desktop 1360 & HP 390 (34 tes): tombol Duplicate, bar & 6 kantong kosong bertanda, dua salinan
  tersimpan identik kecuali `sid`, `sid` unik, salinan kartu SOLD jadi belum terjual, kartu foto (harga SGD) ikut fotonya,
  hapus kantong asal → foto tetap, hapus salinan terakhir → foto terhapus, ＋ Add page lalu salin ke halaman 2, Esc / Done
  mengakhiri mode, tanpa scroll horizontal, tanpa error JS.

### v7.21 — Performance: cara game berakhir tinggal 4 sesuai official ruling (Card effect & Not recorded dihapus) — 2 November 2026 *(`index.html`, `perf-ui.js`)*

Permintaan pemilik: official ruling Marvel Hero Rush Indonesia hanya mencatat **4 kondisi menang**, jadi pilihan "How it
ended" di form match tinggal **9 Rush Points · Deck out · Concede · Time**. Tanpa perubahan database / Supabase.
- `END` / `END_COL` di `perf-ui.js` tanpa `eff` ("Card effect") dan `unk` ("Not recorded"). Pilihan 1st / 2nd / "?" untuk
  urutan giliran tidak berubah.
- **Data lama tidak diubah** di database (guard `match_logs` tetap menerima nilai lama). Game lama ber-`e` `eff`/`unk`
  (termasuk ronde hasil import Events, yang memang tidak tahu cara game berakhir) dianggap **belum dicatat**:
  tidak ditampilkan di riwayat match, rincian ronde run, dan CSV, serta **tidak dihitung** di kartu "How games end"
  (persentase dihitung dari game yang punya salah satu dari 4 cara; di bawah legenda muncul catatan "N games without a
  recorded ending are not counted."). Saat match lama seperti itu diedit, pilihannya kosong (**Choose…**, tidak bisa
  dipilih ulang) sampai pemain memilih salah satu dari 4 cara; kalau dibiarkan, nilai lamanya tetap tersimpan apa adanya.
- `perf-ui.js?v=7.21`; versi 7.21 (komentar, meta, footer).
- Catatan: Rulebook 1.03 (103.1.c) memang mengenal kondisi menang "card effect declares the winner", tapi **saat ini
  belum ada kartu dengan efek yang langsung memenangkan permainan**, jadi opsinya dikeluarkan dulu (keputusan pemilik).
  Kalau kartu seperti itu rilis nanti, cukup tambahkan lagi `eff:'Card effect'` ke `END` dan warnanya ke `END_COL` di
  `perf-ui.js` — data lama ber-`eff` otomatis tampil dan terhitung lagi.
- Dicek: Playwright desktop 1360 & HP 390 dengan data campuran (rp, eff, deck, unk, con): form baru hanya 4 pilihan, kartu
  "How games end" hanya 4 warna + catatan 2 game tidak dihitung, tidak ada label "Card effect"/"Not recorded" di halaman,
  edit match lama menampilkan "Choose…" dan tersimpan sebagai "Time" setelah dipilih, tanpa error JS.

### v7.20 — Kotak catatan "unofficial translation" SD05/SD06/PB02 dihapus; info cukup di tiap kartu — 1 November 2026 *(`index.html`)*

Permintaan pemilik: kotak "⚠ SD05, SD06 & PB02: card text is an unofficial translation…" di atas daftar kartu (Deck Builder
& Cards, v7.02) memakan ruang layar di HP dan tidak bisa ditutup.
- Kotak `#fan2Note`, fungsi `fan2BannerUpdate()`, CSS `.fan2-note`, dan teks `fan2Banner` dihapus. `tglRilis()` tetap
  (dipakai catatan pra-rilis di detail kartu).
- Info per kartu: lencana kartu `fan:2` sekarang bertuliskan **UNOFFICIAL** (dulu "ID*+EN*", gaya garis putus merah sama,
  tooltip sama) di daftar kartu dan di detail kartu; catatan "⚠ Unofficial translation…" + tanggal rilis Indonesia di
  detail kartu tetap ada. Kartu `fan:1` (hanya teks ID yang belum resmi) tetap "ID*+EN".
- Versi 7.20 (komentar, meta, footer).
- Dicek: Playwright desktop 1280 & HP 390 (Deck Builder dan Cards): kotak catatan hilang, 57 kartu berlencana UNOFFICIAL,
  tidak ada lagi "ID*+EN*", catatan di detail kartu tetap tampil, tanpa scroll horizontal, tanpa error JS.

### v7.19 — Ganti kata sandi saat sedang login — 1 November 2026 *(`index.html`, `auth.js`)*

Permintaan pemilik: fitur ubah kata sandi di website. Tanpa perubahan database / Supabase.
- Panel akun (tombol 👤) saat sudah login: judul modal jadi **"My account"** (dulu tetap "Log in to your account"), dan ada
  tombol **🔑 Change password** di samping Logout. Form: *Current password*, *New password*, *Repeat new password*,
  centang *Show passwords*, tombol Cancel / Save new password, dan tautan **"Forgot your current password? Email me a reset
  link"** (memakai alur reset email v6.34, langsung ke email akun yang sedang login).
- Validasi di browser dulu (semua terisi, minimal 6 karakter seperti saat daftar, dua kata sandi baru sama, berbeda dari
  yang lama). Lalu `MHRAuth.changePassword()` baru di `auth.js`: verifikasi kata sandi saat ini dengan
  `signInWithPassword(email akun)` — salah = sesi aktif tidak terganggu; benar = sesi diperbarui sehingga syarat "baru saja
  login" setelan *Secure password change* Supabase ikut terpenuhi — lalu `updateUser({ password })`. Kode error
  `WRONG_PASSWORD` / `SAME_PASSWORD` / `WEAK_PASSWORD` / `REAUTH_NEEDED` / `UPDATE_FAILED` dipetakan ke pesan yang jelas.
  Pengguna tetap login setelah berhasil.
- Kolom username tersembunyi (`autocomplete="username"`) + `current-password` / `new-password` supaya password manager
  browser bisa menyimpan kata sandi baru dengan benar.
- `auth.js?v=7.19`; versi 7.19 (komentar, meta, footer).
- Dicek: 7 uji unit `changePassword()` dengan klien Supabase palsu (berhasil, salah, sama, lemah, perlu login ulang, error
  lain, tanpa sesi) + 40 tes Playwright (desktop 1280 & HP 390: tampil/sembunyi form, fokus, semua validasi tanpa panggilan
  server, show passwords, salah → kolom dikosongkan, berhasil → pesan & form tertutup, tautan reset ke email akun, Cancel,
  buka ulang modal kembali ke tombol, tanpa scroll horizontal, tanpa error JS); tes My Lab & Performance tetap lolos.

### v7.18 — Performance: "＋ Log match" khusus casual, "🏆 New run" untuk Store / Weekly Rush, Tournament & Community Tournament — 1 November 2026 *(`index.html`, `perf-ui.js`)*

Permintaan pemilik: dua fitur yang mirip membingungkan pengguna. Sekarang pembagiannya tegas.
- **＋ Log match** hanya untuk match **casual**: pilihan "Where" (Casual / Store / Tournament) dihapus dari form, judul jadi
  "＋ Log a casual match", dan ada catatan + tautan "🏆 New run" (langsung membuka form run) untuk store, Weekly Rush,
  tournament atau community tournament. Tombol di detail matchup jadi "＋ Log a casual match vs …".
- **🏆 New run** → pilihan **Type**: 🏪 Store / Weekly Rush · 🏆 Tournament · **👥 Community Tournament** (Casual dihapus).
  Judul form "🏆 New run" (dulu "New tournament run"); tombol di layar kosong jadi "＋ Log a casual match" + "🏆 New run".
- **Tanpa migrasi database.** Community Tournament disimpan sebagai `context = 'casual'` di `match_runs` (nilai yang sudah
  ada), dan rondenya ikut `casual` lewat trigger `match_runs_sync`. Di tampilan (`runCtx` / `logCtx` / `dbCtx` di
  `perf-ui.js`): run `casual` = Community Tournament, match `casual` yang punya `run_id` = Community Tournament, match
  `casual` tanpa run = Casual. Run "Casual" lama otomatis tampil sebagai Community Tournament.
  Catatan: di kartu Community matchups, cakupan "Store & tournament only" (RPC `mhr_community_meta`) tidak menghitung
  Community Tournament (tetap seperti data casual).
- **Data lama tetap utuh**: match lama tanpa run bertipe Store/Tournament tetap tersimpan apa adanya; saat diedit, form
  menampilkan "… logged before runs existed, so it keeps its type" dan tipenya tidak diubah.
- Filter di Performance: All · 🎲 Casual · 🏪 Store / Weekly Rush · 🏆 Tournament · 👥 Community Tournament. CSV ikut label baru.
- CSS kecil `.pf-ctxnote` / `.pf-linkbtn`; `perf-ui.js?v=7.18`; versi 7.18 (komentar, meta, footer).
- Dicek: 30 tes Playwright dengan backend palsu (desktop 1280 & HP 390): chip filter & isinya, form Log match tanpa pilihan
  tipe + tersimpan `casual` tanpa run, tautan New run, pilihan tipe run, Community Tournament tersimpan `casual`, run lama
  `casual` tampil Community Tournament, edit match Store lama tetap `store`, tanpa scroll horizontal, tanpa error JS.

### Data — Artikel News: Multiverse Battle October 2026 + gambar cover — 1 November 2026 *(`images/news/multiverse-battle-october-2026-results/cover.jpg`)*

- Artikel baru (Supabase `news`, kategori Tournament), slug `multiverse-battle-october-2026-results`: "Multiverse Battle October 2026:
  Yellow-Green Spiders Win, the Only Top 8 Deck Without Red". Isi dihitung dari 8 decklist di Tournament Decks (Gramedia
  Matraman, 31 Okt 2026): klasemen + tautan deck, Red di 7 dari 8 deck, perbandingan deck juara dengan juara Asia Peak
  Invitational, perubahan deck Adzuf dari September, dua jenis Red-Blue, dan Red-Yellow Ditya.
- Cover 1200×630 dari foto pemilik (latar blur + foto utuh di tengah), path relatif `images/news/<slug>/cover.jpg` (tampil
  setelah di-push). Naskah siap tempel + materi IG/TikTok 1:1 (11 slide + caption) disimpan di folder internal
  `Konten Sosmed/Hasil Multiverse Battle Oct 2026/`.

### v7.17 — "My Dashboard" jadi **My Lab** + sub-menu; nama warna Meta Statistics dalam bahasa Inggris — 1 November 2026 *(`index.html`, `home-ui.js`)*

**My Lab.** Masukan pengguna ke pemilik: mereka tidak tahu Binders & Performance ada di dalam "My Dashboard". Pemilik
memilih nama **My Lab** + sub-menu (dari 3 usulan: My Lab + sub-menu, My Collection & Stats, My Hub/Profile).
- Tab nav "🗂 My Dashboard" → **"🧪 My Lab ▾"**, dipindah ke posisi **paling depan (sebelum Home)** atas permintaan pemilik — di HP
  tab ini dulu paling ujung kanan bar bawah dan harus digeser dulu supaya terlihat. Tab ini sekarang membuka sub-menu berisi 4 fitur dengan keterangan
  singkat: ☁️ My Decks, 🎴 Card Collection, 📒 Binders, 📈 Performance. Memilih salah satu = `setDashTab()` lalu
  `setPage('dashboard')`, jadi langsung ke tab itu. Tab yang sedang dibuka diberi bingkai di menu. Kalau belum login
  ada baris "Needs a free account · Log in / Sign up" (membuka modal login).
- Desktop: menu terbuka saat kursor di atas tab (tertutup saat kursor keluar); klik juga membuka dan menahan menu.
  Keyboard: panah bawah/atas pindah item, Enter memilih, Esc menutup. HP: ketuk "My Lab ▴" di bar bawah → menu 2×2
  di atas bar; ketuk di luar untuk menutup.
- Menu (`#labMenu`) sengaja di luar `<nav>` karena `nav.tabs` memakai `overflow-x:auto` (menu di dalamnya akan
  terpotong); posisinya dihitung dari tombol (`position:fixed`). CSS di blok "v7.17 — MY LAB" sebelum `</style>`,
  JS di blok "v7.17 — LAB MENU" (sebelum "HALAMAN DECK KOMUNITAS"); handler klik `#navTabs` mencegat tombol
  `[data-labmenu]`.
- **Hash tetap `#dashboard`** (dan `localStorage` `mhr_dash_tab` tetap), jadi tautan lama, berita lama, dan tombol di
  Home tetap jalan. Judul halaman → "🧪 My Lab"; teks "My Dashboard" di petunjuk deck tersimpan, catatan "kartu yang
  masih kurang", dan Home (Welcome back: "Open My Lab →", kartu fitur Performance) ikut diganti. `home-ui.js?v=7.17`.
- Dicek: 25 tes Playwright (label, hover buka/tutup, klik menahan menu, Esc, panah & Enter → tab Performance, klik
  Binders → tab tersimpan, tab lain tetap jalan, tombol login, HP 390 px: menu di atas bar bawah tanpa scroll
  horizontal, ketuk Collection → tab Collection, ketuk di luar menutup), tanpa error JS.

**Nama warna.**
- Permintaan pemilik: **Tournament Decks › Meta Statistics › Colour Usage** masih menampilkan nama warna mentah dari data
  (Merah, Kuning, Biru, Hijau). Sekarang lewat `t()` (kamus UI sudah punya Merah→Red, Kuning→Yellow, Biru→Blue,
  Hijau→Green), jadi tampil **Red, Yellow, Blue, Green** (Orange & Purple tetap). Data/kunci warna di `cards.js` tidak
  diubah.
- Sekalian, tooltip warna yang masih bahasa Indonesia juga diterjemahkan: bar **Monthly Trend** (Meta Statistics), bar
  distribusi warna di **Deck Builder**, kartu **Meta Decks**, **User Decks**, dan kartu deck di **Tournament Decks**
  (`title="${escHtml(t(c))}: …"`).
- Versi di header komentar, `<meta name="version">` dan footer → 7.17.
- Dicek dengan Playwright (data turnamen tiruan, desktop 1280 px & HP 390 px): Colour Usage = Red/Yellow/Blue/Green/
  Orange/Purple, tooltip Monthly Trend & Meta Decks berbahasa Inggris, tidak ada teks warna Indonesia yang terlihat,
  tanpa error JS.

### Data — Errata V.2: SP01-061 「Spider-Archenemy」 Mr. Negative (teks Indonesia + gambar ID) — 29 Oktober 2026 *(`cards.js`, `index.html`, `sw.js`, `images/SP01-061.jpg`, `images/SP01-061_MR.jpg`, `api/v1/`)*

Errata teks Indonesia **SP01-061** (permintaan pemilik): syarat ACTI【HAND】 membandingkan kartu tertutup di BASE dengan
jumlah karakter di **BASE**, bukan di BATTLE — sekarang sama dengan teks Inggris (`...the number of your characters in BASE...`),
jadi `e_en` tidak diubah.
- **Sebelum** — ID: `...jumlah kartu tertutup di BASE sama dengan jumlah karakter di BATTLE Anda, tempatkan kartu ini...`
- **Sesudah** — ID: `...jumlah kartu tertutup di BASE sama dengan jumlah karakter di BASE Anda, tempatkan kartu ini...`
  (sisa teks tidak berubah).
- `cards.js`: `e` SP01-061 diganti + `er:"V.2"` → lencana **Errata** (tooltip "Errata V.2"). Cache-buster
  `index.html` → `cards.js?v=7.02-er1029b`.
- **Gambar Indonesia ikut diedit** (`images/SP01-061.jpg` UR dan `images/SP01-061_MR.jpg`): "BATTLE" di baris ke-2 efek
  jadi "BASE" — huruf B & A asli dibiarkan di tempatnya, "TTLE" dihapus (inpainting), S & E diambil dari kata "BASE" di
  baris ke-4 kartu yang sama (font, ukuran & warna identik, baseline disejajarkan). Hanya blok JPEG area kata itu
  (64×32 px) yang diganti (`jpegtran -drop`, tabel kuantisasi asli); piksel di luarnya identik. Gambar Inggris sudah benar.
- `sw.js`: `CACHE_VERSION` **v10 → v11** (gambar cache-first; sekalian aman kalau v10 dari errata SP01-026 sudah ter-push).
- `api/v1/` dibuat ulang: kolom `effect` dan `errata` SP01-061-UR & SP01-061-MR berubah, `data_hash` baru.

### Data — Errata V.2: SP01-026 「Vigil of Love」 Amazing Spider-Man (teks Inggris + gambar EN) — 29 Oktober 2026 *(`cards.js`, `index.html`, `sw.js`, `images/en/SP01-026.jpg`, `api/v1/`)*

Errata resmi untuk teks Inggris **SP01-026** (permintaan pemilik): yang ditukar lewat COUNTER·ACTI bukan lagi khusus
karakter, tapi kartu apa saja milik Anda dengan nama 【Ghost-Spider】/【Gwen】 di field.
- **Sebelum** — EN: `...You swap this card in HAND and 1 of your characters with 【Ghost-Spider】 or 【Gwen】 in their names on the field. ...`
- **Sesudah** — EN: `...You swap this card in HAND and 1 of your card with 【Ghost-Spider】 or 【Gwen】 in their names on the field. ...`
  (sisa teks tidak berubah). Teks Indonesia (`e`) sudah berbunyi "1 kartu Anda di FIELD", jadi tidak diubah.
- `cards.js`: `e_en` SP01-026 diganti + field `er:"V.2"` (satu gelombang dengan BP01-061) → lencana **Errata** muncul
  dengan tooltip "Errata V.2". Cache-buster `index.html` → `cards.js?v=7.02-er1029`.
- **Gambar `images/en/SP01-026.jpg` ikut diedit**: kata "characters" di baris COUNTER·ACTI diganti "card" — latar
  dihapus dengan inpainting, huruf c/a/r diambil dari kata "characters" dan d dari "and" di gambar yang sama (font &
  warna identik). Hanya blok JPEG area kata itu yang diganti (`jpegtran -drop`, tabel kuantisasi asli); piksel di luar
  area 80×32 px itu identik dengan gambar lama. Gambar Indonesia `images/SP01-026.jpg` sudah benar, tidak disentuh.
- `sw.js`: `CACHE_VERSION` **v9 → v10** supaya HP/browser yang pernah membuka kartu ini mengambil gambar baru
  (efek samping: gambar kartu diunduh ulang sekali per pengguna).
- `api/v1/` dibuat ulang (`node tools/generate_api.js`): hanya kolom `errata` SP01-026-GR (kosong → V.2) yang berubah;
  `updated` 2026-10-29, `data_hash` baru. Halaman statis `cards/SP01-026.html` tidak memuat teks efek, jadi tidak diubah.

### Data — Jadwal Weekly Rush LGS: Hobi.Q (Tangerang) pindah lokasi & jadwal baru — 29 Oktober 2026 *(`data.js`, `index.html`)*

- **Hobi.Q** pindah lokasi: peta baru https://share.google/PWrWDm28sTOzSiNEn (dulu `maps.app.goo.gl/sC5ajRoVNXTZbrnP7`).
- Jadwal baru **Selasa 19:30 - Close** dan **Kamis 19:30 - Close** (`jd:[ {h:2, w:'19:30 - Close'}, {h:4, w:'19:30 - Close'} ]`), menggantikan Senin 19:15
  (Starter deck only) dan Kamis 19:15 — permintaan pemilik. Kota tetap Tangerang, Instagram tetap `hobi.quarter`.
- `LGS_UPDATE` → 29 October 2026; cache-buster `index.html` → `data.js?v=7.02-lgs1029b` (huruf `b`: jam diubah ke "- Close" di hari yang sama).

### Data — Jadwal Weekly Rush LGS: Ogre Kelapa Gading (Jakarta) ditambahkan — 28 Oktober 2026 *(`data.js`, `index.html`)*

- Toko baru **Ogre Kelapa Gading** (Jakarta, WIB): **Selasa 19:30 - Close** (`jd:[ {h:2, w:'19:30 - Close'} ]`),
  Instagram `ogrekelapagading`, peta https://maps.app.goo.gl/yxaXVjzpZtRxx3oW6 — permintaan pemilik.
- `LGS_UPDATE` → 28 October 2026; cache-buster `index.html` → `data.js?v=7.02-lgs1028`.

### v7.16 — Home baru: perkenalan fitur untuk pengunjung baru + "Welcome back" untuk akun login — 28 Oktober 2026 *(`index.html`, `home-ui.js`)*

Permintaan pemilik: pengunjung baru harus langsung paham situs ini bisa apa. Riset home Cardible (hero + grid fitur +
"explore by role"), Archidekt/Limitless/Piltover Archive (konten terbaru di atas) dan Untapped (angka bukti sosial),
lalu simulasi 3 varian; pemilik memilih **A + C** dengan semua bagian tambahan. Tidak ada tabel/SQL baru.
- **Pengunjung baru (`full`)**, urutan: hero ("Build, play & track your Marvel Hero Rush decks", tombol Start building /
  Browse cards / Create a free account, 4 kartu SEC) → deretan angka dari data asli (jumlah kartu, set, toko Weekly Rush,
  deck siap pakai, EN · ID) → **"What you can do here"**: 6 kartu fitur (Card database, Deck builder, Tournament decks,
  Weekly Rush & events, Collection & binders, Performance analytics) dengan **pratinjau mini** HTML/CSS + gambar kartu asli
  (ilustrasi: nama pemain/angka contoh), tag NEW / free account, plus deretan tautan kecil (Compare, version history,
  export, spoiler, rules guide, User decks) → countdown rilis → **"Where do you want to start?"** (New to the game,
  Competitive player, Collector & trader, Store / organizer) → 3 berita terbaru + Weekly Rush hari ini (+ juara turnamen
  kalau sudah dimuat) → deck populer → Browse by set → **Why make a free account?** + **Quick answers** (FAQ 4) →
  CTA penutup.
- **Pengunjung lama yang belum login (`short`)**: perkenalan jadi satu baris + tombol "What can I do here?" (menampilkan
  versi lengkap sekali & menggulir ke fitur); berita & deck populer naik, fitur turun. Aktif otomatis mulai sesi browser
  ke-3 (`mhr_home_visits`) atau lewat tautan "I've been here before — hide intro" (`mhr_home_intro = 'short'`).
- **Sudah login (`user`)**: "Welcome back, <username>" + tombol My Dashboard, 4 pintasan dari data akun (deck aktif di
  Deck Builder `n/50`, win rate game 30 hari terakhir dari Performance — atau semua waktu / "Log your first match",
  jumlah kartu unik di koleksi, jumlah binder + nama binder terbaru), lalu **"You haven't tried yet"** (maks 3: fitur
  akun yang belum dipakai, lalu Events / Tournament decks / User decks yang belum pernah dibuka — dicatat di
  `mhr_seen_pages` dari kelas `page-*` di body). Hero, jalur, akun & FAQ disembunyikan; fitur tetap ada di bawah
  ("Everything on MHR Deck Lab"). Status login dibaca sinkron dari token Supabase supaya tidak berkedip, lalu dipastikan
  lewat `getSession()`; ganti akun/logout langsung mengganti tampilan (token refresh tidak memicu render ulang).
- Tautan ke tab My Dashboard (Collection / Binders / Performance) memanggil `setDashTab()` dulu, jadi langsung ke tab itu.
- HP: kartu fitur & jalur bisa digeser ke samping (scroll-snap, "Swipe to see all 6 →"), berita jadi daftar dengan
  gambar kecil. Kotak "Search Cards / Build a Deck / User Decks / New to the game?" lama (`quickHTML`) dihapus — isinya
  sudah tercakup di hero & kartu fitur.
- **SEO**: judul tab home "MHR Deck Lab — Marvel Hero Rush Deck Builder, Cards, Tournaments & Collection"; meta
  description & og:description baru (dulu masih menyebut 288 kartu). Judul hero memakai `<h2>` karena `<h1>` situs
  tetap logo header.
- Berita tanpa cover tampil sebagai panel warna kategori (bukan gambar kosong). CSS baru `.nh-*`/`.nc-*`/`.pv-*` di blok
  "v7.16 — HOME BARU" sebelum `</style>`. `home-ui.js?v=7.16`.
- Dicek: 45 tes Playwright (pengunjung baru desktop & HP 390 px tanpa scroll horizontal, angka & isi tiap bagian, gambar
  hero termuat, tombol akun membuka modal login, kartu Performance → tab Performance, hide intro / "What can I do here?"
  / kunjungan ke-3, akun login dengan & tanpa data, saran "belum dicoba" hilang setelah halaman dibuka, Continue deck →
  Deck Builder, pintasan Collection → tab Collection, home tetap tampil kalau SDK Supabase gagal dimuat, tanpa error JS).

### v7.15 — Performance Analytics Tahap 3: data matchup komunitas (opt-in, anonim) + statistik per versi deck — 28 Oktober 2026 *(`index.html`, `perf.js`, `perf-ui.js`, migrasi SQL baru `mhr_decklab_v715_performance_community.sql` di folder internal)*

Tahap terakhir dari rencana Performance Analytics ("lanjut tahap 3"), sesuai keputusan pemilik 27 Okt 2026: data komunitas
**opt-in & anonim**, sel matriks baru tampil kalau datanya cukup.
- **🌐 Community matchups** — kartu baru di tab Performance (semua akun yang login bisa melihat; berbagi data tetap pilihan):
  - **Opt-in**: kotak "Add your games to community data?" + tombol "Share my games anonymously". Default MATI. Bisa
    dimatikan kapan saja ("Stop sharing" + konfirmasi) dan datanya langsung tidak dihitung (angka dihitung ulang tiap kali
    dibaca, tidak ada salinan). Yang dihitung hanya: jenis deck sendiri, jenis deck lawan, siapa jalan duluan, hasil game.
    Nama, nama lawan, catatan, dan deck list **tidak pernah** dikirim.
  - **Matriks matchup** (maks 10 deck, urut yang paling sering dilawan): win rate game deck kiri vs deck atas, gabungan dua
    arah (A mencatat vs B + B mencatat vs A). Sel baru menampilkan angka kalau ada **≥ 20 game dari ≥ 3 akun berbeda**;
    kalau belum, tampil "–" + jumlah game. Mirror ditandai. Warna sel sama dengan tabel Matchups pribadi.
  - **Most played decks** (meta share lawan, hanya deck yang dilaporkan ≥ 3 akun) dan **Going first** (win rate pemain
    yang jalan duluan, ≥ 20 game dari ≥ 3 akun).
  - Filter: 30 / 90 hari / semua, dan semua game atau Store & tournament saja (diingat di `mhr_perf_comm`).
  - Kalau akun yang berbagi < 3, hanya tampil jumlah pemain & match ("Not enough shared games yet").
- **Jenis deck sendiri (`my_archetype`)** ditentukan otomatis dari isi deck saat mencatat (warna harus sama persis dengan
  archetype; kalau ada beberapa, yang kartu kuncinya ada di deck menang; seri → urutan terkecil). Catatan lama diisi sekali
  saat pertama berbagi (RPC `mhr_set_my_archetypes`, hanya baris milik sendiri). Ronde hasil import Events ikut diisi; kalau
  deck run diganti, ronde-rondenya ikut diklasifikasi ulang. **Catatan untuk admin:** kartu kunci archetype sekarang juga
  dipakai untuk membedakan deck dengan warna yang sama (mis. "Red Blue" vs "Red Blue Aggro").
- **Detail deck + versi** — klik deck di kartu "My decks" (atau di detail matchup): rekor, win rate, 1st/2nd, "counts as …"
  di data komunitas, **Versions** (setiap isi deck berbeda yang pernah dicatat = satu versi, urut dari pertama dimainkan:
  tanggal, jumlah match, rekor, win rate, perubahan kartu dibanding versi sebelumnya "+5 / −5 cards · +3 Ant-Man …"; label
  versi diambil dari riwayat versi deck v6.97 kalau isinya sama; tag "current list" untuk isi deck saat ini), dan matchup
  khusus deck itu.
- **Supabase** (`mhr_decklab_v715_performance_community.sql`): tabel `perf_settings` (pribadi; `shared_since` diisi
  otomatis), kolom `match_logs.my_archetype` (FK ke archetype), RPC `mhr_set_my_archetypes` (security invoker, maks 5.000
  baris), `mhr_community_meta(hari, cakupan)` (security definer, hanya akun login; ambang 20 game / 3 akun ditegakkan di
  server), fungsi bantu `mhr_community_src` tidak bisa dipanggil langsung oleh siapa pun. **Kalau v7.15 di-push sebelum
  migrasi**, kartu komunitas otomatis disembunyikan dan sisanya tetap jalan seperti v7.14.
- Dicek: 145 tes Playwright (semua tes Tahap 1–2 tetap lolos + opt-in/opt-out, backfill jenis deck, angka sel matriks
  dicocokkan dengan hitungan terpisah untuk "semua game" dan "Store & tournament", nama & catatan tidak bocor, < 3 akun,
  versi deck + label + perubahan kartu, HP 390 px, mode sebelum migrasi) + tes SQL di PostgreSQL 16 lokal (angka matriks,
  meta share, going first, akun yang tidak berbagi tidak dihitung, opt-out langsung berlaku, RPC baris milik akun lain
  ditolak, `mhr_community_src` tidak bisa dipanggil langsung, anon ditolak).

### v7.14 — Performance Analytics Tahap 2: Tournament runs, import dari Events, share gambar, tren & detail matchup — 27 Oktober 2026 *(`index.html`, `perf.js`, `perf-ui.js`, migrasi SQL baru `mhr_decklab_v714_performance_runs.sql` di folder internal)*

Lanjutan v7.13 sesuai rencana yang disetujui pemilik ("kerjakan tahap 2").
- **🏆 Tournament runs** — kartu baru di tab Performance + tombol "🏆 New run". Satu run = satu turnamen / event:
  nama, tanggal, toko/venue (saran dari daftar Weekly Rush LGS), Store / Tournament / Casual, deck, Best of 1/3, jumlah
  pemain, placement (saran: 1st, 2nd, Top 4/8/16/32, Swiss only, Dropped), jumlah bye, catatan. Modal run menampilkan
  rekor Swiss (+ bye, + rekor Top cut), placement, semua ronde (R1, R2 … dan Top cut berlabel Quarterfinal / Semifinal /
  Final) dengan ✏️/🗑 per ronde, tombol ＋ Add round (form catat match versi ronde: deck/tanggal/format ikut run, nomor
  ronde otomatis, centang "Top cut round", tombol Back ke run), ✏️ Edit run, 🗑 Delete run (ronde ikut terhapus).
  Ronde tetap dihitung di semua statistik; di daftar match terakhir diberi tag "🏆 R2 · nama run" (klik = buka run).
- **🏟 Import dari Events** — kalau akun ini ikut event di halaman Events (terdaftar dengan akun, bukan tamu) dan event
  sudah *finished*, muncul banner "Import". Import membuat run berisi: nama & tanggal event, toko, jumlah pemain,
  **placement** (dari `MHRSwiss.finalPlacements`, atau "Dropped"), jumlah bye, deck (decklist pemain sendiri di event;
  kalau isinya sama dengan deck di akun, ditautkan ke deck itu), dan setiap ronde (hasil, skor game Bo3, nama lawan,
  Top cut). Deck lawan ditebak dari nama deck yang diisi lawan saat daftar (nama/alias archetype, lalu kata warna seperti
  "Red Green"); kalau tidak bisa, ronde ditandai "Opponent deck not set" dan modal run mengingatkan untuk mengisinya.
  Giliran & cara berakhir tidak dicatat Events → disimpan sebagai **tidak diketahui** (`f:null`, `e:'unk'` "Not
  recorded"), tidak dihitung di statistik 1st/2nd sampai diisi. Satu event hanya bisa di-import sekali per akun (unik di DB).
  Decklist lawan TIDAK pernah dibaca.
- **📤 Share run sebagai gambar** — canvas Story 9:16 (1080×1920, aman zona IG/TikTok) atau Post 4:5 (1080×1350): logo,
  chip placement, tanggal · pemain · toko, nama event, rekor Swiss besar + bye + Top cut, kotak deck (gambar kartu Lv
  tertinggi + warna), daftar ronde (gambar kartu kunci archetype lawan, hasil + skor game), footer mhrdecklab.com + baris
  hak cipta. Opsi: tampilkan deck (default nyala), tampilkan nama lawan (default **mati**). Unduh, atau Share ke
  Instagram / WhatsApp di HP (Web Share API). Isi gambar otomatis di tengah kalau rondenya sedikit.
- **📈 Win rate over time** — grafik garis rata-rata 10 match terakhir (muncul setelah ≥ 5 match di filter), garis 50%,
  label bulan, tooltip saat hover / sentuh. Lebar SVG mengikuti lebar kartu supaya teks sumbu tetap terbaca.
- **Detail matchup** — klik (atau Enter) baris tabel Matchups: rekor, win rate, 1st/2nd, per deck, cara game berakhir,
  daftar match (maks 30) dengan edit/hapus, tombol "＋ Log a match vs …".
- **CSV** + kolom `tournament_run` dan `round`. Form ronde hasil import menampilkan tombol "?" untuk giliran yang belum diketahui.
- **Supabase** (`mhr_decklab_v714_performance_runs.sql`): tabel `match_runs` (pribadi, RLS pemilik; admin hanya baca;
  maks 500 per akun; `event_id` tidak bisa diubah setelah dibuat; unik per akun+event), kolom baru `match_logs.run_id`
  (FK, *on delete cascade*), `round_no`, `is_top`; `match_logs_guard` diganti (giliran boleh null, `unk`, `run_id`
  hanya run milik sendiri, ronde tanpa run dibersihkan); trigger `match_runs_sync` menyamakan tanggal / tipe / deck ronde
  saat run diubah. **Kalau v7.14 sudah di-push tapi migrasi belum jalan**, tab Performance tetap berfungsi seperti v7.13
  (fitur run otomatis disembunyikan — `perf.js` jatuh balik ke kolom lama).
- Dicek: 116 tes Playwright dengan backend palsu (66 tes Tahap 1 tetap lolos + import event 5 pemain dengan bye & Top 4,
  tebakan archetype, placement, giliran tak diketahui tidak masuk statistik, edit ronde hasil import, run manual + validasi,
  sinkron tanggal run → ronde, hapus ronde/run, gambar Story & Post, detail matchup, tooltip tren, CSV, HP 390 px, mode
  sebelum migrasi) + tes SQL di PostgreSQL 16 lokal (import ganda ditolak, RLS antar akun, run_id akun lain dilepas,
  sinkron, cascade, GRANT).
- **Tahap 3 (belum):** data matchup komunitas (opt-in, anonim, minimal 20 game per sel), statistik per versi deck.

### v7.13 — Performance Analytics Tahap 1: catat match & statistik di My Dashboard — 27 Oktober 2026 *(`index.html`, berkas BARU `perf.js` & `perf-ui.js`, migrasi SQL baru `mhr_decklab_v713_performance.sql` di folder internal)*

Permintaan pemilik: fitur untuk mencatat hasil pertandingan deck sendiri, dari casual sampai turnamen besar, dengan konsep
seperti trainingcourt.app (input menang/kalah berdasarkan deck lawan). Analisa + simulasi disetujui 27 Okt 2026 dengan
keputusan: **deck lawan dari daftar kurasi admin + "Other"**, **Tahap 1 = inti dulu**, data komunitas nanti **opt-in & anonim**.
- **Tab ke-4 "📈 Performance"** di My Dashboard (`#dashPanelPerf > #perfWrap`). Kotak tab menampilkan win rate sepanjang
  waktu + jumlah match. Tab terakhir tetap diingat (`mhr_dash_tab` sekarang bisa `perf`). Di HP kotak tab jadi 2×2.
- **Catat match** (modal): deck sendiri (deck akun, urut terakhir diubah; atau ketik nama deck yang tidak tersimpan), tanggal,
  Casual / Store (Weekly Rush) / Tournament, deck lawan (tile bergambar dari daftar archetype, yang terakhir dilawan di depan,
  kotak cari muncul kalau daftar > 8; atau **Other** + maks 2 warna + nama opsional), Best of 1 / Best of 3, nama lawan
  (opsional, hanya terlihat pemilik), catatan. **Per game:** Win / Loss / Draw, **1st / 2nd** (siapa jalan duluan — penting
  di MHR karena pemain pertama hanya 1 CALL & tanpa Battle Phase di giliran pertamanya), dan cara game berakhir
  (9 Rush Points, Card effect, Deck out, Concede, Time). Bo3: game 3 otomatis disembunyikan kalau 2-0; default giliran game
  berikutnya = yang kalah jalan duluan (bisa diganti). Deck, tempat & format terakhir diingat (`mhr_perf_last`).
- **Statistik** (dihitung di browser): Matches (W-L-D), match win rate (menang ÷ match; seri = bukan menang), game win rate,
  win rate jalan 1st vs 2nd (per game), streak, 3 insight otomatis (matchup terbaik/terburuk minimal 5 match, giliran minimal
  10 game per sisi), per deck, cara game berakhir, **tabel matchup** (urut jumlah / win rate; < 5 match dipudarkan + "few";
  warna sel biru ≥ 60%, abu-abu, merah ≤ 40%), match terakhir (10 + "Show all") dengan ✏️ edit & 🗑 hapus.
  Filter: deck, 30 / 90 hari / semua (diingat `mhr_perf_filter`), konteks. **⬇ CSV** = match di filter aktif.
- **My Decks ⋯ → "📈 Log a match with this deck"** membuka form dengan deck itu terpilih.
- **Admin:** kelola daftar deck lawan di bawah tab Performance (nama, 1–2 warna, kartu kunci sebagai gambar, alias untuk
  pencarian, urutan, tampil/tidak). Menyembunyikan/menghapus archetype tidak merusak log lama (nama disalin ke `opp_label`).
- **Daftar awal archetype** = kombinasi warna yang muncul di Tournament Decks (saat ini semua deck turnamen dinamai per
  warna): Red Blue, Red Green, Yellow Green, Blue Green, Red Yellow, Yellow Blue, + Orange & Purple (SD05/SD06).
  Pemilik/admin bisa mengganti nama atau memecah (mis. "Red Blue Aggro") kapan saja lewat panel admin.
- **Supabase** (`mhr_decklab_v713_performance.sql`): tabel `match_archetypes` (baca: semua; tulis: admin) & `match_logs`
  (pribadi: hanya pemilik; admin hanya bisa membaca). Trigger `match_logs_guard` memvalidasi `games`, menghitung `result`
  sendiri (klien tidak bisa memalsukan), menyalin nama archetype, melepas `deck_id` milik akun lain, menolak tanggal masa
  depan. Snapshot `deck_code` disimpan per match (riwayat tetap utuh kalau deck diedit/dihapus — siap untuk statistik per
  versi deck nanti). Batas 5.000 match per akun. GRANT eksplisit (anon hanya SELECT archetype).
  **⚠ Migrasi ini harus dijalankan di Supabase sebelum/saat versi ini di-push** — tanpa itu tab Performance menampilkan
  "Performance isn't switched on yet on this site." (tidak error).
- Dicek: 66 tes Playwright dengan backend palsu (alur catat Bo1/Bo3/Other, validasi, edit, hapus, filter, CSV, angka statistik
  dicocokkan dengan hitungan terpisah, admin archetype, menu My Decks, HP 390 px tanpa scroll samping, tab lain tidak
  berubah, tanpa error JS) + tes SQL di PostgreSQL 16 lokal (RLS antar akun, spoof owner/result, validasi game, GRANT).
- **Tahap 2 (belum):** Tournament runs (ronde + placement), import hasil dari Events, share hasil run sebagai gambar Story,
  grafik tren, detail matchup. **Tahap 3:** data matchup komunitas (opt-in, anonim, minimal 20 game per sel), statistik per
  versi deck.

### Data — Jadwal Weekly Rush LGS: Arc Entry (Kuningan) pindah ke Sabtu 14:00 — 25 Oktober 2026 *(`data.js`, `index.html`)*

- **Arc Entry** (Kuningan): jadwal mingguan diganti dari **Jumat 17:00 - Close** menjadi **Sabtu 14:00 - Close** WIB
  (`jd:[ {h:6, w:'14:00 - Close'} ]`), permintaan pemilik. Instagram & peta tidak berubah.
- `LGS_UPDATE` → 25 October 2026; cache-buster `index.html` → `data.js?v=7.02-lgs1025`.

### v7.12 — Binders: pilihan mata uang harga (Rp, SGD, RM, THB, HKD) — 25 Oktober 2026 *(`index.html`, `binders-ui.js`, migrasi SQL baru `mhr_decklab_v712_binder_currency.sql` di folder internal)*

Permintaan pemilik: pilihan mata uang saat mengisi Price di binder For sale / trade.
- Kolom Price di form kantong (kartu database & kartu foto) sekarang punya pilihan mata uang di sebelah kiri:
  **Rp** Rupiah (Indonesia, default), **SGD** Dollar (Singapore), **RM** Ringgit (Malaysia), **THB** Baht (Thailand),
  **HKD** Dollar (Hong Kong). Per kantong, jadi satu binder boleh campur.
- Format saat mengetik: Rp tanpa desimal dengan titik ribuan (`150.000`); mata uang lain koma ribuan + titik desimal
  maks 2 angka (`1,250.50`, `.5` → `0.5`). Ganti mata uang memformat ulang angka yang sudah diketik; placeholder ikut
  berubah. Backspace/Delete di sebelah pemisah ribuan menghapus digit di sebelahnya (v7.11) untuk semua mata uang.
- Disimpan di kantong sebagai `cur` (kode ISO `SGD`/`MYR`/`THB`/`HKD`; IDR tidak ditulis, jadi kantong lama otomatis
  Rupiah) dan `price` angka (boleh desimal untuk non-Rupiah). Mata uang terakhir yang dipakai jadi default kantong baru
  (`localStorage` `mhr_bd_cur`).
- Tampilan: kantong `Rp150k` / `SGD 25.50` / `RM 45` / `THB 1.2k`; tabel, jendela foto, teks WhatsApp memakai format
  lengkap (`Rp150.000`, `SGD 25.50`); gambar IG/TikTok memakai format pendek; **Listed value** dijumlah per mata uang
  (`Rp150.000 + SGD 25.50 + RM 45`).
- **Supabase (riwayat penjualan internal):** `binder_sales` dapat kolom `currency` (default `IDR`), `price` jadi
  `numeric(16,2)` (desimal tidak dibulatkan), trigger `binders_sales_log` ikut mencatat mata uang. **Sudah dijalankan
  di Supabase produksi 25 Okt 2026** atas persetujuan pemilik (uji coba di-rollback dulu: SGD 25.50, IDR 150000.00,
  MYR 45.00, kode tak dikenal → IDR; lalu dicek: kolom `currency` default `IDR`, `price numeric(16,2)`, trigger aktif).

**Artikel Berita** (25 Okt 2026): 7 gambar artikel baru sudah live (`*-v2.jpg` + `photo-cards.jpg`, tanpa konten
"spare") dan bagian "Card Not Listed Yet? Add a Photo" ditambahkan. Mata uang belum disebut di artikel (tunggu v7.12 live).

Cache-buster: `binders-ui.js?v=7.12`. Versi 7.12 (komentar, meta, footer).

**Verifikasi:** Playwright HP 390 px: pilihan `Rp* SGD RM THB HKD`, Rp `150000` → `150.000`, ganti ke SGD → `150,000`
(placeholder `e.g. 25.50`), SGD `1250.505` → `1,250.50`, Backspace setelah koma → `250.50`, `.5` → `0.5`, tersimpan
`{price:25.5, cur:"SGD"}` dan Rupiah tanpa `cur`, kantong baru default SGD (diingat), RM 45; bar kantong `Rp150k · SGD
25.50 · RM 45`, tabel benar, Listed value `Rp150.000 + SGD 25.50 + RM 45`, buka lagi → SGD `25.5`, gambar Post
1080×1350; tanpa error JS. Migrasi diuji di PostgreSQL 16 lokal (2× jalan = idempotent): SGD 25.50, IDR 150000.00,
MYR 45.00, kode tak dikenal → IDR.

### v7.11 — Binders: kolom Price otomatis memakai pemisah ribuan — 24 Oktober 2026 *(`index.html`, `binders-ui.js`)*

Permintaan pemilik: harga lebih mudah dibaca saat diisi.
- Kolom **Price** di form kantong (kartu database maupun kartu foto) memformat angka saat diketik dengan titik pemisah
  ribuan gaya Indonesia: `150000` → `150.000`, `2500000` → `2.500.000`. Huruf/simbol yang diketik atau ditempel ikut
  dibuang (`Rp 75.000` → `75.000`), nol di depan dibuang, maks 10 digit.
- Posisi kursor dijaga saat mengetik/menyisipkan di tengah; Backspace/Delete tepat di sebelah titik menghapus digit di
  sebelahnya (bukan "tersangkut" di titik). Placeholder jadi `e.g. 150.000`; harga lama tampil terformat saat kantong dibuka.
- Yang disimpan tetap angka bulat tanpa titik (`1250000`), jadi data binder, riwayat `binder_sales`, tampilan harga
  (`Rp1.250.000`, `Rp1.3M`) dan gambar IG tidak berubah. Tidak ada perubahan Supabase.

Cache-buster: `binders-ui.js?v=7.11`. Versi 7.11 (komentar, meta, footer).

**Verifikasi:** Playwright HP 390 px: ketik 150000 → `150.000`, tambah 0 → `1.500.000`, Backspace → `150.000`, Backspace
setelah titik → `15.000` (kursor benar), sisip di depan → `12.500.000`, `Rp 75.000` → `75.000`, `007` → `7`, simpan
`1.250.000` → tersimpan `1250000`, buka lagi → `1.250.000`; tanpa error JS.

### v7.10 — Binders: foto kartu (kartu yang belum ada di database) + riwayat harga kartu terjual — 24 Oktober 2026 *(`index.html`, `binders.js`, `binders-ui.js`, migrasi SQL baru `mhr_decklab_v710_binder_photos.sql` di folder internal)*

**Migrasi Supabase SUDAH dijalankan di produksi 24 Okt 2026** (atas persetujuan pemilik) dari
`mhr-deck-lab-internal/mhr_decklab_v710_binder_photos.sql` (aman diulang). Dicek setelahnya: bucket `binder-photos`
(publik, 1 MB, WebP/JPEG), 3 policy `binder_photo_*`, tabel `binder_sales` (RLS aktif, 0 baris), trigger
`binders_sales_log`. Sebelumnya dijalankan sekali sebagai uji coba di database produksi lalu di-rollback (hasil sama
dengan uji lokal di bawah).

Keputusan pemilik (24 Okt 2026): upload foto **hanya di Binders** (tidak di Card Collection), maks **20 foto per akun**,
kartu foto yang dicentang **Sold → fotonya dihapus** (dengan pemberitahuan), isian kartu foto = Nama Kartu, Rarity,
Set, Quantity, Price, Condition, Note, Open to Offers, Sold; harga kartu terjual dicatat untuk tim saja.
- **Alur:** mode ✏️ Edit → ketuk kantong → "📷 Card not listed? Upload a photo" (menampilkan "x of 20 photos used") →
  pilih/ambil foto (maks 20 MB, format apa saja yang bisa dibuka browser; foto HP tidak perlu dikonversi) → atur posisi
  di bingkai kartu (geser, zoom, putar) → isi data kartu → simpan. Teks aturan foto + peringatan "Sold = foto dihapus"
  tampil di layar upload dan di form.
- **Olah di browser:** foto dikecilkan ke maks 2400 px saat dibuka, dipotong rasio kartu 63:88, disimpan **860×1200**
  + thumbnail **300×419** sebagai WebP (JPEG kalau browser tidak bisa WebP). Uji: foto 4000×3000 berisi noise (11 MB,
  kasus terburuk) → 451 KB + 26 KB. Data lokasi GPS (EXIF) otomatis ikut terbuang.
- **Storage** (`binder-photos`, publik-baca): berkas `<user_id>/<id>.webp` + `<id>_t.webp`, maks 1 MB per berkas,
  hanya WebP/JPEG; kebijakan Storage: tulis/hapus hanya di folder sendiri, nama berkas harus pola di atas, maks 20 berkas
  utama + 20 thumbnail per akun (admin boleh menghapus apa saja). Tidak ada UPDATE (ganti foto = unggah baru + hapus lama).
- **Kantong foto** di `slots`: `{ sid, x:1, nm, rar, set, q, price, nego, cond, note, sold, ph, th, pd }`. Tampil di
  binder dengan lencana 📷, di tabel (No. = set, Version = rarity), di teks WhatsApp, di halaman publik, dan di gambar IG
  (foto dimuat dengan `crossOrigin`). Klik kartu foto → jendela foto + detail + catatan "belum dicek MHR Deck Lab".
- **Sold:** kantong foto yang dicentang Sold → konfirmasi → binder disimpan → foto & thumbnail dihapus dari Storage;
  kantong tetap ada (nama, harga, dll.) dengan tulisan "Photo removed after sale" (`pd:1`).
- **Hapus foto lain:** hapus kantong, ganti foto, ganti ke kartu database, dan hapus binder ikut menghapus fotonya. Sekali
  per sesi, berkas di folder akun yang tidak dipakai binder mana pun dan berumur > 1 jam dihapus (unggahan yatim).
- **`sid`:** semua kantong (kartu database maupun foto) sekarang punya id unik `sid` (kantong lama otomatis diberi saat
  binder dibuka dan tersimpan pada penyimpanan berikutnya).
- **Riwayat harga terjual (internal):** tabel `public.binder_sales` diisi trigger `binders_sales_log` (AFTER INSERT/UPDATE
  OF slots) setiap kali kantong ber-`sid` **baru** berstatus sold: binder, pemilik, kartu (`card_no`/versi atau nama,
  rarity, set kartu foto), qty, harga, nego, kondisi, catatan, salinan kantong, `sold_at`. Centang sold dibuka lagi →
  `unsold_at` diisi; dijual lagi → baris baru. RLS aktif tanpa policy → **tidak bisa dibaca dari situs**; buka lewat
  Table Editor / SQL Editor. Kegagalan pencatatan tidak pernah menggagalkan simpan binder (exception ditangkap). Kantong
  sold lama yang belum punya `sid` tercatat saat binder itu pertama kali disimpan setelah v7.10 (tanggal = saat itu).

Cache-buster: `binders.js?v=7.10`, `binders-ui.js?v=7.10`. Versi 7.10 (komentar, meta, footer).

**Verifikasi:** migrasi dijalankan di PostgreSQL 16 lokal dengan peniruan Supabase (role anon/authenticated, `auth.uid()`
dari JWT, `storage.objects` + `storage.foldername` + RLS): 20 foto utama & 20 thumbnail diterima, ke-21 ditolak (42501),
folder akun lain & nama berkas salah ditolak, hapus 1 → boleh unggah lagi, `binder_sales` tidak terbaca oleh pengguna;
trigger: sold → 1 baris, pindah posisi tidak dobel, unsold → `unsold_at`, jual lagi → baris baru, nilai aneh (q/price
teks, sid angka) tetap tersimpan tanpa error, update oleh pengguna biasa tetap tercatat. Playwright desktop 1280 px &
HP 390 px dengan Storage tiruan: hitungan foto, upload (WebP utama + thumbnail), nego default mati, nama wajib, simpan
kantong foto, tabel, gambar IG 1080×1920, jendela foto, Sold → konfirmasi → 2 berkas terhapus & `pd:1`, batas 20 foto
→ pesan, tanpa error JS. Uji coba di database produksi (di-rollback): hasil identik; satu catatan — Supabase menolak
`DELETE` langsung ke `storage.objects` lewat SQL ("Use the Storage API"), jadi penghapusan foto selalu lewat Storage
API (seperti yang dilakukan situs). Unggah foto sungguhan dari akun login belum diuji — cek sekali setelah push.

**Artikel Berita** `my-dashboard-binders-collection-update` (Supabase, 24 Okt 2026): 6 penyebutan "spare" di body + 1 di
excerpt dihapus/diganti sesuai v7.09 (ringkasan set tanpa "spare copies", tanpa "Copy spare list", binder mulai dari
halaman kosong atau satu set). Halaman statis `news/*.html` ikut diperbarui saat workflow "Halaman Berita" berjalan.

### v7.09 — Card Collection & Binders: konsep "spare" dihapus, "Open to offers" default mati — 24 Oktober 2026 *(`index.html`, `binders-ui.js`)*

Permintaan pemilik (24 Okt 2026): katalog koleksi cukup mencatat **jumlah kartu yang dimiliki**; tidak perlu ada
hitungan "spare" (salinan di atas 3 = playset), dan opsi nego di binder jual-beli diputuskan sendiri oleh pengguna.
- **Card Collection** (`index.html`): filter "Has spare copies (more than 3)" dihapus; lencana "+N spare" di kartu,
  angka "spare copies" di ringkasan set, dan tombol "Copy spare list" dihapus. Konstanta `COLL_SPARE_KEEP` dan CSS
  `.coll-spare` dihapus. Yang tetap: jumlah dimiliki (×N, semua versi), filter All/Owned/Missing/Missing versions,
  "Copy missing list".
- **Binders** (`binders-ui.js`): pilihan "Start with → My spare cards" saat membuat binder, tombol "⤓ Add my spare
  cards" di mode edit, dan sumber "My spare cards" di pemilih kartu dihapus (fungsi `spareSlots`, `spareOf`,
  `fillSpares`). Pemilih kartu binder For sale / trade sekarang mulai dari "Cards I own"; jumlah salinan awal = 1.
- **Open to offers (nego)**: kartu baru di binder For sale / trade sekarang **default tidak dicentang** (sebelumnya
  otomatis dicentang). Kartu yang sudah ada di binder tidak berubah.
- Data akun tidak berubah (koleksi per versi dan isi binder tetap). Tidak ada perubahan Supabase.

Cache-buster: `binders-ui.js?v=7.09`. Versi 7.09 (komentar, meta, footer).

**Verifikasi:** cek sintaks semua skrip inline `index.html` dan `binders-ui.js` (Node); fungsi koleksi baru dijalankan
di halaman live dengan koleksi contoh (SD05: 2/18 dimiliki, 3/20 versi, filter Owned, lencana ×6 tanpa "spare",
teks Copy missing list). Alur binder belum diuji dengan akun login.

### v7.08 — Perbaikan: galeri gambar di Berita tidak lagi dipotong ke rasio kartu — 24 Oktober 2026 *(`index.html`, `news.js`, `tools/generate_news_pages.js`)*

Masalah: di artikel `my-dashboard-binders-collection-update`, 6 screenshot (900×900, persegi) ditulis dengan sintaks
galeri `{{img:url|keterangan}}`. CSS galeri `.nw-gcard img` selalu memaksa rasio kartu **568/793** dengan
`object-fit:cover`, sehingga gambar persegi terpotong kiri-kanan ±28% dan tampil kecil (±181×253 px, satu gambar
per galeri di kolom 150 px).
- `news.js` (`imgGallery`): figure galeri bebas diberi kelas `nw-gimg`; galeri yang isinya cuma 1 gambar diberi kelas
  `nw-gallery-1`. Galeri kartu `[[...]]` (`cardGallery`) tidak diubah, tetap rasio kartu.
- CSS (di `index.html` dan di CSS halaman statis `tools/generate_news_pages.js`, keduanya harus sama):
  `.nw-gimg img` memakai rasio asli gambar (`aspect-ratio:auto; height:auto; object-fit:contain`);
  `.nw-gallery-1` satu kolom penuh, gambarnya di tengah dengan tinggi maks 560 px.
- Dampak ke artikel lain: semua galeri `{{img:…}}` lain (3 artikel SD05/SD06/PB02) berisi gambar kartu rasio 0,72
  (dicek 24 Okt 2026 dari tabel `news`), jadi tampilannya tetap sama.
- Isi artikel di Supabase tidak diubah. Halaman statis `news/*.html` ikut berubah saat workflow "Halaman Berita"
  berjalan berikutnya (tiap 3 jam, atau Run workflow manual).

Cache-buster: `news.js?v=7.08`. Versi 7.08 (komentar, meta, footer). Tidak ada perubahan Supabase.

### v7.07 — Binders: simpan halaman binder sebagai gambar (IG/TikTok Story 9:16 & Post 4:5) — 23 Oktober 2026 *(`index.html`, `binders-ui.js`)*

Tahap C dari rencana Dashboard v2.
- Tombol **🖼 Save pages as image** di ringkasan editor binder dan di jendela Share (binder publik maupun privat).
- Pilihan: format **Story 9:16 (1080×1920)** atau **Post 4:5 (1080×1350)**, semua halaman yang berisi kartu atau halaman
  yang sedang dibuka saja, tampilkan harga, sembunyikan kartu terjual, dan **QR code** ke link binder (hanya kalau link
  berbagi aktif; qrcode.js dimuat saat dibutuhkan).
- Satu gambar per halaman binder (9 kantong), digambar langsung di `<canvas>` mengikuti template konten sosmed MHR
  Deck Lab: latar #0B0E12 + dua cahaya, logo kiri, chip emas tipe binder + nomor halaman (mis. 1/3), judul, @pemilik +
  lokasi, kartu berbingkai gelap dengan label versi (SEC/MR…), harga pendek + NEGO / "Make offer", ×jumlah, stempel
  SOLD; footer: link binder, kontak WA/IG (binder jual-beli), "Deals are made directly between buyer and seller",
  "Card art © MARVEL © JASON · fan-made content, unofficial". Zona aman Story: 150 px atas, 175 px bawah.
- Hasil: pratinjau, **Download** per halaman / **Download all**, dan **📤 Share to Instagram / WhatsApp…** (Web Share
  API dengan berkas, muncul otomatis di HP yang mendukung). Nama berkas: `<nama-binder>-page1-story.png`.
- Gambar kartu dari `images/` (origin yang sama, canvas tidak "tainted"); versi yang dipilih → fallback versi utama →
  folder bahasa lain.

Cache-buster: `binders-ui.js?v=7.07`. Versi 7.07 (komentar, meta, footer). Tidak ada perubahan Supabase.

**Verifikasi:** Playwright lokal desktop + mobile 390 px, 17 cek lulus: tombol & jendela opsi, 2 gambar Story 1080×1920
untuk 2 halaman berisi, QR termuat, nama berkas unduhan, format Post 1080×1350 halaman saat ini, binder privat tanpa
QR & binder koleksi tanpa harga, tombol dari jendela Share, tanpa error JS. Hasil gambar diperiksa visual.

### v7.06 — Binders: binder kartu 3×3 (koleksi, jual/tukar, wishlist), link berbagi, kontak penjual, disclaimer & report — 23 Oktober 2026 *(`index.html`, berkas BARU `binders.js` & `binders-ui.js`, migrasi SQL baru `mhr_decklab_v706_binders.sql` di folder internal)*

Tahap B dari rencana Dashboard v2. Keputusan pemilik: link-only (tidak ada galeri publik), kontak = WhatsApp /
Instagram isian pemilik, harga boleh tampil + opsi nego / make offer, disclaimer penjualan wajib tampil, report
hanya dari akun login, binder disembunyikan otomatis setelah 3 laporan sampai admin meninjau.

**Tab 📒 Binders di My Dashboard** (kotak ketiga di atas: jumlah binder + salinan yang dijual):
- Rak binder (sampul berwarna per tipe: 🗂 My collection, 🏷 For sale / trade, ⭐ Wishlist). Maks. 20 binder per
  akun, maks. 50 halaman per binder (9 kantong per halaman).
- **Buat binder:** halaman kosong, **semua kartu satu set** (mis. SD05 → 18 kantong urut nomor), atau **kartu spare
  saya** (salinan di atas 3 dari Card Collection; versi paling langka yang disimpan, sisanya jadi spare —
  mis. punya 2 UR + 2 SEC → 1 UR jadi spare). Tipe For sale / trade otomatis memilih "kartu spare".
- **Editor 3×3:** desktop 2 halaman berdampingan seperti binder terbuka, HP 1 halaman; navigasi ‹ › + titik.
  Mode ✏️ Edit: ketuk kantong kosong → pilih kartu (cari, filter set, sumber: kartu saya / spare / semua),
  ketuk kartu → ubah versi (dengan jumlah yang dimiliki per versi), jumlah, **harga (Rp)**, **Open to offers
  (nego)**, kondisi (Near mint / Lightly played / Played / Damaged), catatan, **Sold**; pindah ◀ ▶, hapus, seret-lepas
  (desktop). Tambah / hapus halaman, "Add my spare cards". Disimpan otomatis ke akun.
- Kantong: gambar versi yang dipilih (fallback ke versi utama), label versi (SEC/MR…), ×jumlah, harga pendek
  (Rp350k) + NEGO, "Make offer" kalau tanpa harga, stempel SOLD. Binder koleksi: kartu yang belum ada di Card
  Collection tampil abu-abu (hanya di tampilan pemilik). Tabel daftar di bawah binder.
- Ringkasan: jumlah kartu, salinan, terjual, nilai listing. **Settings:** nama, tipe, link berbagi on/off,
  tampilkan harga, nomor WhatsApp (dinormalkan ke 62…), Instagram (dari @nama atau URL), lokasi, catatan,
  hapus binder. **Share:** salin link `mhrdecklab.com/#binder/<kode>`, salin daftar untuk WhatsApp, Web Share.
- Admin: kotak "🛡 Binder reports" di tab Binders — daftar binder yang dilaporkan / disembunyikan, alasan, pelapor,
  tombol Hide / Show again / Dismiss.

**Halaman publik `#binder/<kode>`** (halaman baru `binder`, tidak ada di menu): judul, @pemilik, lokasi, tanggal,
tombol **💬 Chat on WhatsApp** (wa.me dengan pesan pembuka + link binder) dan **📷 Instagram**, salin daftar, bagikan,
tampilan binder / daftar, sembunyikan yang terjual, **disclaimer penjualan** (binder jual-beli), tombol **🚩 Report**
(login dulu; alasan: scam, kartu palsu, konten tidak pantas, lainnya + catatan). Pemilik yang membuka link sendiri
melihat banner + tombol ke editor. Link salah / binder privat / disembunyikan → "Binder not available".

**Supabase (`mhr_decklab_v706_binders.sql`):** tabel `binders` (RLS: hanya pemilik + admin yang bisa membaca
langsung — binder publik HANYA lewat RPC `mhr_binder_get(kode)`, jadi tidak bisa didaftar lewat API), trigger
`binders_guard` (pemilik tidak bisa mengubah owner, kode link, atau status hidden), batas 20 binder, cek ukuran slots;
tabel `binder_reports` (hanya admin yang bisa membaca, isi lewat RPC). RPC: `mhr_binder_get` (anon boleh; harga
dibuang kalau pemilik mematikan harga; kontak hanya untuk binder jual-beli), `mhr_binder_report` (akun login, bukan
binder sendiri, satu laporan per akun per binder, maks. 20 laporan/hari, otomatis hidden di laporan open ke-3),
`mhr_admin_binder_reports`, `mhr_admin_binder_moderate`. GRANT ditulis eksplisit (aturan 30 Okt 2026).
Format slot: `{"no","v","q","price","nego","cond","note","sold"}` atau `null` (lihat komentar di berkas SQL).

Migrasi `mhr_decklab_v706_binders.sql` **sudah dijalankan di Supabase production 23 Okt 2026** (atas persetujuan
pemilik) dan dicek: RLS aktif di kedua tabel, 5 policy, trigger pengaman, anon hanya bisa memanggil `mhr_binder_get`,
authenticated hanya select/insert/update/delete di `binders` dan select di `binder_reports` (hak bawaan Supabase
dirapikan dengan `revoke all ... from authenticated` lalu grant ulang).

Cache-buster: `binders.js?v=7.06`, `binders-ui.js?v=7.06`. Versi 7.06 (komentar, meta, footer).

**Verifikasi:** Playwright lokal (server tiruan yang meniru aturan SQL) 45 cek lulus — buat dari spare (versi langka
disimpan), harga/nego/kondisi/catatan, pilih kartu + versi, sold, pindah, seret-lepas, tambah/hapus halaman,
pengaturan (normalisasi WA/IG, tolak nomor salah), link & teks WhatsApp, binder dari set, rak & kotak tab, halaman publik
anon (WA/IG, disclaimer, harga, list view, hide sold), binder privat/kode salah tidak tersedia, harga disembunyikan
tidak terkirim, 3 laporan → hidden, tampilan pemilik binder hidden, antrean admin + unhide, mobile 390 px tanpa scroll
horizontal; ditambah 50 cek v7.05 tetap lulus; tanpa error JS. Migrasi diuji di PostgreSQL 16 lokal (emulasi
`auth.uid()`): RLS baca/ubah, trigger pengaman, batas slots & 20 binder, strip harga, laporan langsung ditolak,
auto-hide, RPC admin, anon tidak bisa baca tabel / melapor, aman dijalankan ulang.

### v7.05 — My Dashboard v2 (tab, My Decks grid/list, koleksi per set & per versi) + Events terbuka untuk semua akun + pop-up iklan dilepas — 23 Oktober 2026 *(`index.html`, `events-ui.js`, migrasi SQL baru `mhr_decklab_v705_open_events.sql` di folder internal)*

**My Dashboard (Tahap A dari rencana Dashboard v2):**
- Kotak ringkasan **My Decks** / **Card Collection** di atas sekaligus jadi tab; hanya satu bagian tampil
  sekaligus. Tab terakhir diingat (`localStorage` `mhr_dash_tab`). Binders menyusul di Tahap B.
- **My Decks:** kartu deck dengan gambar sampul (kartu Lv tertinggi), label warna, jumlah kartu (merah kalau
  bukan 50), tanggal. Pencarian nama deck **atau** nama/nomor kartu di dalamnya, filter warna / Public only /
  Not 50 cards, urutan (terbaru, A–Z, terlama), pin ★ ke atas (per browser, `mhr_deck_pins`), 8 deck dulu +
  "Show all", tampilan daftar ringkas ☰ (`mhr_deck_view`). Tombol utama "Open in Builder"; aksi lain di menu ⋯
  (publish/unpublish, riwayat versi, bandingkan dengan deck aktif, pratinjau, hapus). Klik gambar = pratinjau.
- **Card Collection per set:** deretan kotak set (Starter / Expansion / Promo & other dari `window.SETS`, plus
  "All") dengan progres, ringkasan set (% dimiliki, belum punya, versi dimiliki, salinan spare = di atas 3),
  tombol **Copy missing list** dan **Copy spare list** (teks untuk WhatsApp). Filter baru: Has spare copies,
  Missing versions. Set terakhir diingat (`mhr_coll_set`).
- **Koleksi dicatat per versi** (keputusan pemilik: pilihan B). Kunci `collection.cards`: versi utama (`ra[0]`)
  tetap nomor polos `SD05-001` (format lama, jadi **data lama otomatis = versi utama, tanpa migrasi**), versi
  lain pakai akhiran kode rarity seperti nama berkas gambar: `SD05-001_SEC`, `SP01-021_HR_616`. Tidak ada
  perubahan tabel Supabase. Kartu dengan >1 versi punya tombol **Versions** berisi penghitung per versi.
- Deck Builder tetap menghitung total semua versi per nomor kartu (`setDeckCollection` → `collTotals`,
  `deckColl.raw` = peta asli). "I bought these" menambah ke versi utama tanpa menghapus kunci versi lain.

**Events — semua akun boleh membuat event** (keputusan pemilik, ditinjau ulang nanti):
- Tombol "＋ New event" tampil untuk semua akun login (belum login: "Log in to create an event").
- Rem anti-spam di Supabase: akun biasa maksimal **10 event yang belum selesai**; organizer terverifikasi
  (tabel `organizers`) dan admin tanpa batas. Pesan error ramah kalau batas tercapai.
- **Publish ke Tournament Decks tetap hanya organizer terverifikasi + admin** (supaya halaman Tournament Decks
  tidak diisi turnamen palsu). Pembuat event biasa melihat catatan cara verifikasi (DM @deteprtm).
- Kotak admin "Organizers" jadi "Verified organizers".
- Migrasi `mhr_decklab_v705_open_events.sql` (folder internal) **sudah dijalankan di Supabase production
  23 Okt 2026** (atas persetujuan pemilik) dan dicek: policy "events insert" baru aktif, publish punya cek
  `NOT_VERIFIED`, `mhr_open_event_count` hanya untuk authenticated.

**Pop-up iklan dilepas:** tag `promo-popup.js` dihapus dari `index.html` (kontrak kampanye Era of Spiders +
Asia Peak Invitational selesai 23 Okt 2026). Berkasnya masih ada di repo untuk kampanye berikutnya.

Cache-buster: `events-ui.js?v=7.05`. Versi 7.05 (komentar, meta, footer).

**Verifikasi:** Playwright lokal (server tiruan) 50 cek lulus: tab & ingatan tab/set/pin setelah reload, 8 deck +
Show all, pin, pencarian nama deck & nomor kartu, filter warna/publik, urutan, menu ⋯ (buka/tutup, compare,
publish), pratinjau, tampilan daftar; koleksi per set (SD05 18 kartu, SP01, All + cari), panel versi, simpan kunci
`SD05-001_MR`, ketik 0 menghapus kunci, filter missing/spare/versions, teks copy list; Deck Builder menjumlahkan
versi, "I bought these" mempertahankan kunci versi; Events: akun biasa bisa membuat event, event ke-11 ditolak,
tombol publish hanya untuk organizer terverifikasi; mobile 390 px tanpa scroll horizontal; tanpa error JS.
Migrasi SQL diuji di PostgreSQL 16 lokal (emulasi `auth.uid()`): batas 10, `organizer_id` palsu ditolak, publish
akun biasa → `NOT_VERIFIED`, organizer lolos, anon ditolak, aman dijalankan ulang.

### Data — README: bagian baru "Logo & aset brand" + Panduan Logo dilengkapi daftar file — 22 Oktober 2026 *(`README.md`)*

- Bagian baru **§ Cara update → Logo & aset brand**: lokasi file logo (repo `icons/`, Drive `Web Ready`, folder internal),
  tabel file yang dipakai situs, file lain yang tersedia, dan cara mengganti logo (nama file sama + naikkan `?v=`).
- Dokumen **MHR Deck Lab — Panduan Logo** ditambah bagian "File logo siap pakai" (contoh gambar tiap varian + tabel
  nama file & lokasi); dua catatan lama di tabel ukuran disesuaikan dengan file yang sudah jadi.
- `mhr-icon-transparent.png` disalin ke Drive `Web Ready` (sebelumnya hanya ada di folder internal sebagai
  `Icon MHR Deck Lab.png`). Tidak ada perubahan kode, versi tetap v7.04.

### v7.04 — Perbaikan: popup detail kartu bisa di-scroll kalau isinya lebih tinggi dari layar — 22 Oktober 2026 *(`index.html`)*

- Laporan pemilik (screenshot BP01-107 「Freedom Radiance」 Captain America di desktop): isi popup (efek + Related cards +
  Tournament usage + tombol Add to deck) melebihi tinggi layar dan tidak bisa di-scroll. Penyebab: `.lb` memakai
  `align-items:center` tanpa `overflow`, sementara body dikunci `overflow:hidden` saat popup terbuka — bagian atas & bawah
  terpotong. Di mobile (≤760px) sudah ada `overflow-y:auto`, jadi masalahnya hanya di layar lebar.
- `.lb` sekarang `overflow-y:auto; overscroll-behavior:contain` di semua ukuran layar; `.lb-inner` diberi `margin:auto`
  (tetap di tengah kalau muat, mulai dari atas kalau lebih tinggi dari layar).
- Desktop (≥761px): kolom gambar kartu `position:sticky; top:0`, jadi gambar tetap terlihat saat info di-scroll.
- `scrollTop = 0` setiap popup dibuka / pindah kartu (popup kartu & popup Rush Point). Versi 7.04.

**Verifikasi:** Playwright lokal 1900×860, 1366×640 dan 390×844 dengan isi Tournament usage panjang: popup bisa di-scroll
sampai tombol Add to deck, atas popup tetap terlihat saat scroll 0, gambar menempel di desktop, tanpa error JS.

### v7.03 — Logo baru: kipas 6 kartu warna + huruf M (header, favicon, ikon app, preview link, kop PDF) — 21 Oktober 2026 *(`index.html`, `og-image.jpg`, `icons/logo-header.png`, `icons/favicon-16.png`, `icons/favicon-32.png`, `icons/apple-touch-icon.png`, `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`, berkas BARU `icons/logo-light.png`)*

- Logo final pemilik (6 kartu: merah, kuning, biru, hijau, oranye, ungu + huruf M di kartu ungu, wordmark "MHR DECK LAB")
  menggantikan logo lama. Panduan pemakaian: dokumen "MHR Deck Lab — Panduan Logo" (Claude Docs). Sumber gambar & semua
  varian: Google Drive `TCG/Marvel Hero Rush/MHR Deck Lab/Icon MHR Deck Lab/MHR Deck Lab Icon (New)/` (MASTER, 1–9, `7.jpg`);
  berkas siap pakai ada di subfolder **`Web Ready/`** (juga versi transparan latar gelap/terang, watermark putih, foto profil 1080).
- Cara membuat berkas web (semua sumber AI berformat JPG tanpa transparansi): latar gelap #0E1319 dihapus jadi alpha
  (jarak warna per piksel + un-premultiply), lalu dipotong rapat:
  - `icons/logo-header.png` 801×220 (dari MASTER) — `<img>` header diubah ke `width="801" height="220"`.
  - `icons/logo-light.png` 801×220 (dari varian latar terang folder 4, latar putih dihapus) — dipakai **kop PDF decklist**:
    `pdfMuatLogo()` sekarang memuat berkas ini dan `PDF_LOGO_KONTUR = 0` (langkah kontur gelap dilewati; `if(r > 0)`).
  - Favicon 16/32 dari `7.jpg` (kartu ungu + M, sudut putih JPG diganti latar gelap + sudut membulat transparan);
    `apple-touch-icon.png` 180 penuh tanpa transparansi; `icon-192/512` & `icon-maskable-512` dari ikon kipas tanpa tulisan
    (maskable: ikon ±62% di tengah, aman untuk potongan lingkaran Android).
  - `og-image.jpg` 1200×630 (dipotong dari varian preview 1200×896 folder 8). `og:image` → `og-image.jpg?v=7.03`.
- Cache-buster `?v=7.03` ditambahkan ke favicon, apple-touch-icon dan logo header (Cloudflare menyimpan gambar ±4 jam per
  alamat). `manifest.json` tidak diubah (nama berkas ikon sama). Versi 7.03 (komentar, meta, footer).
- **Belum diubah:** halaman statis `cards/*.html` & `news/*.html` memakai og-image/ikon dengan nama yang sama, jadi otomatis
  ikut baru setelah cache habis; logo di template konten sosmed (folder internal `Icon MHR Deck Lab`) masih logo lama.

**Verifikasi:** Playwright lokal — logo header 801×220 tampil 204×56 (desktop) / 160×44 (mobile), tanpa error JS;
`pdfMuatLogo()` menghasilkan logo 803×222 tulisan gelap di latar putih. Berkas di folder Web Ready dicek ulang per piksel.

### Data — Jadwal Weekly Rush LGS: tambah Goblin Hut Tabletop & Midgard Games (Jakarta) — 21 Oktober 2026 *(`data.js`, `index.html`)*

- **Goblin Hut Tabletop** (Goblin Hut Board Game Ground, Jl. Puri Indah Raya, Kembangan, Jakarta Barat): Rabu 19:30 WIB,
  Instagram `@goblinhut.tabletop`. Nama dari pemilik tertulis "Tabtletop" — dianggap salah ketik, dipakai "Tabletop" sesuai Instagram.
- **Midgard Games** (Midgard Games and Cafe, Jl. Krekot Bunder Raya, Sawah Besar, Jakarta Pusat): Kamis 19:00 WIB,
  Instagram `@midgardgames.id`.
- `LGS_UPDATE` → 21 October 2026; sesuai aturan cache-buster `index.html` → `data.js?v=7.02-lgs1021`.

### Data — Catatan aturan Supabase: tabel baru wajib `GRANT` mulai 30 Oktober 2026 — 21 Oktober 2026 *(`README.md`)*

- Email Supabase 20 Okt 2026: mulai 30 Okt 2026, tabel baru di schema `public` tidak otomatis bisa diakses Data API.
  Tidak ada perubahan yang dibutuhkan untuk tabel yang sudah ada; semua migrasi sejak v6.97 sudah menulis `grant`
  secara eksplisit.
- README § Cara update: aturan tetap untuk migrasi berikutnya (RLS + `grant` eksplisit per role, `revoke` untuk
  tabel rahasia & RPC, cek `has_table_privilege` saat uji lokal).

### v7.02 — SD05, SD06 & PB02 masuk halaman Kartu & Deck Builder (pre-release, terjemahan belum resmi) — 19 Oktober 2026 *(`cards.js`, `index.html`, `set-ui.js`, `events-ui.js`, `home-ui.js`, `data.js`, `spoilers.js`, `tools/generate_api.js`, 63 gambar baru di `images/`, 59 halaman baru di `cards/`, `sitemap.xml`)*

Permintaan pemilik: SD05/SD06/PB02 sudah bisa dilihat di halaman Kartu dan dipakai di Deck Builder, dengan catatan
bahwa teksnya masih terjemahan belum resmi dan akan diperbarui berkala begitu teks resmi Indonesia & Inggris terbit di
situs resmi. Per 19 Okt 2026 daftar kartu resmi versi Indonesia & Inggris (API `server.marvelherorush.com`) belum memuat
ketiga set ini — baru versi China.

- **`cards.js`: +57 kartu (61 cetakan)** — SD05-001..018 (Orange), SD06-001..018 (Purple), PB02-001..021 (10 Orange,
  10 Purple, 1 Kuning). SD05-001 & SD06-001 `ra:["UR","MR","SEC"]`. Statistik/trait sama dengan audit sebelumnya
  (versi final PB02-002 & PB02-004). Field baru **`fan:2`** = `nm/e` (Indonesia) DAN `nm_en/e_en` (Inggris) dua-duanya
  fan-translation dari teks resmi China (dicek ke gambar kartu). Gaya teks mengikuti kartu resmi yang sudah ada
  (`[TRIG](FIELD) …`, `TRIG【FIELD】:…`, pengingat [UNIQUE]/[COUNTER]/[BLOCK] seperti SP01). Kata kunci baru tanpa
  nama resmi: 猛袭 = **RAMPAGE** (SD06-001), 速攻 = **QUICK STRIKE** (SD05-003), lengkap dengan teks pengingatnya.
  `RUSH_POINTS` + SD05-019 & SD06-019 dengan field baru `cn:1` (baru ada di daftar resmi China).
- **Gambar:** 63 berkas `images/<no>.jpg` / `images/<no>_<RAR>.jpg` (500×698) dari daftar kartu resmi China
  marvelherorush.com/cn, ber-watermark SAMPLE. Tidak ada `images/en/`; `artDir()` langsung memakai `images/` untuk
  kartu `fan:2` supaya mode EN tidak menembak 404 dulu.
- **`index.html`:** `isFanEn()`; `cardLangInfo()` + `fanEn`; lencana **"ID*+EN*"** (tooltip `langFan2Tip`); catatan
  merah `langFan2Note` di lightbox + baris "Indonesian release: 14 November 2026. Not tournament-legal in Events until
  then." (`setBelumRilis()`, `tglRilis()`); kotak catatan **`#fan2Note`** di atas daftar kartu (halaman Kartu & Deck
  Builder) setiap kali hasil filter memuat kartu `fan:2` (`fan2BannerUpdate()`). Kode link deck: **J=SD05, K=SD06,
  L=PB02** (`SER2L`; huruf lama tidak berubah). Kemampuan kunci + RAMPAGE* / QUICK STRIKE* (MECH, KEY_ABIL,
  `fxStripReminders`). Label Rush Point `rpLangCn`. Versi 7.02, cache-buster `?v=7.02` (termasuk events*.js).
- **`data.js`:** SD05/SD06/PB02 `status:'rilis'` (kartunya kini di cards.js) dengan `rilis.id:'2026-11-14'` →
  PRE-RELEASE. Deskripsi "All 18 cards revealed" → "18 cards".
- **`set-ui.js`:** `preRel(s)` — set `rilis` yang `rilis.id`-nya belum lewat tampil di "Coming soon to Indonesia"
  dengan lencana PRE-RELEASE (+ OUT IN CHINA), catatan "cards are already in the Cards page and the Deck Builder, but
  aren't tournament-legal…", dan kotak "Unofficial translation" untuk set yang memuat kartu `fan:2`. Otomatis pindah
  ke "Released" mulai 14 Nov 2026 (catatan terjemahan tetap ada selama `fan:2`).
- **`events-ui.js`:** cek legalitas decklist menolak kartu dari set yang belum rilis di Indonesia ("it uses SD05/SD06
  cards, which aren't released in Indonesia until 14 November 2026"); teks aturan → "cards released in Indonesia only".
  Otomatis legal mulai 14 Nov 2026.
- **`home-ui.js`:** "Browse by set" memberi label "· pre-release".
- **`spoilers.js`:** dikosongkan (`window.SPOILERS = []`), siap untuk spoiler set berikutnya.
- **`tools/generate_api.js`:** set PRE-RELEASE tidak ikut API mitra (api/v1 tidak berubah). **Jalankan ulang
  `node tools/generate_api.js` setelah 14 Nov 2026** supaya SD05/SD06/PB02 masuk API.
- `python3 tools/generate_card_pages.py`: 59 halaman baru di `cards/` (57 karakter + 2 Rush Point), sitemap 412 URL.
- **Server (dicek langsung di Supabase, 19 Okt 2026):** kode deck TIDAK dibatasi huruf seri — fungsi
  `mhr_event_apply_decklist` cuma mensyaratkan awalan `1.` dan maks. 2000 karakter (`BAD_DECKLIST`), constraint
  `event_decklists_deck_code_check` sama (`^1\.` + ≤ 2000), `decks_code_len` ≤ 1000. Huruf J/K/L aman, tidak perlu
  migrasi SQL.
- **Begitu teks resmi terbit:** ganti `nm/e` dan/atau `nm_en/e_en`, ubah `fan:2` → `fan:1` (kalau baru EN yang
  resmi) atau hapus `fan`, ganti gambar (dan isi `images/en/`), lalu jalankan kedua skrip generator.

**Verifikasi:** `node --check` semua JS yang diubah. Chromium headless (1280 px & 390 px): DB 350 kartu; filter seri
memuat PB02/SD05/SD06; SD05 = 18 kartu + kotak catatan; lightbox SD06-001 (lencana ID*+EN*, catatan merah, baris rilis
Indonesia, varian UR/MR/SEC); mode EN PB02-002 teks Inggris + gambar `images/` tanpa 404; kode deck
`1.VGVzdA.J0011K0103L0212A0013` di-decode utuh (unknown 0); `#set` 3 set PRE-RELEASE; `#set/SD06` 20 cetakan + catatan;
Deck Builder filter PB02 = 21 kartu; Rush Point SD05-019 berlabel versi China; tanpa error JS, tanpa scroll horizontal.

### Data — Audit SD05, SD06 & PB02 vs daftar kartu resmi China + hitung mundur rilis Indonesia 14 November (SD05, SD06 & PB02) — 19 Oktober 2026 *(`spoilers.js`, `data.js`, 5 gambar baru di `images/news/sd05-sd06-china-release-all-cards/`)*

Dibandingkan dengan daftar kartu resmi marvelherorush.com/cn (API `server.marvelherorush.com/marvel/card/list`, 19 Okt
2026): nomor, rarity, warna, Lv, R, Power, trait, teks efek dan gambar tiap cetakan. Kalau teks di database situs resmi
berbeda dengan gambar kartunya, yang dipakai teks pada gambar.

- **Cetakan yang belum ada (+3 → 61 total):** SD05-001 Odin **UR** dan **SEC** (sebelumnya cuma MR), SD06-001 Thanos
  **MR** (sebelumnya UR + SEC). Teks sama dengan versi UR; versi UR jadi entri dengan teks lengkap. Catatan: database
  situs resmi menulis "抽2/3张" (Odin MR/SEC) dan "Lv5/Lv6" (Thanos MR/SEC), padahal di gambar kartunya semua
  "抽1张" / "Lv4" — dianggap salah input situs resmi.
- **PB02-002 Goose berubah dari versi spoiler:** Power 1000 → **2000**, efek ke-2 sekarang TRIG【BATTLE】 (masuk
  field, kalau Rush Point di Timeline kita lebih sedikit dari lawan, boleh attach 1 karakter lawan Lv3 ke bawah di
  BATTLE ke kartu ini). Gambar diganti versi final.
- **PB02-004 Gamora:** versi final menaruh kartu ke **BATTLE** (战区), bukan ke field. Gambar diganti versi final.
- **SD05-012 Sif:** kata kunci di kartu **BLOCK** (拦截), sebelumnya salah tertulis UNIQUE.
- **Nama (salah baca karakter):** SD05-008 「秘境守护」 → *[Secret Realm Guardian]* (sebelumnya "Hidden Mirror");
  SD06-012 「巨擎冲撞」 → *[Colossal Ram]* (sebelumnya "Colossal Palm Slam").
- Sisanya (PB02 lain, SD05-002..018, SD06-002..018) cocok. Kartu RUSH POINT SD05-019 / SD06-019 sengaja tidak
  dimasukkan. "Kuning" pada PB02-021 memang kunci warna internal (bukan salah).
- **`data.js`:** `SETS` SD05 & SD06 → `rilis.id: '2026-11-14'` + deskripsi ("official Indonesian release on 14 Nov
  2026", versi UR/MR/SEC). PB02 juga `rilis.id: '2026-11-14'` — promo pack, tidak dijual umum: didapat saat membeli
  SD05/SD06 atau bermain Weekly Rush di LGS (deskripsi diperbarui). `RILIS` + entri "SD05 & SD06 Starter Deck + PB02
  (Orange & Purple)" 14 Nov 2026, wilayah Indonesia, tombol "See details" → `#set` — kotak hitung mundur di
  Beranda otomatis menampilkannya (rilis terdekat yang belum lewat).
- Gambar baru (dari daftar kartu resmi, tetap ber-watermark SAMPLE): `SD05-001_UR.jpg`, `SD05-001_SEC.jpg`,
  `SD06-001_MR.jpg`, `PB02-002.jpg`, `PB02-004.jpg`. Gambar lama PB02-002/004 di `images/news/sd05-sd06-pb02/`
  dibiarkan (masih dipakai artikel berita lama). `sw.js` tidak diubah (nama berkas gambar baru).

**Verifikasi:** `node --check`; Chromium headless: Beranda menampilkan "Next release · Indonesia — SD05 & SD06 Starter
Deck + PB02 — 14 Nov 2026"; `#set/SD05` & `#set/SD06` 20 cetakan dan `#set/PB02` 21, ketiganya "Indonesia release 14 Nov 2026";
panel kartu SD05-001 SEC & PB02-002 menampilkan teks baru; tanpa error JS.

### Data — Jadwal Weekly Rush LGS: tambah Hobby Kore (Cirebon) — 20 Oktober 2026 *(`data.js`, `index.html`)*

- **Cirebon (kota baru):** Hobby Kore (Jl. Perjuangan No.10, Karyamulya, Kesambi, Kota Cirebon), Sabtu 15:00 WIB,
  Instagram `@hobbykore.cirebon` (parameter pelacak di link dibuang).
- Sesuai aturan cache-buster: `index.html` → `data.js?v=7.02-lgs1020b`.

### Data — Cache `data.js` diperbarui + aturan cache-buster di README — 20 Oktober 2026 *(`index.html`, `README.md`)*

- Masalah: 6 toko baru (entri di bawah) sudah ter-push, tapi pengunjung masih melihat jadwal lama karena
  `index.html` tetap memanggil `data.js?v=7.02` dan Cloudflare menyimpan isi lama di alamat itu (cache ±4 jam).
- Perbaikan: `index.html` sekarang memanggil `data.js?v=7.02-lgs1020`. Hanya baris itu yang berubah.
- README: aturan wajib cache-buster `?v=` di § Cara update (ganti `?v=` setiap kali isi berkas JS berubah, jangan
  membuka alamat `?v=` baru sebelum deploy selesai), plus pengingat di § Cara mengubah jadwal Weekly Rush LGS.

### Data — Jadwal Weekly Rush LGS: tambah 6 toko (Bandung, Kuningan, Tangerang) — 20 Oktober 2026 *(`data.js`)*

- **Bandung (kota baru):** Vega Toys & Hobbies (Jl. Banda, Selasa & Kamis 18:30), Castle Hobby Shop di Pista de Padel
  (Jl. Soekarno-Hatta, Kamis & Sabtu 19:00), Brotherhood Game Store (Sukajadi, Rabu 19:00), The Maple (Maple Board Game
  Cafe, Kopo Mas Regency, Sabtu 13:00).
- **Kuningan (kota baru):** Arc Entry (Jumat 17:00). Link Maps dari toko mengarah ke titik "Highland Bakery & Cafe", Kuningan.
- **Tangerang:** Gameopoly Board Game Cafe (Gading Serpong, Selasa 19:30) — belum ada Instagram, tombol Instagram
  memakai pencarian Google otomatis.
- Semua WIB, Instagram dari link yang dikirim pemilik (parameter pelacak dibuang). `LGS_UPDATE` → 20 October 2026.

### v7.01 — Events: daftar tanpa akun (tamu), pengaturan decklist, cek legalitas decklist — 19 Oktober 2026 *(`index.html`, `events.js`, `events-ui.js`, migrasi SQL baru `mhr_decklab_v701_guests_decklist.sql` di folder internal)*

- **Daftar tanpa akun (opsi per event):** form event punya centang *Allow registration without an account (guests)*.
  Kalau aktif, pengunjung yang belum login melihat form daftar tamu (nama + decklist bila dipakai). Server
  (`mhr_register_guest`) mengembalikan kode rahasia yang disimpan di localStorage browser tamu
  (`mhr_event_guest`), sedangkan database hanya menyimpan hash SHA-256-nya di tabel `event_guest_tokens` (tanpa akses
  anon/authenticated). Dengan kode itu tamu bisa melihat meja & decklist sendiri, ganti nama/decklist, atau batal
  daftar (`mhr_guest_get/update/withdraw`) dari perangkat yang sama. Tamu diberi label **Guest** di daftar pemain.
  Tautan *Register someone else on this device* untuk tablet toko yang dipakai bergantian (pendaftaran lama tetap ada).
  Pengaman: harus diaktifkan organizer, kuota (`max_players`, maks. 512), nama tidak boleh dobel dalam satu event
  (berlaku juga untuk pendaftaran akun), organizer bisa menghapus pemain.
- **Decklist per event:** *Required — legal 50-card deck* / *Optional* / *Not used* (`events.decklist_mode`). Optional:
  pilihan default "— No decklist —", organizer melihat "—" (bukan "missing") dan bisa *Remove decklist*. Not used: kolom
  decklist, tombol Set deck dan tombol Publish ke Tournament Decks disembunyikan. Event lama otomatis *Required*, tanpa tamu.
- **Cek legalitas decklist:** 50 kartu tepat (101.1.b), maks. 2 warna (101.1.c), maks. 3 kartu dengan nama karakter
  sama (101.1.d), semua kartu ada di database (kartu belum rilis / kode rusak ditolak). Pemain (akun & tamu): pendaftaran
  ditolak dengan alasan per poin. Organizer (walk-in / Set deck): peringatan + konfirmasi, lalu ditandai **⚠ Not legal**
  (bisa diketuk untuk melihat alasan), kotak peringatan di tab Players, dan peringatan saat Start event. Cek dilakukan di
  browser (database belum punya data kartu); server tetap memeriksa format kode deck (`BAD_DECKLIST`).
- Pesan error baru: NAME_TAKEN, NAME_REQUIRED, GUESTS_NOT_ALLOWED, BAD_DECKLIST, BAD_TOKEN. Versi 7.01, cache-buster `?v=7.01`.
  Catatan deploy: `events.js` & `events-ui.js` memakai `?v=7.01b` karena URL `?v=7.01` sempat ter-cache Cloudflare
  (4 jam) dengan isi lama — dipanggil sebelum GitHub Pages selesai deploy.

**Verifikasi:** migrasi dijalankan 2× di PostgreSQL 16 lokal + 31 skenario (default event lama, tamu ditolak bila
dimatikan, nama dobel ditolak termasuk beda huruf besar/kecil, kode deck rusak ditolak, kode tamu salah ditolak, anon tidak
bisa membaca token/decklist atau memanggil helper, mode optional/none, kuota penuh, batal daftar setelah event mulai ditolak,
orang lain tidak bisa menyalakan tamu). Dijalankan di Supabase produksi 19 Okt 2026 dan dicek: 3 kolom baru, 8 fungsi, RLS
token aktif, anon tidak punya akses token/helper/RPC akun, 2/2 event lama tetap required tanpa tamu. Playwright 35 cek
lulus tanpa error JS (form tamu, deck 51 kartu / 3 warna / link rusak ditolak, nama dobel, edit tamu, tablet bersama,
walk-in tidak legal ditandai, peringatan Start, tamu melihat mejanya, mode none & optional, mobile 390px); uji v6.99 (33)
dan Top 16 (9) tetap lulus.

### v7.00 — Events: pilihan Top 16 — 19 Oktober 2026 *(`index.html`, `events.js`, `events-ui.js`, migrasi SQL baru `mhr_decklab_v700_top16.sql` di folder internal)*

- Pilihan **Top cut** di form event sekarang: None / Top 2 / Top 4 / Top 8 / **Top 16**.
- Bracket Top 16 (`MHRSwiss.BRACKET[16]`): meja 1–8 = 1v16, 8v9, 4v13, 5v12, 2v15, 7v10, 3v14, 6v11 — urutannya dibuat
  supaya pemenang meja 1+2, 3+4, … bertemu di ronde berikutnya, jadi Top 8 berikutnya tetap 1v8 4v5 2v7 3v6 (kalau
  seed tertinggi selalu menang). Peringkat akhir: 1st, 2nd, Top 4, Top 8, Top 16, lalu 17th… dari Swiss.
- Label ronde top cut: Top 16 → **Quarterfinals** (sebelumnya tertulis "Top 8") → Semifinals → Final.
- Publikasi ke Tournament Decks memakai jumlah top cut event (16 deck untuk Top 16; batas RPC 64 baris, aman).
- **Migrasi DB:** batas `events_top_cut_check` diganti jadi `top_cut in (0, 2, 4, 8, 16)`. Tanpa migrasi ini, menyimpan
  event Top 16 akan ditolak database.
- Versi 7.00, cache-buster `?v=7.00` (kecuali `qrcode.js?v=6.99` yang tidak berubah).

**Verifikasi:** migrasi dijalankan 2× di PostgreSQL 16 lokal (idempotent; 16 diterima, 32 ditolak). Uji Node 20 pemain
5 ronde Swiss → Top 16 → QF → SF → Final: pairing dan label peringkat sesuai; kurang dari 16 pemain aktif → `null`
(UI menampilkan "Not enough active players"). Playwright: 18 pemain walk-in, 4 ronde Swiss → Top 16 (8 meja) →
Quarterfinals → Semifinals → Final → klasemen 1st/2nd/2× Top 4/4× Top 8/8× Top 16/17th/18th → publish 16 deck, tanpa
error JS (9 cek); uji alur v6.99 (33 cek) tetap lulus.

### Data — Jadwal Weekly Rush LGS: tambah Draagoons Hobby Shop (Tangerang Selatan) — 19 Oktober 2026 *(`data.js`)*

- Toko baru **Draagoons Hobby Shop** (Ruko Kav 31A no 2, Jl. Sutera Utama, Pakualam, Serpong Utara, Tangerang Selatan):
  Rabu 19:30, Jumat 19:30, Minggu 16:00 WIB, format Constructed (dari poster Weekly Events toko). Instagram
  `@draagoonshobbyshop`, tombol "Chat store" ke WhatsApp toko 0858-9998-7769 (field `hp`).
- `LGS_UPDATE` → 19 October 2026.

### v6.99 — Events: QR code event + penjelasan tiebreaker (OMW/GW/OGW) — 19 Oktober 2026 *(`index.html`, `events-ui.js`, berkas BARU `qrcode.js`)*

- **QR code event:** tombol **📱 QR code** dan **🔗 Copy link** di kepala halaman event (tampil untuk semua orang
  setelah event keluar dari draft; organizer/admin juga melihatnya saat draft). QR code membuka modal berisi kartu
  1080×1350 (judul "SCAN FOR LIVE PAIRINGS & STANDINGS", nama event, tanggal · LGS, QR, URL) dengan tombol
  **Download PNG**, **Print** (iframe tersembunyi), dan **Copy link**. Isi QR = `https://mhrdecklab.com/#event/<id>`.
  Pustaka QR `qrcode.js` = qrcode-generator 1.4.4 (Kazuhiko Arase, lisensi MIT), dimuat lazy hanya saat tombol diklik.
- **Penjelasan tiebreaker:** di tab Standings ada panel lipat "How are the tiebreakers calculated?" yang menjelaskan
  match points (3/1/0, bye = menang), OMW% (min. 33%), GW% (min. 33%), OGW%, bye bukan lawan — standar MTG Tournament
  Rules Appendix C yang dipakai mesin `MHRSwiss` sejak v6.98.
- Catatan nomor meja (tidak berubah, sudah begitu sejak v6.98): ronde 1 acak; mulai ronde 2 pairing diurutkan dari
  klasemen sehingga **meja 1 = pemain dengan poin tertinggi**; bye selalu di meja terakhir; Top cut meja 1 = seed 1 vs 8 (atau 1 vs 4).
- Teks versi di footer diperbarui (sebelumnya masih v6.68). Versi 6.99, cache-buster `?v=6.99`.

**Verifikasi:** uji Playwright alur penuh event (33 cek lulus, tanpa error JS) + cek baru: panel tiebreaker ada,
kartu QR 1080×1350 PNG, nama file unduhan `.png`, Copy link menyalin URL event; QR hasil render didekode OpenCV
kembali ke URL event yang benar. Tampilan modal dicek di desktop & mobile 390px.

### v6.98 — Tahap 3: Events — turnamen LGS (pendaftaran, decklist, pairing Swiss, Top cut, klasemen) — 16 Oktober 2026 *(`index.html`, berkas BARU `events.js` & `events-ui.js`, migrasi SQL baru `mhr_decklab_v698_events.sql` di folder internal)*

**⚠️ WAJIB sekali di Supabase:** SQL Editor → New query → tempel isi `mhr-deck-lab-internal/mhr_decklab_v698_events.sql`
→ Run (aman dijalankan ulang). Sebelum itu halaman Events hanya menampilkan "Events aren't switched on yet".
Harga/stok toko mitra sengaja BELUM dikerjakan (keputusan pemilik).

Keputusan pemilik: penyelenggara = admin + akun **Organizer** (pemilik/staf LGS, ditunjuk admin); pendaftaran online
(akun) + walk-in tanpa akun; hasil match diisi organizer; decklist wajib dan rahasia sampai event selesai, lalu deck
Top-cut dipublikasikan ke Tournament Decks.

- **Halaman baru `#event`** (tab "🏟 Events" + tautan di Tournament Decks): daftar event Live / Registration open /
  Drafts (hanya pemiliknya) / Finished. Admin melihat kotak **Organizers** (tambah lewat username + nama toko, hapus).
- **`#event/<id>`**: info event (tanggal, jam, toko, lokasi, Bo1/Bo3, jumlah ronde, Top cut, kuota, catatan), kotak
  pemain (daftar dengan nama + deck dari "Deck Saya" atau tempel link/kode; lihat/ganti decklist; batal daftar; saat
  event berjalan: "Round 3 · Table 5 — you vs Sari"), tab **Players · Pairings · Standings**. Halaman memuat ulang
  sendiri tiap 20 detik selama event Live (dilewati kalau ada form yang sedang diisi / modal terbuka).
- **Kontrol organizer:** Edit · Open registration · Start event (pairing ronde 1, pendaftaran ditutup, jumlah ronde
  dikunci — "Auto" = ⌈log₂ pemain⌉) · isi hasil per meja (Bo1: P1 wins / Draw / P2 wins / DL; Bo3: 2-0 2-1 1-1 1-2
  0-2 / DL; ✕ hapus hasil) · Pair next round · Re-pair (kalau belum ada hasil) · Undo round · Drop/Undrop pemain ·
  tambah walk-in (decklist wajib) · Set deck / Rename / hapus pemain · Start Top N · Pair next top-cut round · Finish
  · 📋 Copy pairings (teks WhatsApp + link live) · **Publish Top decks to Tournament Decks** (bisa diulang = update
  baris yang sama) · Reopen · Delete.
- **Mesin Swiss (`MHRSwiss` di events.js, fungsi murni):** menang 3 / seri 1 / kalah 0, bye = menang (2-0 Bo3);
  tiebreaker poin → OMW% → GW% → OGW% (minimum 33%, bye bukan lawan); ronde 1 acak, berikutnya urut klasemen tanpa
  rematch (backtracking), bye ke peringkat terbawah yang belum pernah bye, pemain drop tidak dipasangkan. Top cut
  1v8 4v5 2v7 3v6 / 1v4 2v3 / 1v2, tanpa seri; peringkat akhir 1st, 2nd, Top 4, Top 8, lalu 9th… dari Swiss.
  Publikasi: deck Top cut (atau Top 4 / Top 8 kalau tanpa cut, tergantung jumlah pemain), nama deck otomatis dari
  warna ("Red - Green"), `cr` = nama pemain.
- **Database (`mhr_decklab_v698_events.sql`):** tabel `organizers`, `events`, `event_players`, `event_decklists`,
  `event_matches` + RLS: event draft hanya terlihat oleh pembuatnya/admin; peserta & pairing terlihat publik setelah
  draft; **decklist hanya bisa dibaca pemiliknya, organizer event, dan admin** (anon tidak punya akses sama sekali);
  tulis peserta/pairing/hasil hanya organizer event/admin. RPC security definer: `mhr_register_for_event`
  (cek status, kuota, dobel, decklist wajib), `mhr_update_registration`, `mhr_withdraw_from_event`,
  `mhr_publish_event` (organizer tidak perlu hak tulis `tournaments` — deck diambil dari tabel decklist di server).
  Memakai `mhr_is_admin()` dan `set_updated_at()` yang sudah ada.
- Versi 6.98, cache-buster `?v=6.98` (termasuk 2 berkas baru). `sw.js` tidak diubah (berkas JS lokal network-first).

**Verifikasi:** migrasi diuji di PostgreSQL 16 lokal dengan peniruan Supabase (`auth.uid()`, role anon/authenticated,
`mhr_is_admin`, tabel `tournaments` dengan RLS admin) dan dijalankan 2×: 19 skenario RLS/RPC lulus (non-organizer
tidak bisa membuat event / mengangkat diri jadi organizer, draft tersembunyi, daftar ditolak saat tutup / dobel /
tanpa decklist / penuh, pemain tidak bisa melihat decklist orang lain atau menulis pairing, anon ditolak membaca
decklist, publish ditolak sebelum selesai & untuk orang lain, publish ulang meng-update baris yang sama, organizer
tidak bisa mengubah event orang lain, hapus event menghapus semua turunannya tapi tidak menghapus Tournament Decks).
Mesin Swiss diuji unit (Node): 7 ukuran event 3–27 pemain tanpa rematch, satu bye per pemain, drop dihormati, bracket
Top 8 & peringkat akhir. Alur penuh di Chromium headless (server tiruan): admin menunjuk organizer → event dibuat →
7 pendaftaran online + batal + 2 walk-in → start (bye) → 3 ronde dengan drop & re-pair → Top 4 → final → finish →
publish 4 deck → publish ulang → privasi decklist → tampilan HP 390 px tanpa scroll horizontal: 29/29 lulus, tanpa
error JS. Tes v6.95 (27), v6.96 (32), v6.97 (32) tetap lulus.

### v6.97 — Tahap 2: riwayat versi deck (lihat, bandingkan, kembalikan versi lama) — 16 Oktober 2026 *(`index.html`, `decks.js`, migrasi SQL baru `mhr_decklab_v697_deck_versions.sql` di folder internal)*

**⚠️ WAJIB sekali di Supabase:** buka Dashboard Supabase → SQL Editor → New query → tempel isi
`mhr-deck-lab-internal/mhr_decklab_v697_deck_versions.sql` → Run. Aman dijalankan ulang. Sebelum migrasi
dijalankan, tombol riwayat hanya menampilkan pesan "Version history isn't switched on yet" (tidak ada error).

- **Database:** tabel `public.deck_versions` (`id, deck_id → decks on delete cascade, owner_id, name, deck_code,
  label, created_at`) + RLS: hanya pemilik yang bisa baca/tambah/hapus versi deck miliknya; versi tidak bisa diubah
  (tidak ada policy update). Trigger `decks_snapshot_version` (BEFORE UPDATE di `decks`, security definer): tiap
  `deck_code` berubah, isi SEBELUMNYA disimpan sebagai versi otomatis — maksimal satu per 30 menit per deck,
  supaya sinkron otomatis v6.95 (tiap ~2,5 detik) tidak membanjiri tabel; rename saja / ubah publik tidak membuat
  versi. Disimpan 30 versi otomatis + 20 versi bernama terbaru per deck (trigger `deck_versions_trim_manual`).
- **decks.js:** `listVersions(deckId)`, `saveVersion({deckId,name,deckCode,label})`, `removeVersion(id)`; error
  tabel belum ada (PGRST205/42P01) ditandai `missing:true`.
- **UI:** tombol "🕘 Version history" di panel deck dan "🕘 History" di daftar deck Dashboard. Modal menampilkan
  "Now" + daftar versi (waktu relatif & lengkap, label 📌 atau "Auto-saved before editing", jumlah kartu, selisih
  `+x −y` vs sekarang, bar warna). Aksi: "📌 Save current as version" (nama bebas), "⇄ Compare" (memakai fitur
  bandingkan v6.96), "↩ Restore" (isi sekarang otomatis disimpan dulu sebagai versi "Before restore", lalu deck
  diganti dan tersinkron ke akun), 🗑 hapus versi. Hanya untuk pengguna login; deck kosong / belum tersimpan diberi
  pesan yang jelas.
- **Perbaikan v6.96:** koleksi yang masih kosong (pengguna yang belum pernah memakai Koleksi di Dashboard) tidak lagi
  menampilkan kotak koleksi dan badge merah `0/3` di semua kartu; begitu satu kartu dicatat di Dashboard, fitur
  koleksi di Deck Builder langsung aktif.
- Versi 6.97, cache-buster `?v=6.97`. `sw.js` tidak diubah.

**Verifikasi:** migrasi diuji di PostgreSQL 16 lokal dengan skema `decks` dan peniruan `auth.uid()`/role
`authenticated` Supabase, dijalankan 2× (idempotent): 2 edit cepat = 1 versi; rename saja = tanpa versi; edit setelah
jeda 31 menit = versi baru; pengguna lain tidak bisa melihat / menambah (termasuk memalsukan owner_id) / menghapus
versi; versi tidak bisa di-update; retensi 30 otomatis & 20 bernama; hapus deck menghapus versinya. UI diuji di
Chromium headless 1440 px & 390 px dengan server tiruan yang meniru trigger: 16 skenario × 2 lulus (pesan belum
login, versi otomatis & aturan 30 menit, daftar + selisih, simpan versi bernama, bandingkan, restore + cadangan
"Before restore" + tersinkron, hapus, tombol History di Dashboard, pesan tabel belum ada, deck kosong, tanpa error
JS). Tes v6.95 (27) dan v6.96 (32) tetap lulus.

### v6.96 — Tahap 1 riset fitur: koleksi di Deck Builder, bandingkan deck, statistik turnamen per kartu — 16 Oktober 2026 *(`index.html`)*

Hasil riset situs sejenis (Moxfield, Archidekt, Dreamborn, Limitless TCG, alat Star Wars Unlimited): fondasi MHR
Deck Lab sudah lengkap, celahnya ada di fitur yang menyambungkan data yang sudah ada. Tiga fitur tahap 1 — tanpa
tabel/RLS Supabase baru:

**1. Koleksi di Deck Builder** (pengguna login)
- Koleksi akun (`MHRCollection.get()`) dimuat saat login; badge `dimiliki/dibutuhkan` di tiap kartu daftar deck
  (List & Grid): hijau lengkap, kuning kurang, merah belum punya. Ringkasan "📦 From your collection 41 / 50" + bar.
- "Show missing only" memfilter daftar ke kartu yang kurang. "🛒 Missing cards (n)" membuka daftar kartu yang
  kurang (gambar, nomor, rarity, dimiliki, kurang) dengan aksi: Salin daftar (teks WhatsApp), "I bought these —
  add to my collection" (konfirmasi, lalu menambah jumlah ke koleksi akun via `MHRCollection.save()`), dan buka
  koleksi di Dashboard. Jumlah dihitung per nomor kartu (semua versi rarity digabung, sama seperti koleksi).
- Dashboard ↔ Deck Builder memakai peta koleksi yang sama (`collMap` / `deckColl.map`), jadi edit di Dashboard
  langsung tercermin di badge. Logout menyembunyikan semuanya.

**2. Bandingkan dua deck**
- Tombol "⇄ Compare decks" di panel deck, dan "⇄ Compare" di tiap deck Tournament Decks, User Decks (publik), dan
  deck komunitas. A = deck aktif; B = deck yang diklik, deck lokal lain, atau link/kode deck yang ditempel.
- Ringkasan: kartu sama, overlap %, jumlah kartu hanya di A / hanya di B; tiga kolom (hanya A · keduanya, termasuk
  beda jumlah `1→2` · hanya B). Klik kartu membuka lightbox di atas modal. Aksi: tukar A/B, simpan B sebagai deck
  baru (atau buka B di Deck Builder kalau B deck lokal), salin perbandingan sebagai teks.

**3. Statistik turnamen di lightbox kartu**
- Dari `TOURNAMENTS` (dimuat sekali, dipakai ulang): jumlah deck Top-cut yang memakai kartu ini (k / N dan %),
  rata-rata salinan, pemakaian 90 hari terakhir, 4 deck terbaru yang memakainya (tombol View → tampilan visual deck),
  dan kartu yang sering dipakai bersama (≥50% deck yang sama). Catatan "small sample" kalau N < 10; kartu yang
  belum pernah dipakai menampilkan "Not in any recorded Top-cut deck yet".

**Lain-lain:** modal bersama `#mxModal` (z-index 55: di atas Lihat deck, di bawah lightbox; Esc/klik latar menutup;
`closeLightbox()` tidak membuka scroll halaman selama modal masih terbuka). Teks baru di kamus T (`dlColl*`,
`miss*`, `cmp*`, `lbTny*`, `mxCopied`, `mxCopyManual`). Versi 6.96, cache-buster `?v=6.96`. `sw.js` tidak diubah.

**Verifikasi:** Chromium headless 1440 px & 390 px dengan auth/koleksi/turnamen tiruan (data 5 deck Top-cut asli):
16 skenario × 2 ukuran layar lulus — tanpa login tidak ada kotak koleksi; badge 18 kartu + ringkasan; filter
"missing only"; badge di Grid; daftar kartu kurang; "I bought these" menyimpan koleksi sekali dan semua jadi hijau;
5 tombol Compare di Tournament Decks; Yogie vs Luoyula = 10 kartu sama / 20%; kartu di modal membuka lightbox di
atasnya; simpan B jadi deck baru; tempel link sebagai B; statistik SD04-001 = 3/5 deck, rata-rata 3.0; View membuka
tampilan deck; logout menyembunyikan koleksi; tanpa error JavaScript. Tes sinkron otomatis v6.95 (27 skenario) tetap
lulus.

### v6.95 — Sinkron otomatis deck ⇄ akun (tombol "Save active deck to account" dihapus) — 16 Oktober 2026 *(`index.html`)*

Masukan komunitas: pengguna lupa menekan "☁️ Save active deck to account", lalu deck-nya tidak ada saat membuka
situs di perangkat lain. Sekarang, selama login, semua deck tersinkron otomatis dua arah. Keputusan pemilik:
sinkron dua arah; hapus deck di satu tempat = terhapus di semua perangkat; deck publik ikut ter-update.

- **Push otomatis:** tiap perubahan deck (tambah/kurang kartu, Clear, deck baru, duplikat, rename, impor, simpan
  deck dari link) dikirim ke akun ~2,5 detik sesudah perubahan terakhir, dan langsung saat tab disembunyikan /
  ditutup. Deck kosong yang belum pernah tersimpan tidak dikirim. Hook: `persist()` → `MHRCloudSync.mark()`,
  tombol ✎ → `onRename()` (baris akun yang SAMA ikut di-rename — memperbaiki catatan lama "rename = baris baru"),
  tombol 🗑 → `onDelete()` (konfirmasi menyebut "also deleted from your account on all devices").
- **Pull otomatis:** saat halaman dibuka dalam keadaan login, saat baru login, saat tab kembali aktif (paling cepat
  tiap 60 detik), dan saat koneksi kembali online. Deck baru dari perangkat lain langsung masuk ke pilihan deck;
  deck yang di-rename/dihapus di perangkat lain ikut berubah/hilang. Sinkron pertama di perangkat baru membuang
  deck bawaan kosong ("Deck 1" dst.) kalau akun sudah punya deck.
- **Konflik:** versi yang terakhir disimpan menang (waktu edit lokal vs `updated_at` server). Data lama dari sebelum
  v6.95 (punya `cloudLink` tapi tanpa info sinkron) yang isinya beda dari akun TIDAK ditimpa: dua-duanya disimpan,
  salinan dari akun diberi akhiran " (2)".
- **Ganti akun di browser yang sama:** tautan akun sebelumnya direset; deck lokal yang sudah ada tidak otomatis
  dikirim ke akun baru (hanya deck yang diedit sesudah login). Sinkron pertama sebuah browser (belum pernah
  login) mengirim semua deck berisi ke akun — menggantikan kotak tawaran "impor deck dari browser ini".
- **Gagal/offline:** status merah "Couldn't reach your account…", deck tetap aman di localStorage, coba ulang
  otomatis tiap 30 detik / saat online. Perubahan yang belum terkirim tetap tercatat setelah reload.
- **UI:** di kotak "☁️ My Decks (Account)" tombol simpan diganti baris status ("☁️ All decks saved to your account ·
  14:02") + tombol "↻ Sync now". Catatan singkat "☁️ Synced to your account" muncul di dekat pilihan deck setelah
  tiap sinkron berhasil. Tombol Load di Dashboard sekarang membuka deck yang sudah ada (bukan membuat salinan
  lokal baru); Delete di Dashboard ikut menghapus deck itu di Deck Builder.
- Status sinkron disimpan di `store`: `cloudLink`, `cloudCode`, `cloudAt`, `localAt`, `cloudPending`, `cloudDel`,
  `cloudOwner` (lihat komentar blok "SINKRON OTOMATIS DECK ⇄ AKUN"). `decks.js` dan skema/RLS Supabase **tidak
  diubah** — memakai `save()`/`listMine()`/`remove()` yang sudah ada. Kamus T: `syncSaving`, `syncOk`, `syncErr`,
  `syncNowBtn`, `syncNote`, `mDelConfirmCloud`; teks `cloudHintLoggedOut`, `cloudDeleteConfirm`, `cloudLoadOk`
  diperbarui.
- Versi 6.95, cache-buster `?v=6.95`. `sw.js` tidak diubah.

**Verifikasi:** simulasi dua perangkat di Chromium headless dengan server Supabase tiruan (auth.js/decks.js diganti
versi in-memory), 27/27 skenario lulus: deck lokal terkirim saat login pertama; debounce; perangkat B menerima deck
tanpa duplikat dan tanpa "Deck 1" kosong; edit + deck baru dari B sampai ke A; rename = baris akun yang sama; hapus
merambat ke server dan perangkat lain; last-write-wins konvergen; offline → status error → pulih otomatis; deck
kosong tidak dikirim; Load Dashboard tidak menduplikasi; data lama berbeda isi disimpan dua-duanya; ganti akun
tidak membocorkan deck akun sebelumnya; reload tidak membuat baris ganda; tanpa error JavaScript.

### v6.94 — Deck Builder: daftar kartu deck pakai gambar (List strip artwork + Grid) dan dipindah ke atas — 16 Oktober 2026 *(`index.html`)*

Masukan komunitas: daftar kartu di panel "My Deck" sebelumnya teks saja, jadi kartu sulit dikenali saat
menyusun deck. Tiga opsi disimulasikan dulu dengan deck Asia Peak Yogie (50 kartu, 18 kartu berbeda); pemilik
memilih **strip artwork + tombol Grid**.

- **List (default)** — satu baris 44 px per kartu: kotak warna kartu berisi angka level (teks gelap untuk
  Kuning/Orange), nama kartu, potongan artwork di latar (gradien gelap di kiri supaya nama terbaca), dan tombol
  − jumlah + di kanan. Klik nama/artwork membuka zoom kartu; pratinjau gambar saat hover (desktop) tetap jalan.
  Tooltip kini berisi nama lengkap + nomor + trait (nama panjang terpotong di panel 340 px).
- **Grid** — gambar kartu penuh 3 kolom, lencana putih ×jumlah, dan baris − nomor kartu + di bawahnya.
- Tombol **☰ List / ▦ Grid** di judul "Card list"; pilihan disimpan per perangkat di localStorage
  `mhr_decklist_view` (dibungkus try/catch — kalau storage diblokir, selalu mulai dari List).
- **"Card list" dipindah ke atas**, tepat di bawah kotak validasi deck dan sebelum Statistik. Dulu ada di paling
  bawah setelah semua statistik, jadi di HP harus scroll jauh di bottom sheet.
- Tombol −/+ di perangkat sentuh (`hover:none`) diperbesar ke 28 px.
- Gambar memakai `artFile()` yang sama dengan grid kartu (ikut bahasa kartu ID/EN, fallback `imgFallback()`),
  `loading="lazy"`, jadi praktis tidak ada unduhan tambahan — gambarnya sudah ter-cache dari grid kartu.
- Atribut `data-dec` / `data-inc` / `data-zoom` / `data-prev` sama dengan versi lama, jadi listener klik dan
  pratinjau hover tidak diubah. Teks baru di kamus T: `dlList`, `dlGrid`, `dlListT`, `dlGridT`.
- Versi 6.94, cache-buster `?v=6.94`. `sw.js` tidak diubah.

**Verifikasi:** Chromium headless 1440 px dan 390 px (mode sentuh): deck kosong tetap menampilkan teks kosong;
18 baris strip; tombol − lalu + mengubah total 50 → 49 → 50; klik nama membuka lightbox; ganti ke Grid → 18
gambar, `aria-pressed` benar, pilihan tetap Grid setelah reload; hover nama di desktop memunculkan pratinjau;
tanpa scroll horizontal (juga dicek di 360 px dan 921 px); nomor kartu di Grid tidak terpotong; tidak ada error
JavaScript.

### v6.93 — Halaman Set: SD05, SD06 & PB02 lengkap + label "Released in China" — 16 Oktober 2026 *(`spoilers.js`, `data.js`, `set-ui.js`, `index.html`)*

SD05 (Orange) dan SD06 (Purple) beserta PB02 rilis di China pada 16 Oktober 2026, belum di Indonesia. Ketiganya
**tetap berstatus `spoiler`** (kartu di `spoilers.js`, tidak masuk deck builder, teks = fan translation), tapi
sekarang daftar kartunya lengkap dan halaman Set menandai bahwa produknya sudah beredar di China.

- `spoilers.js`: +31 cetakan → **58 total** (SD05-001..018, SD06-001..018 + SD06-001 SEC, PB02-001..021).
  Teks dari PDF terjemahan fan (sama dengan artikel `sd05-sd06-china-release-all-cards`). Gambar memakai berkas
  yang sudah ada di repo: `images/news/sd05-sd06-pb02/`, `images/news/sd05-sd06-new-spoilers/`,
  `images/news/sd05-sd06-china-release-all-cards/` (semua ber-watermark SAMPLE, tidak ada gambar baru).
- `data.js` (`window.SETS`): nama sementara SD05 **SOUL** / SD06 **POWER** (nama produk China; tetap tampil
  "Working title" karena `nama` resmi masih kosong), deskripsi diperbarui ("released in China on 16 Oct 2026,
  Indonesian release date TBA"), tautan berita → `sd05-sd06-china-release-all-cards`.
- `set-ui.js`: fungsi `cnOut(s)` — set `spoiler` yang tanggal `rilis.cn`-nya sudah lewat (zona UTC+8) otomatis
  mendapat: lencana hijau **OUT IN CHINA** di daftar set, **RELEASED IN CHINA** + "SPOILER · NOT YET RELEASED IN
  INDONESIA" di halaman set, fakta "China release … Released" dan "Indonesia release TBA", kotak catatan hijau
  "Released in China on …", serta lencana yang sama di panel kartu spoiler. Catatan fan translation (ungu) tetap
  ada. Judul seksi "Coming soon" → "Coming soon to Indonesia". Tidak perlu ubah kode lagi untuk set berikutnya —
  cukup isi `rilis.cn`.
- `index.html`: CSS `.st-badge.st-cn`, `.st-ok`, `.st-note-cn`; versi 6.93 dan cache-buster `?v=6.93`.
  `sw.js` tidak diubah (tidak ada gambar yang berubah; berkas JS lokal sudah network-first).
- Begitu teks resmi Indonesia keluar: pindahkan kartu ke `cards.js`, hapus dari `spoilers.js`, ubah `status` ke
  `'rilis'`, isi `rilis.id` dan `nama`, lalu jalankan `node tools/generate_api.js`.

**Verifikasi:** `node --check` ketiga berkas JS. Diuji di Chromium headless (1280 px & 390 px): `#set` menampilkan
3 set di "Coming soon to Indonesia" dengan lencana OUT IN CHINA; `#set/SD05` 18 gambar, `#set/SD06` 19 (termasuk
SEC), `#set/PB02` 21; panel kartu spoiler SD05-003 menampilkan teks lengkap; tanpa scroll horizontal.

### API data kartu v1 (read-only, statis) untuk mitra LGS — 15 Oktober 2026 *(baru: `api/index.html`, `api/v1/cards.json`, `api/v1/cards.csv`, `api/v1/sets.json`, `tools/generate_api.js`)*

Permintaan kerja sama dari LGS Ogre Neverland (ogreneverland.com, situs Next.js) yang akan menjual kartu single
per versi rarity dan butuh database kartu berbahasa Indonesia. MHR Indonesia sudah mengizinkan penggunaan data
kartu (menurut pemilik). Tidak ada perubahan pada aplikasi (`index.html` dll. tidak disentuh, versi tetap v6.92).

- **Bentuk:** berkas statis di GitHub Pages lewat Cloudflare — tanpa server, tanpa API key, tanpa biaya, dan tidak
  menyentuh Supabase (data akun/deck/koleksi/komentar tidak pernah ikut).
- **`api/v1/cards.json` / `cards.csv`:** satu baris per **versi cetak** (448 baris = 376 versi karakter + 72 versi
  Rush Point, dari 9 set berstatus `rilis` di `window.SETS`; set spoiler SD05/SD06/PB02 otomatis tidak ikut).
  Kolom: `id` (= `<no>-<varian>`, stabil, dipakai mitra sebagai SKU), `card_no`, `set`, `type`, `rarity`,
  `variant`, `variant_label` (HR /99, HR /616, ER Top 4, dst. — sama dengan label di situs), `is_main`, `name`,
  `color`, `level`, `range`, `power`, `traits`, `effect` (semuanya bahasa Indonesia), `errata`,
  `fan_translation`, `indonesian_print` (Rush Point), `image` (URL absolut printing Indonesia), `url`.
  CSV pakai BOM UTF-8 supaya Excel membaca dengan benar.
- **`api/v1/sets.json`:** set yang sudah rilis + jumlah kartu dan versi per set.
- **`api/index.html`:** dokumentasi untuk mitra (endpoint, arti kolom, contoh Next.js, syarat pemakaian:
  atribusi "Data kartu: MHR Deck Lab", hak cipta MARVEL/JASON, tidak dijual ulang sebagai dataset, tanpa jaminan,
  perubahan format lewat `/api/v2/`).
- **`tools/generate_api.js`:** pembuat berkas di atas dari `cards.js` + `data.js`. **Wajib dijalankan ulang**
  (`node tools/generate_api.js`) setiap kali `cards.js` atau `window.SETS` berubah (set baru, errata, perbaikan
  data), lalu commit folder `api/`. Berkas hanya ditulis ulang kalau isinya berubah; tanggal `updated` dan
  `data_hash` hanya berganti kalau data kartu benar-benar berubah — mitra memakai `data_hash` untuk tahu kapan
  harus impor ulang.

**Verifikasi:** JSON dan CSV dibaca ulang dan dibandingkan baris per baris (448 = 448, id/nama/efek identik);
tidak ada `id` ganda; ke-448 URL gambar dicocokkan dengan isi folder `images/` di repo (semua ada); jumlah 448 sama
dengan jumlah entri daftar resmi yang dicatat di v6.91. Halaman dokumentasi diuji di Chromium headless (1280 px dan
390 px, tanpa scroll horizontal).

### v6.92 — Errata V.2: BP01-061 「Follow Shadow」 New Black Panther (teks efek + gambar kartu) — 13 Oktober 2026 *(`cards.js`, `index.html`, `sw.js`, `images/BP01-061.jpg`, `images/BP01-061_MR.jpg`, `images/en/BP01-061.jpg`, `images/en/BP01-061_MR.jpg`)*

Errata resmi baru untuk **BP01-061**: biaya COUNTER·ACTI tidak lagi khusus kartu tertutup (set card) — sekarang
RETREAT 2 kartu apa saja milik Anda di BASE. Berbeda dari Errata V.1, kali ini teks **Indonesia dan Inggris**
sama-sama berubah.

- **Sebelum** — EN: `You retreat 2 of your set cards in BASE. ...` · ID: `RETREAT 2 kartu tertutup milik Anda di BASE. ...`
- **Sesudah** — EN: `You retreat 2 of your cards in BASE. ...` · ID: `RETREAT 2 kartu milik Anda di BASE. ...`
  (sisa kalimat tidak berubah)
- `cards.js`: `e` dan `e_en` BP01-061 diganti, ditambah field `er:"V.2"` sehingga lencana **Errata** muncul dengan
  tooltip "(Errata V.2)". Komentar format `er` di kepala berkas menyebut contoh "V.2".
- **Gambar kartu ikut diedit** (4 berkas: UR & MR, printing Indonesia `images/` dan Inggris `images/en/`): kata
  "tertutup" / "set" dihapus dari baris pertama teks efek, kata sesudahnya digeser ke kiri, dan latar artwork di
  ujung baris direkonstruksi (inpainting). Edit dimasukkan blok-per-blok ke JPEG asli (`jpegtran -drop`) dengan
  tabel kuantisasi asli, jadi seluruh piksel di luar baris yang diedit identik bit-per-bit dengan gambar lama.
- `sw.js`: `CACHE_VERSION` **v8 → v9**. Gambar kartu di-cache cache-first permanen, jadi tanpa ini HP/browser yang
  pernah membuka BP01-061 tetap menampilkan gambar lama. Efek samping: kunjungan pertama tiap pengguna setelah
  update mengunduh ulang gambar kartu sekali.
- Cache-buster tag `<script>` dinaikkan ke `?v=6.92`; `promo-popup.js?v=6.89` tidak diubah. Halaman statis
  `cards/BP01-061.html` tidak memuat teks efek, jadi tidak perlu diubah.

**Verifikasi:** `node --check` pada `cards.js` dan `sw.js`. Diuji di Chromium headless (situs lokal): popup
`#c=BP01-061` menampilkan teks baru, lencana Errata dengan tooltip "Errata V.2", lencana Counter tetap muncul,
gambar baru termuat. Diff piksel gambar: perubahan hanya di area baris pertama teks efek.

### v6.91 — 7 versi kartu yang sebelumnya tergabung kini terpisah: HR /616 & /99, EB01-014 Champion, TB01-001 Silver & Full Art — 9 Oktober 2026 *(`cards.js`, `index.html`, `set-ui.js`, `images/` & `images/en/` (12 berkas baru))*

Hasil pencocokan folder `Database Image Kartu` dengan daftar resmi: beberapa kartu punya lebih dari satu versi
dengan kode rarity yang SAMA (daftar resmi Inggris mencatatnya sebagai entri ganda), tetapi situs baru mengenal
satu versi. Dicek ke gambar resmi:

- **SP01-021, SP01-022, SP01-063 — HR bernomor seri /616 (bingkai perak) dan /99 (bingkai emas).** Gambar HR
  yang sudah ada di situs ternyata versi /99, jadi kode `HR` tetap dipakai untuk /99 (pilihan artwork pengguna
  yang tersimpan tidak berubah) dan versi baru `HR_616` ditambahkan. Gambar: `images/` (printing Indonesia) dan
  `images/en/` (printing Inggris) dari folder Database, 568×793 seperti gambar SP01 lain.
- **EB01-014 — ER versi "Champion Regionals 2026"** (`ER_CHAMPION`), di samping versi "Top 4" (`ER`, utama).
- **TB01-001 — TR versi bingkai perak (`TR_SILVER`) dan full art tanpa bingkai (`TR_FULLART`)**, di samping
  versi bingkai emas (`TR`, utama).
  Ketiga gambar baru ini diambil dari daftar kartu resmi (sudah ber-watermark SAMPLE), 450×620, disalin ke
  `images/` dan `images/en/`. Salinan resolusi asli juga disimpan di `Database Image Kartu\English\EB01_English`
  dan `TB01_English`.
- **Konvensi kode varian:** akhiran `_TAG` pada kode rarity di `ra` (`cards.js`). `rarBase()` mengembalikan
  rarity aslinya (filter rarity, arti rarity di tooltip, hitungan rarity halaman Set), `rarLabel()` teks yang
  ditampilkan: `HR /616`, `HR /99`, `ER Top 4`, `ER Champion`, `TR Gold`, `TR Silver`, `TR Full Art`. Dipakai di
  lencana rarity daftar kartu, popup (baris info + tombol versi + pesan), gambar kartu yang diunduh, dan
  `set-ui.js`. Filter rarity tidak memunculkan opsi baru.
- Cache-buster 12 tag `<script>` dinaikkan ke `?v=6.91` (`cards.js` dan `set-ui.js` berubah);
  `promo-popup.js?v=6.89` tidak diubah.

**Verifikasi:** `node --check` pada `cards.js` dan `set-ui.js`. Diuji di Chromium headless: opsi filter rarity
tetap R/SR/GR/UR/MR/SEC/HR/PR/ER/TR, filter HR = 3 kartu SP01, filter TR = TB01-001, label lencana & tombol
versi benar, memilih "TR Full Art" memuat `TB01-001_TR_FULLART.jpg`, halaman Set SP01 menghitung HR 6 dan
menampilkan "HR /616" / "HR /99", tanpa error JavaScript. Excel database kartu (folder Claude outputs) sudah
memuat ketujuh versi ini (448 baris = jumlah entri daftar resmi Inggris).

### v6.90 — Seri "PR" dihapus: seri kartu selalu mengikuti awalan nomor; cross-check ulang situs resmi — 9 Oktober 2026 *(`cards.js`, `index.html`)*

Dikerjakan ulang di atas v6.89 (sempat dibuat sebagai "v6.88" di salinan repo yang belum menarik v6.88/v6.89
dari origin, sehingga nomornya bentrok dan perubahannya tertimpa saat pull).

- **Seri kartu = awalan nomor kartu** (permintaan pemilik): EB01-006 s.d. EB01-009 dari `PR` → `EB01` (sekarang
  satu seri dengan EB01-010 s.d. EB01-014), TB01-001 dari `PR` → `TB01`. Rarity tidak berubah (ER / TR). Filter
  seri di halaman Kartu tidak lagi memuat opsi `PR`; halaman Set EB01 tidak lagi memecah kartunya ke dua seri.
  Aturan ini dicatat di kepala `cards.js`. Tidak ada kode yang bergantung pada nilai `PR` (penanda
  fan-translation sudah per kartu sejak v6.60).
- **Cross-check ulang** seluruh database terhadap daftar kartu resmi marvelherorush.com (Inggris 448 entri,
  Indonesia 383 entri; sama persis dengan data 8 Oktober — tidak ada kartu/teks resmi yang berubah). Hasil:
  semua kartu karakter dan Rush Point resmi sudah ada, semua varian rarity cocok, semua gambar varian (ID & EN)
  ada, statistik (Lv/Power/R/warna) cocok. Perbedaan yang tersisa semuanya sudah diketahui/diputuskan atau
  kesalahan di data resmi:
  - 12 kartu Errata V.1 (BP01-002/026/037/043/046/052/090, SD01-007/018, SD04-002/003/005): daftar resmi
    Indonesia masih memuat teks sebelum errata; situs memakai teks errata yang sama maknanya dengan teks Inggris
    resmi.
  - Salah ketik / sisa OCR di daftar resmi Indonesia (mis. nama "Long Ranges", "Redirections", "Allys",
    "Uninstal", trait "Symblote", nomor "SPO1-xxx", varian MR Mr. Negative tertulis SP01-081) — dicek ke
    gambar kartu Indonesia, situs sudah benar. Salah ketik di daftar resmi Inggris ("charcater", "attched",
    "ONCR") juga tidak diikuti.
  - Keputusan pemilik sebelumnya tetap: trait BP01-044/BP01-109/SD03-018 versi Inggris (v6.85), SP01-005
    `[Buster]`, SD04-005 `AIR STRIKE`.
- Cache-buster 12 tag `<script>` dinaikkan dari `?v=6.87` ke `?v=6.90` karena `cards.js` berubah;
  `promo-popup.js?v=6.89` tidak diubah (berkasnya tidak berubah). `<meta name="version">` dan komentar kepala
  `index.html` ikut diperbarui. Halaman `cards/<NO>.html` tidak berubah (generator tidak memakai seri).

**Verifikasi:** `node --check` pada `cards.js`; 293 karakter, 0 kartu yang seri-nya beda dengan awalan nomor;
filter seri diuji di Chromium headless (EB01 = 9 kartu, TB01 = 1 kartu, tanpa opsi `PR`).

### v6.89 — Pop-up kampanye tampil setiap pengunjung masuk — 9 Oktober 2026 *(`promo-popup.js`, `index.html`)*

Permintaan pemilik: pop-up harus muncul setiap kali pengunjung mengakses mhrdecklab.com (bukan sekali per 24 jam).

- **`promo-popup.js`:** `PROMO.minGapHours` diubah dari `24` menjadi `0`. Pop-up kini tampil setiap pengunjung masuk ke situs (tab/sesi baru); berpindah halaman di dalam situs atau memuat ulang tab yang sama tetap tidak mengulang karena penanda sessionStorage tidak diubah. Untuk kembali ke aturan sekali per hari, isi `minGapHours: 24`.
- Tidak berubah: tombol "Don't show this again" (permanen per browser), jendela kampanye sampai 23 Oktober 2026 23:59 WIB, dan dilewati bila lightbox/deck sedang terbuka.
- `index.html`: versi 6.89 dan `promo-popup.js?v=6.89` (supaya browser/Cloudflare mengambil file baru). `sw.js` tidak diubah.
- Pengujian: 28 pemeriksaan otomatis di lingkungan uji lokal + pemeriksaan khusus aturan baru (muncul di kunjungan kedua tanpa jeda; tidak muncul lagi di tab yang sama; "never" tetap berlaku).

### v6.88 — Pop-up iklan carousel: Era of Spiders (SP01) + Asia Peak Invitational — 9 Oktober 2026 *(`promo-popup.js` baru, `index.html`, `sw.js`, `images/promo/`)*

Dikerjakan ulang di atas v6.87 setelah pemilik menarik (pull) perubahan dari perangkat lain.

Permintaan pemilik: bahan promosi dari staf MHR Indonesia (banner Era of Spiders "NOW AVAILABLE", foto "The Champions Go to ASCC",
key art Marvel Hero Rush) tampil sebagai pop-up carousel 3 slide di situs, plus satu artikel News (kategori `rilis`) yang
**diterbitkan sendiri oleh pemilik lewat editor admin** — artikelnya TIDAK ada di repo ini. Poster Asia Peak Invitational
hanya dipakai di artikel (format potret).

- **File baru `promo-popup.js`** (dimuat `defer`, `?v=6.88`): semua isi kampanye ada di objek `PROMO` paling atas (id, jendela tanggal,
  3 slide berbahasa Inggris, kredit). CSS disuntik skripnya sendiri saat pop-up tampil (tidak menambah CSS di `index.html`).
  Gambar baru diunduh saat pop-up benar-benar tampil.
- **Aturan tampil:** sekali saat pengunjung baru masuk ke situs di halaman mana pun (sessionStorage; berpindah halaman di dalam situs atau
  memuat ulang tab yang sama tidak memunculkannya lagi); paling cepat tiap 24 jam (localStorage `mhr_promo_<id>`); centang
  "Don't show this again" = tidak muncul lagi untuk kampanye ini; muncul ±2 detik setelah halaman selesai dimuat; dilewati (dan tidak
  dihitung tampil) kalau lightbox kartu / tampilan deck sedang terbuka; berhenti sendiri setelah `endsAt`. Storage diblokir → tetap jalan.
- **Tombol:** slide 1 → `#set/SP01`; slide 2 → `#berita/era-of-spiders-arrives-in-indonesia-champions-head-to-macao` (artikel HARUS
  sudah terbit dengan slug ini, kalau tidak tautannya menuju halaman berita kosong); slide 3 → `#build` (Deck Builder).
- **Interaksi/aksesibilitas:** panah, titik, geser jari/mouse, autoplay 6 dtk (berhenti saat hover/fokus/setelah navigasi manual,
  mati jika `prefers-reduced-motion`), ESC / klik luar / tombol X menutup, fokus terkunci di dalam dialog lalu dikembalikan, slide tak
  aktif `inert`, di ponsel kotak tetap muat layar tanpa scroll horizontal.
- **Gambar artikel News** ada di repo, bukan bucket: `images/news/era-of-spiders-ascc/` (`cover.jpg` 1200×630, `sp01.webp`, `champions.webp`, `poster.jpg`, `keyart.webp`), dirujuk dari isi artikel lewat path relatif `images/news/era-of-spiders-ascc/…` (sama seperti artikel SD05/SD06). Karena itu gambar artikel baru tampil setelah di-push.
- **Pratinjau pemilik:** buka `https://mhrdecklab.com/?promo=preview` (mengabaikan tanggal & penyimpanan, tidak menyimpan apa pun).
- **Gambar:** `images/promo/promo-sp01.webp` (91 KB), `promo-champions.webp` (74 KB), `promo-keyart.webp` (170 KB, 1280×720). Sumber & izin:
  dari staf MHR Indonesia; kredit di pop-up "Images courtesy of MHR Indonesia. © Marvel © Jason."
- **Jendela kampanye (sementara):** `startsAt` 9 Okt 2026, `endsAt` **23 Okt 2026 23:59 WIB** (14 hari). Kalau tanggal push berbeda, ubah kedua nilai itu.
- **MENURUNKAN KAMPANYE (hari ke-14):** hapus tag `<script src="promo-popup.js…">` di `index.html`, hapus `promo-popup.js`, folder `images/promo/`,
  dan baris `./promo-popup.js` di `sw.js`; lepas pin artikel di editor News. (Tanpa itu pun pop-up sudah berhenti sendiri setelah `endsAt`.)
- `sw.js`: `./promo-popup.js` ditambahkan ke `STATIC_ASSETS` (untuk mode offline). `CACHE_VERSION` **sengaja tidak dinaikkan** — berkas lokal non-gambar
  sudah network-first, jadi tidak ada risiko versi lama; menaikkannya akan menghapus cache gambar kartu semua pengunjung.
- Penanda versi `index.html` (komentar header + `<meta name="version">`) dinaikkan dari 6.87 ke 6.88; tag `?v=` skrip lama tidak diubah (tidak ada JS lama yang berubah), skrip baru memakai `?v=6.88`.
- Diuji Playwright (28 pemeriksaan, desktop 1280 & ponsel 390): muncul setelah ±2 dtk, gambar ter-load, autoplay, panah, drag, fokus-trap, ESC,
  tidak muncul ulang saat pindah halaman/reload/tab baru <24 jam, muncul lagi setelah 24 jam, "Don't show again", kedaluwarsa (jam palsu 24 Okt),
  dilewati saat lightbox terbuka, storage diblokir, CTA slide 1 menutup & menuju `#set/SP01`. Satu-satunya pesan konsol adalah SDK Supabase yang
  diblokir di lingkungan uji (bukan dari kode ini).

### v6.87 — Halaman share untuk EB01-010 s.d. EB01-014 dan 59 Rush Point, tombol share Rush Point — 9 Oktober 2026 *(`tools/generate_card_pages.py`, `cards/` (64 berkas baru), `sitemap.xml`, `index.html`)*

- **64 halaman share baru** di `cards/<NO>.html` (halaman statis dengan og:title/og:image supaya link yang
  dibagikan ke WhatsApp dsb. tampil dengan gambar kartu): EB01-010 s.d. EB01-014 — yang ternyata belum pernah
  dibuatkan sejak kartu itu ditambahkan, jadi link share-nya tampil tanpa preview — serta 59 Rush Point Card.
  Halaman Rush Point berjudul "Rush Point (<NO>)" dengan deskripsi seri + rarity, dan mengarah ke `#c=<NO>`
  yang membuka popup Rush Point (sudah didukung sejak v6.86).
- **`tools/generate_card_pages.py` diperbarui:** ikut membaca `window.RUSH_POINTS`; menulis berkas dengan akhir
  baris CRLF seperti isi repo; hanya menulis halaman yang isinya berubah (halaman yang sama persis tidak
  disentuh); `sitemap.xml` mempertahankan `<lastmod>` halaman yang tidak berubah. Dijalankan pada repo: 288
  halaman lama identik byte-per-byte dengan keluaran generator (tidak ada yang berubah), 64 halaman baru.
- **`sitemap.xml`**: 289 → 353 URL. `<lastmod>` 2026-10-09 untuk halaman utama dan 64 halaman baru; 288 halaman
  lama tetap 2026-09-08.
- **Tombol share di kartu Rush Point** (mode Rush Point halaman Kartu, pojok kanan atas gambar). `shareCard()`
  kini juga menerima nomor Rush Point: share-sheet HP dengan gambar kartu, atau link WhatsApp ke
  `cards/<NO>.html` sebagai cadangan.
- Cache-buster skrip dinaikkan ke `?v=6.87` (12 tag `<script>`); `<meta name="version">` dan komentar kepala
  `index.html` ikut diperbarui.

**Verifikasi:** diuji di Chromium headless: tombol share Rush Point membuka link WhatsApp yang benar tanpa
membuka popup, share kartu karakter tetap normal, klik gambar Rush Point tetap membuka popup, tanpa error
JavaScript. Preview link di WhatsApp baru bisa dicek setelah push.

**Catatan:** setiap kali `cards.js` berubah, jalankan `python3 tools/generate_card_pages.py` dari root repo.

### v6.86 — Rush Point Card tampil di halaman Kartu (59 kartu, 72 gambar) — 9 Oktober 2026 *(`cards.js`, `index.html`, `images/`)*

Tahap 1 penambahan Rush Point Card (item G01 checklist cross-check). Keputusan pemilik: data + tampil di halaman
Kartu dulu; Deck Builder belum diubah.

- **Data baru `window.RUSH_POINTS`** di akhir `cards.js` — 59 Rush Point Card dari daftar kartu resmi
  marvelherorush.com: SD01-019 s.d. SD04-019 (4), BP01-121 s.d. BP01-150 (30), EB01-001 s.d. EB01-005 (5),
  SP01-081 s.d. SP01-100 (20). Field: `no`, `s`, `ra` (rarity pertama = versi utama), `id` (1 = juga ada di
  daftar resmi versi Indonesia; 34 kartu SD/BP01). Sengaja **dipisah dari `window.CARDS`**: Rush Point bukan
  karakter (tanpa nama/efek/warna/Lv/Power/R/trait) dan seluruh kode yang membaca `DB` (deck, statistik,
  validasi, koleksi, simulator) mengasumsikan isinya karakter — jadi tidak ada fitur lama yang tersentuh.
- **72 gambar baru** di `images/`: `<NO>.jpg` untuk rarity utama dan `<NO>_<RAR>.jpg` untuk varian (SP01-081 dan
  SP01-090: C/MR/SEC; SP01-082 s.d. SP01-089 dan SP01-091: C/MR; EB01-001 s.d. EB01-005: ER). Diambil dari gambar
  resmi (sudah ber-watermark SAMPLE), 450×620, JPG kualitas 90. Gambar Rush Point tidak berteks bahasa, jadi
  tidak ada salinan di `images/en/`.
- **Halaman Kartu: pengalih Tipe "Characters / Rush Point"** di kiri kotak pencarian (`#typeTog`, hanya tampil
  di halaman Kartu). Mode Rush Point (`renderRushPoints()`): selalu tampilan grid (2 kolom di HP), kotak
  penjelasan singkat di atas daftar, pencarian berdasarkan nomor kartu, dan filter seri; filter karakter lain
  disembunyikan (`.filters.rp-mode`). Klik kartu membuka popup Rush Point (`openRpLightbox()`): nomor, seri,
  rarity, keterangan daftar resmi (ID+EN atau EN saja), pilihan varian artwork, dan navigasi ◀ ▶ / panah
  keyboard di antara Rush Point yang sedang tampil. Tidak ada tombol tambah ke deck.
- Deck Builder (`#build`) memakai daftar kartu yang sama tetapi **selalu menampilkan karakter** (`rpMode()`
  hanya aktif di halaman Kartu). Pilihan tipe tidak disimpan — setiap kunjungan mulai dari Characters.
- Link kartu `#c=<nomor Rush Point>` (mis. `#c=SP01-090`) membuka halaman Kartu mode Rush Point dan popup-nya.
- **Perbaikan kecil:** lencana jumlah filter di tombol Filter (HP) tetap menampilkan "0" walau tidak ada filter
  aktif karena atribut `hidden` kalah dari `display:inline-flex` — ditambah `.fbadge[hidden]{display:none}`.
- Cache-buster skrip dinaikkan ke `?v=6.86` (12 tag `<script>`); `<meta name="version">` dan komentar kepala
  `index.html` ikut diperbarui.

**Verifikasi:** `node --check` pada `cards.js` (293 karakter + 59 Rush Point, 72 berkas gambar cocok dengan
`ra`). Diuji di Chromium headless (desktop 1280px dan HP 390px) dengan server lokal: pengalih tipe, filter seri,
pencarian, Reset, popup + varian + navigasi, link `#c=`, halaman Deck Builder tetap 293 karakter, tambah kartu ke
deck dan popup karakter tetap normal, tanpa error JavaScript. Belum dites di situs live.

**Belum (tahap berikutnya):** Rush Point Deck di Deck Builder; halaman statis `cards/<NO>.html` untuk
Rush Point (preview share WhatsApp); teks bahasa Indonesia untuk kotak penjelasan (UI saat ini satu set teks
Inggris).

### v6.85 — Trait BP01-044, BP01-109, SD03-018 mengikuti data resmi Inggris — 9 Oktober 2026 *(`cards.js`, `cards/BP01-044.html`, `cards/BP01-109.html`, `cards/SD03-018.html`, `index.html`)*

Keputusan pemilik atas temuan cross-check (item F01–F05 di checklist).

- **Trait diganti** (`f`) sesuai daftar kartu resmi versi Inggris. Daftar resmi versi Indonesia menulis trait yang
  berbeda untuk ketiga kartu ini; pemilik memutuskan memakai versi Inggris:
  - BP01-044 War Machine: `Machine/Avengers` → `Human/Avengers`
  - BP01-109 Daredevil: `Human/Avengers` → `Human/The Defenders`
  - SD03-018 Scarlet Witch: `Human/Avengers` → `Mutant/Avengers`
  Meta description halaman `cards/<NO>.html` ketiga kartu ikut diperbarui. Filter trait di halaman Kartu langsung
  mengikuti karena daftar trait dibentuk dari `cards.js`.
- **Tidak diubah, sesuai keputusan pemilik:** SP01-005 tetap merujuk `[Buster]` (situs resmi Indonesia menulis
  `[Armor]`, dianggap salah ketik); SD04-005 tetap `AIR STRIKE` (situs resmi Inggris menulis `AIR ATTACK`, dianggap
  salah ketik karena kartu Inggris lain memakai `AIR STRIKE`).
- Cache-buster skrip dinaikkan ke `?v=6.85` (12 tag `<script>`); `<meta name="version">` dan komentar kepala
  `index.html` ikut diperbarui.

**Verifikasi:** `node --check` pada `cards.js`; `DB.length` tetap 293; diff hanya tiga baris kartu tersebut.

### v6.84 — Teks Inggris PB01 & TB01, 4 teks Inggris direvisi resmi, BP01-094 dilengkapi, 18 gambar baru — 9 Oktober 2026 *(`cards.js`, `images/en/`, `images/BP01-061_MR.jpg`, `index.html`)*

Lanjutan perbaikan hasil cross-check situs resmi marvelherorush.com (8 Oktober 2026).

- **Teks Inggris baru** (`nm_en`, `e_en`) untuk PB01-001 s.d. PB01-011 dan TB01-001, diambil dari daftar kartu
  resmi versi Inggris. Statistik (Lv, R, Power, trait, warna) keduabelas kartu sudah dicek sama dengan data resmi.
  Dengan ini **semua 293 kartu** di `cards.js` punya nama dan efek Inggris.
- **Teks efek Inggris diganti ke versi resmi terbaru**: BP01-062 (`can not affected` jadi `cannot be affected`),
  SD01-002 (ditambah `except this card`), SD01-006 (`1 of your characters in BASE` jadi `1 of your cards in BASE`),
  SD02-006 (`separate` jadi `remove`).
- **BP01-094 teks Indonesia dilengkapi** dengan kalimat definisi X yang hilang: "X adalah jumlah karakter Anda di
  BATTLE yang tidak menyerang pada giliran ini." Situs resmi versi Indonesia juga terpotong di kalimat ini, jadi
  kalimatnya diterjemahkan dari teks resmi Inggris ("X is the number of your characters that did not attack in
  BATTLE in this turn"). Ganti dengan teks resmi Indonesia kalau sudah tersedia.
- **17 gambar printing Inggris baru** di `images/en/`: EB01-010 s.d. EB01-014, PB01-001 s.d. PB01-011, dan
  TB01-001. Sebelumnya kartu-kartu ini menampilkan gambar printing Indonesia saat bahasa Inggris dipilih (lewat
  `imgFallback()`). Sumbernya PNG ber-watermark SAMPLE di folder `Database Image Kartu\English\` (EB01_English,
  PB01-A_English, PB01-B_English, TB01_English), diratakan ke latar #1F1F1F dan diubah ke JPG 450×620 kualitas 90.
- **Gambar BP01-061 MR printing Indonesia** (`images/BP01-061_MR.jpg`) ditambahkan dari
  `Database Image Kartu\Indonesia\BP01_Indonesia\BP01-061_MR.png` (watermark SAMPLE diagonal), dengan proses
  yang sama. Sebelumnya varian MR ini belum punya gambar sendiri.
- Cache-buster skrip dinaikkan ke `?v=6.84` (12 tag `<script>`) karena `cards.js` berubah; `<meta name="version">`
  dan komentar kepala `index.html` ikut diperbarui.

**Verifikasi:** `node --check` pada `cards.js`; `DB.length` tetap 293; tidak ada lagi kartu tanpa `nm_en`;
18 gambar baru dicek visual (nomor kartu, bahasa, watermark SAMPLE).

### v6.83 — EB01-006 s.d. EB01-009: teks & gambar versi Inggris resmi — 8 Oktober 2026 *(`cards.js`, `images/en/`, `cards/EB01-006.html`, `index.html`)*

Bagian pertama perbaikan hasil cross-check situs resmi marvelherorush.com vs mhrdecklab.com (8 Oktober 2026).
Empat kartu ini sebelumnya cuma punya teks dan gambar printing Indonesia; nama dan efek Inggrisnya kosong.

- **Teks Inggris** (`nm_en`, `e_en`) EB01-006 Hulk, EB01-007 Vision, EB01-008 Scarlet Witch, EB01-009 Winter
  Soldier diisi dari daftar kartu resmi versi Inggris (API `server.marvelherorush.com`). Satu salah ketik di
  data resmi EB01-007 (`ONCR PER TURN`) ditulis `ONCE PER TURN`, sesuai yang tercetak di kartunya.
- **Trait EB01-006** diubah dari `-` ke `Human/Avengers` (sesuai data resmi dan cetakan kartu). Halaman statis
  `cards/EB01-006.html` ikut diperbarui.
- **Gambar printing Inggris** baru di `images/en/EB01-006.jpg` .. `EB01-009.jpg`: dibuat dari berkas resmi di
  `Database Image Kartu/English/EB01_English/` (dicek SHA-256 sama persis dengan gambar di situs resmi),
  sudut transparan diratakan ke #1F1F1F, di-resize ke 450×620, JPEG kualitas 90. Watermark SAMPLE bawaan kartu
  tetap ada. Sebelumnya mode Inggris memakai gambar Indonesia lewat `imgFallback()`.
- Cache-buster skrip dinaikkan ke `?v=6.83` (12 tag `<script>`) karena `cards.js` berubah; `<meta name="version">`
  dan komentar kepala `index.html` ikut diperbarui.

**Verifikasi:** `node --check` pada `cards.js`; `DB.length` tetap 293; keempat kartu punya `nm_en`/`e_en` yang
sama dengan data resmi EN.

### v6.82 — SEO: tag canonical + og:url, supaya Google tahu alamat utama situs — 8 Oktober 2026 *(`index.html`)*

Latar belakang: Google Search Console mengirim email "Duplicate without user-selected canonical" untuk
`http://mhrdecklab.com/` (versi http tanpa www yang menampilkan isi sama dengan versi https). Laporan "Page with
redirect" untuk `http(s)://www.mhrdecklab.com/` normal — itu memang sudah dialihkan ke alamat utama.

- `<link rel="canonical" href="https://mhrdecklab.com/">` ditambahkan di `<head>` (sebelumnya tidak ada; halaman
  kartu `cards/*.html` sudah punya canonical sejak awal).
- `og:url` ditambahkan dengan alamat yang sama, dan `og:image` diubah dari path relatif ke URL absolut
  `https://mhrdecklab.com/og-image.jpg` (lebih andal untuk pratinjau WhatsApp/Discord/Facebook).
- `robots.txt` dan `sitemap.xml` sudah benar (semua URL `https://mhrdecklab.com/...`), tidak diubah.
- **Langkah manual di luar kode:** GitHub → Settings → Pages → centang *Enforce HTTPS*; Cloudflare → SSL/TLS →
  Edge Certificates → aktifkan *Always Use HTTPS*, agar `http://` dialihkan ke `https://`. Setelah deploy, di
  Search Console buka laporan masalahnya lalu klik *Validate Fix*.

### v6.81 — Weekly Rush LGS: tombol Instagram selalu tampil, walau toko belum punya akun di data — 7 Oktober 2026 *(`data.js`, `index.html`)*

Permintaan pemilik: tombol Instagram ditampilkan di semua kartu toko, termasuk toko yang
belum punya akun Instagram di data situs. Pilihan pemilik untuk link-nya: **pencarian Google**.

- Toko dengan field `ig` → tombol langsung ke `https://www.instagram.com/<ig>/` (seperti v6.79).
- Toko **tanpa** `ig` → tombol Instagram tetap tampil dan membuka pencarian Google
  `"<nama toko> <kota> instagram"` (di tab baru, `title` = "Search for <toko> on Instagram").
  Toko baru yang ditambahkan ke `window.LGS` tanpa `ig` otomatis dapat tombol ini; cukup isi
  `ig` nanti untuk mengganti ke link langsung. Tombol WhatsApp (`hp`/`wa`) tetap hanya tampil
  kalau datanya diisi.
- Komentar di `data.js` diperbarui. Saat ini ke-21 toko sudah punya `ig`, jadi perilaku baru
  ini baru terlihat pada toko berikutnya. Diuji Playwright (mobile) dengan 2 toko tanpa `ig`
  dan 1 toko bernama berisi tanda kutip/ampersand: link ter-encode benar, 0 error konsol.

### v6.80 — Weekly Rush LGS: jadwal Royal Knight Bekasi pindah ke Rabu — 7 Oktober 2026 *(`data.js`)*

Permintaan pemilik: jadwal **Royal Knight Bekasi** diganti dari Senin menjadi **setiap Rabu**
(sesuai bio Instagram mereka, "setiap rabu Marvel HR"). Jam tetap 19:30 - Close.
Menyelesaikan catatan yang sempat dicatat di v6.79.

### v6.79 — Weekly Rush LGS: tombol Instagram di tiap toko — 7 Oktober 2026 *(`data.js`, `index.html`)*

Permintaan pemilik: cari akun sosial media tiap LGS lewat browser dan tampilkan di halaman
Weekly Rush LGS. Platform yang dipilih: **Instagram**, ditampilkan sebagai tombol kecil di
kartu toko (di sebelah "Location").

- **Field baru `ig` di `window.LGS`** (opsional): username Instagram tanpa `@` dan tanpa URL,
  mis. `ig:'onictcg'`. `renderLgs()` menggambar tombol `Instagram` (ikon yang sama dengan
  tombol follow di header) ke `https://www.instagram.com/<ig>/`; kalau `ig` kosong tombolnya
  tidak tampil, sama seperti tombol WhatsApp (`hp`/`wa`). Konstanta ikon `IG` ada di sebelah
  `PIN`/`WA`.
- **21 dari 21 toko terisi**, dicari lewat Google (browser) dan dicocokkan dengan nama toko,
  kota/alamat, dan konten postingannya (banyak yang memposting Marvel Hero Rush):
  Ogre Gandaria Neverland `ogre.neverland`, Global Hobiz Store `global_hobiz_store`,
  TwoStompas `twostompas`, ONIC TCG Viridian Vault `onictcg`, Sultan Pokebab
  `sultanpokebab_`, Royal Knight Bekasi `royalknightbekasi`, Papa Roger `paparogercard`,
  Monopolis (Bekasi) `monopolis.bekasi`, Invaders Board Game Station `invadersgs`,
  Alex Hobby Shop `alex_hobby_shop`, Gamba Card Store `gambacardstore`, Hobi.Q
  `hobi.quarter`, Catnie Hobbies & Games `catnieshop`, Savepoint `savepointdpk`,
  Exordium TCG `exordiumtcg`, Gattchaa One Batam Mall & Gattchaa Mega Mall Batam Center
  (satu akun untuk kedua cabang) `gattchaa.hobby.store`, House of Cards `house.of.cards77`,
  Gale Force Games `galeforce.games`, Arnando Garage `arnando_garage`, Sekte Figure
  `sektefigure.id`.
- Catatan untuk dicek pemilik: akun **Gamba Card Store** terdaftar di Instagram sebagai
  "South Tangerang" sedangkan di data kita kotanya "Tangerang"; bio **Royal Knight Bekasi**
  menyebut Marvel HR tiap **Rabu** sedangkan jadwal kita Senin 19:30.
- Diuji Playwright desktop + mobile: 21 tombol muncul dengan tautan benar, ukuran ikon
  normal, 0 error konsol.

### v6.78 — Weekly Rush LGS: Hobi.Q ditambahkan, jadwal Savepoint diberi catatan "Starter deck only" — 7 Oktober 2026 *(`data.js`, `index.html`)*

Permintaan pemilik: tambah LGS **Hobi.Q** dan tandai jadwal Minggu Savepoint sebagai khusus starter deck.

- **Hobi.Q** (baru, kota **Tangerang** — dari tautan peta: Hobi.Q Greenlake City, Cipondoh):
  Senin 19:15 WIB (**khusus starter deck**) dan Kamis 19:15 WIB. Tautan peta
  `https://maps.app.goo.gl/sC5ajRoVNXTZbrnP7`. Jam ditulis `19:15` saja (tanpa "- Close")
  karena jam tutup tidak disebutkan.
- **Savepoint**: jadwal Minggu 16:00 sudah ada; sekarang diberi catatan **Starter deck only**.
- **Field baru `n` di tiap entri `jd`** (opsional) — catatan jadwal berbahasa Inggris, mis.
  `{h:7, w:'16:00 - Close', n:'Starter deck only'}`. `renderLgs()` meneruskannya dan
  menampilkannya sebagai lencana kecil `.lgs-ntag` di panel "Today", kartu per hari, dan
  sebagai akhiran di chip jadwal per toko. Jadwal tanpa `n` tampil seperti sebelumnya.
- `LGS_UPDATE` diubah ke 7 Oktober 2026 (tampil di catatan bawah halaman). Jumlah LGS
  sekarang 21 (badge nav ikut otomatis).
- Diuji Playwright desktop + mobile (390 px): kedua toko muncul benar, lencana tampil di
  kartu hari, filter kota Tangerang menampilkan 4 toko, 0 error konsol.

### v6.77 — Filter Game area & Effect jadi dropdown, Power min/max pindah ke bar filter — 6 Oktober 2026 *(`index.html`)*

Permintaan pemilik: filter **Game area** dan **Effect** (dulu chip di panel lipat
"Areas · Effect · Power", v6.73) diubah menjadi **menu dropdown**, karena tampilannya
lebih disukai dan seragam dengan dropdown filter lain.

- **Dropdown baru** `#fArea` ("All game areas") dan `#fEffect` ("All effects") di bar
  filter, tepat setelah "Key ability". Tiap opsi menampilkan jumlah kartunya, mis.
  `HAND (92)`, `Trigger (171)`. Opsi dengan 0 kartu (**RUSH POINT DECK**, **TIMELINE** —
  belum disebut teks kartu mana pun) tampil abu-abu dan tidak bisa dipilih; menyala
  sendiri begitu ada kartu yang menyebutnya. Diisi `isiDropdown()` (bukan lagi
  `renderFxButtons()`, yang dihapus), jadi ikut digambar ulang saat bahasa kartu berubah
  dan pilihan yang aktif dipertahankan.
- **Pilihan tunggal.** Dropdown hanya bisa satu nilai (seperti dropdown lain), jadi
  kombinasi "area A DAN area B" dari versi chip tidak ada lagi; yang tetap bisa
  dikombinasikan: satu area + satu effect + Power + mekanik + filter lain (semuanya AND).
  `state.areas`/`state.effects` (Set) diganti `state.area`/`state.effect` (string).
- **Power min/max** tetap dua kotak angka, tapi sekarang langsung di bar filter (tepat
  setelah dropdown bahasa kartu; placeholder "Min power" / "Max power") — panel lipat dan
  tombol "Areas · Effect · Power" **dihapus**. Peringatan merah "Min is higher than Max"
  muncul sebagai satu baris penuh tepat di bawah kotak itu. Di HP (bar filter lipat ⚙)
  kedua kotak berdampingan dalam satu baris.
- Badge ⚙ Filter di HP menghitung area (1) + effect (1) + Power (1, walau Min dan Max
  sama-sama diisi), dan tombol **Reset** mengosongkan semuanya.
- Aturan pencocokan (apa yang dihitung "area", "Trigger/Auto/Activated", pembuangan
  teks pengingat keyword, dsb.) **tidak berubah** — lihat v6.73 di bawah. Kunci teks
  `fMore`, `fMoreT`, `fAreaLbl`, `fEffLbl`, `fPowLbl` dihapus; ditambah `allArea`,
  `allEffect`; teks `fAreaT`/`fEffT`/`fPowMin`/`fPowMax` disesuaikan.

Diuji (Chromium, desktop 1280 px dan HP 390 px) terhadap implementasi acuan terpisah
pada 293 kartu: 12 area satu per satu (cocok semua, HAND 92), 3 effect, kombinasi
RETREAT + Trigger = 86, + Power 3000–4000 = 21, Min saja (5000 = 43), Max saja
(1000 = 68), Min > Max (0 hasil + peringatan), Reset, pilihan tetap setelah ganti
bahasa kartu, tanpa scroll horizontal dan tanpa error konsol.

### v6.76 — Decklist PDF "Text list": kotak Deck Code diganti QR code — 6 Oktober 2026 *(`index.html`)*

Permintaan pemilik: pada lembar decklist format teks, hilangkan bagian **Deck Code**
dan ganti dengan **QR** seperti yang sudah ada di versi Full image (v6.75).

- Kotak "Deck Code" (kode teks panjang) **dihapus**. Sebagai gantinya QR 22 mm di
  kanan nama deck dan ringkasan, dengan keterangan kecil "Scan to open this deck in
  the Deck Builder" di sebelah kirinya. Isi QR sama dengan Full image dan "Salin link
  deck": `https://mhrdecklab.com/#d=<kode deck>`. Ruang yang dipakai lebih kecil dari
  kotak kode lama.
- **QR digambar lewat satu fungsi bersama**, `pdfGambarQR()`, dipakai kedua lembar
  (Text list dan Full image). Lembar Full image tidak berubah tampilannya.
- **Ukuran QR menyesuaikan kepadatan** (`pdfUkuranQR()`): kotak kecil di QR minimal
  0,4 mm supaya tetap terbaca kamera HP walau dicetak printer laser. Deck umum (±20
  kartu unik) cukup 22 mm (Text list) / 25,5 mm (Full image); deck dengan banyak kartu
  unik atau nama sangat panjang membuat QR lebih padat, jadi dibesarkan sampai 34 mm
  (panel kop Full image ikut sedikit lebih tinggi). Diuji: deck 50 kartu unik dengan
  nama panjang (link ±390 karakter) tetap terbaca setelah dicetak ke PDF.
- **Cadangan**: kalau pustaka QR gagal dimuat (offline, dsb.), kotak "Deck Code"
  teks yang lama dipakai lagi supaya deck tetap bisa dibuka ulang dari lembar cetak.
- Nama deck yang terlalu panjang dipotong dengan titik supaya tidak menabrak QR, dan
  baris ringkasan otomatis turun ke baris kedua kalau tak muat.
- Kunci teks `dlCode` ("Deck Code") tetap ada — sekarang hanya dipakai oleh kotak
  cadangan. Deskripsi menu Text list jadi "Card table with QR code, to print and fill
  in by hand".

Diuji (Chromium, jsPDF 2.5.1): lembar 1 halaman dengan QR yang dibaca ulang dan cocok
dengan kode deck asli, QR dimatikan (cadangan kotak kode), nama panjang, deck 50
kartu unik, dan lembar Full image tetap jadi dengan QR terbaca. Tidak ada berkas baru;
`sw.js` tidak perlu diubah (`index.html` network-first).

### v6.75 — Decklist PDF "Full image": lembar decklist bergambar + menu pilihan format — 5 Oktober 2026 *(`index.html`)*

Permintaan pemilik: opsi lembar decklist **penuh gambar** (mengikuti contoh lembar
decklist bergambar yang dikirim pemilik), selain lembar teks yang sudah ada. Pilihan
pemilik lewat tanya-jawab: **PDF A4**, tema **terang hemat tinta**, kop **logo + QR
link deck**, dan **satu tombol dengan menu pilihan format**.

- **Tombol 📄 Decklist PDF sekarang membuka menu kecil**: *Text list* (lembar teks
  lama, tidak berubah) dan *Full image* (format baru). Menu bisa dipakai keyboard
  (↑ ↓, Esc kembali ke tombol), menutup saat klik di luar/scroll/resize, dan posisinya
  fixed supaya tidak terpotong panel deck (HP maupun desktop).
- **Isi lembar Full image** (A4 portrait, fungsi `buatDecklistGambarPDF()`):
  - Panel kop abu-abu muda: nama deck + titik warna, **kurva Level** (jumlah salinan per
    Lv 1–6, angka di atas batang), **Cards / Counter / Avg Lv**, logo MHR Deck Lab
    (versi kontur tebal dari v6.74), dan **QR code** yang membuka deck itu di Deck Builder.
  - **Grid gambar kartu**: kartu sama digabung, lencana **"3x"** di pojok kanan atas,
    bingkai tipis sesuai warna kartu, urut **Level naik → warna → nomor kartu** (seperti
    contoh). 6 kolom; kalau kartu unik terlalu banyak untuk satu halaman dipakai 7 lalu
    8 kolom, dan kalau masih tak muat lanjut ke halaman 2.
  - Kaki halaman: "Card art © MARVEL © JASON · fan-made content, unofficial" dan
    mhrdecklab.com.
- **Definisi "Counter"** = jumlah salinan kartu yang punya mekanik Counter menurut
  `counterInfo()` (lencana Counter di grid kartu): `[COUNTER]` / `[UNIQUE COUNTER]`
  (call) atau `[COUNTER-ACTI]`. Kalau di contoh pemilik angkanya dihitung lain, ubah
  satu baris `nCtr`.
- **QR**: isinya `https://mhrdecklab.com/#d=<kode deck>` — isi yang sama dengan "Salin
  link deck", tapi dengan domain kanonis supaya tetap benar kalau PDF dibuat dari alamat
  lain (pratinjau). Dibuat sebagai kotak vektor (tajam saat dicetak) dengan pustaka
  `qrcode-generator` 1.4.4 dari cdnjs (dimuat sesuai kebutuhan, seperti jsPDF). Kalau
  pustaka gagal dimuat, QR dilewati dan lembar tetap jadi (diganti teks mhrdecklab.com).
  Hasil QR diuji dibaca ulang dan cocok dengan kode deck aslinya.
- **Gambar kartu** diambil lewat `loadCardImgAny()` (sama dengan "Lihat deck — HD":
  mengikuti varian art dan bahasa kartu pilihan pemain), lalu diperkecil lewat canvas
  ke JPEG ±340 px — PDF 1 halaman sekitar 1,2–1,4 MB. Kartu yang gambarnya gagal
  dimuat diganti kotak abu-abu berisi nomor kartu. Sudut gambar dipotong membulat
  (clip jsPDF); kalau clip gagal, gambar tetap digambar kotak dengan bingkai berwarna.
- Nama berkas: `decklist-<nama deck>-image.pdf` (lembar teks tetap `decklist-<nama deck>.pdf`).
- Kunci teks baru di kamus `T`: `dlMenuText`, `dlMenuTextD`, `dlMenuImg`, `dlMenuImgD`,
  `dlImgCards`, `dlImgAvgLv`, `dlImgCounter`, `dlImgScan`, `dlImgSub`, `dlImgFoot`.
- Tidak ada blok isian pemain di format ini (contoh pemilik juga tidak punya); untuk
  lembar yang diisi tangan tetap pakai *Text list*.

Diuji (Chromium, jsPDF 2.5.1) dengan deck turnamen sungguhan (Radian, Mirza, Edwin,
Yogie; 19–23 kartu unik), deck uji 50 kartu unik tanpa sebagian gambar (7 kolom, 1
halaman), QR gagal dimuat, menu (buka/tutup/keyboard/pilih), dan lembar teks lewat menu.
Tidak ada berkas baru; `sw.js` tidak perlu diubah (`index.html` network-first).

### v6.74 — Decklist PDF: logo MHR Deck Lab di kop, baris LGS/Venue & Signature dihapus — 5 Oktober 2026 *(`index.html`)*

Permintaan pemilik untuk format cetak decklist (tombol **📄 Decklist PDF**):

- **Kop memakai logo MHR Deck Lab** (`icons/logo-header.png`, berkas yang sama dengan
  logo header situs), menggantikan tulisan teks "MHR DECK LAB", dipasang langsung di
  kertas putih tanpa lencana/latar (pilihan pemilik). Tanggal cetak tetap rata kanan.
- **Kontur logo ditebalkan khusus untuk cetak.** Logo aslinya dirancang untuk latar
  gelap: teks "DECK LAB" putih dengan kontur gelap yang tipis (sekitar 1,5 px dari
  lebar 759 px), jadi di kertas putih nyaris hilang. `pdfMuatLogo()` mewarnai siluet
  logo gelap (`#14181F`), menstempelnya melingkar di sekeliling logo (jari-jari
  `PDF_LOGO_KONTUR` = 4 px, sekitar 0,25 mm di kertas), lalu menggambar logo aslinya
  di atasnya. **Berkas `logo-header.png` tidak diubah** — logo situs tetap seperti
  semula. Mau lebih tebal/tipis: ubah `PDF_LOGO_KONTUR` (3 = halus, 4 = dipakai,
  6 = tebal tapi celah huruf mulai tertutup). Piksel hampir transparan di berkas logo
  dibuang dulu (ambang alpha 64) supaya tidak jadi bintik gelap setelah distempel.
- **Blok Player Info tinggal dua baris**: Player Name | Date dan Contact / WhatsApp |
  Event Name. Kotak "LGS / Venue" dan "Signature" dihapus; kunci teksnya (`dlPStore`,
  `dlPSign`) ikut dihapus dari kamus `T` karena tidak dipakai di tempat lain.
- Logo dimuat lewat `pdfMuatLogo()` (gambar → canvas → data-URL PNG, di-cache; file
  PDF sekitar 100 KB). Kalau
  gambar gagal dimuat, kop jatuh kembali ke tulisan "MHR DECK LAB" seperti dulu, jadi
  PDF tetap bisa dibuat.

Diuji (jsPDF 2.5.1, Chromium): PDF 1 halaman dan 2 halaman jadi tanpa error, kop
halaman 2 tidak berubah, dan cadangan teks berfungsi saat logo diblokir. Tidak ada
berkas baru dan `sw.js` tidak perlu diubah (`index.html` network-first; logo yang sama
sudah dimuat header situs di setiap kunjungan).

### v6.73 — Filter baru di Deck Builder: Game area, Effect, dan Power min/max — 5 Oktober 2026 *(`index.html`)*

> **Catatan v6.77:** tampilan chip + panel lipat yang dijelaskan di entri ini sudah diganti
> dropdown (lihat v6.77 di atas). Aturan pencocokan di bawah masih berlaku.

Permintaan pemilik: tiga filter baru di halaman Cards / Deck Builder. Semuanya
ada di panel lipat yang dibuka tombol **"Areas · Effect · Power"** di baris
Mechanic (angka di tombol = jumlah filter aktif di panel itu, ikut terhitung di
badge ⚙ Filter versi HP, dan ikut dikosongkan tombol **Reset**).

- **Game area** — `FRONT, WING, BACK, FIELD, BATTLE, BASE, VOID, RETREAT, HAND,
  DECK, RUSH POINT DECK, TIMELINE` (HAND ditambahkan di hari yang sama atas
  permintaan pemilik; 99 kartu). Kartu cocok kalau teks efeknya **menyebut** area
  itu, baik di kurung zona aktif (mis. `TRIG【RETREAT】`) maupun di isi efek.
  Beberapa chip dipilih sekaligus = kartu harus menyebut SEMUA (sama seperti
  chip Mechanic).
- **Effect** — `Trigger`, `Auto`, `Activated` (dari `[TRIG]`/`[AUTO]`/`[ACTI]`
  di teks Indonesia, `TRIG【】`/`AUTO【】`/`ACTI【】` di teks Inggris).
  `[COUNTER-ACTI]` dihitung sebagai Activated (Rulebook 305).
- **Power** — dua kotak angka Min dan Max, diisi bebas (kelipatan 500, batas
  ikut inklusif). Salah satu boleh kosong = tanpa batas di sisi itu. Kalau Min
  lebih besar dari Max, kotak jadi merah + muncul peringatan dan hasilnya kosong.

**Catatan penting untuk perawatan data**
- Teks pengingat kata kunci (`[UNIQUE](…)`, `[COUNTER](…)`, `[BLOCK](…)`, dst. /
  `UNIQUE(…)`, `COUNTER(…)` di teks Inggris) **dibuang dulu** sebelum dicocokkan
  (`fxStripReminders()`). Isinya cuma pengingat aturan — contohnya pengingat
  UNIQUE berbunyi "`[AUTO/FIELD]` … pada FIELD Anda" — sehingga tanpa dibuang,
  kartu yang cuma punya UNIQUE/COUNTER akan salah terhitung punya efek Auto.
- Teks Inggris menulis `field`/`deck` dengan huruf kecil, dan `back`/`retreat`
  huruf kecil adalah kata biasa (bukan area), jadi hanya FIELD/DECK/RUSH POINT
  DECK/TIMELINE yang dicocokkan tanpa membedakan huruf besar-kecil.
- **RUSH POINT DECK dan TIMELINE saat ini 0 kartu** (belum ada teks kartu yang
  menyebutnya), jadi chip-nya otomatis non-aktif (abu-abu) — akan menyala
  sendiri begitu ada kartu yang menyebutnya di `cards.js`, tanpa ubah kode.
- HAND selalu ditulis huruf besar di `e` maupun `e_en` (tidak ada "hand" huruf
  kecil), jadi dicocokkan dengan `/\bHAND\b/` tanpa `i`.
- Kartu tanpa `e_en` dicocokkan dari teks Indonesia saja; kartu dengan kedua
  bahasa cocok kalau salah satu bahasa cocok (sama dengan `MECH`).

Tidak ada berkas baru dan tidak ada perubahan pada `cards.js`, jadi `sw.js` dan
cache-buster **tidak dinaikkan** (`index.html` NETWORK-FIRST).

**Verifikasi**: `node --check` pada blok `<script>` inline utama — lolos. Diuji di
browser headless dengan `cards.js` asli (293 kartu): hasil tiap chip area/effect
dan rentang Power dibandingkan dengan implementasi pembanding terpisah — semua
cocok (mis. FIELD 185, BATTLE 172, RETREAT 111, Trigger 171, Auto 79, Activated
82; gabungan RETREAT+Trigger = 86; Power 3000–4000 di atasnya = 21); Reset,
bahasa kartu Indonesia/Inggris, dan layar HP 390px tanpa scroll horizontal juga
dicek.

### Perbaikan label di halaman Panduan tab "Official Rules" — 3 Oktober 2026 *(`index.html`)*

Pemilik membandingkan isi tab "Official Rules" (`OFFICIAL_RULES` di `index.html`)
dengan PDF resmi `MarvelHeroRush综合规则书1.03.pdf` dari Jason/Card Fun halaman
demi halaman. Hasilnya: terjemahan sudah akurat dan lengkap di seluruh 305
section plus riwayat revisi 1.00–1.03 — hanya ditemukan 2 hal kecil, keduanya
sudah diperbaiki:

- **201.7 salah label "FEATURES", seharusnya "NAME"** — judul section 201.7
  dan daftar informasi di 201.3 sama-sama salah menyebut field nama karakter
  (名称) sebagai "FEATURES", padahal field *trait* (特征, section 201.9)
  sudah benar diberi label "trait" secara terpisah. Diperbaiki ke "NAME" di
  kedua tempat.
- **301.26 judulnya "detach Attached Card" (huruf kecil)** — tidak konsisten
  dengan semua judul section lain yang Title Case (mis. "301.25. Attach
  Character"). Diperbaiki ke "Detach Attached Card".

Tidak ada perubahan pada isi aturan (rules text) itu sendiri — murni perbaikan
label/judul. Karena perubahan ini hanya pada teks inline di `index.html` (bukan
salah satu dari 12 berkas `.js` yang pakai cache-buster `?v=`), cache-buster
**tidak dinaikkan** — konsisten dengan `sw.js` yang memperlakukan `index.html`
sebagai NETWORK-FIRST (selalu diambil ulang dari server saat online).

**Verifikasi**: Grep `FEATURES` dan `detach Attached Card` di `index.html`
sesudah edit — tidak ada sisa. `node --check` pada blok `<script>` inline
utama — lolos.

### v6.72 — Ganti kalimat keterangan halaman Dukung — 1 Oktober 2026 *(`data.js`)*

Permintaan pemilik: `window.DUKUNG.teks.en` (kalimat yang tampil di footer
"☕ Dukung" dan sebagai subjudul halaman Dukung) diganti jadi:

> "MHR Deck Lab is built and maintained for the community, your voluntary
> support will go toward developing the next features."

`teks.id` tidak diubah (tidak pernah tampil — situs sekarang satu bahasa,
`en` selalu dipakai duluan). Dict fallback `supportNote` di `index.html`
(teks flash sebelum JS memuat `cfg.teks`) juga tidak diubah — sudah dari
awal beda kata-kata dengan `teks.en`, tidak diminta untuk disamakan.
Cache-buster skrip dinaikkan ke `?v=6.72` karena `data.js` berubah.

**Verifikasi**: `node --check data.js` — lolos.

### v6.71 — Update metode Dukung: hapus Mandiri & BCA, nama jadi "Data", tambah Ko-fi — 1 Oktober 2026 *(`index.html`, `data.js`)*

Permintaan pemilik: perbarui daftar metode di halaman Dukung (`window.DUKUNG`
di `data.js`).

- **Dihapus**: metode `mandiri` dan `bca` (rekening bank) dari `metode`.
- **`nama`** diganti dari `'Data Anggi Pratama'` jadi `'Data'` — ini yang
  tampil sebagai "Account name: **Data**" di halaman Dukung.
- **Ditambah**: metode baru `{ jenis: 'kofi', label: 'Ko-fi', url: 'https://ko-fi.com/data2712' }`.
  Karena Ko-fi adalah link, bukan nomor rekening/e-wallet yang disalin,
  `metode` sekarang mendukung dua bentuk field: `nomor` (disalin lewat
  tombol "Copy", perilaku lama, tidak berubah) atau `url` (dibuka di tab
  baru lewat tombol baru "Open"/`dkOpenBtn`). `renderDukungPage()` di
  `index.html` dicabangkan sesuai field yang ada di tiap entri — menambah
  metode link lain di masa depan (mis. PayPal, Trakteer) tinggal isi
  `url`, tidak perlu ubah kode lagi.
- Ikon `☕` ditambahkan ke `DUKUNG_ICON` untuk `jenis:'kofi'`. Ikon metode
  lama yang sudah tidak dipakai (`mandiri`, `bca`) **tidak dihapus** dari
  peta ikon — tetap jadi fallback siap pakai kalau nanti ditambah lagi,
  sama seperti `bni`/`bri` yang dari awal memang belum pernah dipakai.
- Listener tombol "Copy" (`wrap.querySelectorAll('.dk-copy')`) disempitkan
  jadi `.dk-copy:not(.dk-link)` supaya tidak nyangkut di tombol "Open"
  (yang sudah berupa `<a>` biasa, tidak butuh JS untuk membuka link-nya).
- Cache-buster skrip dinaikkan ke `?v=6.71` (12 tag `<script>`) karena
  `data.js` ikut berubah.

**Verifikasi**: `node --check` pada `data.js` dan blok `<script>` inline
utama di `index.html` — lolos. Grep `Mandiri`/`BCA`/`Data Anggi Pratama` di
`data.js` sesudah edit — tidak ada sisa.

### v6.70 — Menu "Community Deck" jadi "User Decks", "Tournaments Deck" jadi "Tournament Decks" — 1 Oktober 2026 *(`index.html`, `home-ui.js`)*

Permintaan pemilik: dua nama tab navigasi & judul halaman diganti sekaligus —
"Community Deck" → "User Decks" dan "Tournaments Deck" → "Tournament Decks".
Sama seperti rename sebelumnya (§ v6.42), tidak ada instruksi untuk
membedakan nama tab vs judul halaman, jadi keduanya diganti bersamaan.

- **`navMeta`/`navMetaS`** (label tombol nav `data-page="meta"`) dan
  **`metaHead`** (judul H2 halaman `#metaPage`) diganti dari
  `"Community Deck"` ke `"User Decks"`.
- **`navTourney`/`navTourneyS`** (label tombol nav `data-page="tourney"`) dan
  **`tourneyHead`** (judul H2 halaman `#tourneyPage`) diganti dari
  `"Tournaments Deck"` ke `"Tournament Decks"`.
- **`pubPublishOk`** (notifikasi sukses publish deck ke galeri publik) ikut
  disesuaikan jadi `"Published to User Decks."` supaya tidak menyebut nama
  lama.
- Kartu akses cepat di halaman Beranda (`home-ui.js`, fungsi `quickHTML()`)
  yang menunjuk ke `#meta` ikut diganti labelnya jadi "User Decks".
- Komentar kode yang menyebut kedua nama tab ini (dekat `.pub-head`,
  `.meta-*`/halaman Tournament Decks, `.meta-wrap`, `setPage()`, fallback
  thumbnail analisis kartu, `encodeDeck()`/`decodeDeck()`, dan
  `renderPubGrid()`) ikut diperbarui supaya konsisten dengan nama yang
  sekarang tampil. Nama internal (class `.meta-*`, variabel
  `DECK_KOMUNITAS`, dll.) **tidak diubah** — itu hook internal, bukan label
  yang tampil ke pengunjung.
- Cache-buster skrip dinaikkan ke `?v=6.70` (12 tag `<script>`) karena
  `home-ui.js` ikut berubah.
- Entri changelog LAMA (§ v6.42, § v6.26, dst.) **tidak disentuh** — itu
  catatan historis tentang nama tab pada saat entri itu ditulis.

**Verifikasi**: `node --check` pada blok `<script>` inline utama di
`index.html` dan pada `home-ui.js` — lolos. Grep `Community Deck`/
`Tournaments Deck` di kedua berkas sesudah edit — tidak ada sisa referensi
ke label lama di luar entri changelog historis.

### v6.65 — Input hasil Turnamen + statistik meta (Fase 4) — 26 September 2026 *(`index.html`, `tournaments.js` baru, `data.js`, `sw.js`, Supabase SQL)*

Fase 4: hasil turnamen resmi tidak lagi diedit manual di `data.js` — sekarang
lewat form admin di halaman Tournaments Deck sendiri, dan halaman itu juga
menampilkan statistik meta gabungan dari semua turnamen.

- **Data pindah ke Supabase**: tabel baru `public.tournaments` (`tournaments.js`
  BARU, servisnya — pola sama dengan `news.js`). RLS: publik cuma baca (tidak ada
  status draft — hasil turnamen ditambahkan admin setelah datanya lengkap dari
  sumber resmi, jadi langsung tayang), admin (`mhr_is_admin()`, sudah ada sejak
  v6.62) yang boleh tulis/ubah/hapus — gerbang **akun admin beneran**
  (`isAccountAdmin`, sama seperti editor Berita), BUKAN `?admin=1` lama.
  `window.TOURNAMENTS` di `data.js` **DEPRECATED** — datanya (turnamen
  "Multiverse Battle") di-seed ulang ke Supabase lewat migrasi SQL supaya tidak
  hilang, arsip lamanya ditinggal sebagai komentar di `data.js`.
- **Form admin tambah/edit/hapus turnamen** langsung di halaman Tournaments
  Deck: nama, tanggal, lokasi, penyelenggara, link sumber, dan daftar deck Top-N
  (peringkat, nama warna, pemain opsional, catatan opsional, kode deck — format
  sama persis dengan `encodeDeck()`/`decodeDeck()` Community Deck, jadi bisa
  langsung dimuat/dilihat lewat jalur yang sama).
- **Statistik meta gabungan** (bagian baru di atas daftar turnamen, dihitung
  otomatis dari deck Top-N semua turnamen resmi — **bukan** digabung dengan
  Deck Komunitas, supaya representasinya kompetitif): persentase pemakaian
  warna, 10 kartu paling sering dipakai lintas turnamen, dan tren bulanan
  (jumlah deck + sebaran warna per bulan).

**Verifikasi:** `node --check` pada seluruh skrip inline; Playwright dengan
Supabase REST di-mock (daftar turnamen kosong, satu turnamen, dua turnamen beda
bulan) di 1280 & 390 px, termasuk tampilan form admin (`isAccountAdmin` di-mock
`true`) — tanpa overflow dan tanpa error console.

### v6.64 — Halaman SET & SPOILER (Fase 3) — 26 September 2026 *(`index.html`, `set-ui.js` baru, `spoilers.js` baru, `data.js`, `home-ui.js`, `sw.js`)*

Fase 3: satu halaman per produk + tempat kartu yang baru diungkap.
- **Tab 📦 Set** (`#set`): daftar "Segera rilis" (spoiler, dengan hitung hari) dan
  "Sudah rilis". Tiap set: kartu sampul, kode, nama, tipe, jumlah kartu, bar warna.
- **`#set/<kode>`**: info produk (tipe, jumlah kartu, jumlah cetakan termasuk varian,
  tanggal rilis ID/China, deskripsi, link berita, tombol "Buka di halaman Kartu"),
  statistik warna / rarity semua cetakan / sebaran level, lalu semua gambar kartunya.
  Kartu rilis → lightbox biasa. Kartu spoiler → panel sendiri (gambar + terjemahan fan).
- **Data baru di `data.js`: `window.SETS`** — urutan, nama resmi, tipe, status
  (`rilis`/`spoiler`), tanggal rilis, deskripsi, slug berita. Nama resmi diambil dari
  halaman produk marvelherorush.com: SD01 REALITY, SD02 MIND, SD03 SPACE, SD04 TIME,
  BP01 The Avengers, SP01 Era of Spiders, EB01 Event Pack, PB01 Promotion Pack,
  TB01 Treasure Booster. SD05/SD06/PB02 belum punya nama resmi → `namaSementara`.
  Tanggal rilis set lama belum diisi (belum ada sumber resmi) — tinggal diisi di `rilis`.
- **`spoilers.js` baru**: 27 cetakan SD05/SD06/PB02 (terjemahan fan dari PDF v6.62),
  memakai gambar ber-watermark di `images/news/sd05-sd06-pb02/`. Tidak masuk deck builder.
  Saat rilis resmi: pindahkan ke `cards.js`, hapus dari sini, ubah `status` set jadi `rilis`.
- **Beranda**: "Jelajahi per seri" jadi "Jelajahi per set" dan menuju halaman Set.
- **Navigasi**: 10 tab. Di layar < 1440 px angka penghitung di tab disembunyikan dan
  padding dirapatkan supaya semua tab muat; kalau tetap tidak muat, bar bisa digeser.

**Verifikasi:** `node --check`; Playwright 1280 & 390 px: daftar 12 set, SP01 116
cetakan, SD06 3 cetakan + panel spoiler, PB02 21 kartu, tombol "Buka di halaman Kartu"
memasang filter seri, tanpa overflow halaman dan tanpa error console.

### v6.63 — Halaman BERANDA (Fase 2) — 26 September 2026 *(`index.html`, `home-ui.js` baru, `data.js`, `sw.js`)*

Fase 2 dari rencana "situs berita + deck builder": halaman pembuka baru `#beranda`.
**Membuka mhrdecklab.com tanpa #hash sekarang selalu mendarat di Beranda** (dulu
kembali ke halaman terakhir yang dibuka). Logo di header juga menuju Beranda.
Tab 🏠 Beranda ditambahkan paling kiri.

Isi (semua dari data yang sudah ada — tidak ada SQL baru):
- **Berita utama** (artikel disematkan/terbaru, cover besar) + 3 berita terbaru di samping.
- **Rilis berikutnya + hitung mundur** (hari/jam/menit) — dari daftar baru
  `window.RILIS` di `data.js` (nama, tanggal, wilayah, zona, slug berita). Yang tampil
  cuma rilis terdekat yang belum lewat; kosongkan daftar untuk menyembunyikan kotaknya.
  Isi awal: SD05/SD06/PB02, 16 Oktober 2026 (China).
- **Akses cepat**: Cari Kartu, Buat Deck, Community Deck, Panduan.
- **Weekly Rush hari ini** (dari `window.LGS`, hari ini menurut jam perangkat).
- **Juara turnamen terbaru** (entri pertama `window.TOURNAMENTS`, tombol buka deck).
- **Deck komunitas populer**: 4 deck publik dengan like terbanyak 7 hari terakhir
  (seri: like total, lalu terbaru).
- **Jelajahi per seri**: klik → halaman Kartu dengan filter seri terpasang.

Tiap bagian aman gagal: kalau sumber datanya kosong/error, bagian itu tidak tampil.

**Verifikasi:** `node --check` semua JS + blok inline; Playwright dengan Supabase
tiruan di 1280 & 390 px: tanpa overflow horizontal, tanpa error console, klik seri
membuka Kartu dengan filter benar, hitung mundur memakai tanggal di `data.js`.

### v6.62 — Halaman BERITA (Fase 1): daftar & artikel, editor admin, halaman statis + RSS — 25 September 2026 *(`index.html`, `news.js` baru, `news-ui.js` baru, `sw.js`, `robots.txt`, `tools/generate_news_pages.js` baru, `.github/workflows/news-pages.yml` baru, `images/news/`)*

Permintaan pemilik: situs tidak hanya jadi tempat bikin deck, tapi juga tempat membaca
berita terbaru Marvel Hero Rush (terinspirasi halaman berita piltoverarchive.com).

**1. Database (Supabase).** `mhr_decklab_v662_news.sql` (folder internal): fungsi
`mhr_is_admin()` (security definer, cek `admin_users`), tabel `public.news` (slug, judul,
ringkasan, isi Markdown, kategori, cover, sumber, penulis, sematkan, draft/terbit,
`published_at` otomatis saat pertama terbit) dengan RLS — publik cuma membaca yang
sudah terbit, cuma admin yang bisa menulis/menghapus — plus bucket storage
`news-images` (publik baca, admin unggah, maks 2 MB, jpg/png/webp).
`mhr_decklab_v662_news_seed.sql`: 4 artikel awal sebagai DRAFT.

**2. Tab 📰 Berita** (tab pertama; halaman default tetap Kartu). `#berita` = daftar
(artikel utama besar + grid, filter kategori, link RSS), `#berita/<slug>` = artikel
(cover, ringkasan, isi, sumber, tombol WhatsApp/Salin link, "Berita lainnya").
Kategori: Rilis Set, Spoiler, Aturan & Errata, Turnamen, Event LGS, Update Situs.
Markdown mini ditulis sendiri di `news.js` (escape dulu, aman dari HTML/`javascript:`)
dengan sintaks khusus: `[[SP01-021]]` = chip kartu (klik buka lightbox, hover
pratinjau gambar), baris berisi tag kartu saja = galeri kartu,
`{{img:url|keterangan}}` = galeri gambar bebas (untuk spoiler yang belum ada di database).

**3. Editor admin** (akun di `admin_users`): tombol "＋ Tulis Berita", Edit, Hapus.
Layar penuh, form kiri + pratinjau langsung kanan (HP: tab Tulis/Pratinjau), toolbar
format, unggah gambar cover/isi ke storage, slug otomatis dari judul, Simpan draft /
Terbitkan. Draft cuma terlihat admin.

**4. Halaman statis untuk Google & WhatsApp.** `tools/generate_news_pages.js` (Node)
mengambil berita terbit dari Supabase lalu menulis `news/<slug>.html` (artikel lengkap +
og:image + JSON-LD NewsArticle), `news/index.html`, `rss.xml`, `news-sitemap.xml`
(`sitemap.xml` kartu tidak disentuh; `robots.txt` menyebut keduanya). Renderer-nya
memakai `news.js` yang sama, jadi tampilannya identik. Dijalankan otomatis oleh
GitHub Actions `news-pages.yml` tiap 3 jam + tombol "Run workflow" manual; hanya commit
kalau ada yang berubah. **Setelah workflow ini membuat commit, "Pull origin" dulu di
GitHub Desktop sebelum push.**

**5. Artikel pertama:** preview SD05/SD06/PB02 (Orange & Purple). 27 gambar kartu dari
lembar produk Tionghoa dirapikan (tepi putih dipangkas, sudut membulat) dan diberi
watermark SAMPLE di `images/news/sd05-sd06-pb02/`, plus 2 cover 1200×630.

**6. Lain-lain.** Bar navigasi bawah di HP sekarang bisa digeser ke samping (8 tab tidak
muat lagi). `sw.js`: `news.js` & `news-ui.js` masuk STATIC_ASSETS; `CACHE_VERSION`
sengaja TIDAK dinaikkan (sw.js yang berubah sudah memicu instal ulang, dan menaikkan
versi akan membuang cache gambar kartu semua pengunjung tanpa perlu). Cache-buster
semua skrip lokal `?v=6.62`.

**Verifikasi:** `node --check` semua JS + blok script inline, SQL di-parse (pglast),
uji renderer (XSS, tebal/miring, tag kartu), situs lokal via Playwright dengan Supabase
tiruan: daftar/artikel/editor di desktop 1280 & HP 390, tanpa overflow horizontal,
tanpa error console, chip kartu membuka lightbox tanpa pindah halaman, generator statis
dijalankan dengan data contoh.

### v6.61 — Cache-buster "?v=" untuk skrip lokal — 25 September 2026 *(`index.html`, `sw.js`)*

Ditemukan saat verifikasi live v6.60: kunjungan pertama setelah deploy sudah memakai
`index.html` baru, tapi `cards.js` masih versi lama dari cache HTTP browser (baru benar
setelah reload). Solusi yang disetujui pemilik: keenam skrip lokal di `index.html`
sekarang dimuat dengan query versi — `cards.js?v=6.61`, `data.js?v=6.61`,
`auth.js?v=6.61`, `decks.js?v=6.61`, `social.js?v=6.61`, `collection.js?v=6.61` —
sehingga browser menganggapnya URL baru tiap kali angkanya naik.

**Aturan baru:** setiap kali salah satu dari keenam berkas itu diubah (termasuk
`data.js` saja, mis. jadwal LGS), naikkan angka `?v=` di keenam tag `<script>` itu
bersama tiga penanda versi lain (komentar baris 3, `<meta name="version">`, footer).

`sw.js`: fallback offline sekarang memakai `cache.match(req, {ignoreSearch:true})`
supaya URL ber-`?v=` tetap cocok dengan salinan `./cards.js` dst. di cache.
`CACHE_VERSION` sengaja **tidak** dinaikkan (tetap v7) — skema cache tidak berubah,
dan menaikkannya akan memaksa semua pengguna mengunduh ulang seluruh gambar.

**Verifikasi:** `node --check` sw.js + blok script utama; situs lokal via Playwright
memuat 293 kartu dari `cards.js?v=6.61` tanpa error console.

### v6.60 — SP01 versi Bahasa Indonesia RESMI: 79 teks efek + 114 gambar cetakan Indonesia — 25 September 2026 *(`cards.js`, `index.html`, `sw.js`, `images/SP01-*.jpg`)*

Pemilik menaruh scan kartu SP01 cetakan **resmi Bahasa Indonesia** (dari web resmi
MHR) di `mhr-deck-lab-internal\Database Image Kartu\Indonesia\SP01_Indonesia\`
(117 berkas PNG 744×1039, sudah ber-watermark SAMPLE) dan minta situs diperbarui.
Catatan pemilik: **SP01-029 dan SP01-030 versi Indonesia belum dirilis resmi.**

**1. Gambar (114 berkas di `images/`, folder bahasa Indonesia).** Semua PNG
diratakan ke latar #1F1F1F (sudut transparan), di-resize ke 568×793 (seragam
dengan gambar SP01 sebelumnya), JPEG kualitas 88. Menimpa salinan gambar Inggris
yang dipasang di `images/` sejak v6.28. `images/en/` **tidak disentuh**.
- Varian HR: folder sumber punya dua versi bernomor (`_HR_616` dan `_HR_99`) untuk
  SP01-021/022/063. Situs cuma punya satu slot `_HR.jpg`, jadi dipakai **`_HR_99`**
  — versi yang sama dengan gambar Inggris yang sudah dipakai (dicek dengan
  perbandingan visual). `_HR_616` tidak diunggah.
- **SP01-029**: tidak ada gambar Indonesia sama sekali → `images/SP01-029.jpg` tetap
  salinan Inggris.
- **SP01-030**: cuma ada `SP01-030_MR.png` Indonesia → `images/SP01-030_MR.jpg`
  diganti versi Indonesia; `images/SP01-030.jpg` (SR, versi utama) tetap salinan
  Inggris.
- Dicek: semua 114 berkas cocok nama dengan kombinasi nomor+rarity di `cards.js`
  (tidak ada yang kurang/berlebih selain SP01-029/030 di atas), nomor kartu di
  pojok kanan atas tiap gambar cocok dengan nama berkasnya, watermark SAMPLE ada
  di semua gambar.

**2. Teks efek Indonesia resmi (79 kartu).** Field `e` SP01-001..080 (kecuali 029)
diganti dengan teks yang **dibaca langsung dari gambar kartu resmi Indonesia**
(fan-translation v6.28 dibuang). SP01-030 memakai teks dari gambar MR-nya
(teks efeknya sama). SP01-017 memang tanpa efek (tidak berubah). Nama kartu (`nm`)
tidak berubah — cetakan Indonesia tetap memakai nama Inggris. Konvensi database
dipertahankan: kemampuan [UNIQUE]/[BLOCK]/[AIR STRIKE]/[DOUBLE ATTACK]/[ASSAULT]
diberi teks pengingat dalam kurung seperti kartu lain (walau cetakan SP01 tidak
mencetaknya) — penting untuk [BLOCK], karena `counterInfo()` membaca
`[COUNTER-ACTI]` di pengingatnya untuk lencana Counter efek.
Ditemukan saat transkripsi: fan-translation lama **SP01-065** ternyata salah total
(isinya duplikat teks SP01-064) — sekarang benar.

**3. Penanda fan-translation per kartu.** `FAN_TRANSLATED_ID_SETS = ['SP01','EB01']`
diganti fungsi `isFanId(c)` yang membaca field baru `fan:1` di `cards.js`. Kartu
bertanda sekarang hanya **SP01-029** dan **EB01-010..014**; 79 kartu SP01 lain
tampil lencana "ID+EN" biasa (tanpa peringatan).

**4. `sw.js` `CACHE_VERSION` v6 → v7** — gambar di-cache cache-first permanen,
jadi tanpa ini HP yang pernah membuka situs tetap menampilkan gambar Inggris lama.

**Sisa pekerjaan:** begitu SP01-029 dan SP01-030 (SR) Indonesia dirilis resmi,
ganti `images/SP01-029.jpg`, `images/SP01-030.jpg`, teks `e` SP01-029, lalu hapus
`fan:1` di SP01-029.

**Verifikasi:** `node --check` cards.js/sw.js/blok script; situs lokal via Playwright:
293 kartu, 6 kartu bertanda fan, SP01-065 lencana "ID+EN", BLOCK SP01-023/031/053
tetap terbaca Counter efek (BATTLE), filter kemampuan kunci tetap jalan, lightbox
SP01-065 menampilkan gambar Indonesia + teks resmi, tanpa error console.

### v6.59 — Panduan Bermain ditulis ulang total mengikuti Comprehensive Rules 1.03 RESMI dari Jason — 24 September 2026 *(`index.html`, `README.md`)*

Pemilik mengirim Comprehensive Rules Ver. 1.03 versi **resmi** dari Jason (penerbit
Marvel Hero Rush) dan minta seluruh situs disesuaikan dengan dokumen ini. Rincian aturan
& sumbernya ada di § Aturan resmi Marvel Hero Rush di bawah.

**1. Halaman Panduan (`GUIDE.id`) ditulis ulang total** — 15 bagian, masing-masing diberi
nomor pasal (`<span class="pd-ref">`): Cara Menang, Persiapan, Anatomi Kartu, **Rarity**
(baru), Area Permainan, **Jarak Serangan** (baru — garis jarak + tabel R minimal per
posisi), Alur Giliran, Action Phase, Battle Phase, Counter & End Phase, Jenis Efek,
Kemampuan Kunci, **Aturan Inti & Istilah** (baru, ±20 istilah), Aturan Deck, Aturan
Pertandingan (isi tetap, cuma ditambah rujukan 303.1.c).
Koreksi isi yang sebelumnya salah:
- Mulligan: boleh mengganti **sebagian** kartu (dulu ditulis wajib semua 6) — 303.1.e
- Biaya CALL Lv4+: RETREAT dari **FIELD** (BATTLE maupun BASE), dulu ditulis "di BATTLE" — 301.19.b
- **Tidak ada Adjustment Phase**: giliran = 6 fase; susun ulang posisi hanya **sekali**,
  sampai 4 Character, sebagai langkah pertama Battle Phase (dulu 7 fase + "sepuasnya") — 303.2.a.4.2.1
- Deskripsi COUNTER dibetulkan (dipanggil lewat COUNTER CALL dari HAND; bukan "bisa
  meng-counter pemanggilan lawan") — 305.1
- End Phase: urutan 3 langkahnya ditulis lengkap; batas 9 kartu hanya untuk Turn Player
CSS baru: `.pd-ref`, `.pd-table`, `.pd-line`, `.pd-sec a` (warna tautan aksen; dulu
biru bawaan browser, susah dibaca di latar gelap).

**2. Istilah UI disamakan:** "Biaya Summon" → **"Biaya CALL"** (tooltip menyebut FIELD
= BATTLE atau BASE, Face-Down Card = Lv1); tooltip Counter call / Counter efek memakai
COUNTER CALL, Counter Step, Counter Phase + nomor pasal; tooltip filter kemampuan kunci
menyebut "AIR-ATTACK" sebagai nama rulebook untuk AIR STRIKE. Label ringkas pilihan
pemilik (R / Power / Colour, v6.51–v6.52) sengaja **tidak** diubah.

**3. Rarity:** konstanta baru `RARITY_INFO` + `RARITY_ORDER` (201.14/202.6). Dropdown
filter rarity sekarang urut resmi (R → SR → GR → UR → MR → SEC → HR → PR → ER → TR) dan
berlabel artinya (mis. "SEC — Alternate Art tingkat 2"); nilai filter tetap kode rarity.
Lencana rarity di kartu & tombol varian artwork di popup diberi tooltip artinya.

**4. README** § Aturan resmi disusun ulang dengan rulebook resmi sebagai acuan utama;
pertanyaan rarity lama ditandai terjawab; "Environment" diganti SEASON; tabel riwayat
pembaruan aturan ditambah baris v6.59.

**Verifikasi:** `node --check` blok script utama; Panduan dirender di Chromium (desktop
1280 px & mobile 375 px) — 15 bagian tampil, tanpa error console, tanpa scroll
horizontal; dropdown rarity terisi 10 opsi berurutan.

### v6.58 — Audit keamanan & kerapian: rem login di Supabase, escHtml diperkuat, riwayat git dibersihkan, README dibetulkan — 24 September 2026 *(`index.html`, `auth.js`, `README.md`, Supabase SQL, riwayat git)*

Permintaan pemilik: tinjau ulang pekerjaan terakhir sebelum rilis, lalu kerjakan
semua temuan.

**1. Supabase — rem percobaan login (`verify_login`).** Fungsi ini bisa dipanggil
anon lewat RPC dan **tidak** kena rate-limit bawaan Supabase Auth; karena username
tampil publik di galeri, kata sandi akun mana pun (termasuk admin) bisa ditebak
tanpa batas. Sekarang: maks **10 gagal per username** dan **30 gagal per IP** dalam
15 menit (tabel baru `public.login_attempts`, RLS aktif tanpa policy = tidak bisa
dibaca dari situs; IP diambil dari header `x-forwarded-for`). Login sukses mereset
hitungan username itu; baris lebih dari 1 hari dihapus otomatis. Pesan di situs
tidak berubah (tetap generik). Efek samping yang disadari: orang iseng bisa
mengunci satu username 15 menit dengan sengaja salah 10x.
Diuji langsung lewat REST API anon: 13 percobaan gagal → tercatat berhenti di 10,
IP terisi, tabel tidak bisa dibaca anon; baris uji sudah dihapus.
SQL-nya: `mhr_decklab_v658_hardening.sql` (folder internal).

**2. Supabase — batas panjang teks di level database** (sebelumnya cuma di form):
komentar 1–500 karakter, nama deck ≤ 80, playstyle ≤ 1000, kode deck ≤ 1000,
koleksi ≤ 50.000 karakter JSON. Data lama dicek muat semua sebelum dipasang.

**3. Hasil audit RLS (tidak ada yang diubah):** keenam tabel `public.*` RLS aktif;
`admin_users` tanpa policy tulis (admin hanya bisa ditambah lewat SQL Editor);
like/komentar hanya untuk deck publik; koleksi hanya milik sendiri. Aman.

**4. `escHtml()` (index.html)** sekarang meng-escape `& < > " '` (sebelumnya cuma
`<`), jadi aman juga dipakai di dalam atribut HTML. Tampilan tidak berubah.

**5. Riwayat git dibersihkan** (keputusan 24 September "riwayat TIDAK ditulis
ulang" **dibalik oleh pemilik**): `Database Image Kartu/` (863 scan mentah tanpa
watermark — bertentangan dengan syarat izin gambar), `Claude outputs/`,
`Icon MHR Deck Lab/`, dan `mhr_decklab_published_at_migration.sql` dihapus dari
**seluruh** commit lewat `git filter-branch`, lalu force push. Pohon berkas
commit terakhir identik (hash tree sama), jadi situs tidak berubah. Semua
hash commit lama ikut berubah.
Sebelum itu, 7 berkas yang **hanya** tersisa di riwayat git (dihapus 13 September,
tidak ada salinan lokal) dipulihkan ke
`mhr-deck-lab-internal\Claude outputs\dari-riwayat-git\` — termasuk skema SQL
Supabase (`phase0`, `admin`, `username`, `username_login`).

**6. README dibetulkan:** email admin & email pihak ketiga dihapus dari teks
(catatan: email di metadata author commit tetap publik — itu bawaan git);
bagian usang diperbarui (situs bukan lagi "tanpa akun", cara update lewat git
lokal + purge Cloudflare, tabel versi, catatan statistik `github.io`, sisa
tombol Backup/Restore); letak `Watermarks Sample\` diperjelas; seluruh Riwayat
Update disusun ulang dari terbaru ke terlama di bawah satu judul.

**7. `auth.js`** — komentar yang merujuk berkas migrasi yang sudah tidak ada di
repo dibetulkan. Tidak ada perubahan kode.

### Bahan kerja internal dikeluarkan dari repo publik — 24 September 2026 *(hapus `Database Image Kartu/`, `Claude outputs/`, `Icon MHR Deck Lab/`, `mhr_decklab_published_at_migration.sql`; tidak ada perubahan kode, versi tetap v6.57)*

Hasil audit folder lokal vs situs live (semua berkas situs identik dengan yang
live di v6.57) menemukan bahwa karena repo ini **publik** dan GitHub Pages
menyajikan seluruh isi repo, berkas kerja internal bisa dibuka siapa saja,
mis. `mhrdecklab.com/Database Image Kartu/English/BP01_English/BP01-001.jpg`
(863 scan mentah, 413 MB, masuk sejak commit v6.52 19 September),
`mhrdecklab.com/Claude outputs/…`, dan berkas migrasi SQL.

Keempatnya dipindah ke folder lokal `Documents\GitHub\mhr-deck-lab-internal\`
(di luar repo, lihat § Struktur file). Tidak ada kode situs yang memakainya
(cuma disebut di komentar `index.html`), jadi fungsi situs tidak berubah.

Keputusan pemilik yang perlu diingat sesi berikutnya:
- **Riwayat git TIDAK ditulis ulang** — berkas-berkas itu masih bisa diambil
  dari commit lama di GitHub. Dipilih sadar demi kesederhanaan (tanpa force push).
- **`README.md` tetap di repo dan tetap bisa dibuka publik**
  (`mhrdecklab.com/README.md`), termasuk paragraf "Catatan izin" di atas —
  pemilik menyatakan tidak masalah.
- `tools/generate_card_pages.py` sengaja tetap di repo (dibutuhkan untuk
  membuat halaman `cards/*.html`, isinya tidak sensitif).

Mulai sekarang, scan kartu baru dan berkas kerja lainnya disimpan di folder
internal itu, **bukan** di dalam repo. Hanya gambar final ber-watermark SAMPLE
yang masuk ke `images/` / `images/en/`.

### v6.57 — Ganti logo header ke versi horizontal + catatan retroaktif perbaikan gambar SP01-021_MR — 22 September 2026 *(`index.html`, `icons/logo-header.png`, `images/SP01-021_MR.jpg`, `images/en/SP01-021_MR.jpg`)*

**1. Logo header diganti ke versi horizontal.** Pemilik minta pakai berkas
`Icon MHR Deck Lab (Horizontal).png` dari folder "Icon MHR Deck Lab" (bukan
berkas `logo-header.png` lama). Sumbernya berlatar hitam solid (bukan PNG
transparan) — dihilangkan lewat color-key (bukan sekadar ditimpa mentah),
lalu di-crop rapat ke bounding box konten dan diresize ke 759×220 (rasio
3.45:1, sebelumnya 630×200 / 3.15:1). `width`/`height` di tag `<img class=
"logo">` diperbarui mengikuti rasio baru supaya CSS `height:56px/44px;
width:auto` tetap menghitung aspect-ratio dengan benar (mencegah CLS).
Tidak ada perubahan lain di `index.html` selain ini dan bump versi.

**2. Catatan retroaktif — perbaikan `SP01-021_MR.jpg` (21 September 2026,
belum tercatat versi saat itu).** Pemilik laporkan gambar varian MR kartu
`SP01-021` di situs live menampilkan gambar `SP01-020` "Tarantula" (salah
label sejak upload sebelumnya, bukan bagian dari pekerjaan v6.53–v6.56).
Dikonfirmasi lewat perbandingan visual langsung: `images/SP01-021_MR.jpg`
waktu itu byte-for-byte beda dari `images/SP01-020.jpg` tapi isinya gambar
yang sama persis. Pemilik kirim scan asli "SP01-021_MR" versi Inggris;
diproses (crop tepi minor + resize ke 568×784 standar seri SP01, JPEG
kualitas 90) dan dipasang ke `images/SP01-021_MR.jpg` **dan**
`images/en/SP01-021_MR.jpg` (keduanya sebelumnya identik, sama-sama salah).
Kartu 4-varian lain (`SP01-022`, `SP01-063`) dan versi HR-nya dicek juga —
semuanya sudah benar, jadi ini murni satu file yang salah label, bukan
masalah menyeluruh. Perbaikan ini sudah live di server sejak 21 September
(dikonfirmasi lewat fetch langsung ke `mhrdecklab.com` dengan cache-buster),
tapi belum sempat dapat nomor versi/entri changelog resmi — dicatat di sini
supaya riwayatnya lengkap.

**Verifikasi**: logo baru dicek dengan compositing di atas warna latar situs
(`#0E1216`) untuk memastikan tidak ada halo/tepi hitam sisa color-key.
Perbaikan gambar SP01-021_MR sebelumnya sudah diverifikasi lewat
`device_commit_files` + re-stage + byte-diff + stability wait 15 detik,
dan dikonfirmasi ulang live di server dengan screenshot browser langsung.

### v6.56 — Betulkan urutan rarity HR/SEC di 3 kartu SP01 (HR di atas SEC, bukan sebaliknya) — 20 September 2026 *(`cards.js`)*

Koreksi dari pemilik atas asumsi urutan di v6.55: **HR adalah rarity
tertinggi, satu tingkat di atas SEC** (bukan MR→HR→SEC seperti asumsi saya
sebelumnya). Array `ra` untuk `SP01-021`, `SP01-022`, `SP01-063` diubah
urutannya dari `[UR, MR, HR, SEC]` jadi `[UR, MR, SEC, HR]`, supaya urutan
chip varian di lightbox mencerminkan hierarki rarity yang benar (HR
tampil paling akhir/tertinggi). `ra[0]` (art utama/default, `UR`) tidak
berubah — cuma urutan 3 kode terakhir yang ditukar.

Pemilik juga menyebut **HR adalah satu-satunya rarity yang kartunya
bernomor** (dicatat sebagai konteks — sesuai temuan v6.55 bahwa arsip scan
mentah `SP01_English` punya sub-varian `_HR_616`/`_HR_99` yang terpisah;
situs tetap pakai satu berkas `_HR.jpg` gabungan per kartu untuk saat ini,
belum ada perubahan ke sistem penomoran per-kartu — lihat catatan di
status proyek untuk tindak lanjut kalau pemilik mau situs membedakan
nomor cetak individual).

**Verifikasi**: `node --check` pada `cards.js` — lolos, jumlah kartu tetap
293. Diuji ulang lewat Playwright: chip varian SP01-021 sekarang merender
persis dalam urutan `UR, MR, SEC, HR` di lightbox.

### v6.55 — Tambah kode rarity varian alt-art (MR/HR/SEC) yang belum tercatat untuk 30 kartu SP01 — 20 September 2026 *(`cards.js`)*

Pemilik minta cek folder "Database Image Kartu" > English (semua sub-folder)
khusus untuk file dengan penanda rarity varian di nama filenya, contoh
`SP01-021_SEC.jpg`, lalu pastikan kartu-kartu itu sudah bisa dipilih varian
art-nya di situs.

**Temuan**: file gambar varian untuk SEMUA kasus yang ditemukan **sudah ada**
di `images/` dan `images/en/` situs (diunggah di sesi sebelumnya) — jadi ini
murni pekerjaan data, bukan pekerjaan gambar. Yang kurang adalah array `ra`
di `cards.js`: 30 kartu SP01 sudah punya berkas gambar `_MR`/`_HR`/`_SEC` di
folder `images/`, tapi kode rarity-nya belum ditambahkan ke `ra`, jadi chip
pemilihan varian di lightbox tidak muncul untuk kode-kode itu.

Dicek dengan mencocokkan (a) daftar berkas live di `images/` (lewat listing
folder perangkat) terhadap (b) isi `ra` tiap kartu di `cards.js` — 30 kartu
SP01 punya berkas varian tanpa kode yang sesuai di `ra`:

| Kartu | `ra` sebelum | `ra` sesudah |
|---|---|---|
| SP01-001 | `[UR]` | `[UR, MR]` |
| SP01-002 | `[UR]` | `[UR, MR]` |
| SP01-003 | `[UR]` | `[UR, MR]` |
| SP01-005 | `[GR]` | `[GR, MR]` |
| SP01-009 | `[SR]` | `[SR, MR]` |
| SP01-011 | `[SR]` | `[SR, MR]` |
| SP01-021 | `[UR]` | `[UR, MR, HR, SEC]` |
| SP01-022 | `[UR]` | `[UR, MR, HR, SEC]` |
| SP01-023 | `[UR]` | `[UR, MR]` |
| SP01-024 | `[GR]` | `[GR, MR]` |
| SP01-027 | `[GR]` | `[GR, MR]` |
| SP01-028 | `[SR]` | `[SR, MR]` |
| SP01-030 | `[SR]` | `[SR, MR]` |
| SP01-032 | `[SR]` | `[SR, MR]` |
| SP01-041 | `[UR]` | `[UR, MR]` |
| SP01-042 | `[UR]` | `[UR, MR]` |
| SP01-043 | `[UR]` | `[UR, MR]` |
| SP01-044 | `[GR]` | `[GR, MR]` |
| SP01-045 | `[GR]` | `[GR, MR]` |
| SP01-052 | `[SR]` | `[SR, MR]` |
| SP01-061 | `[UR]` | `[UR, MR]` |
| SP01-062 | `[UR]` | `[UR, MR]` |
| SP01-063 | `[UR]` | `[UR, MR, HR, SEC]` |
| SP01-064 | `[GR]` | `[GR, MR]` |
| SP01-065 | `[GR]` | `[GR, MR]` |
| SP01-067 | `[GR]` | `[GR, MR]` |
| SP01-068 | `[SR]` | `[SR, MR]` |
| SP01-069 | `[SR]` | `[SR, MR]` |
| SP01-074 | `[R]` | `[R, MR]` |
| SP01-079 | `[R]` | `[R, MR]` |

Tidak ada perubahan kode di `index.html` — filter rarity (`#fRarity`) dan
filter series (`#fSeries`) sudah dibangun otomatis dari isi `DB` saat
render, jadi kode "HR" (baru pertama kali muncul di database ini) dan
kombinasi varian yang baru langsung terbaca tanpa perlu sentuh UI.

**Catatan/asumsi yang perlu dikonfirmasi pemilik**:

1. Urutan kode yang ditambahkan ke `ra` (`MR` lalu `HR` lalu `SEC` untuk
   kartu yang punya ketiganya) adalah **asumsi saya sendiri** — bukan urutan
   yang diminta eksplisit. Kalau pemilik punya urutan/arti berbeda untuk
   "HR" (misalnya bukan singkatan yang saya kira), tolong dikoreksi.
2. Arsip scan mentah di folder "Database Image Kartu" > English > SP01_English
   punya sub-varian terpisah untuk HR, contoh `SP01-021_HR_616.jpg` dan
   `SP01-021_HR_99.jpg`. Situs (dan berkas di `images/`/`images/en/`) hanya
   punya SATU `SP01-021_HR.jpg` gabungan — jadi rilis ini tetap mengikuti apa
   yang sudah live, tidak memecah jadi sub-varian HR terpisah. Beri tahu
   kalau situs sebenarnya perlu membedakan sub-varian tersebut.

**Verifikasi**: `node --check` pada `cards.js` — lolos, jumlah kartu tetap
293 (cuma modifikasi field `ra`, bukan tambah/hapus entri). Dicek juga
lewat listing folder perangkat langsung (`images/` dan `images/en/`) bahwa
SEMUA berkas `_MR`/`_HR`/`_SEC` untuk ke-30 kartu di atas benar-benar ada di
kedua folder sebelum kode rarity-nya ditambahkan ke `ra`. Uji fungsional
Playwright dijalankan di situs lokal: dicek isi `ra` lewat `DB`, chip varian
di lightbox untuk SP01-021/022/063 (4 varian) dan SP01-001/074 (2 varian)
merender kode yang benar, lalu untuk SP01-021 chip "HR" benar-benar diklik
pakai berkas gambar asli yang ditarik dari perangkat (bukan placeholder) —
probe gambar berhasil, `store.art` tersimpan, gambar di lightbox berpindah
ke `SP01-021_HR.jpg`, dan filter dropdown rarity (`#fRarity`) sekarang
mencantumkan "HR" di antara pilihannya.

### v6.54 — Koreksi EB01-011 (memang kartu tanpa efek, bukan scan tidak terbaca) + catatan TODO terjemahan resmi — 20 September 2026 *(`cards.js`)*

Dua koreksi dari pemilik atas rilis v6.53:

1. **EB01-011 memang tidak punya efek kartu** (bukan efeknya tidak terbaca
   di scan seperti dugaan awal saya). Field `e`/`e_en` yang tadinya berisi
   catatan "teks tidak terbaca pada scan..." diganti jadi `"[COUNTER]"` saja
   — kartu ini kartu ber-keyword [COUNTER] tanpa teks efek tambahan, itu
   memang desainnya, bukan kekurangan data. `counterInfo()` tetap mendeteksi
   tag [COUNTER]-nya dengan benar untuk lencana Counter di grid/lightbox.
2. Pemilik sempat menanyakan maksud "fan-translation" di rilis v6.53 —
   dijelaskan ini fitur yang sudah ada sejak v6.45 (dipakai 80 kartu SP01):
   field `nm`/`e` (Indonesia) untuk kartu yang cuma punya scan Inggris diisi
   terjemahan buatan Claude sendiri, ditandai lencana "ID*+EN" + peringatan
   di popup detail. Pemilik konfirmasi: **pertahankan pola ini untuk
   EB01-010..014** (tidak perlu diubah ke Inggris-saja), TAPI kalau nanti
   MHR Indonesia/CARDFUN merilis terjemahan resmi untuk kelima kartu ini,
   field `nm`/`e`-nya harus diganti ke teks resmi tersebut. Ditambahkan
   komentar TODO eksplisit persis di atas entri `EB01-010` di `cards.js`
   supaya tidak terlewat di sesi berikutnya.

**Verifikasi**: `node --check` pada `cards.js` — lolos. Isi field `e`/`e_en`
EB01-011 dicek ulang lewat grep — sekarang `"[COUNTER]"` persis, tidak ada
sisa teks catatan lama. File diverifikasi lewat `device_commit_files` +
re-stage + byte-diff seperti biasa.

### v6.53 — Tambah 5 kartu promo turnamen baru EB01-010..014 dari folder "Database Image Kartu" (scan Inggris + fan-translation) — 20 September 2026 *(`cards.js`, `index.html`, `images/*.jpg`)*

Pemilik menambahkan folder pribadi "Database Image Kartu" (arsip scan kartu,
terpisah dari folder `images/` yang benar-benar dipakai situs) dan minta
dicek: apakah ada kartu di folder itu yang belum tampil di situs. Dicek
dengan cara mengekstrak semua kode kartu dari nama berkas di folder
`Database Image Kartu/English/` (semua sub-folder set: BP01, EB01, PB01-A,
PB01-B, SD01-04, SP01, TB01 — varian rarity seperti `_MR`/`_SEC`/`_HR_*`
dianggap sama dengan kode dasarnya, bukan kartu terpisah) lalu dibandingkan
ke 288 kode kartu yang sudah ada di `cards.js`. Hasil: seluruh 288 kartu di
situs sudah punya scan di folder tersebut (tidak ada yang hilang arahnya),
tapi ada 5 kode BARU yang belum pernah ditambahkan ke situs: EB01-010,
EB01-011, EB01-012, EB01-013, EB01-014.

Kelima kartu ini adalah scan promo turnamen berwatermark "SAMPLE" untuk
"Regionals 2026" (EB01-010/011 tanpa keterangan hasil, EB01-012 "TOP 16",
EB01-013 "TOP 8", EB01-014 "TOP 4") — beda dari EB01-006..009 yang sudah
ada di situs lebih dulu (scan resmi Indonesia, seri `s:"PR"`). Kelima kartu
baru ini HANYA punya scan bahasa Inggris (tidak ada scan Indonesia sama
sekali), jadi mengikuti keputusan pemilik sebelumnya: ditambahkan sekarang
dengan teks Inggris asli + fan-translation Indonesia (dibuat sesi Claude,
BUKAN terjemahan resmi MHR Indonesia/CARDFUN) — pola yang sama seperti 80
kartu SP01.

Detail per kartu (warna dicek dari ikon berlian di lencana Level, dengan
membandingkan potongan gambar sudut kiri-atas terhadap kartu referensi warna
yang sudah pasti dari `BP01-004`=Merah, `BP01-031`=Kuning, `BP01-061`=Biru,
`BP01-091`=Hijau, dari folder scan yang sama supaya gaya artnya konsisten):

- **EB01-010** 「Dimension Piercer」Iron Man — Lv3, R-1, Power 3500, Merah,
  trait Human/Avengers, ER. Teks efek Inggris jelas terbaca penuh.
- **EB01-011** 「Tough Guardian」Hulk — Lv3, R-1, Power 3000, Kuning, trait
  Human/Avengers, ER. Kartu ini punya tag [COUNTER] tapi kotak teks efeknya
  TIDAK terbaca sama sekali pada scan yang ada (bukan tergantikan teks lain,
  memang kosong/buram) — sesuai arahan pemilik, kartu ini tetap ditambahkan
  dengan catatan eksplisit di `e`/`e_en` bahwa teksnya belum terbaca dan akan
  diperbarui kalau ada scan yang lebih jelas. `counterInfo()` tetap mendeteksi
  tag [COUNTER]-nya dengan benar untuk lencana Counter di grid/lightbox.
- **EB01-012** 「Turn The Tide」Captain America — Lv4, R-1, Power 4500, Biru,
  trait Human/Avengers, ER.
- **EB01-013** 「Red Room Experiment Subject」Black Widow — Lv3, R-1, Power
  2500, Merah, trait Human/Avengers, ER.
- **EB01-014** 「Echo of Fate」Spider-Man — Lv6, R-5, Power 2000, Hijau,
  trait Human/Web, ER.

**Kenapa seri baru `s:"EB01"`, bukan pakai `s:"PR"` seperti EB01-006..009**:
`FAN_TRANSLATED_ID_SETS` (dipakai `cardLangInfo()`/`cardLangBadgeHTML()` v6.45
untuk menandai kartu dengan lencana "ID*+EN" + peringatan fan-translation di
popup detail) bekerja per KODE SERI (`c.s`), bukan per kartu. EB01-006..009
sudah punya scan Indonesia RESMI (bukan fan-translation) — kalau field `s`
kelima kartu baru ini disamakan jadi `"PR"` lalu `"PR"` dimasukkan ke
`FAN_TRANSLATED_ID_SETS`, EB01-006..009 (dan TB01-001 yang juga `s:"PR"`)
ikut salah ditandai sebagai fan-translation padahal bukan. Solusinya: kelima
kartu baru pakai kode seri baru yang berdiri sendiri, `"EB01"`, dan `"EB01"`
ditambahkan ke `FAN_TRANSLATED_ID_SETS` (jadi `['SP01', 'EB01']`) — filter
seri di UI otomatis dapat opsi baru "EB01" (dibangun dinamis dari `c.s` yang
ada di database, lihat `#fSeries` di `index.html`), terpisah dari opsi "PR"
yang sudah ada.

**Gambar kartu**: kelima scan sumber (`Database Image Kartu/English/
EB01_English/EB01-01{0..4}.png`, ukuran asli ±744×1039px, ada watermark
diagonal "SAMPLE" dari kartu promo aslinya — TIDAK dihilangkan, cuma diubah
ukuran/format) di-resize ke 450×620 (ukuran standar semua gambar kartu di
`images/`) dan disimpan sebagai `.jpg` kualitas 90 di `images/EB01-010.jpg`
.. `images/EB01-014.jpg`. Diletakkan di `images/` (BUKAN `images/en/`),
mengikuti pola printing-tunggal yang sudah dipakai EB01-006..009/PB01/TB01:
`artDir()` bisa saja menghitung `images/en/` kalau bahasa yang ditampilkan
untuk kartu ini kebetulan "en", tapi karena berkasnya tidak ada di sana,
`imgFallback()` otomatis mencoba direktori sebaliknya (`altArtFile()`) dan
berhasil memuat dari `images/` — dicek langsung lewat `artDir()`/`artFile()`
di kedua mode bahasa, hasilnya sesuai perkiraan.

**Verifikasi**: `node --check` pada `cards.js` dan blok `<script>` inline
terbesar — lolos. Server lokal (`python3 -m http.server`) + Playwright —
total `DB.length` jadi 293 (288+5); opsi filter seri (`#fSeries`) memuat
"EB01" terpisah dari "PR"; filter seri="EB01" menampilkan tepat 5 kartu;
kelima kartu baru dicek satu per satu lewat `cardLangInfo()`/`cardName()`/
`cardEff()`/`cardLangBadgeHTML()` — semua tampil lencana "ID*+EN" dengan
tooltip peringatan fan-translation yang benar, `fanId:true`; `openLightbox
('EB01-010')` dicek — catatan peringatan fan-translation
(`.lb-fan-note`) tampil dengan teks yang benar. Tidak ada `PAGEERROR` di
console. File diverifikasi lewat `device_commit_files` + re-stage +
byte-diff (teks) / pixel-diff (gambar) seperti biasa.

### v6.52 — "Warna" jadi "Colour" di SEMUA tempat (bukan cuma popup detail) — 19 September 2026 *(`index.html`)*

Susulan v6.51: pemilik konfirmasi label "Colour" dimaksudkan berlaku di mana
saja, bukan cuma di popup detail kartu. Key sementara `cColorFull` (dibuat di
v6.51 khusus supaya grid preview & Simulator TIDAK ikut berubah) digabung
balik ke `cColor` — sekarang cuma ada satu key, `cColor: 'Colour'`, dipakai
konsisten di ketiga tempat: grid preview kartu, baris perbandingan Simulator,
dan popup detail kartu.

**Verifikasi**: `node --check` pada blok `<script>` inline terbesar — lolos.
Dicek lewat `t('cColor')` langsung -> `"Colour"`; popup detail (`openLightbox
('BP01-004')`) dicek ulang — tetap tampil `Level 2 / R 1 / Power 500 / Colour
Merah` (label R/Power dari v6.51 tidak berubah, cuma Colour yang tadinya key
terpisah sekarang disatukan). Tidak ada key `cColorFull` tersisa di kode (key
mati dihapus, bukan dibiarkan nganggur).

### v6.51 — Ringkas label statistik di popup detail kartu (Jarak Serangan→R, Kekuatan Bertarung→Power, Warna→Colour) — 19 September 2026 *(`index.html`)*

Permintaan pemilik: di popup detail kartu (klik kartu untuk lihat rincian),
tiga label statistik diringkas — "Jarak Serangan" jadi **R**, "Kekuatan
Bertarung" jadi **Power**, "Warna" jadi **Colour**.

**Cuma di popup detail, sengaja tidak menyebar ke tempat lain**: label-label
ini berasal dari kamus `T` (`cAttack`, `cFight`, `cColor`) yang dicek dulu
dipakai di mana saja sebelum diubah:

- `cAttack` ("Jarak serangan") dan `cFight` ("Kekuatan bertarung") ternyata
  CUMA dipakai di popup detail (`.lb-stats`, fungsi `openLightbox()`) — jadi
  aman langsung diringkas jadi `'R'` dan `'Power'` tanpa efek samping.
- `cColor` ("Warna") sebaliknya dipakai di TIGA tempat: grid preview kartu,
  baris perbandingan di Simulator, DAN popup detail. Karena permintaan
  pemilik cuma menyebut popup detail kartu, `cColor` sendiri sengaja
  DIBIARKAN tetap "Warna" (supaya grid preview & Simulator tidak ikut
  berubah tanpa diminta) — dibuat key baru khusus, `cColorFull: 'Colour'`,
  dan cuma baris popup detail yang dipindah pakai key baru ini.

Hasil di popup detail sekarang: `Level 2` · `R 1` · `Power 500` ·
`Colour Merah` (persis urutan tampilan di layar: Level, R, Power, Colour).

**Verifikasi**: `node --check` pada blok `<script>` inline terbesar — lolos.
Diuji dengan Playwright: buka `openLightbox('BP01-004')` (kartu "[Never Back
Down] Hulk" dari contoh pemilik), teks `.lb-stats` dicek persis
`"Level 2\nR 1\nPower 500\nColour Merah"`; dicek juga lewat `t(key)` langsung
bahwa `cColor`/`cRange`/`cPower` (dipakai di grid preview & Simulator) TIDAK
ikut berubah (`cColor` masih `"Warna"`), memastikan perubahan benar-benar
terisolasi ke popup detail saja sesuai permintaan. Screenshot popup detail
dicek visual manual, cocok dengan tangkapan layar yang dikirim pemilik.

### v6.50 — Hapus tagline di bawah logo header, perbesar logo — 19 September 2026 *(`index.html`)*

Permintaan pemilik (lanjutan dari v6.49): buang teks tagline ("Marvel Hero
Rush TCG Deck Builder · 288 kartu (...)") yang tampil di bawah logo header,
dan perbesar ukuran logo.

**Tagline dihapus total** — bukan cuma disembunyikan lewat CSS (`display:none`),
tapi elemen `<p data-i18n="tagline">` di markup, aturan CSS `.brand p` (desktop
& mobile), dan entri kamus `T.tagline` yang jadi tidak terpakai semuanya
dihapus bersih dari kode — supaya tidak ada sisa kode mati yang membingungkan
kalau ada yang baca ulang berkas ini nanti. `.brand` sekarang cuma berisi satu
baris: `<h1><img class="logo" ...></h1>`. Teks tagline yang tadinya ada di situ
dipindah jadi bagian dari atribut `alt` gambar logo (`alt="MHR Deck Lab —
Marvel Hero Rush TCG Deck Builder"`) supaya konteksnya tidak hilang sama
sekali untuk pembaca layar dan mesin pencari, walau sudah tidak tampil visual.

**Ukuran logo diperbesar**:

| | Sebelum (v6.49) | Sesudah (v6.50) |
|---|---|---|
| Desktop (`.brand .logo`) | 40px tinggi (≈126×40px) | **56px tinggi** (≈176×56px) |
| Mobile (≤640px) | 32px tinggi (≈101×32px) | **44px tinggi** (≈139×44px) |

Rasio dipertahankan lewat `width:auto` + `width`/`height` intrinsik di tag
`<img>` (630×200) — jadi tetap tidak ada pergeseran layout (CLS) di ukuran
baru ini. Rekomendasi ukuran ini didasarkan pada: (1) header sekarang cuma
berisi logo (tagline sudah hilang), jadi ada ruang vertikal lebih yang tadinya
dipakai teks tagline, aman dipakai memperbesar logo tanpa header jadi jauh
lebih tinggi dari sebelumnya; (2) 56px masih proporsional dibanding elemen
header lain di sebelahnya (pill statistik & tombol TikTok/Instagram/Dukung
tinggi ≈28-34px) — logo jadi elemen paling dominan di header (sesuai fungsinya
sebagai identitas brand) tanpa "menelan" elemen-elemen kecil di sebelahnya;
(3) di mobile, 44px dipilih supaya logo + baris tombol sosial di bawahnya
(yang di-scroll horizontal) masih muat nyaman di header yang sudah dipadatkan
(`padding:12px 16px 10px` pada breakpoint ≤640px).

**Verifikasi**: `node --check` pada blok `<script>` inline terbesar — lolos
(entri kamus `T.tagline` yang dihapus dicek dulu tidak dipakai di tempat lain
— cuma satu pemakaian, di markup header yang sama-sama dihapus). Diuji visual
dengan Playwright di dua lebar viewport: desktop 1280px (bounding box logo
176×56, sesuai `height:56px`) dan mobile 390px (bounding box 139×44, sesuai
`height:44px`); dicek juga elemen `[data-i18n="tagline"]` sudah nol di DOM.
Screenshot kedua ukuran dicek visual manual — logo lebih besar terasa lebih
menonjol tanpa mendesak elemen navigasi/statistik di sebelahnya, tagline sudah
tidak tampil. Tidak ada error konsol baru di luar 404 gambar kartu/Supabase
yang memang diblokir di sandbox (bukan regresi).

### v6.49 — Logo asli di judul header (ganti teks "MHR DECK LAB"), latar transparan di logo header & favicon tab browser — 19 September 2026 *(`index.html`, `icons/logo-header.png`, `icons/favicon-16.png`, `icons/favicon-32.png`)*

Permintaan pemilik (lanjutan dari v6.48): pakai logo resmi untuk mengganti teks
"MHR DECK LAB" di judul header situs, dan buang warna latar belakang gelap yang
ikut ter-crop dari file logo aslinya (baik di header maupun di ikon tab browser)
supaya menyatu bersih dengan latar situs, bukan kelihatan seperti kotak.

**Header (`.brand h1`)** — logo asli (ikon kartu+labu dan wordmark "MHR DECK LAB")
di-crop dari banner yang dikirim pemilik, lalu latar solid `#0E1216`-nya dibuang
lewat *color-keying* (deteksi jarak warna tiap piksel ke warna latar, dengan
ambang batas ganda supaya tepi anti-alias tetap halus — bukan potongan kasar)
jadi PNG RGBA transparan (`icons/logo-header.png`, 630×200). Markup:

```html
<h1><img class="logo" src="icons/logo-header.png" alt="MHR Deck Lab" width="630" height="200"></h1>
```

`<h1>` dipertahankan (bukan dihapus) supaya heading semantik/SEO halaman tidak
hilang — pembaca layar tetap mengumumkan "MHR Deck Lab" lewat atribut `alt`,
cuma tampilannya sekarang gambar. Atribut `width`/`height` di tag `<img>`
sengaja diisi ukuran asli file (630×200) walau tampilannya diatur lewat CSS
(`height:40px` desktop, `32px` di layar sempit, `width:auto`) — supaya browser
bisa menghitung rasio aspek dari awal dan tidak ada pergeseran layout (CLS)
saat gambar baru selesai dimuat, konsisten dengan kehati-hatian CLS yang sudah
ada di elemen header lain (lihat catatan `.hdr-stats`/`.dukung` di CSS).
Class `.stripe` (dulu mewarnai "MHR" jadi kuning lewat CSS) sudah tidak
dipakai lagi karena warnanya sekarang bagian dari file gambar itu sendiri —
dihapus dari CSS.

**Favicon tab browser** (`icons/favicon-16.png`, `icons/favicon-32.png`) —
dibuat ulang dari mark ikon (kartu+labu) dengan latar TRANSPARAN (bukan kotak
`#0E1216` solid seperti v6.48), pakai teknik color-keying yang sama seperti di
atas. Nama file dipertahankan sama, jadi tidak ada perubahan referensi di
`index.html`. `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, dan
`icon-maskable-512.png` SENGAJA TIDAK diubah (tetap latar solid dari v6.48) —
permintaan pemilik secara spesifik menyebut "tab browser", dan ikon maskable
Android memang WAJIB full-bleed tanpa transparansi sesuai spesifikasinya (kalau
dibuat transparan, sebagian ikon bisa terpotong/berlubang saat di-masking
launcher); apple-touch-icon juga konvensinya lebih aman opaque di iOS.

**Catatan risiko tampilan**: karena bagian putih pada ikon (badan kartu, garis
wordmark "DECK LAB") jadi transparan, di tab browser MODE TERANG (latar tab
putih/abu muda — default banyak browser termasuk Chrome) bagian putih itu jadi
nyaris tidak kelihatan, yang tersisa cuma garis tepi hitam/abu tipis. Di mode
gelap (atau di header situs yang memang gelap) hasilnya bersih dan jelas. Ini
trade-off yang disadari, bukan bug — diberi tahu ke pemilik; kalau ternyata
kurang jelas di tab mode terang, favicon bisa dikembalikan pakai latar solid
seperti v6.48.

**Verifikasi**: `node --check` pada blok `<script>` inline terbesar — lolos
(tidak ada logika JS yang disentuh, murni HTML/CSS/aset gambar). Diuji visual
dengan Playwright: `naturalWidth`/`naturalHeight` gambar termuat 630×200,
`complete:true` (tidak broken), bounding box hasil render mempertahankan rasio
aspek yang benar (126×40 pada lebar viewport 1280px, sesuai `height:40px`),
dan screenshot header dicek visual manual — logo tampil bersih tanpa kotak
latar, menyatu dengan gradasi header. Tidak ada error konsol baru di luar 404
gambar kartu/Supabase yang memang diblokir di sandbox (bukan regresi).

### v6.48 — Ganti favicon/app icon jadi logo resmi "MHR Deck Lab" — 18 September 2026 *(`icons/*.png`)*

Permintaan pemilik: pasang logo resmi (kartu-kartu + labu erlenmeyer, gradasi
kuning-oranye "MHR" + putih "DECK LAB") sebagai icon utama situs — sebelumnya
`icons/` masih berisi set placeholder (huruf "M" kuning dengan border, bukan
logo final).

Logo yang dikirim pemilik berbentuk banner lebar (1600×497, ikon + wordmark
sejajar) — bukan bentuk kotak yang dibutuhkan favicon/app icon. Jadi bagian
ikon (kartu-kartu + labu, tanpa teks "MHR DECK LAB") di-crop dari sisi kiri
banner, lalu di-render ulang ke kanvas kotak dengan warna latar
`#0E1216` (sama persis dengan `theme_color`/`background_color` di
`manifest.json`, supaya menyatu dengan splash screen PWA) dan padding yang
disesuaikan per jenis:

- **Icon biasa** (favicon, apple-touch-icon, `icon-192`/`icon-512`, purpose
  `"any"`) — mark diisi ~80% lebar kanvas, padding wajar ala app-icon standar.
- **`icon-maskable-512`** — mark sengaja diperkecil ke ~62% lebar kanvas
  supaya tetap aman di dalam *safe zone* (lingkaran tengah 80%) yang dipakai
  launcher Android untuk masking bentuk (lingkaran/persegi bulat/dsb) —
  kalau tidak, bagian tepi ikon (labu, kartu) bisa terpotong di beberapa
  launcher.

**File yang diganti** (nama file SAMA PERSIS dengan sebelumnya, jadi tidak
ada referensi di `index.html`/`manifest.json` yang perlu diubah):

- `icons/favicon-16.png`, `icons/favicon-32.png` — tab browser.
- `icons/apple-touch-icon.png` (180×180) — ikon saat disimpan ke home screen
  iOS.
- `icons/icon-192.png`, `icons/icon-512.png` (purpose `"any"`) — ikon PWA
  umum.
- `icons/icon-maskable-512.png` (purpose `"maskable"`) — ikon adaptif
  Android, full-bleed tanpa transparansi sesuai spesifikasi maskable icon.

**Catatan:** favicon 16×16 secara alami agak buram (detail kartu, kilau,
petir tidak muat jernih di 16 piksel) — ini wajar untuk logo serapi ini dan
sama seperti kebanyakan situs dengan logo detail; ukuran 32×32 ke atas sudah
jelas terbaca. Gambar sosial (`og-image.jpg`, dipakai `og:image` untuk
preview link di media sosial) TIDAK disentuh di rilis ini karena bukan yang
diminta — beda dari favicon/app icon, itu murni gambar preview link,
sengaja dibiarkan menunggu arahan terpisah kalau pemilik mau logo baru juga
dipakai di sana.

**Verifikasi**: dibandingkan dulu dengan set ikon lama (placeholder huruf
"M") untuk konfirmasi bahwa memang belum pakai logo asli; hasil crop & tiap
ukuran dicek visual satu per satu (termasuk upscale nearest-neighbor untuk
favicon 16×16/32×32, karena di ukuran itu kelihatan sekali kalau detailnya
hilang); tidak ada perubahan kode (HTML/JS/manifest) karena nama file
dipertahankan sama, jadi tidak perlu tes fungsional Playwright — cukup
verifikasi biner (ukuran file wajar, mode warna benar: `"any"` RGB solid,
`"maskable"` RGB full-bleed tanpa alpha) dan sinkronisasi byte-identik +
stabilitas 15 detik ke perangkat pemilik, sama seperti rilis-rilis
sebelumnya.

### v6.47 — Tanggal publish deck di galeri "Dari Pengguna" — 18 September 2026 *(`index.html`, `decks.js`)*

Permintaan pemilik: di Community Deck, untuk deck yang dipublikasikan
pengguna lewat akun mereka, tambahkan timestamp supaya bisa diketahui kapan
deck itu dipublish — format tanggal-bulan-tahun (`DD-MM-YYYY`, mis.
`18-09-2026`).

**Kenapa bukan cuma pakai `created_at` yang sudah ada:** `created_at` adalah
kapan baris deck itu pertama kali disimpan ke akun (lewat "Deck Saya
(Akun)") — bisa jauh sebelum dipublikasikan, karena publish adalah langkah
TERPISAH (toggle "Publikasikan" belakangan). Supaya tanggal yang tampil
benar-benar "kapan dipublish" (bukan "kapan disimpan"), ditambahkan kolom
baru:

- **`public.decks.published_at`** (timestamptz, nullable) — migrasi SQL
  terpisah, `mhr_decklab_published_at_migration.sql` (pemilik jalankan
  sendiri di SQL Editor Supabase, sama seperti skema-skema sebelumnya; aman
  dijalankan berkali-kali, pakai `IF NOT EXISTS`).
- **`decks.js` → `setPublic()`**: diisi `new Date().toISOString()` di klien
  setiap kali `isPublic` di-set `true` (toggle "Publikasikan"). SENGAJA
  TIDAK disentuh saat `isPublic` `false` (unpublish) — tanggal publish
  terakhir tetap tersimpan meski deck sedang disembunyikan, dan republish
  berikutnya otomatis memperbarui ke tanggal publikasi TERBARU (bukan
  riwayat lengkap — cukup untuk kebutuhan "kapan deck ini tayang").
  `listPublic()` diperbarui untuk ikut mengambil kolom ini.
- **Kompatibilitas mundur:** deck yang SUDAH publik sebelum migrasi
  dijalankan otomatis punya `published_at` kosong — galeri jatuh ke
  `created_at` sebagai perkiraan sampai deck itu di-unpublish lalu
  dipublikasikan ulang (`row.published_at || row.created_at` di
  `renderPubGrid()`).

**Tampilan** — badge kecil `📅 DD-MM-YYYY` ditambahkan ke baris statistik
kartu galeri (sejajar dengan jumlah kartu & rata-rata Lv), lewat fungsi baru
`tanggalDMY(iso)` (format numerik dua-digit, beda dari `tanggalRingkas()`
yang sudah ada — itu untuk tanggal komentar, formatnya "18 Sep 2026, 14.05"
dengan jam, bukan yang diminta di sini). String tooltip baru: `pubDateTip`.
Cuma diterapkan ke galeri **"Dari Pengguna"** (deck yang benar-benar
dipublikasikan lewat akun) — bagian "⭐ Pilihan Pemilik" (deck komunitas dari
`data.js`, dikurasi manual) tidak disentuh karena bukan itu yang diminta.

**Verifikasi**: `node --check` pada `decks.js` dan blok `<script>` inline —
lolos. Diuji fungsional dengan Playwright: `tanggalDMY()` diuji langsung
(`2026-09-18` → `18-09-2026`, `2026-01-05` → `05-01-2026`, tanggal tidak
valid → `-`); `renderPubGrid()` dites dengan data tiruan (stub
`window.MHRDecks`/`window.MHRSocial`, karena sandbox tidak ada akses
internet ke Supabase) untuk dua kasus — deck dengan `published_at` terisi
(tampil `10-09-2026`, dari `published_at`) dan deck dengan `published_at`
kosong (tampil `01-08-2026`, fallback ke `created_at`) — keduanya lolos.

### v6.46 — Hapus toggle bahasa situs total, UI dwibahasa tunggal, tab komunitas selalu tampil, rulebook tetap ID — 18 September 2026 *(`index.html`)*

Bagian KEDUA dari rencana "situs lebih universal" (bagian pertama: § v6.45,
filter bahasa kartu). Feedback pemilik setelah melihat § v6.45:

1. Kerjakan filter bahasa kartu (sudah — v6.45), lalu **hapus total** tombol
   ganti bahasa situs (🌐) supaya tidak ada dua mekanisme ganti bahasa yang
   tumpang tindih di website ini.
2. Bisakah teks UI dibuat **bilingual/campuran** — Bahasa Indonesia yang tidak
   kaku, dan pengunjung luar Indonesia setidaknya sedikit paham?
3. Tujuannya membuat situs lebih universal — mayoritas pengunjung/komunitas
   tetap Bahasa Indonesia dan itu bukan masalah, komunitasnya akan terbentuk
   sendiri.

Sebelum mengerjakan, tiga keputusan diajukan ke pemilik (karena `state.lang`
lama ternyata mengatur lebih dari sekadar teks) dan dipilih opsi yang
direkomendasikan untuk ketiganya:

- **Tab LGS/Tournaments Deck/Community Deck** (dulu disembunyikan total di
  mode EN) → **selalu tampil untuk semua pengunjung**.
- **Format locale angka/tanggal** (dulu id-ID vs en-US ikut `state.lang`) →
  **selalu id-ID** (mayoritas pengunjung & konteks Rupiah/Indonesia).
- **Panduan Bermain (rulebook)** (dulu punya versi ID+EN penuh masing-masing)
  → **tetap Bahasa Indonesia saja** sebagai rujukan resmi untuk rilis ini;
  terjemahan penuh ke Inggris adalah proyek terpisah, bukan digabung ke sini.
- **Gaya bilingual teks UI** → **"campuran ringan"**: mayoritas Indonesia
  santai, istilah kunci/teknis yang sudah umum tetap Inggris (`Login` bukan
  `Masuk`, `Password` bukan `Kata sandi`, `Logout` bukan `Keluar` — filter,
  deck, level, power, dst. sudah dari dulu begitu di seluruh kamus `T`).

**Yang dihapus total** (tidak ada lagi jejaknya di kode, cuma komentar
historis untuk konteks):
- Tombol `#btnLang` (🌐 ID/EN) di header — elemennya, event listener-nya, dan
  update teksnya di `applyLang()`.
- `state.lang` & `store.lang` (state/localStorage) beserta IIFE
  `tentukanBahasa()` yang membaca parameter `?lang=en`/`?lang=id`.
- Array `LANGS`. Kamus `T` (dulu `{kunci: ['teks ID','teks EN']}`, ~357 entri)
  dikumpulkan jadi `{kunci: 'satu string dwibahasa'}` — `t(k)` disederhanakan
  jadi `T[k]` langsung, tidak ada lagi pemilihan indeks array.
- Blok `sembunyi`/hide-tab di `applyLang()` (yang dulu menyembunyikan tab
  LGS/Tournaments Deck/Community Deck di mode EN, dengan pengecualian admin
  untuk Community Deck) — dihapus dari `applyLang()` **dan** dari `setPage()`
  (dulu ada pengalihan otomatis ke halaman Cards kalau membuka tab yang lagi
  disembunyikan).
- Varian `en` di objek `GUIDE` (isi lengkap halaman Panduan Bermain) — cuma
  `GUIDE.id` yang tersisa, `renderPanduan()` tidak lagi memilih berdasarkan
  bahasa.
- Ternary `state.lang` di lima tempat lain yang masing-masing kecil: format
  Total Power (selalu `id-ID`), teks info simulasi draw awal (selalu versi
  Indonesia — dulu ada versi Inggris terpisah di luar kamus `T`), format
  tanggal cetak decklist PDF (selalu `id-ID`), lookup `cfg.teks[state.lang]`
  untuk kalimat custom halaman Dukung (2 tempat — sekarang cuma
  `cfg.teks.id || cfg.teks.en`), dan nama bulan di `tanggalRingkas()` (array
  `bulanEN` dihapus, selalu `bulanID`).
- `namaDeckLokal()` (dulu menerjemahkan kata warna "Merah/Kuning/Biru/Hijau"
  jadi "Red/Yellow/Blue/Green" di mode EN) — nama fungsi dipertahankan (semua
  pemanggilnya tidak perlu diubah) tapi isinya jadi `return nm;` polos, sesuai
  arah "komunitas Indonesia apa adanya, bukan masalah".

**`applyLang()` diganti nama jadi `applyText()`** dan berubah peran: dulu
dipanggil ulang setiap tombol 🌐 dipencet (makanya isinya kerja berat:
toggle tab, render ulang kartu/deck, dst.), sekarang murni **sekali-jalan
saat halaman dimuat** (dipanggil dari `amanJalankan('bahasa', applyText)` di
bagian init) — cuma menempelkan teks dari kamus `T` ke elemen `data-i18n`/
`data-i18n-ph`/`data-i18n-title`, set `document.documentElement.lang = 'id'`
sekali, dan judul tab/meta description.

**Kluster Login/Password/Logout** — 21 entri kamus `T` (dari 357) diberi teks
override manual mengikuti gaya "campuran ringan" (bukan sekadar dipakai teks
Indonesia default seperti 336 entri lain): `acctLogin`, `acctLoginCta`,
`acctPassword`, `acctHi`, `acctLogout`, `acctLoginTitle`,
`acctModalTitleLogin`, `acctErrInvalid`, `acctSignupOk`, `acctForgotLink`,
`acctForgotNote`, `acctForgotBack`, `acctResetNote`, `acctNewPassword`,
`acctResetCta`, `acctResetOk`, `acctErrUpdateFailed`, `cloudHintLoggedOut`,
`pubCommentLoginHint`, `dashLoginHint`, `dashLoginBtn` — semua kemunculan
"Masuk"/"Kata sandi"/"Keluar" dalam konteks akun diganti "Login"/"Password"/
"Logout". Satu string hardcoded di luar kamus `T` (hint cetak proxy PDF,
`renderProxyBox()`) diubah manual dengan cara yang sama. 336 entri lain
sengaja **dibiarkan apa adanya** (teks Indonesia yang sudah ada) — kebanyakan
sudah "campuran ringan" secara alami sejak awal karena istilah game (BLOCK,
COUNTER, RETREAT, FIELD, BATTLE, Power, Level, Summon, dst.) memang ditulis
dalam Bahasa Inggris apa adanya di teks Indonesia manapun di kamus ini;
menambah terjemahan paralel di setiap kalimat panjang justru jadi "campuran
berat" (opsi yang TIDAK dipilih pemilik).

**Verifikasi**: parser Python khusus (bukan regex biasa — JS string literal
punya escape `\'`/`\"` yang berbahaya untuk regex naif) dipakai untuk
membongkar-pasang 357 entri kamus `T` dari `[id,en]` jadi string tunggal,
lalu hasilnya di-`eval()` langsung di Node untuk memastikan seluruhnya
ter-parse valid (357 keys, tidak ada yang hilang/dobel) sebelum ditulis balik
ke `index.html`. `node --check` pada blok `<script>` inline — lolos. Diuji
fungsional dengan Playwright (server lokal): `#btnLang` sudah tidak ada;
`state.lang` sudah tidak ada di objek `state` (`'lang' in state` → `false`);
tab LGS & Tournaments Deck & Community Deck bisa dibuka langsung (body class
`page-lgs`/`page-tourney`/`page-meta`, bukan dialihkan ke `page-cards`);
`T.acctLogin`/`T.acctPassword`/`T.acctLogout` = `"Login"`/`"Password"`/
`"Logout"`; label form login di DOM menampilkan "Login"/"Password"; halaman
Panduan cuma berisi heading Indonesia ("Panduan Bermain Marvel Hero Rush"),
tidak ada lagi heading Inggris ("How to Play..."); `document.documentElement.lang`
= `"id"`; Total Power di panel deck tampil format `id-ID` (mis. `19.500`,
titik sebagai pemisah ribuan). Semua transisi tanpa error console (selain
404 gambar & Supabase yang diblokir jaringan sandbox — tidak terkait
perubahan ini, sama seperti pengujian § v6.45).

**Belum dikerjakan / sengaja di luar rilis ini:**
1. Terjemahan penuh Panduan Bermain (rulebook) ke Inggris — proyek tulisan
   terpisah, jauh lebih besar dari teks UI pendek.
2. 336 entri kamus `T` yang tidak masuk kluster Login/Password/Logout belum
   diberi pass "campuran ringan" tambahan satu-per-satu — kalau pemilik mau
   contoh gaya lain untuk kalimat tertentu (tooltip, pesan error panjang,
   dst.), bisa dikerjakan bertahap lewat sesi terpisah.

### v6.45 — Filter bahasa kartu (ID/EN independen dari bahasa situs), lencana bahasa per kartu, kartu tidak lagi digating — 18 September 2026 *(`index.html`)*

Permintaan pemilik (bagian pertama dari rencana "situs lebih universal"): pindahkan
"bahasa kartu" dari tombol ganti bahasa situs (🌐 ID/EN, yang selama ini mengubah
chrome UI SEKALIGUS teks kartu dalam satu saklar) ke filter tersendiri di bar
filter Deck Builder/Kartu, dan kartu tidak boleh lagi disembunyikan hanya karena
belum punya terjemahan di salah satu bahasa (ke depannya akan ada kartu yang
eksklusif ID-saja atau EN-saja). Tombol ganti bahasa situs (🌐) **BELUM dihapus**
di rilis ini — itu langkah kedua yang lebih besar (lihat "Berikutnya" di bawah),
sengaja dipisah supaya masing-masing bisa diverifikasi sendiri-sendiri.

**Preferensi baru, independen dari bahasa chrome UI:**
- `state.cardLang` (`'id'`/`'en'`, default `'id'`) — disimpan `store.cardLang`,
  bisa diset lewat `?cardlang=en`/`?cardlang=id` di URL (pola sama dengan
  `?lang=`). Kontrol filternya: `<select id="fCardLang">` baru di bar filter
  (Deck Builder & halaman Kartu), sejajar dengan filter seri/rarity/trait —
  **bukan** filter yang menyempitkan hasil (sengaja tidak masuk hitungan
  `updateFilterBadge()`), cuma menentukan bahasa nama/efek/gambar yang tampil.
- **`cardLangInfo(c)`** — satu sumber kebenaran baru dipakai bareng oleh
  `cardName()`/`cardEff()`/`artDir()`/`cardLangBadgeHTML()`, supaya keempatnya
  selalu konsisten per kartu. Kalau kartu tidak punya teks di bahasa yang
  dipilih pengguna, otomatis fallback ke bahasa yang tersedia (field `fallback`
  di hasilnya menandai kapan itu terjadi).
- **`cardVisible(c)`** disederhanakan jadi `!!(c.nm || c.nm_en)` — praktis
  selalu `true` sekarang (dicek langsung ke `cards.js`: 0 dari 288 kartu yang
  tidak punya `nm`). Bekas `ID_PENDING_SETS` (yang dulu menyembunyikan SP01
  total di mode ID) **dihapus**.

**Temuan penting saat implementasi (bukan sekadar "kartu kosong sekarang
tampil"):** dicek langsung ke `cards.js` — SEMUA 288 kartu, termasuk SP01,
sudah punya field `nm`/`e` (Indonesia) terisi. `ID_PENDING_SETS` yang dihapus
di atas TIDAK menyembunyikan SP01 karena field ID-nya kosong — field itu sudah
diisi teks Indonesia hasil **fan-translation sesi Claude** (bukan resmi dari
MHR Indonesia/CARDFUN), dan sengaja disembunyikan total di mode ID supaya
tidak disangka terjemahan resmi. Menghapus gating itu berarti fan-translation
SP01 SEKARANG IKUT TERLIHAT untuk pengguna yang pilih bahasa kartu ID — bukan
cuma "kartu yang tadinya kosong sekarang tampil". Cuma **16 kartu** (dari 208
kartu dasar pra-SP01) yang benar-benar tidak punya `nm_en` sama sekali.

Supaya ini tidak terlihat seperti sengaja "menyelundupkan" teks tidak resmi:
ditambahkan `FAN_TRANSLATED_ID_SETS = ['SP01']` — **bukan** untuk gating lagi,
cuma untuk **memberi peringatan jelas**:
- Lencana bahasa kartu SP01 di mode ID tampil sebagai **`ID*+EN`** (border putus-
  putus merah), beda dari `ID+EN` polos untuk kartu lain — tooltip menjelaskan
  teks ID-nya fan-translation, teks EN-nya resmi.
- Di popup detail kartu (lightbox), muncul baris peringatan kecil berwarna merah
  di bawah teks efek: "⚠ Teks Indonesia di atas masih terjemahan fan-made, belum
  resmi dari MHR Indonesia/CARDFUN." — cuma muncul untuk kartu di
  `FAN_TRANSLATED_ID_SETS` saat teks ID yang ditampilkan.

**Lencana bahasa per kartu (baru)** — `cardLangBadgeHTML(c, cls)`, dipasang di
daftar, grid, dan lightbox (sejajar dengan lencana Errata/Counter yang sudah
ada): teks pill `ID+EN` (kartu punya keduanya), `ID*+EN` (keduanya, tapi ID-nya
fan-translation — lihat di atas), `EN` atau `ID` (cuma satu bahasa — belum ada
kasusnya di database sekarang, tapi kodenya sudah siap untuk kartu eksklusif
satu bahasa di masa depan). Dipilih tag teks, bukan ikon bendera 🇮🇩/🇬🇧 — lebih
jelas dibaca di ukuran kecil dan tidak ambigu (beberapa bendera serupa untuk
mata yang tidak familiar). CSS baru: `.langtag` + varian `.both`/`.both.fan`/
`.id`/`.en`, termasuk posisi absolute di mode grid (pojok kanan atas, di bawah
tombol share).

**Gambar kartu ikut `cardLangInfo()` per kartu** — `artDir(c)` sekarang menerima
kartu (bukan lagi baca `state.lang` global): `images/` = printing Indonesia
(termasuk teks Errata V.1 yang sudah dibakar ke pixel untuk beberapa kartu),
`images/en/` = printing Inggris asli. Beberapa seri (PB01/EB01/TB01) cuma punya
satu printing — `images/en/` tidak punya berkasnya sama sekali — jadi
`imgFallback()`/`gridImgFallback()`/`lbImgFallback()` sekarang mencoba
**direktori lain** dulu (`altArtFile()`) sebelum lanjut ke fallback ekstensi
lain (jpg→png→webp) seperti sebelumnya. `pxRantaiGambar()` (cetak proxy) disusun
ulang dengan pola yang sama, lebih sederhana dari rantai hardcode sebelumnya.

**Konsistensi lain yang dirapikan sekalian** (ditemukan saat audit semua
pemanggil `cardName`/`cardEff`/`artDir`): tiga tempat yang sebelumnya baca
`state.lang` langsung untuk teks kartu (pesan pelanggaran kuota salinan di
panel deck, urutan & label "kartu paling sering dipakai" di halaman
Tournaments Deck) diubah untuk lewat `cardName()` — supaya ikut preferensi
`cardLang` yang baru, bukan lagi bahasa chrome UI.

**Jumlah kartu disamakan** — karena `cardVisible()` tidak lagi menyaring
berdasar bahasa, `#hTotal`, tagline, `<meta name="description">`,
`og:description`, JSON-LD, dan teks pembuka halaman Panduan semuanya diperbarui
dari "208 kartu"/"272 cards" (angka lama yang tergantung mode) jadi **288
kartu/cards** (total sebenarnya, sama di kedua mode sekarang) di kedua bahasa.
Kualifier "· Ver. Indonesia"/"· English Ver." di tagline dihapus karena sudah
tidak akurat (keduanya menampilkan database yang sama sekarang).

**Verifikasi**: `node --check` pada blok `<script>` inline — lolos. Diuji
langsung ke `cards.js` (bukan cuma dibaca) untuk memastikan klaim "0 dari 288
kartu tidak punya `nm`" dan "16 kartu tidak punya `nm_en`" akurat, bukan
tebakan. Diuji fungsional dengan Playwright (server lokal): `#hTotal` = 288;
pencarian `SP01-001` dengan `cardLang=id` menampilkan kartu (dulu 0 hasil,
disembunyikan `ID_PENDING_SETS`) dengan lencana `ID*+EN` + peringatan fan-
translation di lightbox; ganti `cardLang` ke `en` mengubah nama & gambar yang
tampil (termasuk untuk kartu errata seperti `BP01-002`, yang gambarnya memang
beda pixel antara `images/`= ID-dengan-errata vs `images/en/`= EN asli);
`BP01-001` (kartu biasa, punya `nm`+`nm_en`) menampilkan lencana `ID+EN` polos
tanpa peringatan. Semua transisi tanpa error console.

**Belum dikerjakan di rilis ini (langkah berikutnya, per diskusi 18 September):**
1. Hapus tombol ganti bahasa situs (🌐) — perlu keputusan tambahan dulu karena
   `state.lang` saat ini JUGA mengatur hal-hal di luar teks kartu: menyembunyikan
   total tab Community Deck/Tournaments Deck/Weekly Rush LGS di mode EN (isinya
   konten komunitas Indonesia), format locale angka/tanggal (id-ID vs en-US),
   dan konten halaman Panduan Bermain (rulebook lengkap, cuma ada versi
   Indonesia+Inggris masing-masing penuh, beda dari string UI pendek).
2. Kumpulkan ~150 entri kamus `T` (teks UI: menu, tombol, placeholder, tooltip)
   jadi SATU teks per kunci yang "dwibahasa secara alami" (bukan kaku), sesuai
   permintaan pemilik — supaya pengunjung luar Indonesia setidaknya sedikit
   paham tanpa perlu toggle. Sengaja belum dikerjakan di rilis ini karena gaya
   penulisannya perlu dicek dulu ke pemilik lewat beberapa contoh (butuh sesi
   terpisah, lebih ke pekerjaan tulisan daripada kode).

### v6.44 — Tambah filter "sudah dimiliki" di Koleksi Kartu Saya — 16 September 2026 *(`index.html`)*

Permintaan pemilik: fitur Koleksi Kartu (Dashboard Saya) sebelumnya cuma punya
checkbox **"Hanya yang belum punya"** (v6.37) — tidak ada cara untuk menyaring
KHUSUS kartu yang SUDAH dimiliki. Checkbox tunggal diganti **dropdown 3-state**
(bukan menambah checkbox kedua di sampingnya, supaya tidak ada kondisi kedua
checkbox tercentang bersamaan yang saling bertentangan):

- **`#collOwnFilter`** (menggantikan `#collOnlyMissing`): "Semua kartu" (`all`,
  default) / "Sudah dimiliki" (`owned`) / "Belum dimiliki" (`missing`).
- **`collFiltered()`**: logika `collOnlyMissing` (boolean) diganti
  `collOwnFilter` (string) — `owned` menyaring kartu dengan `qty <= 0`, `missing`
  menyaring kartu dengan `qty > 0`; tetap bisa dikombinasikan dengan kotak
  pencarian teks yang sudah ada (mis. "sudah dimiliki" + ketik "iron" =
  kartu Iron Man yang sudah dipunya saja).
- 3 i18n key baru (`dashCollFilterAll`/`Owned`/`Missing`, ID & EN) menggantikan
  `dashCollOnlyMissing` yang dihapus. CSS `.coll-toolbar select` ditambahkan
  (gaya sama seperti dropdown filter kartu utama), `.coll-check` (khusus
  checkbox lama) dihapus karena sudah tidak dipakai di mana pun.
- **Verifikasi**: `node --check` pada blok `<script>` inline — lolos. Logika
  `collFiltered()` diuji terpisah dengan data tiruan (kartu berstatus sudah
  dimiliki/belum/sama sekali tidak ada di peta) untuk ketiga state filter +
  kombinasi dengan pencarian — semua sesuai ekspektasi. Tampilan dropdown
  diuji visual lewat Playwright headless (desktop & mobile 375px) — sejajar
  rapi dengan kotak pencarian, membungkus ke baris baru di layar sempit.

### v6.43 — Tombol publikasikan/muat/hapus di panel "Deck Saya" diperbesar + diberi label teks — 16 September 2026 *(`index.html`)*

Permintaan pemilik: icon publikasikan (📢/🌐), muat (📥), dan hapus (🗑) di panel
"☁️ Deck Saya" (Dashboard Saya → daftar deck akun) dinilai terlalu kecil dan
kurang menjelaskan fungsinya. Ditanyakan ke pemilik dua opsi yang disebutkan
(ganti jadi teks murni, atau icon diperbesar) plus opsi gabungan — **pemilik
memilih icon diperbesar + label teks kecil di bawahnya**.

- **CSS baru, scoped ke `.cloud-deck-actions .qbtn` saja** (tidak mengubah
  `.qbtn` dasar yang dipakai tombol lain — hapus komentar, tombol deckmgr,
  dst.): tombol jadi kolom (icon di atas, label 8.5px di bawah), lebar
  otomatis menyesuaikan (`min-width:44px`), font icon naik ke 17px (dari
  ~13px sebelumnya di dalam tombol 22×22px).
- **Markup** `renderCloudList()`: tiap tombol sekarang punya
  `<span class="qlbl">` berisi label pendek — 4 i18n key baru (`cloudPubLbl`,
  `cloudUnpubLbl`, `cloudLoadLbl`, `cloudDelLbl`, ID & EN) — terpisah dari
  `title`/`aria-label` yang sudah ada (tooltip tetap teks lengkap seperti
  sebelumnya, mis. "Batalkan publikasi").
- **Verifikasi**: `node --check` pada blok `<script>` inline — lolos.
  Diuji visual lewat Playwright headless (viewport 420px, 375px, dan 360px
  dengan nama deck sengaja dibuat panjang) memakai markup+CSS yang sama persis
  — label terbaca jelas, tombol tetap ringkas, nama deck tetap terpotong rapi
  dengan ellipsis di lebar sempit, tidak ada elemen yang tumpang tindih.

### v6.42 — Menu "Tournaments" diganti nama jadi "Tournaments Deck" — 15 September 2026 *(`index.html`)*

Permintaan pemilik: nama tab navigasi & judul halaman turnamen diganti dari
"Tournaments" jadi "Tournaments Deck", karena halaman ini akan diisi informasi
deck yang dipakai di perlombaan/turnamen yang sudah diselenggarakan — beda dengan
kasus Weekly Rush LGS (§ v6.41), di sini **tidak ada instruksi untuk membedakan**
nama tab vs judul halaman, jadi keduanya diganti sekaligus supaya konsisten.

- **`navTourney`/`navTourneyS`** (label panjang & pendek tombol nav) dan kedua
  span `.tl`/`.ts` di markup tombol `data-page="tourney"` diganti ke
  `"Tournaments Deck"` (ID & EN — nama tab, bukan teks yang diterjemahkan).
- **`tourneyHead`** (judul H2 di dalam halaman `#tourneyPage`) ikut diganti ke
  `"Tournaments Deck"` — cocok dengan teks pengantar halaman (`tourneyIntro`)
  yang memang sudah menjelaskan isinya sebagai "Deck-deck dari babak Top di
  turnamen resmi Marvel Hero Rush".
- Komentar kode yang menyebut nama tab ini (di `applyLang()`, `setPage()`, dan
  komentar `tourneyHead`/fallback thumbnail analisis kartu) ikut diperbarui ke
  "Tournaments Deck" supaya konsisten dengan nama tab yang sekarang tampil.
- Referensi ke tab ini di README bagian **Versi bahasa Inggris** (tabel menu
  tersembunyi + catatan halaman yang tetap Bahasa Indonesia) dan bagian
  **"Cara menambah hasil turnamen"** diperbarui menyebut "Tournaments Deck" —
  entri changelog LAMA (§ v6.26, § v6.27, § "Revisi kecil Tournaments...", dan
  catatan verifikasi 4 September) **tidak disentuh**, karena itu catatan
  historis tentang nama tab pada saat entri itu ditulis (memang "Tournaments"
  saat itu). Nama variabel data `window.TOURNAMENTS` di `data.js` juga tidak
  diubah — itu nama internal, bukan label yang tampil ke pengunjung.

**Verifikasi**: `node --check` pada blok `<script>` inline `index.html` — lolos.
Grep `Tournaments` di `index.html` sesudah edit — seluruh referensi ke tab/
halaman yang menjelaskan perilaku SAAT INI sudah "Tournaments Deck"; satu
sisa "Tournaments" tanpa "Deck" adalah nama variabel `window.TOURNAMENTS` di
komentar (bukan bagian dari label yang tampil).

### v6.41 — Menu "Hero Base" diganti nama jadi "Weekly Rush LGS" (judul halaman tetap "Hero Base") — 14 September 2026 *(`index.html`)*

Permintaan eksplisit pemilik: nama tab navigasi & badge menu untuk halaman jadwal LGS
mingguan diganti dari "Hero Base" kembali ke "Weekly Rush LGS" — nama program yang
sebelumnya sudah dikonfirmasi pemilik (lihat catatan naming lama di § Riwayat Update),
sebelum v6.20 menerapkan "Hero Base" ke tab & judul sekaligus. Judul halaman (H2) di
dalamnya **sengaja tetap "Hero Base"**, sesuai instruksi eksplisit — hanya nama
tab/menu yang berubah.

- **`navLgs`/`navLgsS`** (label panjang & pendek tombol nav, `index.html`) dan span
  `.tl`/`.ts` di markup tombol `data-page="lgs"` diganti ke `"Weekly Rush LGS"` untuk
  kedua bahasa (ID/EN) — pola yang sama dengan entri i18n lain yang memang sengaja
  identik di kedua bahasa (nama branding, bukan teks yang diterjemahkan).
- **`lgsHead`** (judul H2 di dalam halaman `#lgsPage`) **tidak diubah** — tetap
  `"Hero Base"`, sesuai instruksi.
- Referensi ke tab ini di bagian **Versi bahasa Inggris** (tabel menu yang
  disembunyikan mode EN, dan catatan halaman yang selalu Bahasa Indonesia) diperbarui
  menyebut "Weekly Rush LGS" sebagai nama tab saat ini — bagian riwayat/changelog lama
  (mis. § v6.20, § v6.26) **tidak disentuh**, karena itu catatan historis tentang nama
  tab pada saat itu ditulis (memang "Hero Base" saat itu).

### v6.40 — Hilangkan fitur Backup & Restore deck dari Deck Builder — 14 September 2026 *(`index.html`, dikerjakan sesi sebelumnya)*

Dicatat di sini sebagai entri susulan — perubahan ini sudah dikerjakan & dikomit ke
`main` di sesi sebelumnya (lewat GitHub web editor), tapi entri changelog-nya belum
sempat masuk ke salinan `README.md` ini. Menghapus total fitur backup manual
(unduh JSON semua deck) dan restore (pulihkan dari JSON) dari panel deck — tombol
**💾 Backup**/**📂 Restore**, handler, fungsi terkait (`renderBkNote`, dst.), dan
konstanta `BK_APP`/`BK_MAKS` semuanya dihapus dari `index.html`; `tanggalRingkas()`
(dipakai fitur lain) sengaja dipertahankan. Bagian how-to **"### Backup & Restore"**
di README ini (dokumentasi fitur yang sudah tidak ada) turut dihapus sekarang sebagai
bagian dari entri susulan ini.
- Diverifikasi (sesi sebelumnya): fetch raw file dari GitHub + `node --check` pada
  blok `<script>` inline, dan grep gabungan (`backup|btnRestore|bkFile|bkNote|
  BK_MAKS|BK_APP|tampilkanKotakRestore|terapkanRestore|\.bk-`) — nol sisa referensi.

### v6.39 — Cetak kartu proxy dibuka untuk semua anggota login (sebelumnya admin-only) — 14 September 2026 *(`index.html`)*

Permintaan eksplisit pemilik: fitur cetak kartu proxy (PDF, di panel Deck
Builder) sebelumnya **cuma tampil untuk akun admin** (`isAccountAdmin`, cek
tabel `admin_users` di Supabase) — sejak versi ini dibuka untuk **semua
anggota yang sudah login dan punya akun**, bukan admin saja. Ini membalik
keputusan bisnis yang sebelumnya sudah didokumentasikan (§ status proyek)
bahwa fitur ini akan tetap admin-only untuk waktu yang lama — pemilik sudah
secara eksplisit meminta perubahan ini.

- **Gate akses diturunkan** dari `isAccountAdmin` (akun admin saja) ke
  variabel baru `isLoggedIn` (akun mana pun yang sedang login) — dicek di
  `openProxy()` dan dipakai untuk merender kotak pemicunya.
- **`renderProxyAdmin()` → `renderProxyBox()`**, elemen `#proxyAdmin` →
  `#proxyBox`: kalau belum login, tampil hint singkat ("🖨 Masuk ke akun
  untuk mencetak kartu proxy (PDF)"), pola yang sama seperti hint login di
  fitur lain (`#cloudHint`) — bukan cuma hilang tanpa jejak seperti perilaku
  admin-only lama.
- **Teks UI dibersihkan** dari bahasa "mode admin"/"khusus admin" — kotak
  pemicu sekarang berjudul "🖨 Cetak kartu proxy" (bukan "Mode admin — cetak
  kartu proxy") dengan catatan "Tersedia untuk semua anggota yang sudah
  login."; subjudul di modal cetak (`#proxyView`) juga dibersihkan dari kata
  "mode admin". Komentar kode di sekitar fitur ini diperbarui semua supaya
  sesi Claude berikutnya tidak bingung membaca sisa komentar lama.
- **Tidak ada risiko keamanan tambahan**: panel ini cuma menyusun PDF dari
  gambar kartu yang sudah publik (sama seperti gambar di halaman Kartu),
  jadi membuka akses ke semua anggota login tidak membuka data atau aksi
  baru yang sensitif.
- `?admin=1` (mode admin lama, untuk pembuat kode deck komunitas) dan
  `isAccountAdmin` (dipakai untuk moderasi galeri komunitas — hapus
  komentar/deck orang lain) **tidak disentuh sama sekali** — keduanya tetap
  jalan seperti biasa, cuma tidak lagi dipakai untuk gate proxy print.
- Diverifikasi: `node --check` lolos untuk blok `<script>` inline
  `index.html` (dua kali, sebelum dan sesudah bump versi). Grep sanity pass
  memastikan tidak ada sisa teks/komentar "mode admin" yang masih merujuk
  ke fitur proxy print (satu komentar CSS basi ditemukan dan diperbaiki).

### v6.38 — Koleksi Kartu Saya jadi halaman galeri besar + batas salinan 0-1000 — 13 September 2026 *(`index.html`, `collection.js`)*

Permintaan pemilik (lanjutan Phase 4): halaman "Koleksi Kartu Saya" di
Dashboard dirasa terlalu kecil/sempit untuk fitur sebesar itu — diminta
dibuat lebih besar, mirip halaman koleksi kartu sungguhan di mana kartu
bisa dilihat detail keterangannya, dan batas jumlah salinan dinaikkan dari
3 ke maksimal 1000.

- **Halaman Dashboard diperlebar**: `.dash-wrap` dari 960px → 1180px (disamakan
  dengan `.meta-wrap` galeri Community Deck) supaya seluruh halaman Dashboard,
  bukan cuma bagian koleksi, terasa lebih lega.
- **Bagian Koleksi Kartu Saya dirombak dari daftar baris sempit (scroll box
  520px) jadi GRID kartu besar** (`.coll-list`/`.coll-card`, kolom otomatis
  menyesuaikan lebar layar, mirip grid di halaman Kartu) — tiap kartu
  menampilkan gambarnya sendiri, bukan thumbnail kecil 34×48px seperti
  sebelumnya.
- **Lihat detail kartu**: klik gambar atau nama kartu di grid koleksi
  sekarang membuka `openLightbox()` — popup detail LENGKAP yang sama persis
  dengan yang dipakai halaman Kartu/Deck Builder (gambar besar, level/attack/
  fight/warna, teks efek, kartu terkait, pemilihan varian artwork kalau ada).
  Tidak perlu bikin viewer detail terpisah — dipakai ulang apa adanya.
- **Batas jumlah salinan naik dari 3 ke 1000** (`COLL_MAX` di `index.html`),
  dan sekarang bisa **diketik langsung** lewat kotak angka (`<input
  type=number>`) di tiap kartu, bukan cuma diklik tombol +/- satu-satu (1000
  klik tidak masuk akal). Tombol +/- tetap ada untuk penyesuaian cepat ±1.
  **Penting**: batas 1000 ini murni teknis di sisi UI, SAMA SEKALI TIDAK
  berkaitan dengan batas salinan legal deck builder (`maxCopy()`, tetap 3
  sesuai aturan resmi 101.1.d) — koleksi mencatat berapa banyak kartu FISIK
  yang benar-benar dimiliki pemain (mis. untuk trading di komunitas), dua hal
  yang sengaja dipisah sejak awal.
- **Filter "hanya yang belum lengkap" diganti jadi "hanya yang belum
  punya"**: dengan batas naik ke 1000, makna "lengkap" (dulu = sudah 3)
  jadi tidak relevan lagi — filter sekarang menyembunyikan kartu yang
  jumlahnya di atas 0, bukan yang di bawah batas maksimum.
- Diverifikasi: `node --check` lolos untuk `collection.js` dan blok
  `<script>` inline `index.html`. Grep sanity pass memastikan tidak ada
  sisa referensi ke class CSS lama (`.coll-row`, `.coll-img`, `.coll-info`)
  yang sudah diganti — bersih.

### v6.37 — Galeri komunitas + like/komentar (Phase 5), dan Dashboard Saya + koleksi kartu (Phase 4) — 13 September 2026 *(`index.html`, `social.js` BARU, `collection.js` BARU, `sw.js`)*

Permintaan pemilik: revamp menu Community Deck jadi galeri sungguhan (bisa
dikomentari dan diberi like), sekaligus dashboard anggota berisi deck
tersimpan + pelacak koleksi kartu (Phase 4 dari roadmap lama).

- **Tabel database baru** (migrasi dijalankan langsung lewat SQL Editor,
  bukan cuma disiapkan): `public.deck_comments` (id, deck_id, user_id, body,
  created_at) dan `public.deck_likes` (deck_id, user_id, created_at — PK
  gabungan deck_id+user_id, jadi "like" = insert satu baris, "batal like" =
  hapus baris itu, tidak perlu kolom penghitung terpisah). RLS kedua tabel:
  siapa saja boleh baca baris yang deck-nya `is_public=true`; **wajib login**
  untuk insert (like/komentar baru) — keputusan pemilik; hapus komentar
  boleh oleh pemilik komentarnya sendiri ATAU admin (moderasi teks tanpa
  perlu hapus seluruh deck); hapus like cuma oleh pemiliknya sendiri.
  `public.collection` (Phase 0) dipakai apa adanya, tidak ada migrasi baru
  untuk itu.
- **Moderasi komentar: auto-post + reaktif** (sama seperti model publikasi
  deck di Phase 3) — komentar langsung tayang, admin cuma menghapus
  SESUDAHNYA kalau bermasalah, bukan antrean review dulu.
- **`social.js` (berkas baru)**: `window.MHRSocial` — `engagementFor(ids)`
  (jumlah like+komentar+status like akun sendiri untuk sekumpulan deck
  sekaligus, dipakai galeri), `toggleLike()`, `listComments()`,
  `addComment()`, `deleteComment()` (tanpa filter pemilik, sama pola dengan
  `decks.js`.`remove()` — RLS yang menjaga keamanan sebenarnya).
- **Galeri "🌐 Dari Pengguna" di Community Deck**: tiap kartu deck sekarang
  punya tombol 🤍/❤️ (like, dengan hitungan) dan 💬 (buka panel komentar,
  dimuat malas saat pertama dibuka). Panel komentar berisi daftar komentar
  (username + waktu + isi, di-escape sebelum dirender) dan kotak kirim
  komentar baru (kalau sudah login). Klik like/kirim komentar saat belum
  login otomatis membuka modal Masuk/Daftar. Admin dapat tombol hapus per
  komentar (bukan cuma per-deck seperti sebelumnya).
- **Halaman baru "🗂 Dashboard Saya"** (tab navigasi baru, login-gated):
  - **Deck Saya** — daftar deck tersimpan di akun (load/hapus/publikasikan)
    **dipindah ke sini** dari kotak kecil di panel Deck Builder (`#cloudBox`
    di panel kanan sekarang cuma berisi tombol "Simpan deck aktif ke akun" +
    tautan ke Dashboard). Fungsi `renderCloudList()` di IIFE "Deck Saya
    (Akun)" TIDAK diubah logikanya sama sekali, cuma target elemennya
    (`#cloudList` → `#dashCloudList`).
  - **Koleksi Kartu Saya (Phase 4, BARU)**: `collection.js` (berkas baru,
    `window.MHRCollection` — `get()`/`save()`, memakai tabel `collection`
    yang sudah siap sejak Phase 0). UI: satu baris per kartu dengan stepper
    0-3 salinan (sesuai keputusan pemilik — mencatat JUMLAH salinan, bukan
    cuma centang punya/tidak), pencarian nama/nomor, filter "hanya yang
    belum lengkap", dan ringkasan "X / Y kartu dengan minimal 1 salinan".
    Perubahan disimpan ke akun dengan jeda singkat (debounce) per klik.
- **Perbaikan bug ketemu saat verifikasi (bukan disengaja, warisan v6.36)**:
  tombol "Salin" di halaman Dukung (nomor rekening/e-wallet) ternyata ikut
  memakai key i18n `subCopyBtn` yang sama dengan kotak submission manual
  lama — waktu v6.36 menghapus 16 key `sub*` itu, tombol Dukung ikut
  kebobolan (tampil sebagai teks mentah "subCopyBtn"). Diberi key sendiri
  sekarang (`dkCopyBtn`).
- `sw.js`: `social.js` dan `collection.js` ditambahkan ke `STATIC_ASSETS`,
  `CACHE_VERSION` dinaikkan v5→v6.
- Diverifikasi: `node --check` lolos untuk `social.js`, `collection.js`, dan
  blok `<script>` inline `index.html` (2 kali, sebelum dan sesudah
  perbaikan bug `dkCopyBtn`). Grep sanity pass untuk referensi bootstrap
  yang rusak (pelajaran dari bug `renderSubmitBox` di v6.36) — bersih.

### v6.36 — Publikasikan deck ke Community Deck lewat akun (Phase 3) — 13 September 2026 *(`index.html`, `decks.js`)*

Permintaan pemilik: lanjut ke Phase 3 — publikasi deck **auto-publish dengan
moderasi reaktif** (langsung tayang begitu di-toggle, admin cuma
menyembunyikan/menghapus sesudahnya kalau bermasalah, bukan antrean review),
dan kotak submission manual (DM TikTok/email) yang sudah ada sejak v6.18
**dihapus** karena sudah tergantikan sepenuhnya.

- **Tidak ada migrasi database** — kolom `is_public` dan `playstyle` di
  `decks` serta kebijakan RLS-nya (siapa saja boleh baca deck `is_public`,
  admin boleh update/delete deck siapa pun) sudah ada sejak Phase 0.
- **18 deck lama di Deck Komunitas (data.js) SENGAJA dibiarkan terpisah** —
  bukan dipindah ke tabel `decks`. Tetap tampil seperti biasa di bagian
  "⭐ Pilihan Pemilik", sekarang di halaman yang sama dengan bagian baru
  "🌐 Dari Pengguna" (deck dari akun). Dua sumber data yang berbeda,
  ditampilkan berdampingan di satu halaman Community Deck.
- **Kotak submission publik manual (v6.18) DIHAPUS sepenuhnya** —
  `renderSubmitBox()`, `submitValidasi()`, `#submitBox`, dan semua string
  `sub*` terkait dibuang. Kode generator **admin** (`renderAdminBox`,
  gerbang `?admin=1`, dipakai pemilik sendiri untuk menyusun data.js) TETAP
  ada, tidak disentuh — itu perkakas terpisah, bukan bagian dari alur
  submission publik yang dihapus.
- **"Deck Saya (Akun)"** (panel Deck Saya) dapat tombol publikasi baru per
  deck: 📢 (belum publik) / 🌐 (sudah publik). Mempublikasikan menampilkan
  prompt opsional untuk catatan gaya bermain (kolom `playstyle`, teks bebas —
  sesuai keputusan pemilik, tidak ada kategori/tag tambahan).
- **Galeri publik baru** di halaman Community Deck, bagian "🌐 Dari
  Pengguna": daftar semua deck `is_public=true` dari SIAPA PUN, digabung
  dengan username pemiliknya (dua query terpisah — `decks.owner_id` mengacu
  ke `auth.users`, bukan `profiles`, jadi tidak bisa di-embed lewat FK).
  Tombol Muat/Lihat sama seperti daftar kurasi manual di bawahnya; untuk
  akun admin, muncul tambahan tombol Sembunyikan (set `is_public=false`,
  deck tetap ada di akun pemiliknya) dan Hapus (permanen, pakai kebijakan
  RLS "admin boleh hapus deck siapa pun" dari v6.31).
- `decks.js`: fungsi baru `listPublic()` dan `setPublic()`; `remove()`
  diubah supaya TIDAK lagi memfilter berdasarkan pemilik (supaya admin bisa
  menghapus deck orang lain untuk moderasi) — keamanannya tetap 100%
  dijaga oleh RLS di database, bukan oleh kode klien.
- `node --check` lolos untuk `decks.js` dan blok `<script>` inline
  `index.html`. `sw.js` **tidak perlu** dinaikkan versinya — tidak ada
  berkas baru yang ditambahkan ke `STATIC_ASSETS` di rilis ini.

### v6.35 — "Deck Saya (Akun)": simpan/muat/hapus deck lewat akun (Phase 2) — 13 September 2026 *(`index.html`, `decks.js` BARU, `sw.js`)*

Permintaan pemilik: lanjut ke Phase 2 dari rencana akun — pengguna yang login
bisa menyimpan deck ke akunnya (selain penyimpanan localStorage yang sudah
ada sejak awal), lalu memuatnya lagi dari perangkat lain.

- **Tidak ada migrasi database sama sekali** — skema `public.decks` (kolom
  `id`, `owner_id`, `name`, `deck_code`, `playstyle`, `is_public`,
  `created_at`, `updated_at`) beserta kebijakan RLS-nya (pemilik boleh
  insert/update/delete deck miliknya sendiri, deck `is_public=true` bisa
  dibaca siapa saja, admin bisa moderasi) sudah dibangun sejak Phase 0
  (12 September) — dicek ulang lewat SQL Editor sebelum mulai membangun,
  dan memang sudah lengkap untuk fitur ini.
- **Format penyimpanan deck di akun memakai kode yang SAMA PERSIS** dengan
  `encodeDeck()`/`decodeDeck()` yang sudah ada (dipakai untuk "Salin link
  deck" dan daftar Deck Komunitas) — bukan format JSON baru. Artinya satu
  deck yang sama bisa dibaca ulang lewat jalur mana pun (link berbagi,
  impor teks, deck komunitas, atau akun) tanpa konversi apa pun.
- **`decks.js` (berkas baru)**: pembungkus tipis di atas Supabase, meminjam
  koneksi (`client`) dari `auth.js` alih-alih membuat koneksi baru sendiri —
  `auth.js` memang sudah mengekspos `window.MHRAuth.client` sejak v6.30
  khusus untuk keperluan ini. Menyediakan `window.MHRDecks.listMine()`,
  `.save({id, name, deckCode})` (insert kalau `id` kosong, update kalau
  ada), `.importMany(list)` (untuk impor sekali-jalan, lihat di bawah), dan
  `.remove(id)`.
- **UI baru di panel "Deck Saya"**: bagian "☁️ Deck Saya (Akun)" —
  tersembunyi/tampil otomatis mengikuti status login. Kalau login: tombol
  "Simpan deck aktif ke akun" (meng-update baris yang sama di akun kalau
  deck ini sudah pernah disimpan sebelumnya, dilacak lewat `store.cloudLink`
  di localStorage — supaya tidak bikin duplikat tiap kali dipencet ulang),
  serta daftar deck tersimpan di akun dengan tombol Muat (📥, jadi deck
  lokal baru) dan Hapus (🗑, cuma dari akun, salinan lokal kalau ada tidak
  ikut terhapus).
- **Tawaran impor satu kali**: begitu login pertama kali di perangkat/
  browser yang punya deck localStorage tapi akunnya masih kosong, muncul
  tawaran "impor semua deck browser ini ke akun sekaligus" — cuma
  ditawarkan SEKALI (baik dijawab Impor maupun Lewati, tidak muncul lagi
  sesudahnya), dan tidak pernah ditawarkan kalau akun itu ternyata sudah
  punya deck sendiri (mis. dari perangkat lain).
- Penyimpanan localStorage yang sudah ada dari awal **sama sekali tidak
  diubah** — akun cuma penyimpanan KEDUA yang sifatnya pilihan.
- `sw.js`: `decks.js` ditambahkan ke `STATIC_ASSETS`, `CACHE_VERSION`
  dinaikkan v4→v5 (baru pertama kali berubah sejak v6.31 — lihat catatan
  di berkasnya soal kapan versi ini perlu dinaikkan).
- `node --check` lolos untuk `decks.js` dan blok `<script>` inline
  `index.html`.

### v6.34 — fitur "Lupa kata sandi?" — 13 September 2026 *(`index.html`, `auth.js`)*

Permintaan pemilik: tambahkan fitur ganti kata sandi buat orang yang lupa,
plus akun milik pemilik dinaikkan jadi admin
lewat SQL Editor Supabase langsung (tidak lewat situs — lihat catatan
`isAdmin()` di v6.31).

- Tab **Masuk** sekarang punya tautan "Lupa kata sandi?" di bawah tombol
  Masuk. Diklik → muncul form baru yang minta **email** (satu-satunya
  tempat di seluruh sistem akun yang minta email, bukan username — lihat
  di bawah kenapa) lalu mengirim link reset lewat
  `resetPasswordForEmail()` bawaan Supabase.
- Kenapa email, bukan username, khusus di form ini: alur login (v6.33)
  bisa aman "menerjemahkan" username→email karena ada kata sandi yang
  dipakai sebagai penjaga (`verify_login` cuma mengembalikan email kalau
  password-nya juga benar). Di form lupa-kata-sandi tidak ada kata sandi
  sama sekali yang bisa dipakai sebagai penjaga seperti itu — jadi sengaja
  **tidak** dibuat fungsi database "cari email dari username" untuk fitur
  ini, karena itu akan jadi celah memanen alamat email nyata tanpa
  penjagaan apa pun. Supabase sendiri juga tidak membocorkan lewat pesan
  yang ditampilkan apakah suatu email terdaftar atau tidak — pesan yang
  muncul di situs ini sama saja di kedua kasus.
- Sesudah pengguna mengklik link di emailnya, Supabase mengarahkan balik
  ke situs ini dengan sesi "pemulihan" sementara (event `PASSWORD_RECOVERY`
  dari Supabase Auth). Situs mendeteksi ini lewat `onPasswordRecovery()`
  baru di `auth.js`, lalu **memaksa** modal akun terbuka langsung ke form
  "Simpan kata sandi baru" (form `#authFormReset`) — bukan tampilan
  "sudah masuk seperti biasa" yang normalnya muncul kalau ada sesi aktif.
  Kata sandi baru disimpan lewat `updateUser({password})` bawaan Supabase.
- Perubahan UI tab Masuk/Daftar diperluas dari 2 tampilan jadi 4
  (login/signup/forgot/reset) lewat fungsi `setAuthView()` (dulu
  `setAuthTab()`), memakai pola perbaikan CSS `[hidden]` yang sama seperti
  yang sudah diperbaiki di v6.33 supaya tidak ada form yang "nyangkut"
  tampil berbarengan.
- `node --check` lolos untuk `auth.js` dan blok `<script>` inline
  `index.html`.

### v6.33 — login pakai username (bukan email lagi) + perbaikan tab Masuk/Daftar — 13 September 2026 *(`index.html`, `auth.js`)*

Permintaan pemilik: orang login pakai **username**, bukan email — dan tab
"Masuk" seharusnya cuma menampilkan Username + Kata sandi saja, bukan
tercampur dengan field pembuatan akun (Daftar).

- **Bug ditemukan & diperbaiki**: field form Daftar (Username, Email, Kata
  sandi kedua, tombol "Buat akun") ternyata tetap tampil berbarengan dengan
  form Masuk apa pun tab yang dipencet. Sebabnya: CSS
  `#authFormLogin,#authFormSignup{display:flex;...}` berlaku tanpa syarat ke
  kedua form, jadi mengalahkan atribut `hidden` yang seharusnya
  menyembunyikan form yang sedang tidak aktif (atribut HTML `hidden` cuma
  `display:none` lewat stylesheet browser bawaan — kalah kalau ada aturan
  CSS penulis situs sendiri yang menimpanya tanpa pengecualian). Ditambahkan
  aturan `#authFormLogin[hidden],#authFormSignup[hidden]{display:none}` yang
  spesifisitasnya lebih tinggi, jadi sekarang benar-benar cuma satu form
  yang tampil sesuai tab yang aktif.
- **Login sekarang pakai username + kata sandi** (field Email di form Masuk
  diganti jadi Username). Supabase Auth sendiri cuma mengerti login lewat
  email, jadi ditambahkan satu fungsi database baru, `verify_login(username,
  password)` (lihat `mhr_decklab_username_login_migration.sql`) — fungsi ini
  MENERJEMAHKAN username jadi email, tapi HANYA kalau kata sandinya juga
  benar (dicek di database pakai hash bcrypt yang sama seperti Supabase
  sendiri, lewat ekstensi `pgcrypto` yang sudah aktif di project ini).
  Kenapa harus begitu (bukan sekadar "cari email dari username"): supaya
  tidak ada yang bisa memanen daftar alamat email nyata cuma dengan
  menebak-nebak username satu per satu — tebakan salah (username ATAU kata
  sandi) sama-sama cuma dapat pesan generik "Username/kata sandi salah",
  persis seperti login berbasis email yang normal. Login sungguhannya
  (pembuatan sesi) tetap 100% dilakukan oleh `signInWithPassword` asli
  Supabase Auth sesudah fungsi ini mengembalikan email — jadi kata sandi
  tetap diverifikasi dua kali (oleh fungsi database, lalu oleh Supabase Auth
  sendiri), bukan cuma dipercaya begitu saja dari hasil fungsi database.
- Username tetap **unik** (case-insensitive) sejak v6.32 — tidak ada
  perubahan di sisi itu, cuma ditegaskan lagi karena pemilik menanyakannya
  ulang.
- `node --check` lolos untuk `auth.js` dan blok `<script>` inline
  `index.html`; digrep bersih untuk memastikan tidak ada sisa referensi
  `authLoginEmail`.

**Status per 13 September: kode sudah ditulis ke folder repo lokal + fungsi
`verify_login` sudah dijalankan langsung di Supabase (lewat browser
otomatis), TAPI perubahan v6.31/v6.32/v6.33 di repo lokal belum di-push ke
GitHub oleh pemilik — situs live masih menjalankan versi lama sampai itu
di-push.**

### v6.32 — username (unik) menggantikan nama tampilan bebas — 13 September 2026 *(`index.html`, `auth.js`)*

Permintaan pemilik: username ditampilkan di situs (bukan email), dan sekalian
mengubah akun pemilik sendiri jadi admin (lihat catatan kredensial di bawah).
Sempat ditanyakan dulu lewat AskUserQuestion apakah username perlu unik
(seperti username sungguhan) atau boleh sama antar akun (seperti nama
panggilan) — dipilih **unik**.

**Kenapa ada perubahan besar padahal kelihatannya fitur ini sudah ada sejak
v6.30**: sejak v6.30 sebenarnya sudah ada field "nama tampilan" yang memang
sudah tampil menggantikan email — tapi itu teks bebas, boleh sama antar
akun, tanpa pengecekan ketersediaan. Sesi ini mengubahnya jadi username
sungguhan: unik, format dibatasi, dicek ketersediaannya sebelum akun dibuat.

**Skema database (kolom `profiles.display_name` → `profiles.username`)**:
- Kolom di-rename (bukan ditambah kolom baru) — data lama (kalau ada) ikut
  pindah.
- Constraint format: `username ~ '^[A-Za-z0-9_]{3,20}$'` (3-20 karakter,
  huruf/angka/underscore saja, tanpa spasi/emoji).
- Index unik case-insensitive (`lower(username)`) — "Player1" dan
  "player1" tidak bisa dua-duanya ada, mencegah kebingungan identitas yang
  tidak akan terjadi dengan constraint unik biasa.
- Trigger `handle_new_user()` diperbarui: baca `username` dari metadata
  signup (dulu `display_name`); fallback (kalau sampai ada yang mendaftar
  lewat API langsung tanpa lewat form situs) sekarang acak per pengguna
  (`player_` + 8 karakter dari UUID) supaya tidak mungkin bentrok dengan
  constraint unik di atas.
- SQL migrasi dikirim sebagai `mhr_decklab_username_migration.sql` — pemilik
  jalankan sendiri di SQL Editor Supabase, sama seperti skema-skema
  sebelumnya.

**`auth.js`**: `getDisplayName` di-rename `getUsername`. `signUp()` sekarang
menerima & memvalidasi username: format dicek dulu (regex sama seperti di
atas), lalu ketersediaannya dicek ke tabel `profiles` (public-read, jadi
aman dipakai anon key) SEBELUM `client.auth.signUp()` asli dipanggil —
supaya orang dapat pesan yang jelas ("username sudah dipakai") alih-alih
error database generik. Race condition (dua orang mendaftar username yang
sama nyaris bersamaan, lolos dari pengecekan ini) tetap aman secara data
lewat index unik di database — kalau sampai terjadi, `signUp()` asli akan
gagal dan pesannya dipetakan ke pesan yang sama di `index.html`.

**`index.html`**:
- Form daftar: label "Nama tampilan" → "Username", id `authSignupName` →
  `authSignupUsername`, ditambah `pattern`/`minlength`/`maxlength` HTML
  (validasi browser tambahan di atas validasi JS) dan placeholder yang
  menjelaskan aturan formatnya.
- 2 string i18n baru (`acctUsername`, `acctUsernamePh`), `acctDisplayName`
  lama dihapus; 2 pesan error baru (`acctErrUsernameFormat`,
  `acctErrUsernameTaken`).
- Handler submit form daftar memetakan kode error dari `auth.js`
  (`INVALID_USERNAME`/`USERNAME_TAKEN`, plus deteksi pesan generik Supabase
  "Database error saving new user" untuk kasus race condition) ke pesan
  berbahasa yang sesuai.
- `refreshAccountUI()`: pemanggilan `getDisplayName` → `getUsername`.

**Kredensial akun pemilik — TIDAK dibuatkan lewat sesi ini**: pemilik
mengirim password langsung di chat dan meminta akunnya sekalian dijadikan
admin. Kata sandi TIDAK PERNAH diketikkan ke form manapun oleh Claude
(kebijakan tetap, berlaku walau diminta & diberi langsung) — pemilik perlu
mendaftar sendiri di situs live dengan kredensial itu. Setelah akun itu ada,
menjadikannya admin hanya perlu emailnya (baris `INSERT` di
`mhr_decklab_admin_schema.sql` yang sudah dikirim sesi sebelumnya) — tidak
perlu kata sandi sama sekali.

**Verifikasi**: `node --check` pada `auth.js` dan blok `<script>` inline
`index.html` (ekstraksi baris demi baris via `sed`); grep memastikan tidak
ada sisa rujukan ke `authSignupName`/`acctDisplayName`/`getDisplayName`/
`display_name` di kedua berkas. **Belum ada tes fungsional end-to-end**
(daftar dengan username, cek pesan "sudah dipakai", login) — perlu dilakukan
pemilik setelah migrasi SQL dijalankan dan berkas ini di-deploy.

`CACHE_VERSION` di `sw.js` **TIDAK dinaikkan** — tidak ada berkas baru yang
ditambah/dihapus dari `STATIC_ASSETS`, `sw.js` sendiri tidak disentuh sesi
ini.

### v6.31 — login Google dicabut + fondasi akun admin (moderasi & cetak proxy) — 13 September 2026 *(`index.html`, `auth.js`, `sw.js`)*

Dua permintaan pemilik setelah mereview v6.30: (1) login Google dicabut —
pemilik tidak mau mengurus proses OAuth consent Google (App masih berstatus
"Testing" di Google Cloud dan macet saat dicoba dipublikasikan, tanpa sempat
diselidiki lebih jauh karena pemilik memutuskan email/password saja sudah
cukup); (2) akun admin — akun pemilik sendiri harus punya wewenang tertinggi
dan bisa mengakses fitur yang masih disembunyikan dari pengunjung biasa.
Rencana dijelaskan dulu ke pemilik lewat AskUserQuestion sebelum eksekusi
(fitur mana yang pindah ke gerbang akun-admin, dan apakah menggantikan atau
mendampingi `?admin=1` yang lama), dikonfirmasi: **panel cetak proxy** pindah
ke gerbang akun-admin (menggantikan `?admin=1` untuk panel itu saja), **panel
pembuat kode Deck Komunitas tetap** di `?admin=1` seperti semula (tidak
disentuh), dan **moderasi deck publik + tulisan playstyle/opini** (fitur
belum ada UI-nya — menunggu tahap 3, penyimpanan & pembagian deck) disiapkan
fondasi basis datanya sekarang supaya tinggal pakai begitu tahap 3 dibangun.

**Login Google dicabut**:
- `index.html`: tombol "Lanjut dengan Google" + pembatas "atau" dihapus dari
  modal akun, begitu juga CSS `.auth-google`/`.auth-or` dan 2 string i18n
  (`acctGoogle`/`acctOr`) yang jadi tidak terpakai.
- `auth.js`: fungsi `signInWithGoogle` dihapus total (juga dari objek
  fallback saat SDK gagal termuat).
- Supabase: provider Google di Authentication → Providers dinonaktifkan.
- Google Cloud: seluruh project (`mhr-deck-lab`, berikut OAuth client &
  consent screen di dalamnya) **dihapus permanen** atas permintaan eksplisit
  pemilik — tidak ada lagi jejak Google OAuth yang perlu dirawat.
- Login email/password sama sekali tidak terpengaruh.

**Fondasi akun admin (BARU, terpisah dari `?admin=1` yang lama)**:
- Tabel baru `admin_users` di Supabase (`user_id` saja, mengacu ke
  `auth.users`) — sengaja dibuat **tanpa kebijakan insert/update/delete
  untuk peran manapun**, cuma kebijakan SELECT "baca status diri sendiri".
  Artinya menambah/mencabut admin **HANYA** bisa lewat SQL Editor Supabase
  langsung oleh pemilik — tidak ada jalur di situs (bahkan akun admin yang
  sedang login) yang bisa menaikkan hak akses siapa pun, termasuk dirinya
  sendiri. Ini sengaja dipisah dari kolom di tabel `profiles` (yang memang
  bisa diedit pemiliknya sendiri lewat situs) supaya tidak ada celah eskalasi
  hak akses.
- `auth.js`: fungsi baru `isAdmin(session)` — query `admin_users`, murni
  baca, dipanggil dari `index.html`.
- `index.html`: variabel baru `isAccountAdmin` (terpisah dari `isAdmin` lama
  yang berbasis `?admin=1` — nama sengaja dibedakan supaya tidak tertukar).
  Diperbarui tiap kali status login berubah (dipanggil dari `refreshAccountUI`,
  yang sudah ada sejak v6.30 untuk update tombol akun di header) — cek admin
  lalu render ulang panel proxy, jadi panel proxy muncul/hilang langsung saat
  login/logout tanpa reload halaman.
- **Panel cetak proxy** (`renderProxyAdmin`/`openProxy`) dipindah dari
  `isAdmin` (`?admin=1`) ke `isAccountAdmin` — sekarang perlu login sungguhan
  sebagai akun yang terdaftar di `admin_users`, bukan lagi cuma menebak
  parameter URL. Teks di panelnya disesuaikan (tidak lagi menyebut `?admin=1`).
- **Panel pembuat kode Deck Komunitas** (`renderAdminBox`, tab Community
  Deck) **TIDAK diubah** — tetap `isAdmin` / `?admin=1` seperti semula, sesuai
  pilihan eksplisit pemilik.
- **Moderasi deck publik + playstyle/opini** (permintaan pemilik: bisa
  menyembunyikan/menghapus deck orang lain kalau perlu dimoderasi) — fitur
  ini belum punya UI di situs sama sekali (tabel `decks` dari skema tahap 0
  belum dipakai UI manapun, menunggu tahap 3). Yang disiapkan sekarang cuma
  **fondasi basis datanya**: dua kebijakan RLS tambahan di tabel `decks`
  (`admins can update any deck`, `admins can delete any deck`) yang mengizinkan
  akun di `admin_users` mengubah/menghapus deck publik siapa pun, di ATAS
  kebijakan pemilik-saja yang sudah ada dari tahap 0 (Postgres menggabungkan
  kebijakan permissive dengan OR, jadi pemilik deck tetap bisa kelola deck
  sendiri seperti biasa). Tombol "Sembunyikan"/"Hapus" yang sesungguhnya baru
  akan dibangun bersamaan dengan tahap 3 (belum ada galeri deck publik untuk
  ditempeli tombol itu).
- SQL migrasi (`admin_users` + kebijakan `decks`, plus perintah satu-kali
  untuk menjadikan akun pemilik sendiri admin) dikirim sebagai berkas
  terpisah — pemilik jalankan sendiri di SQL Editor Supabase, sama seperti
  skema tahap 0.

**Verifikasi**: `node --check` pada `auth.js`, blok `<script>` inline
`index.html` (ekstraksi baris demi baris via `sed`, hati-hati batas
`</script>` seperti sudah didokumentasikan), dan `sw.js` — ketiganya lolos;
grep manual memastikan tidak ada sisa rujukan Google (`authGoogle`,
`signInWithGoogle`, `acctGoogle`, `acctOr`, `.auth-google`, `.auth-or`) dan
memastikan `isAdmin` (lama) vs `isAccountAdmin` (baru) tidak saling tertukar
di seluruh file. **Belum ada tes fungsional end-to-end** (login email/password,
status admin, tombol cetak proxy) di situs live — perlu dilakukan pemilik
setelah deploy dan setelah menjalankan SQL migrasi di atas.

`CACHE_VERSION` di `sw.js` **TIDAK dinaikkan** sesi ini — daftar
`STATIC_ASSETS` tidak berubah (masih file yang sama), cuma isi `auth.js` yang
berubah, dan itu sudah dilayani network-first oleh strategi cache yang ada.

### v6.30 — Login / akun pengguna (Supabase), tahap 1: masuk, daftar, keluar — 12 September 2026 *(`index.html`, `auth.js` BARU, `sw.js`)*

Permintaan pemilik: fitur akun pengguna supaya orang bisa membagikan deck build
sekaligus playstyle/opini mereka, plus pelacak koleksi kartu — item "Tier C"
yang sudah lama ada di roadmap. Rencana lengkap (arsitektur backend, fase
pengerjaan) dijelaskan dulu ke pemilik lewat AskUserQuestion sebelum eksekusi
(sesuai permintaan eksplisit), dikonfirmasi: backend **Supabase**, metode login
**email/password + Google**, dan pacing **bangun tahap 1 (login) dulu, baru
jeda untuk direview** sebelum lanjut ke penyimpanan/pembagian deck & pelacak
koleksi.

**Arsitektur**: situs tetap 100% statis di GitHub Pages, tidak ada perpindahan
hosting — Supabase (Postgres + Auth + Row Level Security, tier gratis)
dipanggil langsung dari browser lewat SDK, persis seperti CDN html2canvas yang
sudah ada. Kredensial (project URL + anon key — anon key memang didesain aman
ditaruh di kode klien, akses sesungguhnya diatur RLS) disimpan di berkas baru
`auth.js`, terpisah dari `index.html` (pola sama seperti cards.js/data.js:
servis/data terpisah dari markup).

**Skema database (tahap 0, diterapkan pemilik sendiri lewat SQL Editor
Supabase)**: tiga tabel — `profiles` (nama tampilan, dibuat otomatis saat
signup), `decks` (untuk tahap 3 nanti — deck-code MEMAKAI ULANG format yang
sudah ada di situs, tidak ada encoding baru), `collection` (untuk tahap 4
nanti — peta JSON nomor-kartu→jumlah). Semua diberi Row Level Security: orang
cuma bisa mengubah barisnya sendiri, deck publik satu-satunya yang bisa dibaca
orang lain.

**Yang dibangun tahap ini (`index.html`)**:
- Tombol akun baru di header (`#btnAccount`, pola `visibility:hidden` yang sama
  seperti `#btnDukung` untuk mencegah CLS — ruang dipesan sejak HTML awal, JS
  baru menampakkannya setelah cek sesi selesai).
- Modal `#authView` (dipola dari `.dview` yang sudah ada, class BARU
  `.authview`/`.auth-*` — bukan `.lb`/nama generik lain, supaya tidak
  mengulang insiden tabrakan class `.lb` di halaman Dukung Kami 8 September):
  tab Masuk/Daftar, tombol "Lanjut dengan Google", form email+kata sandi,
  pesan error/sukses.
- 17 string i18n baru di kamus `T` (ID & EN penuh, ikut mekanisme
  `applyLang()`/`data-i18n` yang sudah ada — tidak ada mekanisme terjemahan
  baru).
- Wiring JS di akhir blok `<script>` inline: buka/tutup modal, ganti tab,
  submit form (`signUp`/`signIn`/`signInWithGoogle`/`signOut` lewat
  `window.MHRAuth`), dan listener `onAuthChange` yang otomatis memperbarui
  tombol header (nama tampilan kalau login, "Masuk" kalau tidak) — termasuk
  kalau sesi berubah dari tab lain atau token di-refresh otomatis.
- Nama tampilan pengguna login lewat `escHtml()` sebelum masuk ke `innerHTML`
  (defense-in-depth yang sama seperti submission deck komunitas).

**`auth.js` (berkas baru)** — tipis di atas Supabase JS SDK, tidak menyentuh
DOM sama sekali: `signUp`/`signIn`/`signInWithGoogle`/`signOut`/`getSession`/
`getDisplayName`/`onAuthChange`, diekspos sebagai `window.MHRAuth`. Kalau SDK
gagal termuat (offline/adblocker), berkas ini tetap mendefinisikan
`window.MHRAuth` dengan `ready:false` supaya wiring di `index.html` bisa
menyembunyikan tombol akun dengan aman alih-alih error.

**`sw.js`**: `./auth.js` ditambahkan ke `STATIC_ASSETS`, `CACHE_VERSION`
dinaikkan v3→v4 (konsisten dengan aturan sendiri: naik kalau daftar
STATIC_ASSETS berubah).

**Supabase SDK dimuat dari CDN jsdelivr, VERSI DIPIN** (`@2.116.0`, dicek ke
npm registry 12 September — bukan `@2` mengambang) supaya perilaku situs tidak
bisa berubah diam-diam kalau ada rilis baru Supabase.

**Verifikasi yang dilakukan**: `node --check` pada `auth.js` dan pada blok
`<script>` inline `index.html` (lolos keduanya, sebelum & sesudah seluruh
edit) + `node --check` pada `sw.js`; dicek manual seluruh id/class baru unik
di file (tidak menabrak apa pun yang sudah ada, termasuk keluarga class
`.lb-*` yang sempat jadi sumber bug 8 September). **BELUM ada tes fungsional
end-to-end dengan Supabase asli** — sandbox sesi ini tidak bisa mengakses
`supabase.co`/`jsdelivr.net` langsung (kebijakan jaringan sandbox), jadi
verifikasi jalur signup/login/Google sungguhan perlu dilakukan pemilik sendiri
di situs live (atau lewat browser bawaan Claude/Chrome yang jalan di device
pemilik, yang punya akses internet normal) setelah deploy.

**Prasyarat sebelum fitur ini benar-benar jalan (belum tuntas di sesi ini,
tanggung jawab pemilik)**:
1. Jalankan skema SQL tahap 0 (`mhr_decklab_phase0_schema.sql`, sudah dikirim
   ke pemilik) di SQL Editor Supabase — signup akan gagal total kalau tabel
   `profiles` belum ada (trigger `handle_new_user` akan error).
2. Buat OAuth client Google di Google Cloud Console + aktifkan provider
   Google di Supabase Authentication → Providers, isi Client ID/Secret, dan
   set Site URL + Redirect URL ke `https://mhrdecklab.com` di Supabase
   Authentication → URL Configuration — tanpa ini tombol "Lanjut dengan
   Google" akan gagal dengan error dari Supabase (bukan bug di kode situs).
3. Review diff di GitHub Desktop lalu commit & push seperti biasa (device
   bridge dipakai untuk menulis ke working copy, BUKAN untuk push — lihat
   bagian "Cara kerja" di project doc `status-terkini.md`).

**Belum dikerjakan (sengaja, sesuai pacing yang pemilik pilih)**: penyimpanan
deck ke akun ("My Decks"), galeri Community Deck yang bisa diisi publik +
catatan playstyle/opini, dan pelacak koleksi kartu — semua itu tahap 2-4,
menunggu pemilik menguji tahap 1 ini dulu di situs live. Detail rencana
lengkap & kredensial Supabase ada di project doc
`login-deck-sharing-card-tracker-plan.md`.

### Tombol Follow Instagram di header & footer + perbaikan ikon TikTok footer — 11 September 2026 *(`index.html`)*
Permintaan pemilik: tambahkan handle Instagram `@deteprtm` di samping TikTok
yang sudah ada, supaya pengunjung juga bisa follow di Instagram.
- **Header**: tombol baru `<a class="tiktok">` (memakai ulang class pil yang
  sama persis dengan tombol TikTok, cuma beda ikon & href) ke
  `https://www.instagram.com/deteprtm/`, diletakkan tepat di sebelah kanan
  tombol Follow TikTok.
- **Footer**: link `<a class="foot-tiktok">` senada ditambahkan di baris
  "Dibuat oleh", di sebelah link TikTok yang sudah ada.
- **Bug lama ditemukan & diperbaiki sekalian**: link TikTok di footer
  (`.foot-tiktok`) ternyata ikonnya **tidak pernah tampil** sejak awal — SVG di
  situ cuma punya `viewBox` tanpa `width`/`height`, dan tidak ada aturan CSS
  `.foot-tiktok svg{...}` (beda dengan `.tiktok svg{width:15px;height:15px}` di
  header yang sudah ada). Tanpa intrinsic size, browser menghitung ukuran SVG
  itu 0×0 di dalam flex container — ketemu lewat `getBoundingClientRect()` saat
  mengecek kenapa ikon Instagram yang baru ditambah juga tidak terlihat di
  footer. Ditambahkan `.foot-tiktok svg{width:14px;height:14px;flex:none}`,
  jadi ikon TikTok **dan** Instagram sekarang sama-sama tampil di footer.
- **Verifikasi**: diuji lokal (`python3 -m http.server` + Playwright headless,
  viewport desktop 1280px & mobile 390px) — kedua tombol/link tampil benar,
  ikon terlihat proporsional di header maupun footer, tidak ada pergeseran tata
  letak header (elemen baru statis sejak render awal, bukan disisipkan JS
  setelah load — beda kasus dari catatan CLS tombol Dukung), tidak ada error
  konsol JS baru (dua warning jaringan yang muncul berasal dari CDN jsPDF/
  html2canvas yang memang diblokir di sandbox pengujian, tidak terkait
  perubahan ini). Nomor versi `index.html` tidak dinaikkan (murni tombol
  sosial + perbaikan CSS kecil, mengikuti preseden fitur share kartu di atas
  yang juga tanpa bump). Deploy 1 commit ke `main` lewat Chrome, lalu
  Cloudflare `Purge Everything`.

### Audit menyeluruh gambar SP01 (80 kartu) + akar masalah gambar lama masih muncul di HP — 11 September 2026 *(`sw.js`)*
Laporan pemilik: SP01-021 (sudah diperbaiki 9 September, lihat entri di bawah)
masih tampil dengan artwork lama di HP, dan minta dicek apakah kartu SP01 lain
juga masih salah gambar.
- **Audit visual seluruh 80 gambar dasar SP01** (`images/en/SP01-001.jpg` s/d
  `SP01-080.jpg`): dibuat 4 lembar "contact sheet" (grid thumbnail + caption
  nomor kartu & nama Inggris dari `cards.js`) untuk dibandingkan satu-satu.
  4 kartu yang sempat terlihat mencurigakan di ukuran thumbnail kecil
  (SP01-016 Luke Cage, SP01-020 Tarantula, SP01-043 Kingpin, SP01-058
  Tombstone) dicek ulang di resolusi penuh — semuanya **ternyata benar**
  (salah lihat karena komposisi artwork ramai/gelap di ukuran kecil). Cek juga
  dikonfirmasi tidak ada lagi kartu SP01 dengan rarity ganda aktif (`ra[]`
  seluruh 80 kartu SP01 sudah 1 rarity saja sejak perbaikan cache sebelumnya),
  jadi tidak ada file varian MR/HR/SEC yang perlu ikut diaudit. **Kesimpulan:
  tidak ditemukan kartu lain yang salah gambar — SP01-021 murni kasus
  tersendiri, dan perbaikannya (9 September) sudah benar di server.**
- **Akar masalah kenapa masih tampil salah di HP**: gambar kartu di-cache
  `sw.js` dengan strategi **cache-first permanen** (komentar di kepala berkas:
  "gambar kartu praktis tidak pernah berubah setelah diunggah") — begitu HP
  pengguna pernah membuka kartu SP01-021 sebelum tanggal 9 September, gambar
  lamanya tersimpan selamanya di cache tersebut dan **tidak pernah dicek ulang
  ke server**, walau file di server sudah benar dan Cloudflare sudah di-purge.
  Sesi sebelumnya cuma membersihkan cache ini di satu profil browser
  (Claude-in-Chrome) untuk verifikasi — bukan solusi untuk pengguna lain.
  Satu-satunya cara memaksa semua HP/browser yang pernah mengunjungi situs
  untuk mengambil ulang seluruh gambar (termasuk yang sudah diperbaiki) adalah
  menaikkan `CACHE_VERSION` di `sw.js`, karena `activate` event-nya menghapus
  semua cache lama yang namanya tidak cocok dengan versi baru. **Dinaikkan
  dari `v2` ke `v3`** (sebelumnya dinaikkan dari v1→v2 tanggal 8 September
  untuk alasan lain, lihat entri di bawah). Efeknya: kunjungan pertama tiap
  pengguna setelah update ini akan mengunduh ulang seluruh gambar sekali
  (bukan cuma SP01-021), lalu cache permanen lagi seperti biasa.
- **Verifikasi**: `node --check sw.js` lolos; diuji lokal via Playwright
  (halaman Hero Base & Deck Builder tetap jalan tanpa error konsol baru)
  sebelum deploy 1 commit ke `main` lewat Chrome, lalu Cloudflare
  `Purge Everything`.

### Jadwal Weekly Rush baru: Gamba Card Store (Tangerang) — 11 September 2026 *(hanya `data.js`)*
Pemilik meneruskan info LGS baru: **Gamba Card Store**, Gading Serpong,
Tangerang — Jumat 19.00-Selesai & Minggu 19.00-Selesai, link peta
`https://share.google/aURhCxax8lMfIc7hW`. Ditambahkan ke `window.LGS` di
grup kota "Tangerang" (setelah Alex Hobby Shop); `window.LGS_UPDATE` diubah
jadi "11 September 2026". Diverifikasi lokal via Playwright: entri muncul
benar di tab Hero Base pada baris hari Jumat & Minggu, di grup kota Tangerang
yang sama dengan Alex Hobby Shop, dan tautan peta mengarah ke link yang
benar. Deploy 1 commit ke `main` lewat Chrome, lalu Cloudflare
`Purge Everything`.

### Deck komunitas baru: "Ultron" oleh Rob — 9 September 2026 *(hanya `data.js`)*
Pemilik meneruskan kiriman deck dari komunitas untuk ditambahkan ke Community
Deck: `{ nm:'Ultron', cr:'Rob', ds:'Personal Grudge Hulk bisa tukar Ultron Army,
Pulse Uninstall War Machine, Disintegration Vision', cd:'1.VWx0cm9u...' }`.
Sebelum ditambahkan, kode deck diverifikasi dulu (didekode manual memakai logika
`decodeDeck()`/tabel `SER2L` di `index.html`, dicocokkan ke `cards.js`): 50 kartu
persis, seluruh 21 kode kartu valid (0 unknown), 2 warna (Merah + Kuning), tidak
ada nama kartu >3 salinan. Entri ditambahkan ke akhir array
`window.DECK_KOMUNITAS`. Diverifikasi lokal lewat Playwright — kartu muncul di
tab Community Deck (total naik ke 19), dan saat dimuat ke Deck Builder tampil
"✓ Deck sah: 50 kartu, 2 warna (Merah + Kuning)" tanpa error konsol. Deploy 1
commit ke `main` lewat Chrome.

### Perbaikan gambar SP01-021 (masih salah tampil SP01-019) — 9 September 2026 *(`images/SP01-021.jpg` + `images/en/SP01-021.jpg`)*
Laporan pemilik: di web, kartu `「The Web of Destiny」Spider-Man` (SP01-021)
masih menampilkan artwork Silver Sable (SP01-019) — lolos dari audit gambar
SP01 sebelumnya (lihat entri "Audit ketelitian gambar SP01" di bawah, yang
fokus pada rentang SP01-002 s/d SP01-049 tapi rupanya belum menyisir seluruh
file rarity dasar). Pemilik melampirkan gambar kartu yang benar langsung di
chat, dipakai sebagai sumber perbaikan (di-resize ke 568×784 mengikuti standar
file kartu lain di repo).
- File `images/SP01-021.jpg` dan `images/en/SP01-021.jpg` (identik, sesuai
  konvensi SP01 yang belum punya versi Indonesia) diganti dengan artwork yang
  benar.
- **Temuan tambahan (belum diperbaiki, tidak berdampak ke situs saat ini)**:
  `SP01-021_MR.jpg` (EN & ID) ternyata berisi artwork SP01-020 (Tarantula),
  bukan varian MR Spider-Man. Dibiarkan apa adanya karena `ra[]` kartu ini
  sudah dipangkas jadi cuma `["UR"]` sejak perbaikan cache service worker
  sebelumnya, jadi file ini tidak pernah diserve ke pengguna — dicatat di sini
  supaya tidak terlupakan kalau rarity tambahan SP01 suatu saat dikembalikan.
- **Verifikasi**: diuji lokal lewat Playwright (`#c=SP01-021` menampilkan kartu
  yang benar) sebelum deploy 2 commit terpisah ke `main` lewat Chrome (EN lalu
  ID). Setelah deploy: cek `raw.githubusercontent.com` mengonfirmasi kedua file
  origin sudah benar (checksum sama), tapi situs live masih menampilkan gambar
  lama dari **dua lapis cache sekaligus** — Cloudflare edge (`Purge Everything`
  dijalankan) DAN cache gambar permanen service worker (`sw.js`, cache-first)
  yang sempat menyimpan gambar lama dari kunjungan sebelumnya di sesi ini.
  Diperbaiki dengan `navigator.serviceWorker.getRegistrations()`→`unregister()`
  + `caches.keys()`→`caches.delete()` lewat console, lalu reload — situs live
  dikonfirmasi menampilkan artwork yang benar.

### Halaman "Dukung Kami" di dalam app — ganti total redirect Saweria — 8 September 2026 *(`index.html` + `data.js`)*

Permintaan pemilik: ganti halaman Dukung yang sebelumnya cuma mendirect ke
Saweria, jadi halaman sendiri di dalam app (mirip referensi desain yang
dikirim pemilik), menampilkan GoPay, rekening Mandiri, dan rekening BCA. Untuk
saran/komentar pengunjung, disediakan tombol kirim email (bukan chat).

- **Klarifikasi sebelum eksekusi (lewat AskUserQuestion + pesan langsung)**:
  email tujuan saran/komentar = `dataanggi2712@yahoo.co.id` (email yang sama
  dipakai untuk submission deck komunitas sejak v6.19); bentuk halaman =
  **halaman baru di dalam app** (bukan modal/popup), serupa Kartu/Build/Panduan;
  Saweria **diganti total** (bukan ditambah di samping) — hanya GoPay/Mandiri/BCA
  yang tampil. Nomor rekening & nama pemilik akun diberikan langsung oleh pemilik.
- **`data.js`**: `window.DUKUNG` diubah total dari `{url, label, teks}` (link
  Saweria) jadi `{nama, metode:[{jenis,label,nomor}], emailSaran, teks}` — lihat
  format lengkap & contoh di bagian **Dukungan sukarela** di atas.
- **`index.html`**: `'dukung'` ditambahkan ke `PAGES` (hash routing generik yang
  sudah ada otomatis mendukungnya, tidak perlu listener baru) — section baru
  `#dukungPage` + fungsi `renderDukungPage()` menyusun kartu tiap metode
  (ikon via `DUKUNG_ICON`, nomor rekening, tombol salin — memakai ulang pola
  copy-to-clipboard dari tombol `#btnTabel`) dan tombol CTA `mailto:` ke
  `emailSaran`. Tombol header `#btnDukung` & link footer `.foot-dukung` diubah
  dari `target="_blank"` ke `href="#dukung"` (anchor internal statis, tidak lagi
  di-set lewat JS). `renderDukung()` disederhanakan: validasi berdasarkan
  `cfg.metode.length > 0`, bukan cek URL. CSS halaman baru (`.dk-wrap`,
  `.dk-item`, dst.) mengikuti pola halaman Panduan (`.pd-wrap`) & token desain
  yang sudah ada.
- **Bug ditemukan & diperbaiki sebelum deploy**: label metode sempat memakai
  class `"lb"` yang ternyata sudah dipakai global untuk lightbox kartu
  (`.lb{position:fixed;inset:0;z-index:60;...}`) — menyebabkan tiap label metode
  menutupi seluruh layar (ketemu lewat verifikasi Playwright screenshot, bukan
  cuma cek DOM/computed style). Diganti jadi class unik `dklb`.
- **Verifikasi**: `node --check` lolos untuk kedua berkas; diuji penuh secara
  lokal (`python3 -m http.server` + Playwright headless, viewport desktop &
  mobile) — halaman Dukung tampil benar di ID & EN, tombol salin bekerja
  (`navigator.clipboard`), link `mailto:` terbentuk benar, tidak ada error
  konsol JS. Deploy 1 commit ke `main` lewat Chrome (`index.html` + `data.js`).
  Setelah deploy: cek langsung `raw.githubusercontent.com` mengonfirmasi kedua
  berkas live dan benar, lalu ditemukan **Cloudflare edge cache masih
  menyajikan `data.js` versi lama** (`cf-cache-status: HIT`, `Browser Cache
  TTL`/edge TTL 4 jam) meski origin GitHub sudah baru — **Purge Everything**
  dijalankan dari dashboard Cloudflare, dikonfirmasi `cf-cache-status: MISS`
  lalu situs live `mhrdecklab.com/#dukung` diuji end-to-end dan tampil benar.

### Kalimat keterangan halaman Dukung diubah — 8 September 2026 *(hanya `data.js`)*
Permintaan pemilik: ganti kalimat di `DUKUNG.teks.id` (tampil di footer & subjudul
halaman "Dukung Kami") jadi "MHR Deck Lab dibuat dan dirawat sendiri untuk
teman - teman komunitas Marvel Hero Rush, Dukungan sukarela kamu akan dipakai
untuk biaya domain, hosting dan fitur lainnya." Tidak ada perubahan struktur
data atau kode lain. Diverifikasi lokal via Playwright (teks baru tampil benar
di footer & halaman `#dukung`) sebelum deploy 1 commit ke `main` lewat Chrome;
cache Cloudflare di-purge (Purge Everything) dan situs live dikonfirmasi
menampilkan teks baru.

### Tombol share per kartu + halaman statis `cards/<no>.html` untuk preview WhatsApp — 8 September 2026

Permintaan pemilik: tambahkan tombol share di setiap gambar kartu supaya
orang-orang bisa share gambar kartu tersebut ke grup WhatsApp — salah satu
fitur yang paling diminta komunitas. Rencana eksekusi dijelaskan dulu ke
pemilik sebelum mulai (diminta eksplisit), lalu dua keputusan dikonfirmasi
lewat AskUserQuestion: fallback untuk perangkat/browser tanpa dukungan Web
Share API = kirim link halaman kartu via `wa.me` (bukan cuma salin teks),
posisi tombol = ikon kecil di pojok kartu.

- **Pertanyaan susulan pemilik sebelum eksekusi lanjut**: apakah lebih baik
  tiap gambar kartu punya alamat halaman sendiri? Dijelaskan alasan
  teknisnya — crawler preview-link WhatsApp/Telegram membaca tag
  `<meta property="og:...">` STATIS dari HTML mentah tanpa pernah menjalankan
  JavaScript, dan fragment URL (`#...`) tidak pernah dikirim ke server sama
  sekali — jadi deep-link berbasis hash murni di satu `index.html` yang sama
  untuk semua kartu **tidak akan pernah bisa** menghasilkan preview WhatsApp
  yang spesifik per kartu. Dua opsi diajukan (halaman statis pre-generate vs
  Cloudflare Worker dinamis); pemilik memilih **halaman statis** lewat
  AskUserQuestion.
- **`index.html`**: tombol share baru di tiap kartu (grid & list view) — ikon
  Material generik `SHARE_ICON` (bukan logo WhatsApp, karena Web Share API
  bisa membagikan ke aplikasi apa pun), 28×28px di list (`.btn-share`) dan
  24×24px di grid (`.btn-share-grid`, dibungkus bareng badge "×N in deck" di
  wrapper baru `.g-top-right`). Terjemahan baru `cShare` ditambahkan ke dict
  `T`. Fungsi baru `shareCard(no)`: coba **Web Share API** dengan lampiran
  file gambar dulu (`fetch()`→`Blob`→`File`, cek `navigator.canShare`) supaya
  pengguna dapat native share sheet OS — kalau tidak didukung/gagal, jatuh ke
  fallback **`wa.me`** berisi nama kartu + link halaman statis kartu itu.
  Handler klik `#cards` diubah urutannya: cek `data-act="share"` LEBIH DULU
  sebelum `data-zoom` (tombol share grid nested di dalam elemen yang juga
  punya atribut `data-zoom`). Deep-link baru **`#c=<no>`** (pola sama seperti
  `#d=` deck-share) lewat fungsi baru `handleCardLink()` — memakai ulang
  `openLightbox(no)` yang sudah ada.
- **`tools/generate_card_pages.py` (berkas baru)** — generator 288 halaman
  statis dari `cards.js`, dijalankan dengan benar-benar mengeksekusi
  `cards.js` lewat subprocess Node (bukan regex JS→JSON yang sempat dicoba
  dulu dan gagal). Tiap halaman `cards/<no>.html` berisi
  `og:title`/`og:description`/`og:image`/`og:url` sendiri-sendiri + redirect
  otomatis (`meta refresh` + JS) balik ke `index.html#c=<no>`. Skrip yang
  sama sekaligus menulis ulang `sitemap.xml` penuh (289 URL). **Wajib
  dijalankan ulang tiap kali `cards.js` berubah** (kartu baru, rarity
  diperbaiki, dsb) — didokumentasikan di header comment skrip.
- **Kenapa flat `cards/<no>.html`, bukan `cards/<no>/index.html`**: satu-
  satunya jalur deploy yang berfungsi di lingkungan Claude untuk repo ini
  adalah halaman web GitHub "Upload files" (`git push` ditolak dari sandbox),
  dan tool upload otomasinya cuma mengisi `<input type="file">` lewat path
  absolut satu per satu — TIDAK membawa metadata struktur folder seperti
  drag-drop asli sebuah folder. Ditemukan lewat pengujian langsung SEBELUM
  288 file digenerate dalam skema folder-per-kartu, jadi keputusan pindah ke
  flat naming diambil di awal, bukan setelah kerja terbuang.
- **Deploy**: dipecah beberapa batch/commit sesuai izin eksplisit pemilik — 5
  commit terpisah langsung ke `main` (`index.html`+`sitemap.xml`;
  `tools/generate_card_pages.py`; lalu 288 halaman `cards/*.html` dipecah 3
  batch @96 file, di bawah batas aman ~99 file/commit).
- **Verifikasi**: diuji penuh secara lokal dulu (`python3 -m http.server` +
  Playwright headless) sebelum menyentuh production — tombol share tidak
  bertabrakan visual dengan badge lain, klik tombol tidak trigger lightbox,
  `#c=<no>` membuka lightbox kartu yang benar, `node --check` lolos. Setelah
  deploy: fetch cache-busted mengonfirmasi seluruh berkas baru ter-serve
  benar, dan **tes end-to-end** — navigasi langsung ke
  `https://mhrdecklab.com/cards/SP01-002.html` mengonfirmasi redirect
  otomatis berjalan dan lightbox SP01-002 terbuka menampilkan artwork
  Mysterio yang benar (sekaligus konfirmasi independen bahwa perbaikan
  gambar SP01 & fix cache service worker dari sesi-sesi sebelumnya masih
  bertahan). Cache Cloudflare di-purge setelah seluruh commit selesai.
- **Tidak ada perubahan ke `cards.js`, `sw.js`, atau data kartu apa pun** —
  murni fitur UI baru + berkas baru (`cards/`, `tools/generate_card_pages.py`)
  + `sitemap.xml` yang diperbarui. Nomor versi `index.html` tidak dinaikkan
  secara eksplisit di sesi ini (di atas v6.29 tanpa bump baru).

### Perbaikan cache service worker (`CACHE_VERSION` v1→v2) + rarity tambahan SP01 dipangkas sementara — 8 September 2026 *(`sw.js` + `cards.js`)*

Konteks: setelah 69 file gambar SP01 diperbaiki (lihat entri di bawah) dan
cache Cloudflare di-purge, pemilik lapor kartu SP01-002 di situs live MASIH
menampilkan gambar salah. Investigasi menemukan akar masalah sebenarnya:
**`sw.js` (service worker PWA situs) meng-cache gambar dengan strategi
cache-first PERMANEN**, dinamespace pakai konstanta `CACHE_VERSION`. Setiap
browser pengunjung yang pernah membuka situs SEBELUM perbaikan gambar,
terus menyajikan gambar lama dari cache lokalnya sendiri SELAMANYA — sama
sekali tidak terpengaruh purge Cloudflare (lapisan cache yang sama sekali
berbeda dari cache edge Cloudflare yang sudah dikenal sebelumnya).

- **Perbaikan #1**: `CACHE_VERSION` di `sw.js` dinaikkan `'v1'`→`'v2'` —
  membuat service worker versi baru otomatis membuang semua cache lama lewat
  handler `activate` yang sudah ada, lalu mengisi ulang cache gambar dari nol
  dengan file yang sudah benar.
- **Perbaikan #2**: `fetch(req)` di handler gambar `sw.js` diubah jadi
  `fetch(req, {cache:'reload'})` — tanpa ini, proses pengisian ulang cache
  gambar bisa "terkontaminasi ulang" oleh HTTP cache biasa milik browser yang
  masih menyimpan respons lama.
- **Perbaikan #3 (permintaan eksplisit pemilik)**: `ra[]` untuk 30 kartu SP01
  yang punya lebih dari satu rarity (MR/HR/SEC selain rarity dasarnya)
  dipangkas jadi cuma elemen pertama (rarity dasar R/SR/GR/UR saja) di
  `cards.js` — supaya pemilik bisa fokus verifikasi gambar dasar dulu satu
  per satu. **Tidak ada data yang dihapus permanen**, cuma memangkas array
  yang menentukan rarity mana yang ditampilkan/dipilih di UI. Data rarity
  asli lengkap tetap ada di riwayat commit `cards.js` sebelum perubahan ini.
- **Verifikasi**: fetch cache-busted mengonfirmasi `CACHE_VERSION='v2'` dan 0
  kartu SP01 tersisa dengan >1 rarity. Verifikasi visual di UI live (setelah
  `unregister()` semua service worker lama + `caches.delete()` semua cache
  lama + reload dua kali) mengonfirmasi kartu SP01-002 (Mysterio) dan
  SP01-003 (Jean Grey) menampilkan artwork yang benar.
- Committed langsung ke `main` lewat Chrome (2 commit terpisah, `sw.js`
  disentuh dua kali berturut-turut sesi ini).

### Audit ketelitian gambar SP01 (English): 62 file tertukar posisi diperbaiki + 7 gambar hilang diambil ulang — 8 September 2026 *(`images/` + `images/en/`, tidak ada perubahan `cards.js`)*

Permintaan pemilik: cek ulang semua kartu SP01 versi English secara teliti
karena banyak yang tidak sesuai antara keterangan kartu dengan gambarnya,
termasuk kartu dengan rarity lebih dari satu.

- **Temuan**: audit satu-per-satu seluruh 80 kartu karakter SP01 menemukan
  rentang SP01-002 s/d SP01-049 mengalami pergeseran/shift sistematis — file
  gambar berisi konten kartu LAIN (biasanya kartu 1-2 nomor sebelumnya).
  Rentang SP01-050 s/d SP01-080 dikonfirmasi bersih.
- **Hasil**: 47 file sudah benar, 62 file salah tempat diperbaiki lewat
  reorganisasi/rename file lokal (kontennya masih ada di file lain, cuma
  ketuker nama), dan 7 slot yang benar-benar hilang secara lokal (SP01-002
  rarity MR, SP01-019, SP01-020, SP01-021 rarity SEC, SP01-022 rarity SEC,
  SP01-048, SP01-049) diambil ulang langsung dari `marvelherorush.com/en/cards`.
- **Klarifikasi rarity SEC**: terkonfirmasi rarity asli yang sah (bukan
  kesalahan pemahaman `ra[]`) — untuk SP01-021/022 gambar SEC memang hilang
  total dari ekstraksi awal, sudah diambil ulang dari sumber resmi.
- Total **69 file unik** (62 hasil rename + 7 baru) di-commit langsung ke
  `main` lewat Chrome, 2 commit terpisah (`images/en/` dan `images/` root).
- Verifikasi awal (fetch ke origin) sempat terlihat cukup, tapi **ternyata
  belum menyingkap masalah cache service worker** — lihat entri di atas untuk
  perbaikan lanjutannya.

### v6.29 — SP01 disembunyikan dari mode Indonesia (belum ada terjemahan resmi) — 8 September 2026

Permintaan pemilik segera setelah v6.28: karena SP01 baru rilis versi Bahasa
Inggris resmi, dan terjemahan Indonesia di `cards.js` untuk set ini masih
fan-translation buatan sesi Claude (BUKAN resmi tim MHR Indonesia), pemilik
minta seluruh 80 kartu SP01 **disembunyikan dari versi Indonesia** situs
supaya tidak ada risiko salah informasi terjemahan sampai terjemahan resmi
tersedia. SP01 **tetap tampil penuh di versi Inggris** (datanya memang sumber
resmi di sana).

- **Mekanisme**: konstanta baru `const ID_PENDING_SETS = ['SP01'];` + fungsi
  `cardVisible(c)` diperluas — kartu dari seri manapun yang tercantum di
  array ini disembunyikan total kalau `state.lang !== 'en'` (mode ID),
  terlepas dari field `nm_en`. Ini memakai ulang gerbang visibilitas yang
  sama dengan mekanisme lama "sembunyikan di mode EN kalau `nm_en` kosong" —
  cuma dibalik arah bahasanya. **Cara membatalkan begitu terjemahan resmi
  ID tersedia**: cukup hapus `'SP01'` dari array `ID_PENDING_SETS` (satu
  baris), tidak perlu ubah `cards.js` sama sekali.
- Karena `cardVisible()` adalah gerbang tunggal yang sudah dipakai di semua
  tempat (grid utama `filtered()`, dropdown filter seri/rarity/trait,
  hitungan kemampuan kunci, `#hTotal`, kartu terkait di popup), **SP01
  otomatis hilang dari seluruh permukaan situs mode ID** tanpa perlu
  disentuh satu per satu — termasuk `#hTotal` yang dihitung dinamis
  (`DB.filter(cardVisible).length`, dipanggil ulang tiap `applyLang()`).
  Satu tempat yang TIDAK memakai `cardVisible()` sebelumnya ditemukan dan
  diperbaiki sekalian: kotak pencarian cetak proxy (`#pxSearch`, admin-only)
  — ditambah `cardVisible(c) &&` supaya SP01 juga tidak muncul di sana saat
  mode ID.
- **Ditemukan sekalian & diperbaiki**: `<meta name="version" content="...">`
  di `<head>` ternyata masih tertulis `6.27` sejak sesi v6.28 kemarin (luput
  tidak ikut dinaikkan waktu itu, padahal header comment & footer sudah
  benar v6.28) — sekarang disinkronkan ke v6.29 bersama dua tempat lainnya.
- **Tagline & `#hTotal` mode ID dikembalikan** dari 288→**208 kartu** (persis
  sama seperti sebelum SP01 ditambahkan, karena SP01 kini tidak terhitung di
  mode ini) dan teks tagline ID tidak lagi menyebut "· SP01". **Mode EN TIDAK
  berubah** — tetap 272 kartu, tetap menyebut "· SP01" di tagline, karena
  SP01 tetap sepenuhnya tampil di sana.
- **Data `cards.js` TIDAK dihapus/diubah sama sekali** — 80 kartu SP01 dan
  terjemahannya tetap ada persis seperti v6.28, cuma disembunyikan dari
  tampilan mode ID. Ini sengaja: begitu terjemahan resmi tersedia, sesi
  mendatang tinggal (1) ganti field `e`/`nm` dengan teks resmi, (2) hapus
  `'SP01'` dari `ID_PENDING_SETS` — tidak perlu menulis ulang data dari nol.
- **Gambar `images/` root** (duplikat dari `images/en/`, keputusan interim
  v6.28) **TIDAK dihapus** — filenya tetap ada di repo tapi sekarang benar-
  benar tidak pernah diakses (kartu induknya disembunyikan di mode ID yang
  memakai folder itu). Tidak berbahaya dibiarkan begitu saja; boleh diganti
  langsung dengan cetakan ID resmi begitu tersedia (lebih efisien daripada
  dihapus dulu baru diisi ulang).
- **Edge case yang belum ditangani (dicatat, bukan diperbaiki)**: kalau ada
  yang membangun deck berisi kartu SP01 saat mode EN (satu-satunya cara
  menambahkannya ke deck sejak v6.29, karena mode ID tidak bisa mengaksesnya
  sama sekali), lalu berpindah ke mode ID, panel deck (`#deckPanel`) masih
  akan menampilkan kartu SP01 itu apa adanya (nama fan-translation ID-nya)
  karena panel deck memakai `DB.find()` langsung, bukan lewat `filtered()`/
  `cardVisible()`. Risiko rendah (butuh langkah sengaja: tambah di EN, lalu
  pindah ke ID) dan bukan jalur normal pengunjung menemukan kartu ini —
  kalau pemilik ingin ini juga ditutup rapat, perlu sesi terpisah untuk audit
  seluruh pemanggilan `DB.find()` yang merender kartu dari deck tersimpan.
- **Verifikasi**: `node --check` pada blok `<script>` inline (lolos, sebelum
  & sesudah edit). Logika `cardVisible()` baru diuji terpisah lewat Node
  (replikasi persis fungsinya di luar browser): DB 288 kartu → 208 tampil di
  simulasi mode ID (SP01 tidak ada satupun) vs 272 di simulasi mode EN (SP01
  lengkap 80) — hasilnya cocok persis dengan angka tagline yang ditulis
  manual. **BELUM ada tes fungsional Playwright** (klik toggle bahasa di
  browser nyata, cek grid/dropdown/popup benar-benar kosong dari SP01 di
  mode ID) — sama seperti gap yang dicatat di v6.28, disarankan untuk sesi
  berikutnya.
- Sama seperti v6.28, sesi ini dikerjakan **langsung ke `main` lewat Chrome**
  (device tanpa folder klon terhubung) — cuma 1 commit (`index.html` +
  `README.md`, jauh di bawah batas ~99 file jadi tidak perlu dipecah).

### v6.28 — set baru **SP01** ditambahkan (80 kartu karakter) — 8 September 2026
Permintaan pemilik: ekstrak seluruh data & gambar kartu product series **SP01**
yang sudah rilis versi Bahasa Inggris di situs resmi (`marvelherorush.com/en/cards`),
lalu integrasikan ke Deck Lab sebagai seri terbaru. Repo tidak bisa disambungkan
lewat device bridge di sesi ini (pemilik memakai komputer berbeda dari yang
biasa terhubung), jadi seluruh perubahan dilakukan **langsung ke GitHub lewat
browser (Claude in Chrome), commit langsung ke `main`** — bukan lewat GitHub
Desktop pemilik seperti biasa. Sesi ini juga tidak punya akses `git`/API GitHub
terautentikasi dari sandbox cloud-nya (dicoba, ditolak), jadi jalur browser
memang satu-satunya opsi yang tersedia untuk device/sesi ini.

- **Sumber data**: API resmi `server.marvelherorush.com/marvel/card/list?product_id=<SP01>&language=en`
  (bukan scraping HTML) — 152 baris data mentah (100 nomor kartu unik × varian
  rarity), dicocokkan ke 152 gambar kartu resmi (juga dari server resmi,
  ditangkap lewat screenshot browser karena unduhan langsung dari sandbox
  cloud diblokir kebijakan jaringan org).
- **20 dari 100 nomor kartu (SP01-081 s/d SP01-100) adalah kartu "RUSH POINT"** —
  tipe `impact`, tanpa nama/teks efek/level/power sama sekali (penanda cetak
  fisik, bukan kartu karakter yang bisa dipakai deck). **Kartu-kartu ini
  SENGAJA TIDAK dimasukkan ke `cards.js`** (skema database saat ini cuma
  mendukung kartu karakter) — gambarnya juga tidak diproses. Kalau pemilik
  suatu saat ingin menampilkannya juga (mis. sebagai referensi), perlu skema
  baru dulu.
- **80 kartu karakter (SP01-001 s/d SP01-080)** diterjemahkan penuh ke Bahasa
  Indonesia (field `nm`/`e`) mengikuti terminologi yang sudah baku di 208
  kartu lain (istilah zona FIELD/BATTLE/HAND/dst. dipertahankan Inggris, kata
  kerja RETREAT/Prune dipertahankan sebagai kata pinjaman, dll.) — **ini
  terjemahan buatan sesi Claude, BUKAN terjemahan resmi tim MHR Indonesia**,
  jadi kalau tim resmi merilis terjemahan sendiri untuk SP01 nanti, field `e`
  perlu ditinjau ulang/diganti.
- **Kemampuan kunci baru**: SP01 memperkenalkan rarity **`HR`** yang belum
  pernah ada di 208 kartu sebelumnya (asumsi sementara: diurutkan setelah
  `SEC` di array `ra`, belum ada konfirmasi resmi urutan rarity-nya — cek
  ulang kalau pemilik dapat info resmi). Kemampuan **`[BLOCK]`** dan
  **`AIR STRIKE`** (sudah ada presedennya di `SD04-004`/`SD04-005`) dipakai
  lagi dengan definisi identik. **3 kartu** (SP01-021/022/063) punya **2
  gambar rarity `HR` berbeda** (kemungkinan varian serial/parallel print
  berbeda) — cuma 1 yang dipakai per kartu, yang satunya tidak disertakan
  sama sekali (bukan cuma tidak dipakai di `cards.js`, filenya memang tidak
  diupload) — perlu keputusan pemilik kalau kedua varian itu memang perlu
  ditampilkan terpisah.
- **Gambar**: ditempatkan di `images/en/` (asli) **DAN** disalin sama persis
  ke `images/` root (dipakai mode Bahasa Indonesia) — **keputusan sepihak
  sesi ini** karena SP01 belum punya cetakan resmi Bahasa Indonesia sama
  sekali (beda dari SD01–SD04 yang gambar `images/`-nya adalah cetakan ID
  resmi, bukan salinan versi Inggris) — kalau tidak disalin, seluruh 80 kartu
  SP01 akan tampil gambar kosong/rusak di mode ID (`artFile()` tidak pernah
  fallback antar-folder bahasa). **Ganti gambar `images/` root dengan cetakan
  ID resmi begitu tersedia.** Semua gambar sudah ber-watermark SAMPLE resmi
  dari situs sumbernya sendiri (bukan ditambah sesi ini), jadi sudah
  memenuhi syarat izin penggunaan gambar yang tercatat di bagian atas
  dokumen ini.
- **Resolusi gambar tidak seragam** dengan set lain: gambar SP01 ditangkap
  lewat screenshot browser (~568×784px sebelum crop, ±170KB/file) karena
  unduhan langsung URL gambar diblokir, beda dari pipeline resize-450px yang
  dipakai set-set sebelumnya — kualitas visual tetap baik, cuma ukuran file
  lebih besar dari biasanya.
- **Kode seri baru**: `SP01` diberi huruf **`I`** di `SER2L`/`L2SER` (huruf
  `A`–`H` sudah dipakai BP01/PB01/EB01/TB01/SD01–SD04) — dipakai untuk format
  kode link deck & Community Deck.
- Tagline & `#hTotal` diperbarui dari 208→**288 kartu** (mode ID) dan
  192→**272 kartu** (mode EN, SP01 punya `nm_en`/`e_en` penuh jadi semua 80
  kartu ikut terhitung).
- **Verifikasi**: `cards.js` gabungan (288 entri) divalidasi lewat Node —
  parse berhasil, 288 nomor kartu semuanya unik, field wajib (`no`/`nm`/`s`/
  `c`/`l`/`r`/`p`/`ra`) lengkap di semua entri. Blok `<script>` inline
  `index.html` lolos `node --check` setelah seluruh edit (tagline, `SER2L`,
  nomor versi). **BELUM** ada tes fungsional Playwright end-to-end di sesi
  ini (mis. render kartu SP01 di grid, filter per-seri, popup detail) —
  disarankan untuk sesi berikutnya sebagai pengecekan visual tambahan.
- Data mentah, mapping gambar, dan dokumentasi metodologi ekstraksi lengkap
  ada di project doc `2026-09-08-ekstraksi-data-kartu-sp01-inggris.md`.

### Jadwal LGS baru — 7 September 2026 *(hanya `data.js`)*
Toko baru ditambahkan ke Weekly Rush LGS: **Sekte Figure** (Tanjung Pinang),
Jumat 19.00 WIB – Selesai. Kota **Tanjung Pinang** baru pertama kali muncul di
daftar — otomatis dikelompokkan ke grup filter "Luar Jabodetabek" oleh
`wilayahKota()` tanpa perlu ubah kode apa pun (regex kota-nya cuma mengenali
Jakarta/Bekasi/Depok/Tangerang/Bogor sebagai Jabodetabek, sisanya otomatis masuk
grup luar). `LGS_UPDATE` diperbarui ke 7 September 2026. Total sekarang **19
toko · 25 sesi/minggu · 9 kota**. Diverifikasi lewat `node --check` (lolos) +
tes fungsional Playwright (toko & kota baru muncul di render, badge hitung
filter kota jadi "Tanjung Pinang (1)", link peta & label hari benar, total
`window.LGS.length` = 19).

### Revisi kecil Tournaments + insiden cache Cloudflare #2 — 4 September 2026 *(hanya `data.js`, tanpa naik versi kode)*
Tepat setelah v6.26 di-push pemilik:

- Pemilik minta field `penyelenggara` event Multiverse Battle disederhanakan
  dari "AZLN x CARDFUN x Marvel Hero Rush Indonesia" jadi cukup **"Marvel
  Hero Rush Indonesia"** — diubah langsung di `data.js`.
- Pemilik lapor menu Tournaments kosong ("belum muncul konten") di situs
  live. Diagnosis: `index.html` sudah benar v6.26 (menu Tournaments muncul),
  tapi `data.js` di edge Cloudflare masih versi lama (Edge TTL 4 jam) —
  fetch dengan cache-buster ke URL yang sama membuktikan datanya sudah benar
  di origin. Ini insiden cache Cloudflare basi **kedua** dengan pola persis
  sama seperti kejadian Arnando Garage (lihat entri "Tambahan jadwal — 4
  September 2026" di bawah) — bukan bug kode, bukan berarti push gagal.
  **Diperbaiki** dengan purge cache Cloudflare manual (teknik yang sama,
  lewat browser bawaan Claude dengan izin eksplisit pemilik) untuk `/`,
  `/index.html`, `/data.js`, `/cards.js`, `/manifest.json` — dikonfirmasi
  fixed lewat tes langsung di situs live (menu Tournaments menampilkan 1
  event, 4 deck, badge hitung "4", semua benar).

### Tambahan jadwal — 4 September 2026 *(hanya `data.js`)*
- **Arnando Garage** (Bali) masuk daftar — Minggu 18.00 WITA – Selesai. Ini toko
  LGS **pertama di luar zona WIB** yang terdaftar, jadi field `tz:'WITA'`
  dipakai untuk toko ini (field ini sudah ada sejak awal di skema `LGS`, tinggal
  dipakai — tidak perlu perubahan kode)
- Total kini **18 toko · 24 sesi per minggu · 8 kota**
- Kota baru (**Bali**) otomatis masuk grup **Luar Jabodetabek** di dropdown filter
  (tidak perlu ubah `index.html` — `wilayahKota()` sudah menangani kota di luar
  Jabodetabek secara default sejak v6.16, cukup nama kotanya belum terdaftar di
  grup Jabodetabek)
- `index.html` **tidak berubah** (tetap v6.25) — cukup unggah ulang `data.js`

### v6.27 — analisis "Kartu paling sering dipakai" di halaman Tournaments — 4 September 2026
Permintaan pemilik: tampilkan analisis persentase kartu apa saja yang paling
sering/banyak dipakai dari deck-deck Top turnamen, ditampilkan langsung di
bagian turnamen terkait.

- **Dihitung otomatis, BUKAN data yang ditulis manual.** Fungsi baru
  `tourneyCardUsage(ev)` menghitung ulang setiap kali `renderTourney()` jalan:
  untuk tiap event, semua deck di `ev.top` di-decode lewat `decodeDeck()` yang
  sama (tidak ada parser baru), lalu dihitung `deckCount` (berapa deck yang
  memakai kartu itu) dan `copies` (total salinan dijumlah semua deck). Karena
  ini turunan murni dari `event.top[].cd` yang sudah ada, **pemilik tidak
  perlu menulis apa pun tambahan** ke `data.js` — kalau suatu saat menambah
  atau mengurangi deck Top di satu event, angka analisisnya otomatis ikut
  berubah di kunjungan berikutnya, tidak perlu dihitung ulang manual.
- **Tampilan**: kartu panel baru (`.tny-analysis`) muncul di bawah grid deck
  tiap event, judul "📊 Kartu paling sering dipakai", berisi sampai 10 baris
  teratas — tiap baris: peringkat, thumbnail kecil kartu, nama kartu, bar
  persentase (warna sesuai warna kartu), dan teks "X/Y deck (Z%) · N salinan".
  Diurutkan: paling banyak deck memakainya dulu, lalu paling banyak salinan,
  lalu abjad. Kalau suatu event cuma punya kurang dari 2 deck valid, panel ini
  otomatis disembunyikan (persentase dari 1 deck tidak bermakna).
- **Untuk turnamen Multiverse Battle** (4 deck Top 4): 5 kartu teratas
  sama-sama dipakai di 3 dari 4 deck (75%) — 「Thunder Speed」Thor,
  「Covert Ops」Black Widow, 「Antimatter」Iron Man, 「Top Agent」Black Widow,
  「Disintegration Ray」Vision — tidak ada satu pun kartu yang dipakai di
  keempat deck sekaligus (0% pada 4/4), mencerminkan variasi warna deck Top 4
  yang cukup beragam (Merah-Hijau, Kuning-Biru, Merah-Biru).
- Fallback gambar khusus `tnyUsageImgFallback()` ditambahkan (beda dari
  `metaImgFallback()` yang ada) karena elemen pengganti saat gambar gagal
  dimuat bukan flex-item di dalam `.meta-strip`, jadi butuh ukuran tetap
  sendiri (32×32px, kelas `.tny-usage-thumb`).
- i18n baru: `tourneyUsageHead`/`tourneyUsageSub`/`tourneyUsageDeck`/
  `tourneyUsageCopy` di kamus `T` (ID & EN, walau halaman Tournaments sendiri
  tetap selalu disembunyikan di mode EN — ditambahkan untuk konsistensi
  dengan pola i18n yang sudah ada di seluruh kamus).
- **Verifikasi**: `node --check` pada blok `<script>` inline (lolos) + tes
  fungsional Playwright (render panel, 10 baris, persentase & jumlah salinan
  dicocokkan manual lewat perhitungan Python independen — hasilnya sama
  persis, nol console error asli).
- **Perbaikan tampilan (masih di v6.27, sebelum sempat di-push)**: pemilik
  lapor lewat screenshot — teks keterangan di sisi kanan tiap baris ("X/Y deck
  (Z%) · N salinan") tumpah keluar dari border panel. Penyebabnya:
  `.tny-usage-meta` diberi lebar tetap 98px + `white-space:nowrap` tanpa
  `overflow:hidden`, padahal teks aslinya butuh sampai ±164px — jadi teks
  digambar melewati batas kotaknya sendiri (dibuktikan lewat pengukuran
  `getBoundingClientRect()`/`scrollWidth` langsung di DOM, bukan sekadar
  tebakan dari CSS). **Diperbaiki**: lebar tetap pada `.tny-usage-meta`
  dibuang (menyesuaikan isi), bar-persentase dan teks keterangan dibungkus
  satu grup baru `.tny-usage-right` supaya keduanya pindah baris bersamaan
  kalau ruang sempit, `.tny-usage-row` diberi `flex-wrap:wrap`, dan di layar
  ≤640px (HP) `.tny-usage-right` otomatis turun ke barisnya sendiri. Diuji
  ulang dengan Playwright di 5 lebar layar (1502/1280/768/414/375px) — tidak
  ada lagi teks yang melewati tepi panel di lebar manapun.

### v6.26 — menu baru Tournaments + Deck Komunitas berganti nama jadi Community Deck — 4 September 2026
Dua permintaan pemilik sekaligus:

1. **Rename menu "Deck Komunitas" → "Community Deck"** — label tab navigasi,
   judul halaman (`<h2>`), dan teks kotak submission diganti ke nama baru,
   dipakai identik di ID maupun EN (pola yang sama dengan branding **Hero
   Base** — nama tetap Inggris di kedua bahasa, bukan diterjemahkan berbeda).
   Variabel data `DECK_KOMUNITAS` di `data.js`/`index.html`, komentar kode,
   dan panel admin (Bahasa Indonesia, `?admin=1` saja) **sengaja tidak
   disentuh** — itu detail teknis internal, bukan nama yang tampil ke
   pengunjung, dan mengubahnya menambah risiko tanpa manfaat tampilan.

2. **Menu baru "Tournaments"** — halaman baru yang menampilkan deck-deck dari
   babak Top-N turnamen **resmi** Marvel Hero Rush (beda dengan Community
   Deck yang isinya deck buatan komunitas biasa). Tab baru ditaruh di antara
   Community Deck dan Hero Base di navigasi.
   - **Sumber data**: `window.TOURNAMENTS` array baru di `data.js` (pola
     persis sama dengan `DECK_KOMUNITAS`/`LGS` — dikelola manual oleh pemilik
     lewat editor GitHub, bukan lewat submission publik). Satu event turnamen
     berisi `nama`/`tanggal`/`lokasi`/`penyelenggara`/`sumber` (link post
     resmi) + daftar `top[]`, tiap deck di dalamnya punya `pk` (label
     peringkat, mis. "Juara 1"/"Semifinalis" — teks bebas), `nm`/`cr`/`ds`,
     dan `cd` (kode deck — format **persis sama** dengan tombol "Salin link
     deck" yang sudah dipakai Community Deck, jadi dipakai ulang
     `encodeDeck()`/`decodeDeck()` yang sama, tidak ada parser baru).
   - **Tampilan**: memakai ulang gaya kartu `.meta-*` (Community Deck) supaya
     visual konsisten se-situs — cuma menambah pembungkus per-event (nama
     turnamen, tanggal, lokasi, penyelenggara, link sumber) dan lencana kecil
     peringkat (`.tny-rank`) di tiap kartu deck. Tombol "Muat ke Deck
     Builder" dan "Lihat visual" bekerja sama persis dengan Community Deck
     (deck aktif yang sedang disusun pengunjung tidak pernah tertimpa).
   - **Dwibahasa**: halaman ini **selalu disembunyikan di mode EN** (tidak
     ada pengecualian admin seperti Community Deck), karena isinya konten
     komunitas Indonesia sepenuhnya (nama deck, label peringkat) dan tidak
     ada panel admin/submission di halaman ini yang perlu tetap bisa dibuka
     saat bahasanya Inggris — pola yang sama dengan Hero Base.
   - **Isi pertama**: turnamen **Multiverse Battle** (AZLN x CARDFUN x Marvel
     Hero Rush Indonesia, Gramedia Matraman, 30 Agustus 2026) dengan 4 deck
     Top 4 — Juara 1 (Merah-Hijau), Juara 2 (Kuning-Biru), dan dua Semifinalis
     (Merah-Biru, Merah-Hijau). Decklist ditranskripsi dari postingan
     Instagram resmi `@marvelherorush.id`, setiap kartu dicocokkan satu-per-
     satu ke `cards.js` (nama, kode cetak, level, rarity, power) — bukan
     tebakan OCR — dan tiap deck diverifikasi tepat 50 kartu tanpa pelanggaran
     maks-3-salinan. Detail metodologi lengkap + tabel per-kartu ada di
     project doc `2026-09-04-analisis-top4-gramedia-matraman-30-agustus-2026.md`
     (bukan bagian repo situs, cuma catatan riset). Dua nama kartu
     (`[MK44-The Brawler] Hulk Buster`, `[Freedom Watch/Watcher] New Captain
     America`) punya dua cetakan berstat identik di database — cetakan
     persisnya tidak bisa dipastikan dari foto sumber, dipilih salah satu
     yang stat-nya sama persis (tidak memengaruhi cara main deck).
   - **Verifikasi**: diuji headless (Playwright Chromium, harness yang sama
     dipakai sesi-sesi sebelumnya) — 4 kartu deck tampil dengan lencana
     peringkat & total 50 kartu benar, tombol "Muat ke Deck Builder" dan
     "Lihat visual" bekerja dan menampilkan isi deck yang cocok persis dengan
     decklist sumber, tab Tournaments+Community Deck+Hero Base sama-sama
     tersembunyi di mode EN, halaman Community Deck yang sudah ada (18 deck)
     tidak terpengaruh. Console bersih dari error JS (404 gambar kartu di
     lingkungan uji lokal itu wajar — folder `images/` tidak ikut diuji,
     bukan indikasi bug).

### v6.25 — Panduan Bermain diperkaya dari studi lengkap Comprehensive Rules 1.03 — 3 September 2026
Permintaan pemilik: pelajari dan simpan Comprehensive Rules 1.03 secara menyeluruh
(bukan cuma § 103 seperti v6.24) sebagai acuan proyek ke depan, lalu cek apakah ada
konten Panduan Bermain yang bisa ditambah/diperbarui supaya pemain baru maupun lama
bisa memahami Marvel Hero Rush lebih dalam. Seluruh 15 halaman dokumen dibaca
section-by-section langsung dari Google Docs (bukan cuma dari catatan lama 26
Agustus) — catatan lengkapnya disimpan sebagai project doc terpisah
(`rulebook-1.03-lengkap.md`) supaya sesi mendatang tidak perlu mengulang.

**Enam penambahan/perbaikan diterapkan ke halaman Panduan Bermain (ID & EN),
semuanya melengkapi/memperjelas, tidak ada yang bertentangan dengan konten yang
sudah ada:**
1. **Klarifikasi mulligan** (§ Yang Perlu Disiapkan) — kalimat lama ("taruh kartu
   yang ditukar ke bawah deck") berpotensi dibaca sebagai mulligan sebagian
   (pilih-pilih kartu). Rulebook 1.03 (303.1.e) menegaskan ini **all-or-nothing**:
   seluruh 6 kartu tangan awal ditaruh ke bawah deck, bukan sebagian. Kalimat
   diperjelas ("seluruh 6 kartu di tangan ... bukan pilih-pilih sebagian").
2. **Efek "boleh" = opsional** (§ Jenis Efek) — ditambahkan penjelasan: kalau teks
   efek Trigger mengandung kata "boleh" setelah kalimat kapan efek aktif, efek itu
   opsional (304.1.a — istilah rulebook: "[May]"), bukan wajib otomatis.
3. **Retreat otomatis saat power 0** (§ Istilah Penting) — entri baru: kartu yang
   power-nya turun jadi 0 atau kurang akibat efek langsung di-retreat otomatis,
   tanpa perlu bertarung (301.16.a.1, 301.16.b).
4. **Transparansi jumlah kartu Deck** (§ Area Permainan, entri "Deck") — ditambah:
   jumlah kartu di Deck manapun (sendiri/lawan) boleh dikonfirmasi kapan saja
   (302.11.d) — relevan langsung dengan kondisi menang #2 (v6.24) karena pemain
   bisa memantau seberapa dekat lawan dengan kondisi deck habis. Kalimat lama di
   entri ini ("kalau habis saat menarik, Anda kalah") juga disamakan dengan
   kalimat state-based v6.24.
5. **Kesempatan menyerang hilang kalau dilewati** (§ Battle Phase) — ditambahkan:
   begitu urutan serang bergeser ke slot berikutnya (FRONT→WING→WING→BACK),
   kesempatan menyerang karakter yang dilewati hilang untuk giliran itu, tidak
   bisa kembali lagi belakangan (303.2.a.4.7–4.10).
6. **Serangan yang sudah dideklarasikan terkunci** (§ Battle Phase) — ditambahkan
   satu kalimat: begitu serangan dideklarasikan, prosesnya terkunci sampai selesai
   (303.2.a.4.5).

**Dua temuan LAIN yang SENGAJA belum diterapkan** — dicatat sebagai pertanyaan
terbuka di `rulebook-1.03-lengkap.md` § "Pertanyaan terbuka", menunggu konfirmasi
pemilik karena berpotensi bersinggungan dengan istilah/poster resmi yang sudah
mapan di Deck Lab:
- **BBM (BATTLE↔BASE move)** — rulebook 1.03 ternyata cuma mencantumkan
  "Battle-Zone Movement" (301.23, reposisi ANTAR slot BATTLE saja) sebagai aksi
  resmi Action Phase, TIDAK ada "Base Movement" (301.24, BATTLE↔BASE) sebagai aksi
  tersendiri — padahal istilah "BBM" yang dipakai Deck Lab justru cocok dengan
  301.24. Karena BBM adalah istilah komunitas/observasi meja langsung (bukan dari
  rulebook terjemahan tidak resmi ini), tidak diubah sepihak.
- **Struktur giliran 6 vs 7 fase** — rulebook menempatkan "Adjustment" sebagai
  step di dalam Battle Phase, bukan fase tersendiri seperti di halaman Deck Lab
  saat ini (7 fase). Kemungkinan besar cuma beda cara penyajian (bukan beda
  mekanik), jadi tidak diubah tanpa konfirmasi poster resmi CARDFUN.

### v6.24 — kondisi menang dikoreksi jadi state-based + ditambah kondisi #3 (efek kartu) — 3 September 2026
Permintaan pemilik: baca ulang langsung § **103. Winning the Game** di
**Comprehensive Rules 1.03** (Google Docs yang dibuka pemilik di browser Claude) untuk
verifikasi kalimat "Cara Menang" yang baru direvisi di v6.23. Teks rulebook persis:

> 103.1. If a player satisfies any one of the following conditions, that player wins
> the game and the game ends immediately.
> 103.1.a. There are 9 Rush Point Cards in the player's Timeline.
> 103.1.b. The opposing player's main deck has 0 cards.
> 103.1.c. As the result of resolving a card effect, a player is declared the winner
> of the game.

**Dua temuan dari pembacaan langsung ini:**
1. **103.1.b bersifat state-based (dicek terus-menerus), BUKAN dipicu oleh aksi
   menarik kartu.** Kalimat v6.23 ("saat lawan **mengambil kartu** dan ternyata
   deck-nya sudah habis") menyiratkan pemicunya adalah aksi menariknya — padahal
   rulebook cuma bilang "deck lawan punya 0 kartu", tanpa syarat harus ada usaha
   menarik. Begitu deck lawan mencapai 0 kartu — baik karena kartu terakhirnya baru
   ditarik, ATAU dikosongkan lewat efek kartu tanpa proses menarik sama sekali —
   game langsung berakhir saat itu juga.
2. **103.1.c adalah kondisi menang ketiga yang belum pernah tercatat** di README
   atau halaman Cara Menang sebelumnya: seorang pemain bisa dinyatakan menang
   langsung sebagai efek dari sebuah kartu.

Dikonfirmasi ke pemilik lewat pertanyaan eksplisit sebelum diterapkan (bukan
rulebook 1.03 langsung dipakai mentah-mentah, mengingat konvensi proyek: poster
resmi CARDFUN > rulebook 1.03 kalau bertentangan) — pemilik memilih memakai framing
state-based sesuai rulebook, dan menambahkan kondisi #3 ke tampilan publik.

**Perubahan (ID & EN, `index.html` § `pd-menang`, sekarang "tiga cara menang"):**
- ID poin 2: → "Deck utama lawan habis (0 kartu tersisa) — begitu kondisi ini
  terjadi, apa pun penyebabnya (kartu terakhir ditarik, atau deck dikosongkan lewat
  efek kartu), lawan langsung dinyatakan kalah saat itu juga."
- ID poin 3 (baru): "Efek sebuah kartu langsung menyatakan seorang pemain sebagai
  pemenang."
- EN setara untuk kedua poin.

Juga diperbarui: bagian "Aturan resmi Marvel Hero Rush" § Konstruksi deck di README
ini (baris syarat menang, sekarang mencantumkan ketiga kondisi + rujukan sumber),
dan tabel "Riwayat pembaruan aturan" di bagian bawah README.

### v6.23 — klarifikasi teks aturan: kondisi menang saat deck lawan habis — 3 September 2026
Permintaan pemilik: di halaman Panduan Bermain § "Cara Menang", poin nomor 2 (deck
utama lawan habis) sebelumnya cuma berbunyi "(tidak bisa menarik kartu lagi saat
harus menarik)" — tidak eksplisit menyebut bahwa itu berarti **lawan langsung
dinyatakan kalah saat itu juga**. Bukan perubahan aturan, cuma memperjelas kalimat
supaya tidak ambigu buat pembaca baru.

**Perubahan (ID & EN, `index.html` § `pd-menang`):**
- ID: "Deck utama lawan habis (tidak bisa menarik kartu lagi saat harus menarik)."
  → "Deck utama lawan habis — saat lawan mengambil kartu dan ternyata deck-nya
  sudah habis/tidak ada kartu tersisa sama sekali, ia langsung dinyatakan kalah."
  (kalimat direvisi sekali lagi atas masukan pemilik supaya urutannya pas: yang
  memicu kekalahan adalah momen lawan mengambil kartu dan mendapati deck-nya
  kosong, bukan cuma "diharuskan menarik".)
- EN: setara, "Your opponent's main deck runs out (they can't draw when required
  to)." → "...when your opponent draws a card and their deck turns out to have no
  cards left at all, they are immediately declared the loser."

**Sekalian dikoreksi** di bagian "Aturan resmi Marvel Hero Rush" § Konstruksi deck
di README ini: baris syarat menang tertulis "9 kartu Rush Point berhasil ditaruh di
TIMELINE **lawan**" — ini typo, seharusnya TIMELINE **sendiri** (Rush Point didapat
ke timeline milik pemain yang menyerang, bukan timeline lawan; teks Panduan Bermain
sendiri sudah benar dari awal, cuma ringkasan di README yang salah ketik). Dicatat
juga di tabel "Riwayat pembaruan aturan" di bagian bawah README.

### v6.22 — perbaikan bug: default bahasa mobile masuk EN, seharusnya ID — 3 September 2026
Laporan lapangan dari pemilik: beberapa pengunjung yang mengakses
`mhrdecklab.com` lewat mobile device malah masuk ke versi **EN** duluan,
padahal versi EN cuma dimaksudkan sebagai alternatif opsional untuk saat
ini — semua pengunjung, apa pun bahasa/region perangkatnya, seharusnya
default masuk ke versi **ID**.

**Penyebab:** fungsi `tentukanBahasa()` (dieksekusi sekali saat halaman
dimuat) punya tiga tingkat penentuan bahasa: (1) parameter URL `?lang=`,
(2) preferensi yang pernah disimpan pengguna di perangkat itu, (3) — ini
biang masalahnya — kalau dua di atas tidak ada, situs mendeteksi bahasa
browser (`navigator.language`) dan otomatis menampilkan EN kalau bahasa
perangkat bukan Indonesia. Banyak HP dengan region/bahasa sistem bukan
"Indonesia" (walau penggunanya orang Indonesia) jadi otomatis kena EN di
kunjungan pertama.

**Perbaikan:** langkah deteksi bahasa browser (poin 3 di atas) dihapus
total. Sekarang kalau tidak ada `?lang=` di URL dan belum ada preferensi
tersimpan di perangkat, situs **selalu** default ke ID — tidak peduli
bahasa/region browser atau perangkat. Dua jalur lain tetap dipertahankan
apa adanya:
- Link berbagi eksplisit `?lang=en` (untuk komunitas berbahasa Inggris di
  Singapura, Malaysia, Thailand dll) tetap berfungsi seperti biasa.
- Kalau pengguna sendiri pernah memilih EN di perangkatnya sebelumnya,
  pilihan itu tetap diingat (tidak dipaksa balik ke ID).

Perubahan hanya di satu fungsi (`tentukanBahasa()`), tidak menyentuh logika
render/terjemahan lain yang sudah bergantung pada `state.lang`.

### v6.21 — infrastruktur Cloudflare + SEO — 3 September 2026
Lanjutan permintaan eksplisit pemilik ("infrastruktur cloudflare" + "SEO").

**Cloudflare — Cache Rules (selesai, aktif):** aset statis (`/images/*`, `cards.js`,
`data.js`) sekarang dicache di edge Cloudflare dengan Edge TTL 4 jam (dipilih
konservatif, bukan lebih lama, karena berkas-berkas ini kadang ditimpa langsung
oleh pemilik tanpa parameter cache-busting). Dikonfirmasi live lewat dashboard
(Caching → Cache Rules → 1 active).

**Cloudflare — Auto Minify + Brotli (tidak perlu tindakan, sudah dicek langsung
lewat API):**
- **Brotli**: dicek lewat `zones/settings/brotli` — nilainya sudah `"on"` secara
  default, tidak ada yang perlu diaktifkan.
- **Auto Minify**: toggle-nya sudah hilang dari dashboard Speed → Optimization
  (halaman itu sekarang cuma menampilkan Speed Brain, Cloudflare Fonts, Early
  Hints, Rocket Loader, dll — tidak ada Auto Minify sama sekali). Dicoba langsung
  lewat API `PATCH zones/settings/minify` untuk memastikan: request-nya sukses
  (`200 success:true`) tapi nilainya **tidak benar-benar berubah** (`modified_on`
  tetap `null`, tetap `{css:off,html:off,js:off}`) — jadi API-nya juga sudah
  dinonaktifkan diam-diam. Sejalan dengan pengumuman resmi Cloudflare yang
  men-deprecate Auto Minify (Agustus 2024, komunitas Cloudflare) tanpa pengganti
  langsung. Kesimpulan: fitur ini memang sudah tidak bisa dikonfigurasi lagi,
  bukan kesalahan konfigurasi — tidak perlu dicoba lagi ke depannya.

**Cloudflare — Bot Fight Mode (tidak tersedia lagi untuk zone ini, dicek langsung
lewat API):** kartu pengaturannya di Security → Settings tidak pernah selesai
render di dashboard (lazy-load kosong terus). Dicek langsung lewat API
`GET zones/settings/bot_fight_mode` → error `"Undefined zone setting:
bot_fight_mode"` (code 1003) — settingan ini memang sudah tidak ada lagi di
skema zone Cloudflare untuk akun ini. Sama seperti Auto Minify, ini bukan
sesuatu yang bisa/perlu diperbaiki lagi lewat cara lama.

**Cloudflare — MX/SPF/DKIM/DMARC (belum dikerjakan, perlu keputusan pemilik):**
dicek lewat DNS records — domain ini saat ini **tidak punya email sama sekali**
(tidak ada MX record). Menambahkan SPF/DMARC tanpa penyedia email yang jelas
tidak ada gunanya. Kalau ke depannya pemilik ingin pakai email @mhrdecklab.com
(lewat Google Workspace, Zoho, dll), kabari dulu penyedianya baru catatan DNS-nya
bisa disiapkan.

**SEO — structured data, sitemap, robots.txt (selesai):**
- JSON-LD `WebApplication` ditambahkan di `<head>` `index.html` (nama, deskripsi,
  kategori, bahasa `id`, gratis, dengan penegasan "fan-made, tidak berafiliasi
  resmi" supaya tidak menyesatkan soal status resmi)
- `sitemap.xml` dan `robots.txt` baru dibuat di root repo (situs cuma satu
  halaman, jadi sitemap-nya cuma berisi `https://mhrdecklab.com/`)

**SEO — Google Search Console (selesai — ⚠️ butuh satu langkah manual dari
pemilik, lihat catatan penting di bawah):**
- `mhrdecklab.com` didaftarkan sebagai Domain property di akun
  Google milik pemilik (akun yang sama dipakai untuk Cloudflare)
- Diverifikasi lewat DNS TXT record (`google-site-verification=...`) yang
  ditambahkan langsung ke DNS Cloudflare — **status: Ownership verified** ✅.
  Sengaja pakai cara TXT record manual, BUKAN opsi "authorize Google to access
  your DNS account on Cloudflare.com" yang ditawarkan Search Console (itu
  memberi akses API penuh ke akun Cloudflare, di luar izin yang diminta)
- Percobaan submit `sitemap.xml` ke Search Console sempat gagal ("Invalid
  sitemap address") karena `git push`-nya belum dilakukan pemilik saat itu.
  **Update: sudah dikonfirmasi beres.** Pemilik sudah `git push`, v6.21
  (termasuk `sitemap.xml` dan `robots.txt`) sudah terkonfirmasi live di
  `mhrdecklab.com` (dicek langsung lewat fetch tanpa cache). Sempat ada
  `sitemap.xml` masih 404 walau sudah live di origin — ternyata Cloudflare
  edge cache masih menyimpan respons 404 lama; sudah diperbaiki dengan purge
  cache lewat API (`POST zones/{zone}/purge_cache`) untuk `sitemap.xml` dan
  `robots.txt`, dan dikonfirmasi 200 + isi XML benar sesudahnya. Submit ulang
  manual ke Search Console masih gagal ("Invalid sitemap address") walau file
  sudah terbukti live — kemungkinan cache/negative-result di sisi Google,
  di luar kendali sesi ini. Tidak fatal: `robots.txt` sudah merujuk ke
  sitemap, jadi Google akan menemukannya sendiri lewat crawling normal;
  boleh dicoba submit manual lagi beberapa hari ke depan kalau masih mau.

### v6.20 — branding Hero Base + perbaikan performa (CLS/INP/render kartu) — 3 September 2026
Permintaan eksplisit pemilik: terapkan nama branding yang sudah dikonfirmasi
sebelumnya, dan kerjakan tiga item performa yang sempat ditunda dari laporan
Cloudflare Agustus (`analitik-agustus-2026.md`).

- **Branding "Hero Base"** diterapkan ke judul tab navigasi & judul halaman (H2)
  Weekly Rush LGS — cuma nama/label halaman, teks isi (body paragraf) sengaja TIDAK
  diubah sesuai instruksi eksplisit pemilik ("cuma nama halaman, teks isi tetap apa
  adanya")
- **Fix CLS `#deckList`** (penyumbang CLS terbesar yang tersisa, sengaja ditunda dari
  v6.17): placeholder statis "Deck masih kosong" sekarang diberi `visibility:hidden`
  sejak HTML awal (ruang tetap dipesan, sama polanya dengan fix `#btnDukung`/
  `#footDukung` di v6.17), dan `renderDeck()` cuma menampakkannya (`visibility:visible`)
  di render PERTAMA kali halaman dibuka (flag `renderPertamaDeckList`) — render
  berikutnya (tiap kartu ditambah/dikurangi, yang jalan hampir di setiap edit) TIDAK
  dibalut teknik ini lagi supaya tetap terasa instan, sesuai opsi (b) yang sudah
  dianalisis sebelumnya di `analitik-agustus-2026.md`. Diverifikasi Playwright untuk
  kasus deck kosong (pengunjung baru) maupun deck tersimpan di localStorage
  (pengunjung lama, kasus yang sebenarnya memicu pergeseran) — keduanya tampil benar,
  nol error console
- **Fix INP `#navTabs>button` (424ms) dan `#metaGrid` tombol "muat deck" (360ms)**:
  `requestAnimationFrame` (dipakai sejak v6.4, terbukti tidak cukup menurunkan angka
  di laporan Agustus) diganti `setTimeout(fn, 0)` — rAF berjalan TEPAT sebelum browser
  mengecat, jadi kalau isi callback-nya berat ia tetap menahan cat yang sama; `setTimeout(0)`
  memberi browser kesempatan nyata mengecat dulu sebelum kerja berat (render halaman/
  deck) jalan di giliran berikutnya. Ditambah: highlight tab aktif (`aria-current`)
  sekarang dipindah SEGERA saat diklik (sebelum kerja berat ditunda), jadi ada umpan
  balik visual instan
- **Mitigasi Safari iOS lebih lambat dari Chrome Mobile (±68% gap, `decoding="async"`
  di v6.4 terbukti tidak cukup)**: root cause paling mungkin yang ditemukan — `renderCards()`
  sebelumnya membangun sampai 208 elemen kartu sekaligus lewat satu `innerHTML`, satu
  "long task" yang menahan thread utama (WebKit/Safari dikenal lebih berat untuk reflow
  besar dibanding Chromium). Sekarang dicicil: 24 kartu pertama (cukup mengisi 2 layar
  HP) digambar segera, sisanya per 40 kartu lewat `requestAnimationFrame` supaya browser
  sempat bernapas di antara batch — dilindungi token render supaya render lama otomatis
  berhenti kalau filter diganti sebelum selesai. **Belum dikerjakan**: ukuran file
  gambar kartu asli (±80-90KB, didekode penuh walau ditampilkan sebagai thumbnail
  78×109px di tampilan daftar) — butuh pipeline resize terpisah untuk ~250 gambar
  kartu, ditunda ke sesi lain karena risikonya lebih besar dan efeknya baru bisa
  dikonfirmasi dari laporan Cloudflare berikutnya, bukan dari tes di sesi ini (tidak
  ada mesin render Safari asli yang bisa dipakai untuk verifikasi langsung)
- Diverifikasi menyeluruh lewat Playwright (server tes lokal + viewport mobile
  390×844): sintaks JS bersih (`node --check`), branding "Hero Base" tampil di tab
  nav & H2, `#deckList` ter-reveal dengan benar untuk deck kosong maupun deck terisi
  (3 baris kartu, localStorage), render 208→192 kartu (mode EN) tuntas dalam ~1 detik
  lewat batching, klik tab memperbarui `aria-current` seketika — nol error JavaScript
  halaman, console error yang muncul cuma 404 aset gambar yang memang sengaja tidak
  ikut disalin ke server tes

### DNSSEC + proxy Cloudflare (CDN/DDoS) diaktifkan — 2 September 2026 *(pengaturan Cloudflare, tidak ada perubahan kode)*
Permintaan eksplisit pemilik setelah pengecekan ulang menyeluruh (lihat entri di
bawah) menemukan dua item opsional ini belum aktif.

- **DNSSEC** diaktifkan lewat `Domain Registration → Settings` — status "Pending",
  aktif penuh dalam ±24 jam (Cloudflare otomatis pasang DS record karena registrar
  & DNS-nya sama-sama Cloudflare, tidak ada langkah manual tambahan)
- **Proxy Cloudflare** (awan oranye) diaktifkan untuk **kelima** DNS record (4× A +
  1× CNAME `www`) — sebelumnya semua "DNS only". Cek mode SSL/TLS zone dulu sebelum
  mengaktifkan: ternyata **sudah "Full"** (bukan "Flexible"), jadi aman diaktifkan
  langsung tanpa risiko redirect loop
- **Diverifikasi langsung setelah aktivasi**: `https://mhrdecklab.com`,
  `http://mhrdecklab.com` (redirect ke https tetap jalan), dan
  `https://www.mhrdecklab.com` semuanya memuat situs dengan benar, header response
  sekarang menunjukkan `server: cloudflare` + `cf-ray` (traffic resmi lewat edge
  Cloudflare Singapura), nol error console
- Efeknya buat pengunjung: proteksi DDoS otomatis di level edge Cloudflare, caching
  tambahan (berpotensi mempercepat loading terutama untuk pengunjung Indonesia),
  alamat IP asli GitHub Pages jadi tersembunyi dari publik. Pola cache-busting
  `?v=angka` yang situs ini pakai untuk update tetap berfungsi normal lewat proxy
- Tidak ada perubahan `index.html`/kode — murni pengaturan akun Cloudflare

### Pengecekan ulang menyeluruh Cloudflare + GitHub Pages — 2 September 2026 *(cuma komentar dokumentasi di `index.html`, tidak ada perubahan fungsi)*
Diminta pemilik ("cek ulang lagi semua setting... agar semua fitur berjalan dengan
baik dan bisa optimize") sesaat setelah domain live. Seluruh konfigurasi diperiksa
ulang satu per satu langsung di dashboard:

- **DNS Cloudflare**: dikonfirmasi 5/5 record benar — 4× A (`108`/`109`/`110`/
  `111.153`) + 1× CNAME `www`, semuanya masih "DNS only" sesuai rencana
- **GitHub Pages**: custom domain `mhrdecklab.com`, "DNS check successful", "Enforce
  HTTPS" tercentang — situs terkonfirmasi live
- **Redirect URL lama** — dites langsung: `https://data2712-code.github.io/mhr-lab-x7k2m9/`
  ternyata **otomatis redirect (301)** ke `https://mhrdecklab.com/`, bukan cuma
  "tetap jalan berdampingan" seperti dugaan awal — jadi tidak ada risiko duplicate
  content untuk SEO, satu URL kanonik saja yang terindeks
- **Redirect http→https** — sudah berfungsi penuh (`http://mhrdecklab.com` otomatis
  ke `https://`), kekhawatiran sebelumnya soal propagasi sudah tidak relevan
- **Meta tag `og:url`/`canonical`** — dicek langsung ke kode: **tidak pernah ada**
  tag itu di `index.html` sejak awal (dugaan sebelumnya salah), jadi tidak ada yang
  perlu diperbaiki di situ. `og:image` pakai path relatif (`og-image.jpg`) sehingga
  otomatis ikut resolve ke domain baru saat link dibagikan
- **PWA** (`manifest.json`, `sw.js`) — `start_url`/`scope` dan seluruh
  `STATIC_ASSETS` sudah pakai path relatif dari awal, tidak ada hardcode domain,
  jadi tidak perlu perubahan apa pun untuk domain baru
- **Cloudflare Web Analytics** — beacon script + token masih terpasang dan termuat
  tanpa error di domain baru
- Satu komentar dokumentasi di baris atas `index.html` (bukan kode fungsional,
  cuma penanda "Live: ...") masih menunjuk URL GitHub Pages lama — diperbarui ke
  `mhrdecklab.com`
- **Console browser**: nol error di halaman live

**Dua temuan untuk perhatian pemilik (bukan bug, tapi perlu keputusan/tindakan
pemilik sendiri karena masuk kategori "ubah pengaturan akun"):**
1. ⚠️ **Auto-renew domain OFF** di Cloudflare Registrar (expired: 2 September 2027).
   Kalau tidak diaktifkan/diingat manual, domain bisa hilang setelah masa aktifnya
   habis. Disarankan pemilik aktifkan sendiri lewat toggle di halaman
   `Domain Registration → Registrations`
2. DNSSEC belum diaktifkan untuk zone `mhrdecklab.com` — opsional, pengaman
   tambahan terhadap DNS spoofing, satu klik "Enable DNSSEC" di
   `mhrdecklab.com → Settings` (bukan zone DNS biasa, tapi halaman Domain
   Registration → Settings)

### Domain kustom `mhrdecklab.com` resmi LIVE — 2 September 2026 *(hanya `README.md`, tidak ada perubahan kode)*
Migrasi domain tuntas di hari yang sama dengan pembelian. Pemilik membuka Cloudflare
dan GitHub sekaligus di browser lalu minta bantuan langsung mengeksekusi sisa
langkahnya.

- 4 **A record** (`@` → `185.199.108.153`/`.109.153`/`.110.153`/`.111.153`) dan 1
  **CNAME record** (`www` → `data2712-code.github.io`) ditambahkan di dashboard DNS
  Cloudflare, semuanya mode **DNS only** (bukan proxied) supaya GitHub bisa
  menerbitkan sertifikatnya sendiri
- DNS check di `Settings → Pages` GitHub langsung sukses (propagasi Cloudflare
  cepat), sertifikat HTTPS terbit tidak lama setelahnya — **"Enforce HTTPS"**
  diaktifkan di hari yang sama, tidak perlu menunggu sampai 24 jam seperti perkiraan
  awal
- Diverifikasi langsung: `http://mhrdecklab.com` dan `https://mhrdecklab.com`
  keduanya memuat situs dengan benar, gembok HTTPS valid
- Baris "🔗 Live:" di atas diperbarui ke `https://mhrdecklab.com/` — URL GitHub Pages
  lama tetap jalan sebagai alias, tidak ada tindakan tambahan yang diperlukan untuk
  itu
- Redirect otomatis `http://` → `https://` (efek dari "Enforce HTTPS") mungkin perlu
  beberapa saat untuk mulai berlaku sepenuhnya di sisi GitHub — bukan tanda ada yang
  salah kalau belum langsung redirect di menit-menit pertama
- Tidak ada perubahan `index.html` — jadi tidak ada kenaikan nomor versi untuk entri
  ini. Rujukan URL lama di meta tag (`og:url` dsb.) di `index.html` **belum dicek/
  diperbarui** — jadi item terpisah untuk sesi berikutnya kalau relevan

### Persiapan domain kustom `mhrdecklab.com` — 2 September 2026 *(hanya berkas `CNAME` baru, tidak ada perubahan kode)*
Pemilik sudah menyelesaikan pembelian domain `mhrdecklab.com` di Cloudflare Registrar.
Langkah pertama migrasi: menyiapkan sisi GitHub Pages-nya.

- Berkas baru **`CNAME`** ditambahkan di root repo, isinya cuma `mhrdecklab.com` —
  ini berkas standar yang dibaca GitHub Pages untuk tahu domain kustom yang dipakai.
  Biasanya berkas ini otomatis dibuat kalau domain diisi lewat kolom "Custom domain"
  di `Settings → Pages` GitHub, tapi di sini dibuat langsung sebagai berkas supaya
  konsisten dengan alur kerja proyek ini (semua perubahan lewat folder klon, bukan
  lewat website GitHub)
- **Belum live** — domain baru akan benar-benar berfungsi setelah DNS-nya diarahkan
  ke GitHub Pages di dashboard Cloudflare (4 A record + opsional CNAME `www`) dan
  GitHub selesai menerbitkan sertifikat HTTPS untuk domain tersebut. Langkah detail
  ada di `riset-preseden-fan-tcg-dan-rekomendasi-domain-2-september-2026.md` §
  "Panduan teknis"
- URL lama `https://data2712-code.github.io/mhr-lab-x7k2m9/` tetap akan berfungsi
  sebagai alias/redirect ke domain baru begitu semuanya aktif — perilaku standar
  GitHub Pages, tidak perlu tindakan tambahan
- Tidak ada perubahan `index.html` — jadi tidak ada kenaikan nomor versi untuk entri ini

### `robots.txt` dihapus agar indexing tidak dibatasi — 2 September 2026 *(hanya `robots.txt`, tidak ada perubahan kode)*
Permintaan pemilik, menjelang rencana domain kustom `mhrdecklab.com` mulai dipakai:
buka akses crawler mesin pencari yang sebelumnya sengaja diblokir total sejak fase
uji coba awal proyek.

- Awalnya isi `robots.txt` diubah dari `User-agent: * / Disallow: /` (blokir semua
  crawler) menjadi `User-agent: * / Allow: /` (izinkan semua) lewat sesi Claude —
  device yang terhubung ke sesi tidak punya kemampuan hapus berkas. Pemilik lalu
  **menghapus berkasnya secara langsung** di folder klon (File Explorer + commit
  lewat GitHub Desktop), jadi kondisi akhirnya: **`robots.txt` tidak ada lagi di
  repo**. Efeknya sama seperti `Allow: /` — GitHub Pages mengembalikan 404 untuk
  `/robots.txt`, dan semua mesin pencari memperlakukan robots.txt yang hilang/404
  persis sama seperti "izinkan semua"
- Keputusan disengaja karena strategi obscurity (nama repo acak + robots.txt blokir
  total) sudah tidak relevan lagi begitu domain sendiri dipakai; lihat
  `evaluasi-obscurity-2-september-2026.md` untuk analisis lengkapnya
- Catatan penting: repo ini satu-satunya sumber yang melayani baik URL GitHub Pages
  lama (`data2712-code.github.io/mhr-lab-x7k2m9`) maupun domain baru nanti — jadi
  perubahan ini otomatis berlaku untuk **keduanya** sejak commit ini, bukan menunggu
  domain baru live
- Tidak ada perubahan `index.html` — jadi tidak ada kenaikan nomor versi untuk entri ini
- Dicek: disclaimer non-afiliasi yang tadinya dikira belum ada (lihat riset preseden
  fan-TCG) ternyata **sudah ada** di footer sejak sebelumnya (`data-i18n="footDisc"`,
  ID & EN lengkap, mengarah ke sumber data resmi & janji diturunkan jika diminta
  pemegang hak) — jadi tidak perlu perubahan tambahan untuk itu

### Koreksi efek SD03-003 EN — 2 September 2026 *(hanya `cards.js` + `images/en/SD03-003.jpg`)*
Permintaan pemilik: kartu 「Urgent Call」Nick Fury (SD03-003) versi Inggris kena
perubahan efek resmi — teks yang selama ini tampil di situs (dan tercetak di gambar
kartu versi Inggris) sudah usang.

- `cards.js` — field `e_en` diperbarui: `"...from HAND **into** your BATTLE. If you
  do, **when the turn ends,** you retreat this card."` → `"...from HAND **onto** your
  BATTLE. If you do, you retreat this card."` (klausa "pada akhir giliran" untuk
  RETREAT-nya dihapus — bukan cuma ganti kata, ini perubahan waktu efek beneran).
  Field `e` (Bahasa Indonesia) **sengaja tidak diubah** — pemilik sedang menunggu
  daftar errata terbaru khusus Bahasa Indonesia dari sumber resmi; begitu daftar itu
  ada, field `e` untuk SD03-003 (dan kartu lain yang kena errata yang sama) perlu
  ditinjau ulang. **Pending** — lihat `status-terkini.md` untuk pengingatnya
- `images/en/SD03-003.jpg` — awalnya dicoba perbaikan manual (hapus teks lama lewat
  inpainting OpenCV, tulis ulang teks baru pakai font pengganti), tapi pemilik lalu
  memberikan gambar kartu resmi versi terbaru langsung (sumber asli, bukan hasil edit)
  — jadi pendekatannya diganti: gambar itu diproses (dikomposit dari kanal alpha
  transparan ke latar hitam standar situs, resize ke lebar 450px konsisten dengan
  gambar lain) dan dipakai apa adanya sebagai pengganti, BUKAN hasil tulis-ulang teks
  manual. Ini lebih akurat karena bersumber dari cetakan resmi, bukan rekonstruksi font
- Diverifikasi dengan Playwright: `DB.find` mengembalikan `e_en` yang baru, popup
  kartu (lightbox) menampilkan teks & gambar yang sudah diperbarui, kartu terkait
  tetap muncul normal, nol error konsol/halaman
- Tidak ada perubahan `index.html` — jadi tidak ada kenaikan nomor versi untuk entri ini

### Dokumentasi — 2 September 2026 *(hanya `README.md`, tidak ada perubahan kode/data)*
- Ditambahkan aturan tetap proyek: **setiap** perubahan, sekecil apa pun, wajib
  dicatat sebagai entri baru di bagian ini — supaya sesi Claude baru (tanpa akses ke
  riwayat percakapan sebelumnya) tetap bisa membaca riwayat lengkap cukup dari file
  ini
- Bagian **"Catatan dari rulebook resmi (Comprehensive Rules 1.00)"** yang sudah usang
  diganti total dengan **"Aturan resmi Marvel Hero Rush (rujukan lengkap untuk Deck
  Lab)"** — konsolidasi seluruh aturan permainan yang sudah dipelajari sejauh ini dari
  Comprehensive Rules 1.00 → 1.03, poster cetak resmi CARDFUN/Jason Entertainment, dan
  taksonomi Counter dari penjelasan pemilik. Mencakup: konstruksi deck, struktur
  giliran & battlefield, biaya Summon, pemetaan istilah kemampuan kunci, dua jenis
  Counter, errata resmi, field yang belum diimplementasikan (Environment, rarity
  GR/R), dan tabel "Riwayat pembaruan aturan" tersendiri untuk melacak kapan tiap
  temuan aturan masuk. Bagian ini akan terus diperbarui setiap kali ada rulebook
  resmi baru, errata baru, atau set kartu dengan mekanik baru
- Daftar "Rencana / ide berikutnya": item "Impor deck dari teks" ditandai selesai
  (sudah dikerjakan di v6.16)

### v6.19 — 2 September 2026 · kanal email di kotak submission deck komunitas
Permintaan pemilik: tambahkan alamat email sebagai kanal alternatif pengiriman kode
submission, selain DM TikTok yang sudah ada.

- Kotak submission (tab 🏆 Deck Komunitas) sekarang menyebut **dua** kanal pengiriman:
  DM TikTok [@deteprtm](https://tiktok.com/@deteprtm) (seperti sebelumnya) ATAU email
  ke **dataanggi2712@yahoo.co.id** — link email pakai `mailto:` dengan subjek dan
  placeholder isi pesan sudah terisi otomatis ("Tempel kode deck yang sudah disalin di
  sini:"), supaya pengunjung tinggal klik lalu tempel kode yang sudah disalin
- Pesan konfirmasi setelah kode berhasil dibuat (`subOk`) diperbarui jadi "...kirim
  lewat TikTok atau email untuk ditinjau" (ID & EN)
- Alur moderasinya **tidak berubah** — dua kanal ini cuma tempat pengunjung mengirim
  kode yang sudah lolos validasi di browser; pemilik tetap yang meninjau dan menempel
  manual ke `DECK_KOMUNITAS`, tidak ada jalur otomatis baru ke `data.js`
- Diverifikasi dengan Playwright di HP & desktop: link email & TikTok tampil
  bersamaan, teks ID & EN benar (dicek langsung lewat pemanggilan `renderSubmitBox()`
  di mode EN, karena halaman Deck Komunitas sendiri memang sengaja disembunyikan dari
  pengunjung mode EN — lihat catatan lama soal ini), alur generate/copy kode tidak
  regresi. Regresi penuh v6.18 (kartu terkait, duplikat deck, filter kemampuan kunci,
  taksonomi warna) juga dicek ulang — nol error konsol/halaman

### v6.18 — 2 September 2026 · kartu terkait di popup, duplikat deck, filter kemampuan kunci, submission deck komunitas
Enam item diminta pemilik sekaligus. Dua di antaranya ternyata **sudah selesai**
di versi sebelumnya (dikonfirmasi lewat baca kode + tes Playwright langsung,
bukan cuma percaya dokumen roadmap yang ternyata sudah usang) — jadi pekerjaan
difokuskan ke bagian yang benar-benar belum ada:

- ✅ **Sudah ada sebelumnya, dikonfirmasi lewat tes** — navigasi ◀ ▶ dan panah
  keyboard di popup kartu, serta filter bar yang bisa dilipat di HP (`#btnFilter`).
  Roadmap lama (bagian di bawah) belum sempat ditandai selesai
- 🆕 **Kartu terkait di popup** — bagian baru di bawah detail kartu (`.lb-related`),
  menampilkan sampai 10 kartu lain dengan nama karakter sama (rekan seri) memakai
  `relatedCards()`/`relatedHTML()`. Klik salah satu kartu terkait langsung
  berpindah ke popup kartu itu (pakai jalur render yang sama dengan navigasi ◀ ▶)
- 🆕 **Duplikat deck** — tombol `⧉` di sebelah nama deck aktif. Menyalin seluruh
  isi deck ke deck baru bernama `<nama asli> (salinan)` (angka bertambah kalau
  nama sudah dipakai), lalu langsung berpindah ke deck salinan itu — berguna
  untuk mencoba variasi tanpa kehilangan deck asli
- 🆕 **Filter kemampuan kunci** — dropdown baru `#fKeyAbil` (BLOCK, DOUBLE ATTACK,
  ASSAULT, AIR STRIKE, UNIQUE) yang mencocokkan token berkurung di teks efek kartu
  (mis. `[UNIQUE]`), lengkap dengan hitungan jumlah kartu di tiap opsi seperti
  dropdown filter lain. Sekalian ditambahkan statistik **biaya Summon** (jumlah
  kartu Lv1–3 gratis vs Lv4+ berbayar) di panel ringkasan deck — dua item roadmap
  yang saling terkait (301.19) dikerjakan sekaligus
- 🆕 **Persiapan warna Orange & Purple** — taksonomi warna dirombak dari 4 warna
  hardcode (`Merah`/`Kuning`/`Biru`/`Hijau`) jadi `COLORS` yang dihitung otomatis
  dari warna yang benar-benar ada di `cards.js` (pola yang sama dengan
  pengelompokan kota LGS). Begitu set kartu dengan warna Orange/Purple terbit dan
  ditambahkan ke `cards.js`, tombol warna dan filter di halaman deck builder ikut
  muncul **tanpa perlu ubah kode apa pun**. Sekalian ditemukan dan diperbaiki
  potensi bug `NaN` di 3 tempat yang sebelumnya mengasumsikan cuma ada 4 warna
- 🆕 **Submission deck dari komunitas, dengan batasan moderasi** — kotak baru di
  tab **🏆 Deck Komunitas** (terlihat untuk semua pengunjung, bukan cuma mode
  admin) yang memvalidasi deck aktif (harus pas 50 kartu, sesuai aturan
  warna/salinan) dan nama pembuat (wajib diisi), lalu menghasilkan kode
  siap-tempel dengan format **persis sama** dengan generator admin yang sudah
  ada. Situs ini statis tanpa backend, jadi "submission" diarahkan ke
  satu-satunya kanal kontak publik yang sudah ada (DM TikTok
  [@deteprtm](https://tiktok.com/@deteprtm)) — bukan kanal baru. Moderasinya
  sepenuhnya manual: pemilik meninjau kode yang dikirim lalu menempelkannya
  sendiri ke `data.js` seperti biasa (lihat **Cara menambah deck komunitas** di
  bawah); tidak ada jalur kode apa pun yang memberi pengunjung akses tulis
  langsung ke data situs
- 🛡️ Perbaikan pencegahan (belum jadi masalah nyata, tapi jadi relevan sekarang
  karena `DECK_KOMUNITAS` bisa diisi dari saran publik yang tidak selalu dibaca
  teliti): nama/kreator/deskripsi deck komunitas di `renderMeta()` sekarang
  di-escape (`escHtml()`) sebelum ditampilkan, supaya karakter `<`/`>` di
  input tidak bisa disisipi markup
- Diverifikasi dengan Playwright di HP dan desktop untuk tiap fitur di atas
  (termasuk kasus deck kosong dan nama kreator kosong pada fitur submission,
  yang harus ditolak dengan pesan, bukan menghasilkan kode), plus regresi penuh
  fitur v6.17 (tombol Dukung, lencana errata/Counter, pratinjau hover kartu di
  deck list) — nol error konsol/halaman di kedua ukuran layar
- Nama branding Weekly Rush LGS ("Assemble Night" untuk acara, "Hero Base"
  untuk toko peserta) dikonfirmasi final oleh pemilik — belum diterapkan ke
  kode/`data.js`, menunggu perintah eksplisit kapan dipakai

### v6.17 — 2 September 2026 · perbaikan CLS lanjutan (dari laporan Cloudflare Agustus)
Laporan Cloudflare bulan penuh (1–31 Agustus) mencatat CLS memburuk dari 7% "poor"
(sebelum v6.4) jadi **11% "poor"**, dengan elemen bermasalah yang sama persis
dengan sebelum v6.4: `header>div.hdr-stats` dan `#hoverPrev`. Diselidiki dengan
Playwright + throttling jaringan/CPU realistis dan pustaka pengukuran resmi
`web-vitals`, bukan cuma baca kode — akar masalahnya ditemukan dan bukan yang
diduga semula:

- ⚡ **Tombol "☕ Dukung" di header dan catatan di footer, akar masalah utama.**
  Keduanya memakai atribut `hidden` lalu dimunculkan JavaScript setelah render
  pertama — ini membuat browser menyisipkan elemen baru ke tata letak yang sudah
  tampil, mendorong tombol bahasa dan link TikTok di header (tercatat sebagai
  `hdr-stats`, penyumbang CLS terbesar, nilai 0.3784 di simulasi "before").
  Diganti jadi pola: ruang kosongnya **sudah dipesan dari awal** lewat
  `visibility:hidden` + teks placeholder sepanjang teks asli, dan JavaScript
  cuma mengganti `visibility` jadi `visible` (bukan menyisipkan elemen baru).
  Kalau `window.DUKUNG` tidak diisi di `data.js`, elemen tetap tersembunyi
  seperti sebelumnya — perilaku "boleh dikosongkan" tidak berubah
- ⚡ **`#hoverPrev` (pratinjau kartu melayang) — nuansa yang terlewat di v6.4.**
  Perbaikan v6.4 memindah posisinya ke `transform` supaya tidak memicu reflow,
  tapi ternyata Layout Instability API tetap menghitung pergeseran posisi
  elemen yang sudah tampil sebagai layout shift, apa pun properti CSS yang
  dipakai untuk menggesernya — dan `mousemove`/hover tidak dapat pengecualian
  `hadRecentInput` (hanya klik/tap/keyboard yang dapat). Sekarang, saat kursor
  berpindah ke kartu lain yang berbeda, pratinjau **disembunyikan dulu,
  direposisi saat tersembunyi, baru dimunculkan lagi di frame berikutnya** —
  elemen yang tidak tampil di frame sebelumnya dihitung "baru muncul", bukan
  "berpindah", jadi tidak disertakan ke skor CLS. Gerakan kursor kecil di baris
  yang sama (mengikuti kursor terus-menerus) sengaja dibiarkan seperti semula
  supaya terasa responsif — dampaknya ke CLS kecil dibanding lompatan antar-kartu
- Diverifikasi dengan Playwright: elemen `hdr-stats`/`#hoverPrev` yang tadinya
  jadi sumber shift di simulasi "before" **hilang total** di simulasi "after",
  dan regresi fungsional (versi, lencana errata/counter, tombol bahasa, dropdown
  kota LGS, impor deck dari teks) tetap bersih di HP maupun desktop
- **Belum diperbaiki, sengaja ditunda:** `#deckList` (daftar kartu di deck) juga
  tercatat sebagai penyumbang CLS — placeholder "Deck masih kosong" diganti
  konten asli begitu pemain dengan deck tersimpan membuka situs. Perbaikan yang
  benar butuh mengubah urutan pemuatan skrip (`cards.js`/`data.js` dipindah lebih
  awal) atau membatasi jeda sembunyi/tampilkan hanya ke render pertama kali,
  bukan ke setiap kali deck diedit (yang terjadi hampir tiap interaksi) — supaya
  tidak malah bikin edit deck terasa nge-lag. Butuh sesi terpisah yang lebih
  hati-hati; belum berdampak ke pengalaman inti (isi deck tetap benar, cuma
  waktu render pertamanya yang tercatat sebagai shift)
- Konfirmasi nyata baru akan terlihat di laporan Cloudflare berikutnya
  (±akhir September) — perbaikan ini diverifikasi lewat simulasi, bukan data
  lapangan langsung

### Tambahan jadwal — 1 September 2026 *(hanya `data.js`)*
- **Savepoint** (Depok) masuk daftar — Jumat 19.30 WIB & Minggu 16.00 WIB.
  Total kini **17 toko · 23 sesi per minggu · 7 kota**
- Kota baru otomatis masuk grup **Jabodetabek** di dropdown filter (tidak perlu ubah
  `index.html` — `wilayahKota()` sudah mengenali "Depok" sejak v6.16)
- `index.html` **tidak berubah** (tetap v6.16) — cukup unggah ulang `data.js`

### v6.16 — 31 Agustus 2026 · filter kota LGS jadi dropdown + impor deck dari teks
Dua item berikutnya dari roadmap pengembangan:

- **Filter kota di halaman LGS Weekly Rush diganti dari baris chip
  scroll-horizontal jadi dropdown `<select>` yang dikelompokkan per wilayah**
  (Jabodetabek / Luar Jabodetabek, dihitung otomatis dari nama kota — tidak
  perlu ubah skema `data.js` tiap kali toko baru ditambah). Tiap opsi
  menampilkan jumlah toko di kota itu, dan "Semua kota" menampilkan totalnya.
  Ini menggantikan pendekatan chip yang makin sulit dibaca begitu jumlah kota
  bertambah (sekarang 6 kota, 16 toko).
- **Impor deck dari teks**: tombol baru "📋 Impor dari teks" di panel deck
  membuka kotak tempel bebas format. Mendukung tiga bentuk sekaligus: (1)
  link atau kode deck yang dibagikan (pakai ulang `decodeDeck()` yang sudah
  teruji), (2) hasil "Salin tabel" apa adanya, dan (3) teks bebas/casual
  (mis. hasil copy-paste dari WhatsApp yang whitespace-nya sudah berantakan)
  selama masih memuat nomor kartu resmi (`BP01-004`) dengan penanda jumlah
  di dekatnya (`3x BP01-004` atau `BP01-004 x3`). Setelah diproses, pengguna
  memilih **Ganti deck aktif** atau **Gabung ke deck aktif**; kartu dengan
  nomor yang tidak dikenali (typo, dari game lain, dll.) dilaporkan terpisah
  dan diabaikan, bukan bikin proses gagal total.

Diverifikasi (Chromium headless, mobile 390×844 & desktop 1280×900):
dropdown kota menampilkan 2 grup dengan jumlah toko per kota yang benar,
filter per kota maupun reset ke "Semua kota" bekerja; import diuji dengan
teks campuran bebas, output "Salin tabel", dan pesan casual berisi link
deck yang dibagikan — ketiganya terbaca benar. Regresi gabungan kedua fitur
plus badge Counter/errata dan tombol bahasa: console & page error nihil di
kedua ukuran layar (di mobile, panel deck perlu dibuka dulu lewat pegangan
"▲ DECK SAYA" sebelum tombol impor bisa diklik — ini perilaku panel deck
yang sudah ada sejak dulu, bukan hal baru).

### v6.15 — 31 Agustus 2026 · pecah filter "Counter" + tuntaskan sisa i18n
Dua item dari roadmap pengembangan yang paling murah biaya-vs-dampak karena
sudah punya spesifikasi lengkap (lihat riset taksonomi Counter dari pemilik):

- **Filter mekanik "Counter" dipecah jadi dua**: sebelumnya satu filter
  mencampur dua hal berbeda (23 kartu total). Sekarang **Counter call**
  (9 kartu ber-`[COUNTER]`/`[UNIQUE COUNTER]` — dipanggil ke BATTLE, badge
  menunjukkan gratis di Lv1–3 atau bayar RETREAT di Lv6) dan **Counter efek**
  (14 kartu ber-`[COUNTER-ACTI]` — efek diaktifkan dari HAND/FIELD/BACK/BATTLE,
  badge menunjukkan zonanya). Lencana baru ini tampil di daftar, grid, dan
  lightbox kartu; statistik panel deck juga menghitung keduanya terpisah.
  Sekalian ketemu: regex filter lama (`/\[COUNTER/i`) melewatkan TB01-001
  karena tag-nya `[UNIQUE COUNTER]` (bukan `[COUNTER]` polos) — sekarang ikut
  terhitung dengan benar sebagai Counter call.
- **Sisa kebocoran nama Indonesia di mode EN**: tiga dari empat titik yang
  pernah dicatat (simulasi draw, lightbox, sort "Nama") ternyata sudah
  keburu diperbaiki di rilis-rilis sebelumnya. Satu yang masih tertinggal:
  kartu tanpa gambar di halaman "Lihat deck" (ekspor HD) menuliskan nama
  placeholder-nya pakai nama Indonesia (`c.nm`) walau lagi mode EN — sudah
  diganti ke `cardName(c)` supaya ikut bahasa aktif.

Diverifikasi (Chromium headless, `cards.js` asli): jumlah kartu per filter
cocok persis dengan audit database (9 call / 14 efek / 0 tumpang tindih),
sebaran zona Counter efek cocok (HAND 3 · FIELD 7 · BACK 1 · BATTLE 3), badge
tampil di 23 kartu di ketiga tampilan, console bersih di mobile & desktop.

### v6.14 — 28 Agustus 2026 · fix: tombol ganti bahasa ID/EN hilang di HP
Laporan dari komunitas: tombol ganti bahasa (🌐 ID/EN) di header sulit
ditemukan atau tidak muncul sama sekali. Penyebabnya: tombol ini memakai
class yang sama (`.pill`) dengan tiga penghitung statistik di sebelahnya
(Total kartu / Ditampilkan / Deck), dan ada aturan CSS yang sengaja
menyembunyikan semua `.pill` di layar sempit (≤920px, cakupan hampir semua
HP) karena penghitungnya sudah ditampilkan ulang di navigasi bawah — tapi
aturan itu ikut menyembunyikan tombol bahasa juga, padahal tombol bahasa
tidak punya cara akses lain.

- Tombol bahasa dipisah ke class baru (`.langbtn`), jadi tidak lagi ikut
  aturan penyembunyian `.pill` di HP — sekarang selalu tampil
- Sekalian dibuat lebih jelas kelihatan bisa diklik: bingkai warna aksen +
  latar berbeda dari penghitung statistik di sebelahnya (sebelumnya cuma teks
  abu-abu polos, mirip penghitung, bukan seperti tombol)
- Diverifikasi (Chromium headless, termasuk lebar layar HP): tombol tampil
  dan berfungsi di lebar layar berapa pun, penghitung statistik lain tidak
  terpengaruh

### v6.13 — 28 Agustus 2026 · teks di gambar 12 kartu errata V.1 ikut diperbaiki
Lanjutan dari v6.12: setelah teks efek di database (`cards.js`) diperbaiki sesuai
errata V.1, teks yang tercetak di **gambar kartunya sendiri** (bahasa Indonesia)
kini juga diedit supaya sama-sama menampilkan versi setelah-errata — jadi gambar
dan database tidak lagi berbeda redaksi.

Kartu yang gambarnya diedit: `BP01-002`, `BP01-026`, `BP01-037`, `BP01-043`,
`BP01-046` (kedua versi artwork/`_MR`), `BP01-052`, `BP01-090`, `SD01-007`,
`SD01-018`, `SD04-002`, `SD04-003`, `SD04-005` — total 13 file gambar untuk
12 kartu.

- Untuk kartu berkotak teks polos (5 kartu), teks lama dihapus dan teks baru
  ditulis ulang dengan font sejenis, rapi menyatu dengan kotak aslinya
- Untuk kartu yang teksnya menempel langsung di atas artwork tanpa kotak polos
  (7 kartu + 1 versi artwork tambahan), teks lama dihapus dengan teknik
  rekonstruksi latar (inpainting) sebelum teks baru ditulis ulang di atasnya —
  gaya lebih sulit disamakan persis dibanding kartu berkotak polos, tapi tetap
  diusahakan serapi mungkin
- Lencana kecil, ikon kemampuan ([TRIG], [COUNTER-ACTI], dst.), border warna,
  dan sisa desain kartu (artwork, watermark SAMPLE, nomor R-x/Power) tidak
  disentuh sama sekali — cuma paragraf teks efeknya yang diganti
- Teks bahasa Inggris pada gambar (folder `images/en`) **tidak diubah** —
  sama seperti di database, versi Inggrisnya sudah lebih dulu cocok dengan
  bunyi setelah-errata
- Diverifikasi dengan membandingkan setiap kartu hasil edit terhadap teks
  "Setelah Errata" resmi dan terhadap gambar aslinya (memastikan tidak ada
  sisa teks lama yang tertinggal maupun bagian desain lain yang berubah)

### v6.12 — 28 Agustus 2026 · errata resmi V.1 dari tim MHR Indonesia + lencana Errata
Tim MHR Indonesia merilis daftar errata resmi pertama (V.1) untuk 10 kartu — teks
efek bahasa Indonesia sejumlah kartu diperbaiki karena tidak lagi cocok dengan
maksud aslinya. Kartu `SD01-018` (cetak ulang `BP01-026` dengan teks efek identik)
ikut diperbaiki juga atas konfirmasi pemilik, meski tidak disebut namanya di
dokumen errata resmi. Teks bahasa Inggris (`e_en`) tidak ada yang diubah — sudah
lebih dulu cocok dengan versi "Setelah Errata".

Kartu yang direvisi: `BP01-002`, `BP01-026`, `SD01-018`, `BP01-037`, `BP01-043`,
`BP01-046`, `BP01-052`, `BP01-090`, `SD01-007`, `SD04-002`, `SD04-003`, `SD04-005`.

- `cards.js`: field baru `er` (mis. `"V.1"`) ditambahkan ke 12 kartu di atas —
  cuma diisi kalau kartu itu pernah direvisi resmi, dirancang supaya errata
  berikutnya (V.2, dst — pemilik bilang akan ada lagi ke depannya) tinggal
  menimpa nilai field ini
- Halaman Kartu: lencana kecil **"Errata"** muncul di kartu yang punya field
  `er` — tampil di tampilan daftar, grid, dan popup gambar (lightbox), dengan
  tooltip yang menyebutkan nomor versi errata-nya
- Diverifikasi (Chromium headless): ke-12 kartu di atas menampilkan lencana +
  tooltip yang benar di ID & EN, di ketiga tampilan (daftar/grid/lightbox),
  tidak ada error konsol

### v6.11 — 28 Agustus 2026 · nama aksi "Penempatan BASE" diganti (rawan salah paham)
Masukan dari pemilik atas screenshot bagian Action Phase di v6.10: nama
"Penempatan BASE" berisiko disalahpahami — seolah menaruh kartu apa pun ke
BASE dibatasi 1× per giliran, padahal batas 1× itu khusus untuk kartu
tertutup/set card. Memanggil karakter ke BASE (poin di bawahnya) punya batas
sendiri (3×), bukan bagian dari batas ini.

- Nama aksi diganti jadi **"Pasang Kartu Tertutup / Set Card"** (ID) /
  **"Set a Card Face-Down"** (EN) — lebih spesifik, tidak menyebut "BASE" di
  namanya supaya tidak tertukar dengan pemanggilan karakter ke BASE
- Ditambahkan catatan silang singkat di kedua poin ("beda dengan memanggil
  karakter ke BASE — itu tidak termasuk batas 1× ini") supaya hubungan
  keduanya jelas dari awal
- Diverifikasi ulang (Chromium headless): nama aksi baru tampil benar di ID &
  EN, istilah lama tidak tersisa di mana pun, tidak ada error konsol

### v6.10 — 28 Agustus 2026 · koreksi Action Phase (dari pemilik) + istilah FIELD/BBM
Enam koreksi/tambahan langsung dari pemilik soal Action Phase di halaman Panduan:

- **Panggil Karakter** boleh diletakkan di slot BATTLE **atau** BASE, bukan cuma BATTLE — batas 3
  pemanggilan per giliran tetap berlaku terlepas dari mana kartunya diletakkan
- Ditambahkan istilah yang biasa dipakai pemain untuk membayar biaya panggilan Level 4+:
  **"bayar cost/biaya"** dan **"sacrifice"**, berdampingan dengan istilah resmi "retreat"
- **BATTLE-BASE move** kini disingkat **BBM** di seluruh Panduan (istilah yang lebih umum dipakai
  pemain) — dan ditambahkan aturan yang sebelumnya belum tercatat: karakter yang **baru dipanggil di
  giliran yang sama belum bisa BBM**, harus menunggu giliran berikutnya, kecuali ada efek kartu lain
  yang secara khusus mengizinkannya lebih awal
- **FIELD** kini didefinisikan eksplisit sebagai gabungan BATTLE + BASE (sebelumnya ditulis lebih
  longgar sebagai "area permainan") — ditambahkan sebagai istilah baru di daftar Istilah Penting,
  bersama BBM
- Penempatan BASE (set card + tarik 1 kartu) dikonfirmasi tetap sama seperti sebelumnya
- Diverifikasi ulang (Chromium headless): teks FIELD/BBM/sacrifice tampil benar di ID & EN, tidak
  ada error konsol

### v6.9 — 28 Agustus 2026 · bagian baru: Aturan Pertandingan &amp; Turnamen
Ditambah section baru di halaman Panduan (dwibahasa ID/EN) soal pelaksanaan
pertandingan — bukan aturan permainan inti, dan sebagian belum diatur resmi
oleh pihak MHR, jadi ditulis sesuai info dari pemilik/konvensi komunitas saat
ini, dengan catatan jelas kalau ini bisa berubah:

- **Penentuan first/second**: coin toss atau lempar dadu, tergantung
  kesepakatan kedua pemain
- **Batas waktu pertandingan**: belum ada aturan resmi dari pihak MHR. Kalau
  LGS/turnamen menetapkan sendiri, urutan penentuan pemenang saat waktu habis:
  (1) Rush Point terbanyak di TIMELINE, (2) kalau seri, kartu tersisa di Main
  Deck terbanyak, (3) kalau masih seri, coin toss/lempar dadu
- **Format pertandingan**: saat ini Best of 1 untuk turnamen LGS maupun
  turnamen resmi, dengan catatan berpotensi berubah di babak-babak tertentu
  turnamen resmi ke depannya (penyisihan vs. Top 32/16/8/4) — belum ada
  ketetapan pasti
- Bagian ini diberi kotak catatan eksplisit bahwa isinya konvensi
  komunitas/LGS saat ini, bukan aturan tertulis resmi — supaya tidak dikira
  seolah-olah sudah baku
- Diverifikasi ulang (Chromium headless): section baru `pd-turnamen` tampil
  benar di ID & EN, tautan TOC cocok, tidak ada error konsol

### v6.8 — 28 Agustus 2026 · koreksi aturan di halaman Panduan (dari pemilik)
Empat koreksi langsung dari pemilik/pemain, hasil baca ulang v6.7:

- 🆕 **Adjustment Phase** ditambah sebagai fase tersendiri (antara Action Phase
  dan Battle Phase) — sebelumnya "reposisi hingga 4 karakter" tertulis sebagai
  langkah pertama Battle Phase, padahal itu fase terpisah. Alur giliran di
  Panduan sekarang 7 fase: Start → Draw → Action → **Adjustment** → Battle →
  Counter → End. Diagram area permainan & Battle Phase disesuaikan
- **Diperbaiki:** penjelasan RETREAT sebelumnya menyiratkan kartu yang *sudah*
  ada di area RETREAT itulah yang "ditarik kembali" untuk membayar panggilan
  Level 4+ — kebalik. Yang benar: biaya Level 4+ adalah *memindahkan* kartu
  dari BATTLE ke RETREAT (aksi retreat), bukan memakai kartu yang sudah lebih
  dulu ada di sana. Kartu yang sudah di RETREAT normalnya tidak aktif, kecuali
  ada efek kartu lain yang membawanya balik ke tangan/FIELD/deck
- **Diperjelas:** kartu di VOID juga bisa kembali ke FIELD kalau ada efek kartu
  yang mendukungnya — sebelumnya kesan "di-prune" ditulis seolah selalu permanen
- **Diperjelas:** catatan giliran pertama sekarang menyebutkan detail penuh —
  pemain pertama hanya boleh menaruh 1 kartu tertutup di BASE, memanggil 1
  karakter (bukan sampai 3), dan tidak bisa menyerang BATTLE lawan sama sekali
- Diverifikasi ulang (Chromium headless): 12 bagian dengan `pd-adjust` di
  posisi baru, seluruh tautan TOC cocok, teks koreksi tampil benar di ID & EN,
  tidak ada error konsol

### v6.7 — 28 Agustus 2026 · halaman Panduan Bermain untuk pemain baru
Permintaan: panduan dan peraturan lengkap untuk pemain yang belum paham aturan
Marvel Hero Rush, ditampilkan langsung di situs.

- 🆕 **Tab navigasi baru "Panduan"** (dwibahasa ID/EN, tampil di kedua bahasa —
  beda dari Deck Komunitas & Weekly Rush LGS yang sengaja disembunyikan di mode
  Inggris). Isinya: cara menang, apa yang perlu disiapkan (Main Deck 50 + Rush
  Point Deck 9), anatomi kartu, diagram area permainan (FRONT/WING/WING/BACK +
  BASE/RETREAT/VOID/DECK/RUSH DECK/TIMELINE), alur 6 fase satu giliran, detail
  Action Phase (Penempatan BASE, Panggil Karakter, syarat Level 4+, BATTLE-BASE
  move), detail Battle Phase (urutan serang, Target Phase, mini-Counter Phase,
  Langkah Keputusan), enam Kemampuan Kunci (Counter/Block/Double-Attack/Assault/
  Air Strike/Unique), empat Jenis Efek (Trigger/Automatic/Activate/
  Counter-Activate), istilah penting lain, dan ringkasan aturan menyusun deck
- Konten dirangkum dari dua poster rulebook resmi terbitan PT. Jason
  Entertainment Indonesia (CARDFUN) — "Area Permainan" dan "Tata Cara Bermain" —
  dicocokkan silang dengan `cards.js` dan aturan yang sudah divalidasi Deck
  Builder. Istilah kemampuan kunci sengaja memakai penamaan resmi Indonesia
  (Counter/Block/Double-Attack/Assault/Air Strike/Unique) yang cocok dengan kode
  di teks kartu — bukan istilah dari terjemahan rulebook tidak resmi lain yang
  mungkin beredar dengan penamaan berbeda
- Verifikasi (Chromium headless): tab muncul dan berfungsi di kedua bahasa,
  konten berganti penuh saat toggle ID/EN, halaman Deck Komunitas & Weekly Rush
  LGS tetap tersembunyi seperti biasa di mode Inggris, tampilan mobile (5 tab di
  navigasi bawah) rapi, tidak ada regresi di halaman lain

### Tambahan deck komunitas — 27 Agustus 2026 *(hanya `data.js`)*
- **7 deck baru dari China** masuk galeri Deck Komunitas: Merah Kuning - Ultron,
  Merah Biru - F4, Biru Hijau - BBM, Biru Hijau - Loki, Merah Hijau - Thunder Ally,
  Biru Hijau - BBM Control, Merah Biru - Aggro. Total kini **18 deck komunitas**
- Setiap kode sudah diverifikasi lebih dulu (headless, `decodeDeck` + `cards.js`
  asli): tepat 50 kartu, maksimal 2 warna, tidak ada yang melebihi 3 salinan per
  nama karakter, dan tidak ada nomor kartu yang tidak dikenali — semuanya lolos
- `index.html` **tidak berubah** (tetap v6.6) — cukup unggah ulang `data.js`

### v6.6 — 27 Agustus 2026 · bisa dipasang & jalan offline (PWA), navigasi popup, sisa i18n
Masih lanjutan sesi yang sama. Dua permintaan: "beres-beres kecil dulu" dan
"PWA / bisa dipakai offline" dari daftar rekomendasi yang saya berikan.

- 🆕 **Situsnya sekarang bisa "Add to Home Screen"** di HP (Android & iOS) dan
  **tetap jalan tanpa internet** — termasuk 208 kartu dan gambarnya, kalau sudah
  pernah dibuka sekali sebelumnya. Tiga berkas baru: `manifest.json` (nama,
  ikon, warna tema), `sw.js` (service worker — logikanya ada di komentar
  berkasnya sendiri), dan folder `icons/`
- **Strategi cache sengaja network-first untuk `index.html`/`cards.js`/`data.js`**
  (bukan cache-first) — begitu online, versi terbaru dari server SELALU diambil
  duluan dan cache-nya diperbarui diam-diam; cache cuma dipakai kalau benar-benar
  offline. Ini supaya update situs & perubahan jadwal LGS di `data.js` langsung
  kepakai, bukan mengulang masalah "kok masih versi lama" yang pernah terjadi
  gara-gara cache browser biasa. Gambar kartu (`images/`) sebaliknya cache-first
  karena praktis tidak pernah berubah — ini yang bikin mode offline & hemat
  bandwidth kepakai
  Sudah diuji: matikan koneksi lewat Playwright setelah kunjungan pertama →
  situs tetap memuat 208 kartu dengan benar
- **Ikon PWA dibuat dari palet situs sendiri** (huruf "M" warna accent di atas
  warna ink) — bukan turunan `og-image.jpg`. Tinggal timpa berkas di `icons/`
  kalau mau motif lain, ukurannya (16/32/180/192/512 px) jangan diubah
- 🆕 **Navigasi ◀ ▶ di popup kartu** — tombol di kiri-kanan gambar, atau panah
  kiri/kanan di keyboard, untuk pindah ke kartu tetangga dalam daftar yang
  sedang tampil (menghormati filter aktif) tanpa perlu menutup popup dulu
- 🔧 **Sisa kecil-kecil:** urut "Nama" di halaman Cards sekarang ikut bahasa
  aktif (sebelumnya tetap urut nama Indonesia walau mode Inggris); placeholder
  gambar di popup kartu (saat gambar gagal dimuat) ikut bahasa aktif; label
  "Sebaran level"/"Warna" di panel simulasi draw ikut kamus dua bahasa; tombol
  "Tutup" di popup kartu disamakan dengan tombol Tutup lain (sebelumnya satu-
  satunya yang belum pakai kamus)

### v6.5 — 27 Agustus 2026 · sisa i18n, filter kota, dan panel deck di Safari iOS
Lanjutan dari sesi yang sama dengan v6.4 — membereskan beberapa item tertunda
di catatan serah-terima sesi.

- 🔧 **Sisa kebocoran i18n dibereskan:** tombol "Salin link" di Deck Builder yang
  masih menampilkan "Deck masih kosong." walau mode Inggris aktif; filter warna di
  galeri Deck Komunitas ("Semua" belum ikut bahasa aktif); dan nama deck komunitas
  yang tetap Indonesia ("Merah - Hijau") saat dimuat/dipratinjau di mode Inggris —
  sekarang ikut diterjemahkan ("Red - Green") seperti yang sudah berlaku di kartu
  galerinya. Ketiganya hanya kelihatan kalau situs dibuka dengan `?lang=en` (dan,
  untuk galeri Deck Komunitas, `?admin=1` juga)
- **Baris filter kota kini bisa digulir ke samping**, bukan turun berbaris-baris,
  begitu jumlah kota bertambah (sekarang 6 kota + "Semua kota" = 7 chip). Diuji di
  lebar 375px: baris tetap satu baris dan bisa digeser
- 🔧 **Panel deck (sidebar & drawer HP) pakai `100dvh`** kalau browsernya mendukung,
  dengan `100vh` sebagai cadangan. Di Safari iOS, `100vh` terikat ke tinggi viewport
  saat address bar disembunyikan, jadi panelnya kelihatan "lompat"/kepotong tiap kali
  address bar muncul-hilang saat scroll — ini salah satu kandidat penyebab isu
  "Safari iOS ±70% lebih lambat" yang dicatat di sesi sebelumnya. Perbaikan ini
  berdasarkan audit kode (pola `100vh` + `position:fixed`/`sticky` yang dikenal
  bermasalah di WebKit), **belum diverifikasi dengan perangkat Safari iOS asli** —
  laporan Cloudflare berikutnya (±akhir September) akan jadi konfirmasi sebenarnya
- Tabel jadwal di bagian "Cara mengubah jadwal Weekly Rush LGS" disamakan dengan
  `data.js`: 10 → **15 toko, 13 → 20 sesi/minggu, 3 → 6 kota**

### v6.4 — 27 Agustus 2026 · perbaikan performa + ganti nama menu
Berdasarkan laporan Cloudflare 28 Juli – 27 Agustus (5.240 kunjungan, 76% dari HP).
Yang diperbaiki adalah elemen yang persis disebut di Debug View laporan itu.

- **Menu "Turnamen" jadi "Weekly Rush LGS"** (di HP: "Rush LGS"), termasuk judul
  halaman. Istilah "turnamen" diganti "sesi" di catatan bawah, karena main mingguan
  di LGS sifatnya santai — bukan turnamen berhadiah besar
- ⚡ **Pencarian diberi jeda 150 ms.** Sebelumnya tiap ketukan tombol membangun ulang
  HTML 208 kartu (INP 312 ms di `#q`). Mengetik "hulk" kini menggambar ulang **1×**,
  bukan 4×
- ⚡ **Render berat ditunda satu frame** pada tombol "Muat ke Deck Builder" (392 ms,
  110 kejadian — interaksi paling sering) dan tab navigasi (sampai 504 ms), sehingga
  tombolnya merespons lebih dulu sebelum 208 kartu digambar ulang
- ⚡ **Pratinjau melayang dipindah ke `transform`.** Menggeser elemen lewat `left`/`top`
  dihitung browser sebagai layout shift — ini penyumbang CLS terbesar kedua
  (`#hoverPrev`, 50 kejadian). Terukur turun dari ±1 menjadi **0**
- ⚡ **Lebar angka di pill header dan lencana tab dipesan** (`min-width` + angka
  tabular), plus nilai awalnya disamakan dengan nilai akhir. Ini menghapus penyumbang
  CLS terbesar (`div.hdr-stats`, 90 kejadian) yang muncul saat JavaScript mengisi angka
- ⚡ **Di layar Lihat deck, gambar kini ditumpuk di atas placeholder** alih-alih
  menggantikannya, jadi tinggi kartu tidak pernah berubah saat gambar selesai dimuat
  (`#dvGrid>div.dv-card`, 40 kejadian) — terukur **0** pergeseran
- ⚡ **`decoding="async"` pada gambar kartu** di daftar, popup, dan simulasi — membantu
  Safari iOS yang di laporan tercatat paling lambat (P75 2.067 ms vs 1.237 ms Chrome
  Mobile)

### Tambahan jadwal — 26 Agustus 2026 *(hanya `data.js`)*
- **Catnie Hobbies & Games** (Tangerang Selatan) masuk daftar — Minggu 14.00 WIB.
  Total kini **10 toko · 13 sesi per minggu · 3 kota**
- Filter kota otomatis bertambah jadi tiga: Jakarta 5 · Tangerang Selatan 1 · Batam 4
- `index.html` **tidak berubah** (tetap v6.1) — cukup unggah ulang `data.js`

### v6.3 — 26 Agustus 2026
- **Mode Inggris disederhanakan: hanya menu Cards dan Deck Builder.** Tab
  **Deck Komunitas** ikut disembunyikan (sebelumnya hanya Turnamen), karena isinya
  konten komunitas Indonesia. Fokusnya sekarang murni ke deck builder
- Alamat `#meta` dan `#lgs` di mode Inggris otomatis dialihkan ke halaman Cards
- **Mode admin dikecualikan** — dengan `?admin=1`, tab Deck Komunitas tetap terlihat
  walau bahasanya Inggris, supaya pembuat kode deck tidak terkunci
- Link deck yang dibagikan tetap berfungsi penuh di mode Inggris

### v6.2 — 26 Agustus 2026 · versi bahasa Inggris dituntaskan
Ditujukan agar pemain di Singapura, Malaysia, dan Thailand yang memakai kartu versi
Inggris bisa memakai Deck Lab sepenuhnya.
- **Deteksi bahasa otomatis** — pengunjung baru yang browsernya bukan Bahasa Indonesia
  langsung mendapat tampilan Inggris. Pilihan manual tetap menimpa dan tersimpan
- **Link `?lang=en` / `?lang=id`** untuk dibagikan langsung ke grup komunitas luar negeri
- **Judul tab dan deskripsi preview link** ikut bahasa aktif, jadi pratinjau di
  WhatsApp/Discord tidak berbahasa Indonesia bagi mereka
- **Tab Turnamen tidak ditampilkan di mode Inggris** (isinya jadwal LGS Indonesia);
  alamat `#lgs` otomatis dialihkan ke halaman Kartu
- **±25 teks yang sebelumnya masih Indonesia** kini ikut bahasa aktif: panel simulasi
  draw beserta seluruh peringatannya, layar Lihat deck dan tip WhatsApp, pilihan
  resolusi unduhan, pesan ekspor HD, kotak "deck yang dibagikan", tombol di galeri
  Deck Komunitas, pesan pemilih varian artwork, catatan panel deck, dan footer
- **Nama warna diterjemahkan di seluruh tampilan** — komposisi warna di panel deck,
  layar Lihat deck, gambar HD, dan nama deck komunitas ("Merah - Hijau" → "Red - Green")
- Nama kartu di panel simulasi dan placeholder Lihat deck kini ikut bahasa aktif
  (sebelumnya selalu Indonesia)
- 🔧 **Fix:** tombol navigasi yang disembunyikan tetap tampil karena atribut `hidden`
  kalah dari `display:flex` di CSS

### v6.1 — 26 Agustus 2026
- **Jadwal turnamen diperbarui: 4 toko baru di Batam** — Gattchaa One Batam Mall (Senin
  19.30), House of Cards (Rabu 19.00), Gale Force Games (Jumat 19.00 & Minggu 16.00),
  dan Gattchaa Mega Mall Batam Center (Sabtu 17.30). Jadwal Jakarta tetap berjalan,
  jadi totalnya kini **9 toko · 12 sesi per minggu**
- **Keterangan kota** pada setiap toko — tampil sebagai lencana kecil di panel "Hari ini",
  kartu per hari, dan daftar toko, sehingga jelas jadwal itu di kota mana
- **Filter kota** di atas jadwal (Semua kota · Jakarta · Batam) lengkap dengan jumlah
  tokonya. Filter ini menyaring panel "Hari ini", kartu per hari, dan daftar toko
  sekaligus, dan **muncul otomatis hanya kalau ada lebih dari satu kota**
- **Zona waktu ditampilkan di setiap jam main** (`19.30 WIB - Selesai`), diambil dari
  field `tz` per toko — siap untuk WITA dan WIT saat ada toko di zona lain. Ditambah
  keterangan di catatan bawah bahwa jam mengikuti zona kota tokonya, bukan zona perangkat
- 🔧 **Fix:** ikon peta di panel "Hari ini" tampil sangat besar karena belum diberi
  ukuran di CSS. Ikon pada tombol "Lokasi" juga dirapikan
- Format `data.js` bertambah dua field: `kota` dan `tz`. Toko lama tanpa kedua field itu
  tetap tampil normal — lencana dan zona waktunya saja yang tidak muncul

### v6.0 — 20 Agustus 2026
- **Decklist PDF dirapikan** sesuai masukan: tulisan "LEMBAR DECKLIST" di kop dihapus
  (kini hanya "MHR DECK LAB" dan tanggal cetak), dan seluruh kaki halaman — keterangan
  fan-made serta alamat situs — dihilangkan
- Nomor halaman **hanya muncul kalau PDF-nya lebih dari satu halaman**, jadi lembar
  decklist satu halaman benar-benar bersih di bagian bawah
- Halaman lanjutan kini berkepala **nama deck** saja (sebelumnya "LEMBAR DECKLIST · nama deck")
- Kunci bahasa yang tidak terpakai lagi (`dlSheet`, `dlNote`) dihapus dari kamus

> Penomoran: setelah v5.9, langkah kecil berikutnya akan tertulis v5.10 yang mudah
> tertukar dengan v5.1 — jadi dinaikkan ke v6.0. Kalau lebih suka pola lain, tinggal
> ubah angkanya di tiga tempat (komentar kepala berkas, `<meta name="version">`, footer).

### v5.9 — 20 Agustus 2026
- **Statistik "Kartu unik" dihilangkan** dari panel Deck Builder, dari ringkasan
  Decklist PDF, dan dari kartu deck di galeri Deck Komunitas. Alasannya: angka itu
  dihitung **per nomor kartu**, sementara batas 3 salinan dihitung **per nama karakter**
  (aturan 101.1.d) — dua cara hitung yang berbeda dengan nama yang mirip, jadi lebih
  berpotensi membingungkan daripada membantu
- Pill di header yang tulisannya juga "Kartu unik" diganti menjadi **"Total kartu"**
  (EN: "Total cards"). Angkanya tidak berubah — itu memang jumlah kartu di database
  (208 di mode Indonesia, 192 di mode Inggris), bukan statistik deck
- Baris statistik deck yang jumlahnya kini ganjil otomatis melebar penuh, jadi tidak
  ada kolom menggantung di panel

### v5.8 — 20 Agustus 2026
- **Cetak kartu proxy dipindah ke Deck Builder.** Tombolnya sekarang di bagian bawah
  panel deck, bukan lagi di tab Deck Komunitas — lebih dekat dengan alur menyusun deck.
  Batas aksesnya tidak berubah: tetap hanya muncul dengan `?admin=1`
- **Tombol "Salin daftar" dihapus.** "Salin tabel" sudah mencakup kebutuhannya
- **Fitur baru: 📄 Decklist PDF** (untuk semua pengguna) — lembar decklist berisi teks
  saja: kop, ringkasan deck, kotak Kode Deck, blok data pemain untuk diisi tangan
  (nama, kontak, event, tanggal, LGS, tanda tangan), lalu tabel kartu per warna dengan
  kolom Nama · Seri · Nomor · Lv · Jumlah, subtotal tiap warna, dan total keseluruhan
  - Berkasnya hanya beberapa KB karena tanpa gambar — enak dicetak hitam-putih
  - Deck 50 kartu (~21 kartu unik) muat satu halaman A4; lebih dari itu otomatis
    berlanjut dengan kepala kolom yang diulang
  - Mengikuti bahasa aktif, termasuk nama kartu
  - Karakter di luar Latin-1 diganti otomatis agar tidak jadi karakter aneh di PDF:
    `「Top Agent」Black Widow` → `"Top Agent" Black Widow`, emoji di nama deck dibuang

### v5.7 — 20 Agustus 2026
- **Fitur cetak kartu proxy dipasang — khusus mode admin.** Tombol
  **🖨 Cetak kartu proxy (PDF)** ada di dalam kotak Mode admin pada tab
  **Deck Komunitas**, jadi hanya muncul saat situs dibuka dengan `?admin=1`
- Output **PDF A4**, kartu **63 × 88 mm**, **9 kartu per halaman**, otomatis terpusat.
  Terverifikasi lewat pengukuran berkas PDF-nya, bukan hanya tampilan layar
- Daftar cetak terisi otomatis dari deck aktif dan bisa disesuaikan per kartu, ditambah
  kartu lain lewat pencarian (nama Indonesia maupun Inggris), atau dimuat ulang dari deck
- Opsi: garis potong di area margin, jarak antar kartu (0 / 2 / 4 mm), kartu teks untuk
  kartu yang belum ada berkas gambarnya, dan catatan kecil di kaki halaman
- Gambar mengikuti **bahasa aktif** dan **pilihan varian artwork**, dengan rantai cadangan
  ke versi Indonesia kalau berkas Inggris/variannya belum ada
- **jsPDF dimuat dari CDN hanya saat tombol Buat PDF diklik**, jadi tidak menambah beban
  muat halaman bagi pengunjung biasa
- Ringkasan menampilkan jumlah kartu, jumlah halaman A4, dan sisa slot kosong di halaman
  terakhir; kartu tanpa berkas gambar ditandai di daftar sebelum PDF dibuat
- 🔧 **Fix:** fungsi `dvImgFallback` sudah tidak ada di berkas sejak refactor, padahal
  masih dipanggil dari layar **Lihat deck**. Akibatnya setiap gambar yang gagal dimuat
  memicu error di Console dan rantai cadangan `.jpg → .png → .webp` tidak pernah jalan.
  Fungsinya dipasang kembali, sekaligus ikut mencoba versi Indonesia kalau berkas
  bahasa aktif tidak ada
- 🔧 **Fix:** nama kartu di layar **Lihat deck** (kartu tanpa gambar) masih memakai nama
  Indonesia walau situs sedang berbahasa Inggris
- 🔧 Blok pesan "cards.js gagal dimuat" yang tertulis dua kali di bagian inisialisasi
  dirapikan jadi satu — versi kedua memanggil elemen tanpa pengaman dan menimpa
  pesan yang lebih informatif
- Catatan: entri `v5.2` yang tertulis dua kali di README ini juga dirapikan

### v5.6 — 20 Agustus 2026
- Tombol **Salin tabel** di panel deck: format teks berkategori warna berisi
  jumlah, nomor kartu, level, dan nama kartu, plus ringkasan komposisi dan
  rata-rata level. Cocok ditempel ke WhatsApp, Discord, atau lembar kerja.
  Format lama ("Salin daftar") tetap ada

### v5.5 — 18 Agustus 2026
- Dukungan sukarela **aktif**: Saweria `saweria.co/data2712`
- Kalimat ajakan dukungan kini bisa diatur dari `data.js` lewat field `teks`
  (mendukung `{id, en}` agar mengikuti bahasa aktif), jadi bisa diubah kapan saja
  tanpa menyentuh `index.html`

### v5.4 — 18 Agustus 2026
- 🔧 **Fix tampilan HP:** pada tampilan daftar, tombol "+ Deck" yang melayang di
  pojok kanan atas menutupi judul kartu yang panjang. Kini tombol turun ke bawah
  kartu di layar sempit, jadi tidak ada teks yang tertimpa. Tampilan grid dan
  desktop tidak berubah
- **Dukungan sukarela (opsional).** Tombol "☕ Dukung" di header dan keterangan di
  footer, muncul **hanya kalau** `window.DUKUNG` diisi di `data.js`. Tautan wajib
  `https://`; selain itu diabaikan demi keamanan. Teks ikut bahasa aktif

### v5.3 — 18 Agustus 2026
- 🔧 Batas kewajaran pada berkas backup: salinan per kartu dipangkas maksimal 99
  dan jumlah deck maksimal 200. Sebelumnya berkas yang rusak atau diedit manual
  bisa memuat angka ekstrem (mis. 999 salinan) yang membuat tampilan deck
  menggambar ratusan kartu dan berpotensi menyendat browser

### v5.2 — 18 Agustus 2026
- **Database kartu dipisah ke `cards.js`.** `index.html` turun dari 214 KB ke 131 KB.
  Menambah set baru kini cukup mengganti `cards.js` — berkas aplikasi tidak disentuh.
  Kalau `cards.js` gagal dimuat, muncul pesan jelas alih-alih halaman kosong
- **Backup & Restore deck.** Tombol di panel deck menyimpan seluruh deck, pilihan
  varian artwork, dan pengaturan ke satu berkas JSON, lalu memulihkannya di
  perangkat lain. Tidak ada server — berkas berpindah lewat penyimpanan Anda sendiri
  - Saat restore, **tanggal pembuatan berkas ditampilkan** beserta keterangan apakah
    lebih baru atau lebih lama dari data di perangkat itu
  - Default **gabung**: deck lama tetap utuh, nama yang bentrok diberi akhiran.
    Opsi timpa tersedia dengan konfirmasi
  - Kartu yang tidak dikenal dilewati dan dilaporkan, bukan menolak seluruh berkas
  - Berkas asing atau rusak ditolak tanpa mengubah data apa pun
  - Pengingat halus muncul kalau deck belum pernah dicadangkan
- **Jadwal turnamen diperbarui**: Ogre Gandaria Neverland kini Jumat 19.00 (sebelumnya
  On Demand), dan Global Hobiz Store menambah sesi Rabu 19.30. Total 7 sesi/minggu

### v5.1 — 17 Agustus 2026 · penyesuaian dengan rulebook resmi
Berdasarkan Comprehensive Rules 1.00 (16 Juni 2026).
- 🔧 **Fix aturan penting:** batas 3 salinan ternyata dihitung **per nama karakter**,
  bukan per nomor kartu (aturan 101.1.d). 19 nama karakter dicetak ulang di seri SD
  dengan nomor berbeda — sebelumnya Deck Lab mengizinkan 3× BP01-018 **dan**
  3× SD01-014 sekaligus (6 salinan nama sama), padahal itu deck tidak sah
- Tombol "+ Deck" otomatis nonaktif dan berubah jadi "Kuota penuh" saat kuota
  nama sudah terpakai, apa pun nomor kartunya
- Penanda **⇄** pada kartu yang namanya dicetak ulang di seri lain, agar pemain
  tahu kuota salinannya digabung
- Keempat deck komunitas sudah diperiksa: semuanya tetap sah

### v5.0 — 17 Agustus 2026 · dua bahasa (ID / EN)
- **Pengalih bahasa 🌐 ID / EN** di header. Mengubah antarmuka, nama kartu, teks
  efek, dan gambar kartu sekaligus. Pilihan tersimpan per pengguna
- **Data Inggris resmi** digabungkan dari API (`language=en`): 192 kartu karakter,
  semuanya cocok persis dengan database — tidak ada satu pun selisih level,
  jarak, maupun power
- **192 gambar kartu Inggris + 41 varian artwork** di folder `images/en/`
- **16 kartu promo** (PB01, EB01, TB01) otomatis disembunyikan di mode Inggris
  karena versi Inggrisnya belum terbit. Datanya tetap tersimpan — begitu gambar
  dan teksnya tersedia, tinggal ditampilkan tanpa ubah kode
- **34 kartu RUSH POINT** dari data Inggris sengaja tidak dimasukkan: itu penanda
  skor, bukan kartu yang masuk deck
- BP01-061 kini tercatat punya varian MR (dari data Inggris)
- Pencarian bekerja di kedua bahasa sekaligus — mengetik istilah Indonesia
  maupun Inggris sama-sama menemukan kartunya

### v4.2 — 17 Agustus 2026
- Keterangan di layar simulasi: di permainan resmi mulligan **hanya boleh 1×**,
  sementara di simulator sengaja dibebaskan berulang agar bisa mencoba banyak
  kemungkinan pembukaan. Penanda merah muncul kalau mulligan sudah lebih dari sekali

### v4.1 — 17 Agustus 2026 · simulasi draw awal
- Tombol **🎴 Simulasi draw 6 kartu** di panel deck membuka layar simulasi
  pembukaan permainan dari deck yang sedang disusun
- **Mulligan sesuai aturan MHR**: kartu yang ditandai dikembalikan ke *bawah*
  deck, lalu diambil kartu baru sejumlah sama dari *atas* deck, kemudian deck
  dikocok ulang. Jumlah kartu di tangan selalu tetap 6
- **Tabel peluang** tiap kartu muncul di 6 kartu pembuka, dihitung dengan
  distribusi hipergeometrik — bukan hasil pengambilan acak, jadi angkanya eksak.
  Diverifikasi terhadap 50.000 simulasi acak: selisih di bawah 0,15 poin persen
- Ringkasan isi tangan: sebaran level dan komposisi warna
- Kartu di tangan dan di tabel peluang bisa diklik untuk melihat detailnya
- Peringatan otomatis kalau jumlah kartu deck belum sesuai target

### v4.0 — 17 Agustus 2026 · alat tinjau ulang deck
Ditujukan untuk alur kerja meninjau dan mengganti kartu setelah deck jadi.
- **Klik nama kartu di daftar deck** → popup kartu terbuka lengkap dengan gambar
  besar, stat, dan teks efeknya. Berfungsi di HP maupun laptop
- **Pratinjau melayang**: di perangkat berkursor, menyorot nama kartu di daftar
  deck langsung memunculkan gambar kartunya tanpa perlu klik. Posisinya menyesuaikan
  agar tidak keluar layar
- **Filter "★ Di deck"** — menampilkan hanya kartu yang sudah masuk deck, sehingga
  mudah meninjau ulang isi deck sambil tetap bisa mengatur jumlah salinannya
- **Kartu di layar "Lihat deck" bisa diklik** untuk membuka gambar besar. Layar
  deck tetap terbuka di belakang popup, jadi peninjauan tidak terputus

### v3.9 — 17 Agustus 2026
- 🔧 **Fix kritis:** halaman utama tidak memuat kartu sama sekali sampai pengguna
  membuka tab lain. Penyebabnya deklarasi `const isAdmin` ikut terhapus saat data
  dipindah ke `data.js` di v3.6, sehingga inisialisasi berhenti di tengah jalan
- Ditambah **jaring pengaman inisialisasi**: tiap langkah awal dijalankan terpisah,
  sehingga satu kegagalan tidak lagi membuat seluruh halaman kosong. Kesalahan
  dicatat di Console browser (F12) untuk memudahkan penelusuran
- Seluruh fitur diuji otomatis di lingkungan DOM tiruan sebelum dirilis:
  muat awal, navigasi 4 halaman, tambah kartu, batas 3 salinan, Lihat deck,
  pratinjau deck komunitas, filter, popup kartu, dan pemilih varian artwork

### v3.8 — 17 Agustus 2026
- 🔧 **Fix:** tombol **"Lihat deck"** di Deck Builder selalu memunculkan pesan
  "Deck masih kosong" walau decknya terisi. Penyebabnya regresi dari v3.6:
  fungsi `openDeckView` dipasang langsung sebagai penangan klik, sehingga browser
  meneruskan objek Event sebagai argumen dan objek itu dibaca sebagai isi deck
- Ditambah pengaman di dalam `openDeckView`: argumen yang bukan objek data deck
  biasa akan diabaikan, sehingga kesalahan serupa tidak terulang

### v3.7 — 17 Agustus 2026
- **Filter bisa dilipat di layar HP** (masukan komunitas: bar filter memakan
  terlalu banyak ruang layar). Yang tampil hanya kolom pencarian dan tombol
  **⚙ Filter**; sisanya muncul saat tombol ditekan
- Tombol Filter menampilkan **lencana jumlah filter aktif**, sehingga pengguna
  tetap tahu ada filter yang menyala walau menunya sedang dilipat
- Header lebih ringkas di HP: tiga penghitung (Kartu unik / Ditampilkan / Deck)
  disembunyikan karena informasinya sudah ada di lencana navigasi bawah
- Tampilan desktop tidak berubah sama sekali

### Varian artwork batch 1 — 16 Agustus 2026
- **40 berkas alternate art** diunggah ke `images/` — melengkapi seluruh varian
  yang tercatat di database (33 versi MR + 7 versi SEC)
- Nama berkas ditentukan dari nomor kartu yang tercetak di tiap gambar, bukan dari
  urutan berkas asal, sehingga tidak ada risiko tertukar
- Gambar asal beresolusi 1559×2150 diseragamkan ke lebar 450 px agar konsisten
  dengan gambar kartu lain, lalu diberi watermark SAMPLE
- `index.html` tidak berubah — cukup unggah gambarnya

### v3.6 — 16 Agustus 2026
- 🔧 **Fix penting:** deck komunitas dan jadwal LGS dipindah ke berkas terpisah
  **`data.js`**. Sebelumnya keduanya ditulis di dalam `index.html`, sehingga setiap
  kali `index.html` diperbarui, deck yang ditambahkan manual ikut hilang.
  Sekarang `data.js` tidak pernah ikut diganti
- 🔧 **Fix penting:** tombol **"Lihat visual"** pada deck komunitas (dan "Lihat saja"
  pada link deck) sebelumnya menimpa deck yang sedang disusun — judul yang tampil
  salah, dan deck pengguna bisa tertimpa isi deck komunitas saat penyimpanan
  otomatis berjalan. Pratinjau kini benar-benar terpisah dari deck aktif
- Nama variabel `DECK_CONTOH` diganti `DECK_KOMUNITAS` agar sesuai nama menunya
- Kalau `data.js` gagal dimuat, aplikasi tetap berjalan dengan daftar kosong

### v3.5 — 11 Agustus 2026
- **Dukungan varian artwork (alternate art)** — kartu dengan lebih dari satu
  rarity kini bisa dipilih versi gambarnya lewat popup kartu. Versi yang dipilih
  dipakai di seluruh halaman: daftar kartu, tampilan deck, dan unduhan gambar HD
- Pilihan tersimpan per pengguna di browser (`store.art`), jadi tiap orang bisa
  menampilkan versi yang mereka miliki sendiri
- **Aturan deck tidak terpengaruh** — varian tidak dihitung terpisah, batas
  3 salinan tetap berlaku per nomor kartu apa pun versinya
- **Format link deck tidak diubah** — link yang sudah tersebar di komunitas tetap
  berfungsi. Pilihan artwork bersifat preferensi tampilan pribadi, tidak ikut di link
- Tombol varian yang berkas gambarnya belum ada otomatis ditandai tidak tersedia,
  sehingga gambar rusak tidak menyebar ke tampilan atau unduhan deck

### v3.4 — 11 Agustus 2026
- Menu **Deck Meta** diganti namanya menjadi **Deck Komunitas** (di HP: "Komunitas"),
  termasuk judul halaman dan teks pendukungnya. Ikon 🏆 tetap
- Nama teknis tidak diubah: `#meta`, `data-page="meta"`, `id="metaPage"`,
  `renderMeta`, dan sejenisnya tetap sama, jadi bookmark `#meta` tetap berfungsi

### Perbaikan data gambar — 10 Agustus 2026
- 🔧 **Fix:** file `images/EB01-007.jpg` dan `images/EB01-009.jpg` tertukar
  (EB01-007 = Spiritual Resonance Vision, EB01-009 = Take on Two Winter Soldier).
  Hanya file gambarnya yang salah nama — data kartu di database sudah benar
- Audit menyeluruh 200 gambar dilakukan dengan membaca nomor tercetak di pojok
  tiap kartu: tidak ada pasangan lain yang tertukar

> Catatan: tanggal pada versi v1.0–v3.0 adalah perkiraan dari urutan pengerjaan,
> bukan catatan waktu yang tercatat otomatis. Silakan koreksi kalau ada yang keliru.

### v3.3 — 10 Agustus 2026
- Keterangan di halaman Turnamen: imbauan **menghubungi toko langsung** untuk
  konfirmasi jadwal, format, dan biaya ikut, serta anjuran **gabung grup WhatsApp
  komunitas tiap toko** karena pengumuman biasanya lewat sana lebih dulu
- Field opsional **`hp`** (nomor WhatsApp toko) dan **`wa`** (link grup WhatsApp)
  pada data LGS — tombol "Chat toko" dan "Grup WA" otomatis muncul kalau diisi,
  dan tidak ditampilkan kalau dikosongkan

### v3.2 — 10 Agustus 2026
- **Tab baru 📅 Turnamen** — jadwal weekly tournament Marvel Hero Rush di 5 Local
  Game Shop area Jakarta (6 sesi per minggu), dengan tautan Google Maps tiap toko
- Panel **"Hari ini"** otomatis menyorot jadwal sesuai hari saat halaman dibuka;
  kalau hari itu kosong, diberi keterangan dan diarahkan ke daftar hari lain
- Kartu per hari diurutkan mulai dari hari ini, hanya menampilkan hari yang ada
  jadwalnya. Ditambah daftar ringkas per toko
- Label navigasi memakai versi pendek di layar HP agar empat tab tetap nyaman
- Catatan tanggal pembaruan jadwal dan imbauan konfirmasi ke toko sebelum datang

### v3.1 — 10 Agustus 2026
- **8 kartu baru** dari Starter Deck: seri Hero File nomor 012 dan 013 di
  SD01–SD04. Total database kini **208 kartu**
  - SD01-012 Iron Man (Lv6 R-2 6000) · SD01-013 Hulk (Lv3 R-1 4500)
  - SD02-012 Thor (Lv3 R-4 2500) · SD02-013 Vision (Lv2 R-3 2500)
  - SD03-012 Captain America (Lv4 R-1 5500) · SD03-013 Falcon (Lv3 R-2 3500)
  - SD04-012 Ant-Man (Lv3 R-0 5500) · SD04-013 Hawkeye (Lv5 R-5 3500)
- Semuanya kartu tanpa teks efek (vanilla)
- Grafik sebaran jarak serangan di panel deck diperluas ke **R-5**, karena
  Hero File Hawkeye memperkenalkan jarak baru yang sebelumnya belum ada

### v3.0 — 7 Agustus 2026 · restrukturisasi navigasi
- **Tiga halaman terpisah** dengan navigasi tab (di HP menjadi bilah bawah):
  - 🃏 **Kartu** — halaman utama, database kartu tanpa panel deck sehingga grid
    memakai seluruh lebar layar dan gambar kartu tampil lebih besar
  - 🛠 **Deck Builder** — daftar kartu + panel deck bersebelahan seperti sebelumnya
  - 🏆 **Deck Meta** — galeri deck komunitas
- **Halaman Deck Meta** menggantikan tombol ★: kartu deck lebih besar dengan strip
  pratinjau 4 kartu Lv tertinggi, bar komposisi warna, statistik, kredit pembuat,
  dan filter berdasarkan kombinasi warna
- Navigasi lewat hash (`#cards`, `#build`, `#meta`) sehingga tiap halaman bisa
  di-bookmark, dan tombol maju/mundur browser berfungsi
- **Link deck lama tetap aman** — `#d=` diperiksa lebih dulu sebelum navigasi
  halaman diproses, lalu otomatis membuka Deck Builder
- Panel admin pembuat kode deck meta dipindah ke halaman Deck Meta
- Penghitung jumlah kartu hasil filter dan jumlah kartu di deck tampil di tab

### v2.7 — 7 Agustus 2026
- **Cloudflare Web Analytics aktif** — statistik pengunjung mulai tercatat,
  tanpa cookie dan tanpa pelacakan individu

### v2.6 — 7 Agustus 2026
- Blok **Cloudflare Web Analytics** disiapkan di akhir `index.html`, masih
  dinonaktifkan (dikomentari). Tinggal tempel token dan buang tanda komentar
  untuk mengaktifkan — lihat bagian "Statistik pengunjung" di bawah

### v2.5 — 7 Agustus 2026
- Deskripsi deck contoh dikosongkan — tiap deck kini hanya menampilkan nama,
  kredit pembuat, komposisi warna, jumlah kartu, dan rata-rata level
- Blok deskripsi otomatis disembunyikan kalau `ds` kosong, jadi tidak ada ruang
  menggantung di kartu deck

### v2.4 — 7 Agustus 2026
- Deck contoh keempat: **Merah – Kuning** oleh Katalio — mesin [Machine]/[Ultron]
  dengan 20 kartu Lv1 sebagai fondasi
- Deskripsi keempat deck contoh dilengkapi (sebelumnya sempat berisi teks sementara)
- URL repository di komentar kepala file diperbarui ke nama repo yang sekarang

### v2.3 — 7 Agustus 2026
- Deck contoh diganti dengan **tiga deck yang sedang banyak dipakai di komunitas**
  (Merah–Hijau, Merah–Biru, Biru–Hijau) — semuanya karya Fadhel
- Kredit pembuat deck ditampilkan pada tiap deck contoh (field `cr`)
- Pembuat kode di mode admin kini punya kolom kredit pembuat

### v2.2 — 7 Agustus 2026
- **Deck contoh bawaan** — tombol ★ di panel deck membuka daftar deck contoh
  (Ultron Engine, Quantum Tempo, Prune Aggro) lengkap dengan komposisi warna,
  rata-rata level, dan penjelasan gaya main. Bisa disimpan sebagai deck sendiri
  atau dilihat isinya dulu; deck yang sedang disusun tidak tertimpa
- **Mode admin** (`?admin=1`) — pembuat kode deck contoh yang hanya tampil untuk
  pemilik situs, menghasilkan potongan kode siap tempel ke `DECK_CONTOH`
- Daftar deck contoh hanya bisa diubah oleh pemilik repository — tidak ada jalur
  bagi pengguna untuk mengirim deck ke situs, jadi tidak perlu moderasi

### v2.1 — 7 Agustus 2026
- **Validasi aturan deck** di panel: memperingatkan kalau deck memakai lebih dari
  2 warna, ada kartu melebihi batas salinan, atau jumlah kartu melewati target.
  Menampilkan konfirmasi hijau kalau deck sudah sah
- **Filter trait**: dropdown 16 trait (Avengers, Machine, GOTG, Asgard, Wakanda,
  Hydra, Mutant, Fantastic Four, S.H.I.E.L.D., dll)
- **Filter mekanik**: 8 tombol cepat berdasarkan pola pada teks efek kartu —
  Prune (30 kartu), Counter (22), BATTLE-BASE move (18), Pasang (15),
  Kartu tertutup (24), Trigger RETREAT (28), Tarik kartu (16), Turunkan Power (14).
  Bisa dikombinasikan dengan filter lain
- **Statistik deck diperluas**: rata-rata Level, rata-rata Power, total Power,
  jumlah kartu unik, sebaran jarak serangan (R-0 s/d R-4), dan 8 trait terbanyak

### v2.0 — 6 Agustus 2026
- Bagikan deck sebagai **link**: deck disandikan di dalam URL, penerima bisa
  langsung melihat atau menyimpannya sebagai deck sendiri tanpa menimpa deck mereka
- Unduh gambar deck **resolusi tinggi** dengan pilihan skala; resolusi menyesuaikan
  otomatis dengan kemampuan perangkat (Safari iOS punya batas kanvas lebih ketat)
- `og-image.jpg` — preview bergambar saat link dibagikan di WhatsApp / media sosial
- 🔧 **Fix:** gambar kartu kini dimuat bertahap saat di-scroll (lazy loading dengan
  teknik opacity, bukan `display:none`). Bandwidth per kunjungan turun dari ±16 MB
  menjadi ±0,7–3 MB — kapasitas naik 5–20× lipat

### v1.9 — 5 Agustus 2026
- Tampilan **grid**: gambar kartu tampil besar, bisa diganti ke tampilan daftar;
  pilihan tampilan tersimpan otomatis
- **Popup kartu**: klik gambar atau nama kartu → artwork besar + detail lengkap +
  tombol tambah ke deck. Tutup dengan ✕, klik latar, atau Escape
- Tautan TikTok di header dan footer
- Fitur cetak kartu proxy (PDF, 63×88 mm, 9 kartu per A4) **ditunda** —
  kode tersimpan di `backup_dengan_proxy.html`

### v1.8 — 5 Agustus 2026
- Watermark **SAMPLE** pada seluruh 200 gambar kartu
- Koleksi gambar **lengkap 200/200**: BP01, PB01, EB01, SD01–SD04, TB01
- 🔧 **Fix:** empat kesalahan penamaan gambar — PB01-002↔003, PB01-006↔007,
  PB01-010↔011 tertukar, dan `SD02-11` → `SD02-011`
- Fitur unggah gambar oleh pengguna **dihapus** agar tampilan kartu seragam
  untuk semua orang dan tidak bisa diubah pihak lain

### v1.7 — 5 Agustus 2026
- Halaman **tampilan deck untuk dibagikan**: grid kartu dengan badge jumlah salinan
- Unduh tampilan deck sebagai gambar PNG
- Ganti nama deck
- 🔧 **Fix:** gambar dari folder `images` tidak muncul — penyebabnya urutan ekstensi
  (`.png` dicoba lebih dulu padahal file `.jpg`) dan placeholder yang menutupi gambar

### v1.5 — 4 Agustus 2026
- **Versi publik**: deck tersimpan otomatis di browser, bisa menyimpan beberapa
  deck sekaligus
- Dukungan gambar kartu dari folder `images/`
- Tautan ke halaman kartu di situs resmi pada setiap kartu
- Keterangan fan-made dan penghormatan hak cipta di footer

### v1.1 — 4 Agustus 2026
- Ukuran deck default **50 kartu**, maksimal **3 salinan** per kartu (aturan resmi)
- Teks efek kartu selalu tampil tanpa perlu diklik

### v1.0 — 4 Agustus 2026 · versi pertama
- Database **200 kartu**: BP01, PB01, PR, SD01–SD04, lengkap dengan stat dan
  teks efek bahasa Indonesia
- Pencarian nama / efek / trait; filter warna, seri, level, jarak, rarity
- Panel deck dengan kurva level, komposisi warna, penghitung ukuran deck
- Salin daftar deck sebagai teks

---

## Aturan resmi Marvel Hero Rush (rujukan lengkap untuk Deck Lab)

> Bagian ini kumpulan **seluruh** aturan permainan yang dipakai Deck Lab, supaya sesi
> Claude mana pun — termasuk percakapan baru tanpa riwayat chat — bisa langsung paham
> konteks aturan cukup dari README ini. **Wajib diperbarui** setiap ada rulebook resmi
> baru, errata, atau set dengan mekanik baru — catat di tabel "Riwayat pembaruan aturan"
> di bawah, jangan menimpa tanpa jejak.
>
> **Sejak v6.59 (24 September 2026) acuan utamanya adalah Comprehensive Rules Ver. 1.03
> RESMI dari Jason** (penerbit Marvel Hero Rush), dikonfirmasi pemilik. Halaman Panduan
> Bermain di situs sudah ditulis ulang total mengikuti dokumen ini, lengkap dengan nomor
> pasalnya.

### Sumber & tingkat keotoritatifan

1. **Marvel Hero Rush Comprehensive Rules Ver. 1.03 — versi resmi Jason** (bahasa
   Inggris, "Updated Terminology", pembaruan 12 Agustus 2026; riwayat revisi 1.00
   16 Jun → 1.01 24 Jun → 1.02 23 Jul → 1.03 12 Agu 2026). **Acuan utama** untuk semua
   aturan dan istilah. Berkas dikirim pemilik 24 September 2026 (simpan salinannya di
   folder internal, bukan di repo).
2. **Teks kartu itu sendiri** (`cards.js`) — untuk filter/mekanik di kode, tetap cocokkan
   ke **teks kartu**. Satu-satunya beda istilah dengan rulebook resmi: kartu mencetak
   **AIR STRIKE**, rulebook menulis **AIR-ATTACK** (305.5) — kode & filter tetap
   `AIR STRIKE`, Panduan menyebut keduanya. Kartu ID memakai `[...]`, kartu EN memakai 【】.
3. **Poster cetak CARDFUN / PT. Jason Entertainment Indonesia** ("Area Permainan" &
   "Tata Cara Bermain") — dulu acuan utama; sekarang cuma pelengkap. Kalau bertentangan
   dengan rulebook resmi, **rulebook yang menang**. Panduan lama (disusun dari poster)
   menampilkan "Adjustment Phase" sebagai fase tersendiri — di rulebook resmi itu cuma
   langkah pertama Battle Phase (lihat di bawah).
4. ~~Comprehensive Rules 1.03 terjemahan tidak resmi~~ — **tidak dipakai lagi**; digantikan
   versi resmi di poin 1 (isi pasalnya sama, istilahnya dulu banyak yang beda).
5. **Penjelasan pemilik dari pengalaman meja** — untuk celah yang tidak diatur rulebook
   (mis. aturan pertandingan/turnamen).
6. **CR 1.04/1.05 (China)** — terjemahan tidak resmi MHR Deck Lab (`Marvel_Hero_Rush_Comprehensive_Rules_V1.05_EN.docx`)
   dan ringkasan `MHR_CR_1.05_New_and_Changed_Rules.pdf` di repo internal; PDF dibuat dengan
   `tools/cr105-new-and-changed/build.js` (lihat entri v8.04). Hanya pelengkap: untuk event Indonesia
   acuan tetap CR 1.03. Aturan baru 1.04/1.05 di Panduan diberi label NEW.

### Konstruksi deck (101, 201.7)

- Deck **tepat 50 Character**; maksimal **2 warna** (101.1.c)
- Maksimal **3 kartu dengan nama Character yang sama** (101.1.d). Nama = seluruh teks nama
  termasuk julukan dalam kurung (201.7.b). Nama sama dengan nomor/rarity berbeda
  (201.7.e) **atau bahasa cetak berbeda** (201.7.d) tetap dihitung satu nama. Kode
  `perNama` di Deck Builder mengelompokkan per `nm` (nama ID) — sudah sesuai (dicek
  v6.59: tidak ada nama EN yang sama tapi nama ID-nya beda, selain beda spasi)
- Rush Point Deck: **9 Rush Point**, bebas (101.2) — tidak dikelola di Deck Lab
- 6 warna (201.5.b): Merah, Kuning, Biru, Hijau, **Orange, Purple** (dua terakhir belum
  terbit — database baru 4)
- **Rarity resmi — pertanyaan lama GR/R vs C/HR/LR TERJAWAB (201.14 / 202.6):**
  Character: R, SR, GR, UR, MR (Alt Art tingkat 1), SEC (Alt Art tingkat 2), HR (Alt Art
  tingkat 3), LR (Legendary Alt Art), PR, ER, TR. **C hanya untuk Rush Point.** Semua
  rarity di database (R, SR, GR, UR, MR, SEC, HR, PR, ER, TR) valid; LR belum ada. Urutan
  HR di atas SEC mengonfirmasi koreksi v6.56. Arti & urutan ini dipakai `RARITY_INFO` /
  `RARITY_ORDER` di `index.html` (dropdown filter + tooltip lencana)
- Menang (103.1): **(a)** 9 Rush Point di Timeline sendiri, **(b)** Deck lawan berisi
  0 kartu (state-based — apa pun penyebabnya), **(c)** efek kartu menyatakan pemenang

### Persiapan & struktur giliran (302, 303)

- Urutan persiapan (303.1): kocok Deck → taruh Rush Point Deck → tentukan pemain pertama
  dengan cara yang disepakati → tarik **6** → **ganti tangan awal**: pemain pertama dulu,
  lalu pemain kedua; kartu yang **dipilih** (boleh sebagian, boleh semua) ditaruh
  tertutup di **bawah** Deck, tarik sejumlah sama, lalu kocok Deck. Sekali keputusan per
  pemain. **Koreksi v6.59:** Panduan lama bilang wajib mengembalikan seluruh 6 kartu —
  salah. (Simulator draw di Deck Lab sejak awal sudah pakai mulligan sebagian, dan sengaja
  membolehkan berulang untuk eksplorasi.)
- **6 fase** (303.2): Start of Turn → Draw (tarik 2) → Action → Battle → Counter → End.
  **Tidak ada "Adjustment Phase"** — koreksi v6.59 (Panduan lama menampilkan 7 fase)
- **Action Phase** (303.2.a.3): Base Deployment (1 kartu HAND → BASE tertutup, lalu tarik
  1; maks 1×) · Action CALL (maks 3×; **1× di giliran pertama pemain pertama**,
  303.2.a.3.1.2.3) · BATTLE-BASE MOVE (1× per Character per giliran; Character yang baru
  masuk FIELD giliran ini tidak boleh, kecuali yang baru dibuka dari Face-Down Card —
  301.22.b) · aktifkan [ACTI]/[COUNTER-ACTI]
- **Battle Phase** (303.2.a.4): dilewati pemain pertama di giliran pertamanya (303.2.a.4.1).
  Langkah pertama: Turn Player boleh **sekali** menyusun ulang posisi sampai 4 Character
  di BATTLE (bukan movement) — **koreksi v6.59**, Panduan lama bilang "sepuasnya/tidak
  terbatas". Lalu menyerang FRONT → WING (urutan dua WING bebas) → BACK; 1 kesempatan
  per Character; tidak menyerang = kesempatan hilang; serangan yang sudah dinyatakan
  terkunci
- Tiap battle: **Select Target Step** (target Character di BATTLE lawan atau Weakness
  dalam R; target tidak sah → pilih ulang; penyerang keluar FIELD/tidak bisa menyerang/
  tidak ada target → battle selesai) → **Counter Step** (lawan dulu, bergantian: COUNTER
  CALL maks 1× per giliran per pemain / [COUNTER-ACTI] / pass; dua pass berturut-turut
  → lanjut) → **Confirmation Step** (Attack Power lebih besar Win the Fight, yang kalah
  RETREAT; sama = BOTH LOSE, keduanya RETREAT; vs Weakness = Turn Player menaruh kartu
  teratas Rush Point Deck-nya ke Timeline)
- **Counter Phase** (303.2.a.5): seperti Counter Step, COUNTER CALL maks 1× per giliran
  per pemain di fase ini
- **End Phase** (303.2.a.6): trigger akhir giliran (yang muncul belakangan terlewat) →
  efek "giliran ini" berakhir → Turn Player buang sampai **9** kartu di HAND
- **Area** (302): BATTLE = FRONT/2×WING/BACK (masing-masing maks 1); **BASE maks 6**
  (302.6, Character + Face-Down Card); RETREAT & VOID terbuka, tanpa batas; HAND tanpa
  batas selama giliran; Attached Card tidak dihitung dalam batas area (301.25.k)
- **Jarak serangan** (303.2.a.4.3.1.1): tiap langkah = 1, BACK sendiri → WING → FRONT →
  FRONT lawan → WING lawan → BACK lawan. R minimal: dari FRONT 1/2/3, dari WING 2/3/4,
  dari BACK 3/4/5 (ke FRONT/WING/BACK lawan). R 0 atau tanpa target sah = tidak bisa
  menyerang (303.2.a.4.6)

### Biaya CALL (kurva level, 301.19)

- **Lv1–3**: PLACE langsung dari HAND ke FIELD
- **Lv4+**: RETREAT 1+ Character di **FIELD sendiri (BATTLE maupun BASE)** yang total
  Lv-nya sama persis, lalu PLACE. **Koreksi v6.59:** Panduan lama menulis "di BATTLE"
- Face-Down Card di BASE boleh di-RETREAT untuk membayar, dihitung **Lv1** per kartu
  (301.21.g)
- Istilah resmi **CALL** (bukan "Summon") — label statistik di panel deck sekarang
  "Biaya CALL (gratis/bayar)"

### Kemampuan kunci (305) — istilah resmi = istilah kartu

| Istilah kartu | Rulebook resmi | Pasal | Definisi ringkas | Jumlah kartu (ID/EN) |
|---|---|---|---|---|
| `[COUNTER]` | COUNTER | 305.1 | [AUTO] (HAND): boleh dipanggil lewat COUNTER CALL (Counter Step / Counter Phase) | 23 total (lihat pecahan di bawah) |
| `[BLOCK]` | BLOCK | 305.2 | [COUNTER-ACTI] (BATTLE, 1×/giliran): kalau kartu ini bisa jadi target penyerang lawan, alihkan target ke kartu ini | 1/1 |
| `[DOUBLE ATTACK]` | DOUBLE ATTACK | 305.3 | [AUTO] (BATTLE): kesempatan serang kedua | 2/2 |
| `ASSAULT` | ASSAULT | 305.4 | [AUTO] (BATTLE): Win the Fight saat menyerang = juga dihitung berhasil menyerang Weakness | 2/2 |
| `AIR STRIKE` | **AIR-ATTACK** | 305.5 | [AUTO] (BATTLE): boleh menyerang posisi BATTLE berisi Character seolah Weakness | 1/1 |
| `UNIQUE` | UNIQUE | 305.6 | [AUTO] (FIELD): tidak boleh ada kartu bernama sama di FIELD sendiri; tak bisa hilang. Face-Down Card yang terhalang UNIQUE tidak dibuka, cuma diperlihatkan (301.22.d) | 6/4 |

Jenis efek (201.10): **[TRIG]** Trigger (merah; opsional kalau ada "may/boleh", selain itu
MANDATORY) · **[AUTO]** (hijau, terus-menerus) · **[ACTI]** (biru, Action Phase sendiri) ·
**[COUNTER-ACTI]** (juga di Counter Phase siapa pun & Counter Step) · **Ability** (kata kunci
hitam). Dihitung dari 208 kartu (ID/EN): **TRIG 120/111 · AUTO 65/61 · ACTI 42/37**.
Urutan resolusi (304.1.g): kalau kedua pemain memicu efek bersamaan, Turn Player
mengurutkan efeknya dulu, lalu lawan; trigger dari HAND tidak perlu diumumkan.

### Counter — dua jenis berbeda (jangan disamakan)

Filter "Counter" lama sempat menghitung total 23 kartu yang sebenarnya dua mekanik
berbeda (sudah dipecah di UI sejak v6.15):

- **Counter call (9 kartu)** — kartu ber-`[COUNTER]`, di-**COUNTER CALL** dari HAND saat
  Counter Step atau Counter Phase, ikut biaya CALL biasa (Lv1–3 gratis / Lv4+ RETREAT
  setara dari FIELD). Maks **1× per pemain per giliran** di tiap fase itu
  (303.2.a.4.3.2.3.1.1, 303.2.a.5.2.1.1). Bimodal: Lv1/Lv3 gratis (5 kartu), Lv6 bayar
  RETREAT total Lv6 (4 kartu) — tidak ada Lv4/Lv5.
- **Counter efek / `[COUNTER-ACTI]` (14 kartu)** — yang bekerja efeknya, bukan pemanggilan
  kartu. Zona sumber efek menentukan syaratnya: **HAND** (3 kartu), **FIELD** (7, sekali
  per giliran), **BACK** (1), **BATTLE** (3, sekali per giliran — salah satunya `[BLOCK]`).
- Tidak ada kartu yang punya keduanya sekaligus (0 tumpang tindih)
- 3 kartu masuk BATTLE **tanpa** biaya CALL karena mekanismenya Swap (301.18) / Attach
  (301.25), bukan CALL: `BP01-061`, `SD04-001`, `BP01-096`

### Aturan inti yang sering dipakai (301)

- Prioritas (301.1): efek "tidak bisa" > efek "bisa" > aturan "tidak bisa" > aturan "bisa"
- Attack Power/Lv/R minimal 0, tanpa batas atas; pengurangan melewati 0 tetap tercatat
  (301.8/10/11). Attack Power diturunkan efek jadi 0 → otomatis RETREAT, terkunci (301.16)
- **Injured** (301.9): Attack Power saat ini < aslinya tapi bukan 0
- Face-Down Card (301.21): kehilangan efek, area tertutup, hanya pemilik yang boleh lihat
- Swap (301.18), Attach/detach (301.25–26), Look At vs Reveal (301.27–28), Random (301.29,
  lawan yang menentukan), GAINED vs Lose (301.31–32, Lose menang), Up to X / Any Number /
  All (memilih 0 = tidak dijalankan), After doing so (301.38), Immunity (301.39, tidak
  bisa jadi target efek), Your side / Opponent's side (301.47–48), Leave the FIELD =
  kartu baru, status kembali asli (301.45)
- Istilah baru 1.03: Attacking / Has Attacked / Has Been Attacked / In Battle / Has
  Battled (301.49–53)

### Errata resmi

- **Errata V.1** dari tim MHR Indonesia (diterapkan v6.12–v6.13): 12 kartu bernama +
  reprint `SD01-018` (13 file gambar total, `BP01-046` punya 2 varian art) direvisi
  teksnya — baik di database (`cards.js`, field `er:"V.1"`) maupun di **gambar
  kartunya sendiri**. Ditandai badge "Errata" di UI. Gambar versi Inggris tidak diubah
  (errata bersumber Bahasa Indonesia).
- **Errata V.2** (diterapkan v6.92, 13 Oktober 2026): `BP01-061` 「Follow Shadow」 New Black Panther —
  "set cards" / "kartu tertutup" menjadi "cards" / "kartu" (biaya RETREAT 2 kartu apa saja di BASE). Teks Indonesia
  **dan** Inggris diubah, di `cards.js` (`er:"V.2"`) maupun di 4 gambar kartu (UR & MR, `images/` dan `images/en/`).

### Field yang belum diimplementasikan / masih terbuka

- **SEASON (201.8)** — dulu disebut "Environment": kode `S+angka` di kiri bawah nama,
  bertambah seiring rilis dan berkaitan dengan event permainan. `cards.js` **belum**
  menyimpannya. Kalau penerbit mulai memakai SEASON untuk format/rotasi turnamen, perlu
  field `season` + filter/validasi.
- **Rarity LR** — resmi ada, belum ada kartunya di database.
- **Warna Orange/Purple** — resmi ada, belum terbit.

### Riwayat pembaruan aturan (tabel ini sendiri — beda dari § Riwayat Update di atas
yang mencatat perubahan kode/data)

| Tanggal | Sumber | Yang berubah/ditemukan |
|---|---|---|
| 17 Agustus 2026 | Comprehensive Rules 1.00 | Baseline pertama: 50 kartu, 2 warna, 3/nama, kurva level, dll. (diterapkan v5.1) |
| 26 Agustus 2026 | Comprehensive Rules 1.03 (tidak resmi) | Nama kemampuan kunci berganti (Respond/Intercept/Combo/dst.), field Environment baru, revisi aturan target R=0, rarity resmi beda dari database (belum sinkron) |
| 26 Agustus 2026 | Penjelasan pemilik + `cards.js` | Taksonomi Counter call (9) vs Counter efek (14), urutan detail COUNTER STEP |
| 28 Agustus 2026 | Poster cetak resmi CARDFUN/Jason Entertainment | Istilah kemampuan **kartu & poster cocok**, rulebook 1.03 yang menyimpang — kode tetap ikut teks kartu; ditemukan BASE maks 6 kartu, syarat menang eksplisit, Battle Phase dilewati di giliran pertama pemain pertama |
| 2 September 2026 | Konsolidasi (bukan sumber baru) | Bagian ini pertama kali disusun dari seluruh temuan di atas jadi satu rujukan tunggal di README, supaya sesi baru tidak perlu membaca ulang riwayat percakapan |
| 3 September 2026 (v6.23) | Klarifikasi pemilik (bukan aturan baru, cuma perjelas teks) | Halaman Panduan Bermain § "Cara Menang" (ID & EN) dan bagian "Konstruksi deck" di atas diperjelas: kondisi menang #2 (deck utama lawan habis) sekarang eksplisit menyebut lawan **langsung dinyatakan kalah** saat itu juga, bukan cuma "tidak bisa menarik kartu". Sekalian dikoreksi typo di README: baris "9 kartu Rush Point ditaruh di TIMELINE **lawan**" seharusnya TIMELINE **sendiri** (sudah benar di teks Panduan Bermain, README yang salah ketik) |
| 3 September 2026 (v6.24) | Comprehensive Rules 1.03 § 103 "Winning the Game" (dibaca langsung dari Google Docs, bukan cuma diingat dari riset 26 Agustus) | Kondisi menang #2 dikoreksi jadi **state-based** — rulebook cuma bilang "deck lawan punya 0 kartu", bukan "dipicu saat lawan mencoba menarik" seperti kalimat v6.23 sebelumnya; berlaku baik kartu terakhir baru ditarik maupun deck dikosongkan via efek kartu. Ditambahkan **kondisi menang #3**: efek kartu bisa langsung menyatakan pemenang (103.1.c) — belum ada kartu di database yang memakainya per hari ini, tapi kondisinya tercantum eksplisit di rulebook. Pemilik dikonfirmasi lebih dulu sebelum diterapkan (poster resmi tetap lebih otoritatif dari rulebook 1.03 kalau suatu saat bertentangan) |
| 24 September 2026 (v6.59) | **Comprehensive Rules Ver. 1.03 resmi dari Jason** (dikonfirmasi pemilik) | Jadi acuan utama, menggantikan terjemahan tidak resmi & poster. Isi pasal sama dengan 1.03 lama, tapi istilah kini **cocok dengan kartu** (COUNTER/BLOCK/DOUBLE ATTACK/ASSAULT/UNIQUE, CALL, Base Deployment, BATTLE-BASE MOVE, Win/Lose the Fight, BOTH LOSE, SEASON) — kecuali AIR-ATTACK vs AIR STRIKE di kartu. Pertanyaan rarity **terjawab** (C cuma Rush Point; GR/R/HR/LR resmi). Tiga **koreksi** ke Panduan lama: mulligan boleh sebagian; biaya CALL Lv4+ dari FIELD (bukan cuma BATTLE); tidak ada Adjustment Phase — susun ulang posisi cuma sekali di awal Battle Phase. Panduan Bermain ditulis ulang total |

> **Untuk pemilik:** kalau ada pembaruan resmi dari Jason/MHR Indonesia (rulebook versi
> baru, errata baru, set kartu dengan mekanik baru), cukup kasih tahu di sesi Claude mana
> pun — bagian ini akan diperbarui, dicatat di tabel riwayat di atas, dan (kalau berdampak
> ke kode) tercermin juga di § Riwayat Update seperti biasa.

## Rencana / ide berikutnya

- [x] ~~Cetak kartu proxy (PDF A4, khusus mode admin)~~ — selesai di v5.7
- [x] ~~Impor deck dari teks (pasangan dari "Salin daftar deck")~~ — selesai di v6.16
- [x] ~~Navigasi ◀ ▶ / panah keyboard di dalam popup kartu~~ — sudah ada sebelum
  v6.18 (baru dikonfirmasi lewat tes); kartu terkait di popup ditambahkan di v6.18
- [x] ~~Duplikat deck untuk mencoba variasi~~ — selesai di v6.18
- [x] ~~Filter mekanik untuk kemampuan kunci rulebook (BLOCK, ASSAULT, AIR STRIKE, UNIQUE)~~
  — selesai di v6.18, sekalian statistik biaya Summon di panel ringkasan deck
- [x] ~~Siapkan warna Orange & Purple saat setnya terbit~~ — taksonomi warna
  otomatis selesai di v6.18; tinggal tambah kartunya sendiri ke `cards.js` nanti
- [x] ~~Filter bar bisa dilipat di HP~~ — sudah ada sebelum v6.18 (dikonfirmasi
  lewat tes), tidak tercatat di daftar ini sebelumnya
- [x] ~~Submission deck dari komunitas dengan batasan moderasi~~ — selesai di v6.18
- [x] ~~Pelacakan koleksi kartu yang dimiliki~~ — selesai di v6.37 (Phase 4),
  halaman "Dashboard Saya" § Koleksi Kartu Saya; dirombak jadi grid galeri besar
  + batas salinan dinaikkan ke 1000 (dari 3) di v6.38
- [x] ~~Galeri deck komunitas dengan like + komentar~~ — selesai di v6.37 (Phase 5)
- [ ] Deck builder menyorot kartu yang belum dimiliki (stretch dari Phase 4,
  sekarang lebih mudah karena data koleksi sudah ada)
- [ ] Gambar kartu resolusi lebih tinggi (>450 px) untuk hasil unduhan lebih tajam
- [ ] Update database saat set kartu baru rilis
- [ ] Pertimbangkan Cloudflare Pages jika bandwidth mendekati batas
