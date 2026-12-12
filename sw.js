/* ===================================================================
   MHR DECK LAB — service worker
   ===================================================================
   Tujuan: (1) bisa di-"Add to Home Screen" dan tetap jalan tanpa internet,
   (2) gambar kartu dilayani dari cache setelah kunjungan pertama (hemat
   bandwidth GitHub Pages).

   PENTING soal strategi cache — ini yang paling sering bikin bingung:
   - index.html, cards.js, data.js, manifest.json  → NETWORK-FIRST.
     Kalau online, SELALU ambil versi terbaru dari server dulu (dan cache-nya
     diperbarui diam-diam). Cache cuma dipakai kalau benar-benar offline.
     Ini supaya update situs (versi baru, jadwal LGS baru di data.js, dst)
     langsung kepakai — tidak mengulang masalah "kok masih versi lama" yang
     pernah terjadi karena cache browser biasa.
   - v8.36: berkas ber-?v= selain HTML (cards.js?v=8.34, sim/sim.js?v=o2.94, app.js?v=…)
     → CACHE-FIRST. (sim/index.html?v=… dan halaman HTML lain tetap network-first.) Isi satu URL ber-?v= tidak pernah berubah, jadi cukup
     diambil sekali; saat versi naik URL-nya berubah dan diambil baru, salinan
     versi lama dengan path yang sama dibuang. Dulu ikut network-first dengan
     cache:'reload', sehingga tiap buka halaman semua skrip (±325 KB situs,
     ±373 KB Battle Sim) diunduh ulang. KONSEKUENSI: mengubah berkas ber-?v=
     WAJIB menaikkan ?v=-nya; tanpa itu pengunjung lama tidak akan menerima
     perubahannya. Kalau Cloudflare sempat menyimpan isi lama di URL ?v= baru
     (cek tayang terlalu cepat), Purge saja tidak cukup: naikkan ?v= sekali lagi.
   - images/**  → CACHE-FIRST. Gambar kartu praktis tidak pernah berubah
     setelah diunggah, jadi begitu tersimpan di cache, tidak perlu diambil
     ulang dari server tiap kali. Ini yang bikin mode offline kepakai dan
     bandwidth hemat.
   - Berkas dari domain lain (CDN jsPDF/html2canvas, beacon Cloudflare)
     TIDAK disentuh sama sekali — dibiarkan lewat ke jaringan seperti biasa.

   CACHE_VERSION di bawah ini adalah versi SKEMA cache, BUKAN versi aplikasi
   (v6.x di README/footer). Cuma perlu dinaikkan kalau cara kerja cache-nya
   sendiri berubah (mis. daftar STATIC_ASSETS berubah) — bukan di setiap
   rilis. Instal service worker baru otomatis `skipWaiting()` + `clients.claim()`
   supaya versi baru langsung dipakai tanpa perlu semua tab ditutup dulu.
   =================================================================== */

const CACHE_VERSION = 'v23'; // 12 Des 2026 — gambar resmi Indonesia BP02 menimpa images/(t/)BP02-*.jpg (85 berkas; images/en/ tetap) (v22: 11 Des 2026 — images/(en/)(t/)BP02-022.jpg & 071.jpg kini cetakan UR (SEC pindah ke _SEC) (v21: 9 Des 2026 — 8 kartu BP02 bernomor sementara pindah ke nomor resmi: images/(en/)(t/)BP02-087…089, 094…098 kini berisi kartu lain (v20: 7 Des 2026 — 46 gambar BP02 di-upscale EDSR (images/(en/)(t/)BP02-028…120 yang buram + 087–096 nomor sementara) (v19: 7 Des 2026 — images/(t/)BP02-087.jpg & 088.jpg kini 500×698 (dulu 306×428; Beast & Iceman, nomor sementara) (v18: 6 Des 2026 — images/(en/)(t/)BP02-099.jpg kini Clea 「Dimensional Interference」 (dulu Spectrum salah nomor) (v17: 4 Des 2026 — images/(en/)(t/)BP02-016.jpg & BP02-078.jpg kini gambar resmi Inggris (v16: 2 Des 2026 — images/(t/)BP02-085.jpg (dulu Gambit tersembunyi) kini Storm 「Tempest Surge」 (v15: 1 Des 2026 — images/(en/)(t/)BP02-016.jpg kini Blink, Spider-Man pindah ke BP02-014 (v14: 30 Nov 2026 — gambar resmi Indonesia images/SD06-018.jpg menimpa gambar China; v13: 17 Nov 2026 — 39 gambar resmi Indonesia SD05/SD06 menimpa images/SD05-*.jpg & SD06-*.jpg (v12: 2 Nov 2026 — gambar images/BP01-043.jpg dilengkapi (errata V.1) (v11: 29 Okt images/SP01-061.jpg & _MR untuk errata V.2; v10: images/en/SP01-026.jpg; v9: v6.92 gambar BP01-061; v8: v6.65 tournaments.js)))))). Gambar cache-first, jadi wajib naik supaya HP lama ambil ulang
const CACHE_STATIC = `mhr-shell-${CACHE_VERSION}-s2`;   // v8.36: "-s2" = mulai bersih untuk aturan cache-first ?v= (cache gambar tidak ikut dibuang)
const CACHE_IMAGES = `mhr-images-${CACHE_VERSION}`;

const STATIC_ASSETS = [
  './',
  './index.html',
  './app.js', // v8.36 — skrip utama (dulu inline di index.html)
  './app.css', // v8.36 — gaya utama (dulu inline di index.html)
  './cards.js',
  './data.js',
  './manifest.json',
  './auth.js', // servis login/signup/logout + status admin (lihat window.MHRAuth)
  './decks.js', // v6.35 — servis simpan/muat/hapus deck ke akun (lihat window.MHRDecks)
  './social.js', // v6.37 — servis like+komentar galeri publik (lihat window.MHRSocial)
  './collection.js', // v6.37 — servis koleksi kartu pribadi (lihat window.MHRCollection)
  './news.js', // v6.62 — servis Berita + renderer Markdown (lihat window.MHRNews/NewsMD)
  './news-ui.js', // v6.62 — tampilan halaman Berita + editor admin
  './home-ui.js', // v6.63 — halaman Beranda
  './spoilers.js', // v6.64 — kartu yang diungkap tapi belum rilis
  './set-ui.js', // v6.64 — halaman Set & Spoiler
  './learn-ui.js', // v8.04 — Start Here: How to Play (#learn); non-gambar: CACHE_VERSION tidak dinaikkan
  './buy-us.js', // v8.03 — tombol Buy in the US + label afiliasi (non-gambar: CACHE_VERSION tidak dinaikkan)
  './tournaments.js', // v6.65 — servis data Turnamen (Supabase public.tournaments, Fase 4)
  './promo-popup.js', // v6.88 — pop-up iklan carousel (CACHE_VERSION sengaja tidak dinaikkan: berkas lokal non-gambar sudah network-first, daftar ini hanya untuk mode offline)
];

self.addEventListener('install', e=>{
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_STATIC).then(cache => cache.addAll(STATIC_ASSETS)).catch(()=>{})
  );
});

self.addEventListener('activate', e=>{
  e.waitUntil((async ()=>{
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => k !== CACHE_STATIC && k !== CACHE_IMAGES).map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method !== 'GET') return;

  const url = new URL(req.url);
  if(url.origin !== location.origin) return; // biarkan CDN/beacon lewat apa adanya

  const isImage = url.pathname.includes('/images/');

  if(isImage){
    e.respondWith((async ()=>{
      const cache = await caches.open(CACHE_IMAGES);
      const hit = await cache.match(req);
      if(hit) return hit;
      try{
        /* cache:'reload' di sini penting: kalau tidak, saat cache gambar
           kosong (mis. setelah CACHE_VERSION dinaikkan) fetch() ini masih
           bisa "ditangkap" duluan oleh HTTP cache biasa browser yang
           kebetulan masih menyimpan versi gambar lama dari sebelum
           perbaikan/penggantian file di server -- sama persis alasan
           kenapa fetch untuk aset statis di bawah juga pakai opsi ini. */
        const res = await fetch(req, {cache: 'reload'});
        if(res && res.ok) cache.put(req, res.clone());
        return res;
      }catch(err){
        return hit || Response.error();
      }
    })());
    return;
  }

  /* v8.36 — berkas ber-?v=: cache-first (lihat catatan di atas). Dokumen HTML (halaman & iframe
     sim/index.html?v=…) TIDAK termasuk: isinya kadang diubah tanpa menaikkan ?v= (mis. baris
     cards.js?v= di sim/index.html), jadi tetap network-first seperti dulu. */
  const isDoc = req.mode === 'navigate' || req.destination === 'document' || req.destination === 'iframe' || /\.html?$/i.test(url.pathname);
  if(url.searchParams.has('v') && !isDoc){
    e.respondWith((async ()=>{
      const cache = await caches.open(CACHE_STATIC);
      const hit = await cache.match(req);
      if(hit) return hit;
      try{
        const res = await fetch(req);
        if(res && res.ok){
          const copy = res.clone();
          e.waitUntil((async ()=>{
            for(const k of await cache.keys()){
              const ku = new URL(k.url);
              if(ku.pathname === url.pathname && ku.searchParams.has('v') && ku.search !== url.search) await cache.delete(k);
            }
            await cache.put(req, copy);
          })());
        }
        return res;
      }catch(err){
        const any = await cache.match(req, {ignoreSearch: true});
        if(any) return any;
        throw err;
      }
    })());
    return;
  }

  e.respondWith((async ()=>{
    const cache = await caches.open(CACHE_STATIC);
    try{
      /* cache:'reload' memaksa fetch() ini melewati HTTP cache biasa di
         browser dan benar-benar tanya ke server — soalnya kalau cuma
         mengandalkan urutan network-first di service worker ini tanpa opsi
         ini, fetch() masih bisa "ditangkap" duluan oleh HTTP cache biasa
         (tergantung header Cache-Control dari GitHub Pages), jadi isinya
         bisa saja tetap versi lama walau sudah "coba network dulu". */
      const res = await fetch(req, {cache: 'reload'});
      if(res && res.ok) cache.put(req, res.clone());
      return res;
    }catch(err){
      /* v6.61 — ignoreSearch: skrip lokal sekarang dimuat dengan "?v=6.61"
         (cache-buster), jadi saat offline cocokkan tanpa query string supaya
         salinan di cache (./cards.js dst.) tetap ketemu. */
      const hit = await cache.match(req, {ignoreSearch: true}) || await cache.match('./index.html');
      if(hit) return hit;
      throw err;
    }
  })());
});
