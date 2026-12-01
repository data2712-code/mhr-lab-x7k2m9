/* ===================================================================
   MHR DECK LAB — auth.js (login / signup / logout + status admin; v7.19 ganti kata sandi)
   ===================================================================
   Tipis di atas Supabase JS SDK (dimuat lewat <script> CDN di index.html
   SEBELUM berkas ini). Berkas ini TIDAK menyentuh DOM sama sekali — cuma
   menyediakan API di window.MHRAuth yang dipanggil dari blok <script>
   inline di index.html (pola sama seperti cards.js/data.js: data/servis
   terpisah dari markup+wiring).

   PENTING kalau site ini dipindah/di-fork: dua nilai di bawah ini AMAN
   ditaruh di kode sisi klien (anon key Supabase memang didesain publik —
   akses sesungguhnya diatur lewat Row Level Security di database, bukan
   dengan menyembunyikan key ini). JANGAN PERNAH taruh service_role key di
   sini atau di berkas manapun yang dikirim ke browser.

   v6.31 — login Google DICABUT (pemilik memilih email/password saja, tidak
   mau mengurus proses OAuth consent Google). isAdmin() ditambahkan: cek
   tabel admin_users di Supabase — tabel itu TIDAK punya kebijakan insert/
   update/delete untuk peran manapun, jadi status admin cuma bisa diberikan
   lewat SQL Editor Supabase langsung oleh pemilik, tidak pernah lewat situs
   ini sendiri (mencegah siapa pun menaikkan hak aksesnya sendiri).

   v7.48 — login Google DIPASANG LAGI (pemilik 23 Nov 2026: email Supabase soal bounce; login Google tidak mengirim email
   sama sekali dan emailnya pasti asli). Username + kata sandi tetap ada. signInWithGoogle() → Google → kembali ke situs
   (implicit flow, token di #hash dibaca SDK seperti link reset kata sandi). Akun baru dari Google mendapat username sementara
   player_xxxxxxxx (trigger handle_new_user) lalu diminta memilih username (setUsername). Akun lama dengan email Gmail yang sama
   otomatis tersambung oleh Supabase (identitas dengan email yang sama). Perlu: provider Google aktif di Supabase
   (Authentication → Sign In / Providers → Google) dengan Client ID & Secret dari Google Cloud.

   v7.50 — daftar dengan USERNAME + PIN tanpa email (pemilik 23 Nov 2026, seperti RushDee). Akun PIN memakai alamat pengganti
   acak p<16 hex>@pin.mhrdecklab.com (tidak pernah dikirimi email) dengan PIN 6–12 angka sebagai kata sandi. Masuk tetap lewat
   signIn(username, PIN). Kode pemulihan dibuat server (mhr_pin_set_recovery) dan hanya ditampilkan sekali; lupa PIN →
   resetPin(username, kode, PIN baru). Lihat mhr_decklab_v750_pin_login.sql.

   v6.32 — kolom `display_name` di tabel profiles diganti jadi `username`
   (unik, case-insensitive, 3-20 karakter huruf/angka/underscore — lihat
   USERNAME_RE) supaya orang bisa dikenali dengan nama pilihan sendiri,
   bukan cuma nama tampilan bebas yang boleh sama antar akun. Dicek
   ketersediaannya sebelum signUp() asli dipanggil.

   v6.33 — login sekarang pakai USERNAME + kata sandi, bukan email lagi.
   Supabase Auth sendiri cuma bisa login pakai email, jadi signIn() di
   bawah menerjemahkan username -> email dulu lewat fungsi database
   `verify_login` (didefinisikan di Supabase → SQL Editor; berkas migrasinya
   tidak disimpan di repo) SEBELUM
   memanggil signInWithPassword asli. Fungsi itu sengaja HANYA
   mengembalikan email kalau kata sandinya juga benar (dicek di database
   pakai hash bcrypt yang sama seperti Supabase sendiri, lewat pgcrypto) —
   supaya orang tidak bisa "memanen" alamat email cuma dengan menebak-nebak
   username satu per satu. Kalau salah (username ATAU kata sandi), pesan
   errornya sama-sama generik.

   v6.34 — fitur "Lupa kata sandi?". Ini SATU-SATUNYA tempat di seluruh
   sistem akun yang tetap minta EMAIL (bukan username) — karena itu memang
   cara resetPasswordForEmail() Supabase bekerja (mengirim link ke email),
   dan berbeda dari signIn/verify_login di atas, di sini TIDAK ada password
   yang bisa dipakai untuk "menjaga" apakah suatu email/username terdaftar,
   jadi kita sengaja TIDAK membuat fungsi "cari email dari username" untuk
   fitur ini (itu akan jadi celah panen-email tanpa penjagaan password sama
   sekali). Supabase sendiri juga tidak membocorkan apakah suatu email
   terdaftar atau tidak lewat resetPasswordForEmail() — pesan yang
   ditampilkan ke pengguna sama saja di kedua kasus. Setelah pengguna
   mengklik link di email itu, Supabase mengarahkan balik ke situs ini
   dengan sesi "pemulihan" sementara (event PASSWORD_RECOVERY) — lihat
   onPasswordRecovery() di bawah — lalu updatePassword() dipanggil untuk
   menyimpan kata sandi baru.
   =================================================================== */

(function(){
  const SUPABASE_URL = 'https://kdtohyluvkucscuwnyde.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtkdG9oeWx1dmt1Y3NjdXdueWRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkyMjgyODAsImV4cCI6MjEwNDgwNDI4MH0.0oO2jpX6iTsxDFxdprXAltUTxq5wGTEJAPwifiimmnM';

  if(typeof window.supabase === 'undefined' || !window.supabase.createClient){
    console.error('[MHR Deck Lab] Supabase SDK failed to load — check the <script> tag order in index.html (must be before auth.js).');
    window.MHRAuth = {
      ready: false,
      getSession: async ()=>null,
      onAuthChange: ()=>{},
      onPasswordRecovery: ()=>{},
      signUp: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      signIn: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      signOut: async ()=>{},
      resetPassword: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      updatePassword: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      changePassword: async ()=>({error:{message:'UPDATE_FAILED'}}),
      signInWithGoogle: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      setUsername: async ()=>({error:{message:'UPDATE_FAILED'}}),
      signUpPin: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      resetPin: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      newRecoveryCode: async ()=>({error:{message:'Supabase SDK failed to load'}}),
      isPinAccount: ()=>false,
      checkPin: ()=>'INVALID_PIN',
      providers: ()=>[],
      isTempUsername: ()=>false,
      oauthBack: ()=>null,
      isAdmin: async ()=>false,
    };
    return;
  }

  /* v7.86 — satukan permintaan BACA yang identik. Saat halaman dibuka, beberapa bagian situs memuat data yang sama
     hampir bersamaan (status login dicek dua kali: getSession() + event INITIAL_SESSION → profil, admin, super-admin,
     daftar deck, berita, koleksi … masing-masing terkirim 2×; diukur 1 Des 2026: 24 request per muat Beranda, 9 jenis
     ganda — riwayat simulator #169). Aturan:
       - hanya GET ke /rest/v1/ (bukan auth/storage/RPC); kunci = URL + header Authorization/Range/Prefer/Accept;
       - permintaan yang sedang berjalan atau selesai < 2 detik lalu dipakai bersama (setiap pemanggil dapat salinan);
       - SETIAP permintaan selain GET (simpan, hapus, RPC) mengosongkan simpanan → tidak ada data basi setelah menulis;
       - respons gagal (status bukan 2xx) tidak disimpan. */
  const DEDUP_MS = 2000;
  const dedup = new Map();      // kunci → { at, p: Promise<Response> }
  function hdr(h, k){
    if(!h) return '';
    if(typeof Headers !== 'undefined' && h instanceof Headers) return h.get(k) || '';
    if(Array.isArray(h)){ const x = h.find(e => String(e[0]).toLowerCase() === k); return x ? x[1] : ''; }
    for(const n in h) if(n.toLowerCase() === k) return h[n];
    return '';
  }
  function dedupFetch(input, init){
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if(method !== 'GET'){ dedup.clear(); return fetch(input, init); }
    if(url.indexOf('/rest/v1/') < 0 || url.indexOf('/rest/v1/rpc/') >= 0) return fetch(input, init);
    const h = init && init.headers;
    const key = url + '|' + hdr(h, 'authorization') + '|' + hdr(h, 'range') + '|' + hdr(h, 'prefer') + '|' + hdr(h, 'accept');
    const now = Date.now(), hit = dedup.get(key);
    if(hit && now - hit.at < DEDUP_MS) return hit.p.then(r => r.clone());
    const p = fetch(input, init).then(r => { if(!r.ok) dedup.delete(key); return r; }, e => { dedup.delete(key); throw e; });
    dedup.set(key, { at: now, p });
    if(dedup.size > 200) for(const [k, v] of dedup) if(now - v.at >= DEDUP_MS) dedup.delete(k);
    return p.then(r => r.clone());
  }
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { fetch: dedupFetch } });

  /* daftar listener UI yang mau tahu tiap kali status login berubah
     (dipanggil dengan (session) — null kalau logout) */
  const listeners = [];

  /* v6.34 — daftar listener terpisah, khusus event PASSWORD_RECOVERY (klik
     link "lupa kata sandi" dari email). Dipisah dari `listeners` di atas
     supaya index.html bisa membedakan "orang baru saja login biasa" dari
     "orang baru saja klik link reset kata sandi", tanpa mengubah bentuk
     callback (session) yang sudah dipakai onAuthChange() sejak v6.30. */
  const recoveryListeners = [];

  /* v7.79 — saring event yang tidak mengganti akun. Supabase SDK mengirim ulang SIGNED_IN SETIAP KALI tab kembali
     terlihat (pindah tab/jendela, HP dibuka lagi: _onVisibilityChanged → _recoverAndRefresh), dan TOKEN_REFRESHED
     ±tiap jam. Dulu tiap event itu menjalankan semua listener → ±9 request sekaligus (profiles, admin_users,
     super_admins, decks, …): penyumbang terbesar kuota Log Ingestion Supabase (pemeriksaan 1 Des 2026, riwayat
     simulator #157). Listener hanya perlu tahu bila AKUN berganti (login, logout, ganti akun); token terbaru selalu
     diambil lewat getSession() saat dipakai. SIGNED_OUT, USER_UPDATED dan PASSWORD_RECOVERY selalu diteruskan. */
  const ECHO = ['SIGNED_IN', 'TOKEN_REFRESHED', 'INITIAL_SESSION'];
  let lastUid;   // undefined = belum ada event sama sekali
  client.auth.onAuthStateChange((event, session)=>{
    if(event === 'PASSWORD_RECOVERY'){
      recoveryListeners.forEach(fn=>{ try{ fn(session); }catch(e){ console.error(e); } });
    }
    const uid = (session && session.user && session.user.id) || null;
    const same = uid === lastUid;
    lastUid = uid;
    if(same && ECHO.includes(event)) return;
    listeners.forEach(fn=>{ try{ fn(session); }catch(e){ console.error(e); } });
  });

  const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;

  async function getUsername(userId, fallback){
    try{
      const { data, error } = await client
        .from('profiles')
        .select('username')
        .eq('id', userId)
        .maybeSingle();
      if(error || !data) return fallback;
      return data.username || fallback;
    }catch(e){
      return fallback;
    }
  }

  window.MHRAuth = {
    ready: true,
    client, // diekspos kalau fase berikutnya (deck sharing, tracker) perlu query langsung

    /* Sesi yang sedang aktif (atau null). Dipanggil sekali saat halaman dimuat. */
    async getSession(){
      const { data, error } = await client.auth.getSession();
      if(error) return null;
      return data.session || null;
    },

    /* username pengguna yang sedang login (dari tabel profiles),
       fallback ke bagian sebelum @ di email kalau profil belum sempat kebaca */
    async getUsername(session){
      if(!session || !session.user) return null;
      const fallback = (session.user.email || '').split('@')[0] || 'Player';
      return getUsername(session.user.id, fallback);
    },

    /* daftarkan callback yang dipanggil tiap kali status auth berubah */
    onAuthChange(fn){ listeners.push(fn); },

    /* v6.34 — daftarkan callback yang HANYA dipanggil saat orang mendarat di
       situs ini lewat link reset kata sandi dari email (lihat komentar
       v6.34 di atas berkas ini). index.html memakainya untuk otomatis
       membuka form "simpan kata sandi baru". */
    onPasswordRecovery(fn){ recoveryListeners.push(fn); },

    /* v6.32 — username WAJIB unik (3-20 karakter, huruf/angka/underscore).
       Dicek dulu ke tabel profiles (public-read, jadi anon key boleh baca)
       SEBELUM signUp asli dipanggil, supaya orang dapat pesan error yang jelas
       ("username sudah dipakai") alih-alih error database yang generik.
       Race condition (dua orang daftar username sama nyaris bersamaan) tetap
       aman lewat unique index case-insensitive di database — kalau sampai
       lolos pengecekan ini tapi tetap bentrok, signUp asli di bawah akan
       gagal dan pesannya dipetakan lagi di index.html. */
    async signUp(email, password, username){
      const uname = (username || '').trim();
      if(!USERNAME_RE.test(uname)){
        return { data:null, error:{ message:'INVALID_USERNAME' } };
      }
      try{
        const { data: existing, error: checkErr } = await client
          .from('profiles')
          .select('id')
          .ilike('username', uname)
          .maybeSingle();
        if(!checkErr && existing){
          return { data:null, error:{ message:'USERNAME_TAKEN' } };
        }
      }catch(e){ /* cek gagal (mis. offline) — lanjut saja, constraint di
                    database tetap jadi jaring pengaman terakhir */ }
      const { data, error } = await client.auth.signUp({
        email, password,
        options: { data: { username: uname } }
      });
      return { data, error };
    },

    /* v6.33 — login pakai username, bukan email. `verify_login` di database
       yang menerjemahkan username -> email (HANYA kalau kata sandinya juga
       cocok — lihat komentar v6.33 di atas). Sesudah dapat email itu,
       signInWithPassword ASLI tetap yang menentukan sesi login (jadi kata
       sandi tetap diverifikasi ganda oleh Supabase Auth sendiri, bukan cuma
       oleh fungsi database ini). */
    async signIn(username, password){
      const uname = (username || '').trim();
      if(!uname) return { data:null, error:{ message:'INVALID_LOGIN' } };
      try{
        const { data: email, error: rpcErr } = await client.rpc('verify_login', {
          p_username: uname,
          p_password: password,
        });
        if(rpcErr || !email){
          return { data:null, error:{ message:'INVALID_LOGIN' } };
        }
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        return { data, error };
      }catch(e){
        return { data:null, error:{ message:'INVALID_LOGIN' } };
      }
    },

    async signOut(){
      const { error } = await client.auth.signOut();
      return { error };
    },

    /* v6.34 — kirim link reset kata sandi ke EMAIL (bukan username — lihat
       komentar v6.34 di atas berkas ini untuk alasannya). redirectTo
       diarahkan balik ke halaman ini sendiri (origin + path saat ini),
       supaya sesudah diklik, pengguna kembali ke situs ini juga (bukan ke
       domain lama data2712-code.github.io kalau kebetulan itu yang lagi
       dibuka). */
    async resetPassword(email){
      const addr = (email || '').trim();
      if(!addr) return { error:{ message:'INVALID_EMAIL' } };
      try{
        const { error } = await client.auth.resetPasswordForEmail(addr, {
          redirectTo: window.location.origin + window.location.pathname,
        });
        return { error };
      }catch(e){
        return { error:{ message:'RESET_FAILED' } };
      }
    },

    /* v6.34 — simpan kata sandi baru. HANYA berhasil kalau sesi saat ini
       adalah sesi "pemulihan" dari link reset (event PASSWORD_RECOVERY) —
       itu aturan Supabase Auth sendiri, bukan sesuatu yang perlu dicek lagi
       di sini. Dipanggil dari form yang muncul lewat onPasswordRecovery(). */
    /* v7.19 — GANTI kata sandi saat sedang login (bukan lewat link email).
       1) kata sandi saat ini diverifikasi dengan signInWithPassword(email akun ini) —
          kalau salah, Supabase TIDAK menghapus sesi yang sedang aktif; kalau benar,
          sesinya diperbarui (jadi syarat "baru saja login" untuk setelan Secure
          password change di Supabase ikut terpenuhi);
       2) updateUser({ password }) menyimpan kata sandi baru.
       Kode error yang dikembalikan: NOT_LOGGED_IN, WRONG_PASSWORD, SAME_PASSWORD,
       WEAK_PASSWORD, REAUTH_NEEDED, UPDATE_FAILED (dipetakan ke teks di index.html). */
    async changePassword(currentPassword, newPassword){
      try{
        const { data:{ session } } = await client.auth.getSession();
        const email = session && session.user && session.user.email;
        if(!email) return { error:{ message:'NOT_LOGGED_IN' } };
        const chk = await client.auth.signInWithPassword({ email, password: currentPassword });
        if(chk.error || !chk.data || !chk.data.session) return { error:{ message:'WRONG_PASSWORD' } };
        const { error } = await client.auth.updateUser({ password: newPassword });
        if(!error) return { error:null };
        const msg = String(error.message || ''), code = String(error.code || '');
        if(code === 'same_password' || /different from the old/i.test(msg)) return { error:{ message:'SAME_PASSWORD' } };
        if(code === 'weak_password' || /weak|at least|should contain/i.test(msg)) return { error:{ message:'WEAK_PASSWORD', detail: msg } };
        if(code === 'reauthentication_needed' || /reauth/i.test(msg)) return { error:{ message:'REAUTH_NEEDED' } };
        return { error:{ message:'UPDATE_FAILED', detail: msg } };
      }catch(e){
        return { error:{ message:'UPDATE_FAILED' } };
      }
    },

    async updatePassword(newPassword){
      try{
        const { data, error } = await client.auth.updateUser({ password: newPassword });
        return { data, error };
      }catch(e){
        return { data:null, error:{ message:'UPDATE_FAILED' } };
      }
    },

    /* v7.48 — login Google. Halaman yang sedang dibuka (#hash) disimpan dulu supaya sesudah kembali dari Google
       pengguna diantar lagi ke halaman itu (oauthBack). prompt=select_account: selalu bisa memilih akun Google. */
    async signInWithGoogle(){
      try{ sessionStorage.setItem('mhr.oauthBack', window.location.hash || ''); }catch(e){}
      try{
        const { error } = await client.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin + window.location.pathname, queryParams: { prompt: 'select_account' } },
        });
        return { error };
      }catch(e){
        return { error:{ message:'OAUTH_FAILED' } };
      }
    },
    oauthBack(){
      try{ const h = sessionStorage.getItem('mhr.oauthBack'); sessionStorage.removeItem('mhr.oauthBack'); return h; }catch(e){ return null; }
    },
    /* cara login yang terhubung ke akun ini: ['email'], ['google'], atau keduanya */
    providers(session){
      const m = session && session.user && session.user.app_metadata;
      if(!m) return [];
      return Array.isArray(m.providers) ? m.providers : (m.provider ? [m.provider] : []);
    },
    /* username sementara dari trigger handle_new_user (akun Google yang belum memilih username) */
    isTempUsername(name){ return /^player_[0-9a-f]{8}$/.test(String(name || '')); },
    /* v7.48 — ganti username akun sendiri (RLS profiles: "users can update own profile"; constraint username_format dan
       unique index lower(username) tetap jadi jaring pengaman). Kode error: INVALID_USERNAME, USERNAME_TAKEN, NOT_LOGGED_IN, UPDATE_FAILED. */
    async setUsername(username){
      const uname = (username || '').trim();
      if(!USERNAME_RE.test(uname) || /^player_[0-9a-f]{8}$/i.test(uname)) return { error:{ message:'INVALID_USERNAME' } };
      try{
        const { data:{ session } } = await client.auth.getSession();
        const uid = session && session.user && session.user.id;
        if(!uid) return { error:{ message:'NOT_LOGGED_IN' } };
        const { data: existing } = await client.from('profiles').select('id').ilike('username', uname.replace(/_/g, '\\_')).maybeSingle();   // _ = wildcard di LIKE
        if(existing && existing.id !== uid) return { error:{ message:'USERNAME_TAKEN' } };
        const { data, error } = await client.from('profiles').update({ username: uname }).eq('id', uid).select('username').maybeSingle();
        if(error) return { error:{ message: error.code === '23505' ? 'USERNAME_TAKEN' : 'UPDATE_FAILED' } };
        if(!data) return { error:{ message:'UPDATE_FAILED' } };
        return { data };
      }catch(e){
        return { error:{ message:'UPDATE_FAILED' } };
      }
    },

    /* v7.50 — akun username + PIN (tanpa email). Kode error: INVALID_USERNAME, USERNAME_TAKEN, INVALID_PIN, WEAK_PIN,
       PIN_NOT_ALLOWED (setelan kata sandi Supabase menolak PIN angka), SIGNUP_FAILED. Berhasil → { data:{ code } }. */
    checkPin(pin){
      const p = String(pin || '');
      if(!/^[0-9]{6,12}$/.test(p)) return 'INVALID_PIN';
      if(/^(\d)\1+$/.test(p) || '01234567890123'.includes(p) || '98765432109876'.includes(p)) return 'WEAK_PIN';
      return null;
    },
    isPinAccount(session){ return /@pin\.mhrdecklab\.com$/i.test((session && session.user && session.user.email) || ''); },
    async signUpPin(username, pin){
      const uname = (username || '').trim();
      if(!USERNAME_RE.test(uname)) return { error:{ message:'INVALID_USERNAME' } };
      const bad = this.checkPin(pin); if(bad) return { error:{ message: bad } };
      try{
        const { data: existing } = await client.from('profiles').select('id').ilike('username', uname.replace(/_/g, '\\_')).maybeSingle();
        if(existing) return { error:{ message:'USERNAME_TAKEN' } };
      }catch(e){ /* jaring pengaman: unique index di database */ }
      const rnd = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
      const { data, error } = await client.auth.signUp({ email: 'p' + rnd + '@pin.mhrdecklab.com', password: String(pin), options: { data: { username: uname } } });
      if(error){
        const m = error.message || '';
        if(/database error saving new user/i.test(m)) return { error:{ message:'USERNAME_TAKEN' } };
        if(/password/i.test(m)) return { error:{ message:'PIN_NOT_ALLOWED', detail: m } };
        return { error:{ message:'SIGNUP_FAILED', detail: m } };
      }
      if(!data || !data.session) return { error:{ message:'SIGNUP_FAILED', detail:'no session (is "Confirm email" off?)' } };
      const r = await client.rpc('mhr_pin_set_recovery');
      return { data:{ code: r.error ? null : r.data } };
    },
    async newRecoveryCode(){
      const r = await client.rpc('mhr_pin_set_recovery');
      return r.error ? { error:{ message:'FAILED' } } : { data:{ code: r.data } };
    },
    async resetPin(username, code, pin){
      const bad = this.checkPin(pin); if(bad) return { error:{ message: bad } };
      const r = await client.rpc('mhr_pin_reset', { p_username: (username || '').trim(), p_code: code || '', p_new_pin: String(pin) });
      if(r.error || !r.data) return { error:{ message:'RESET_FAILED' } };
      return { data:{ code: r.data } };
    },

    /* true kalau akun yang sedang login ada di tabel admin_users. Tabel itu
       cuma punya kebijakan SELECT "auth.uid() = user_id" (baca status diri
       sendiri) — tidak ada insert/update/delete untuk peran manapun, jadi
       ini murni membaca, tidak pernah bisa dipakai untuk menaikkan hak
       akses. Dipanggil dari refreshAccountUI() di index.html tiap kali
       status login berubah. */
    async isAdmin(session){
      if(!session || !session.user) return false;
      try{
        const { data, error } = await client
          .from('admin_users')
          .select('user_id')
          .eq('user_id', session.user.id)
          .maybeSingle();
        if(error || !data) return false;
        return true;
      }catch(e){
        return false;
      }
    },
  };
})();
