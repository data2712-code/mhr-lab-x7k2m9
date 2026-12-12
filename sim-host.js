/* ===================================================================
   MHR DECK LAB — sim-host.js (Battle Sim di dalam situs)            v7.29 · 10 November 2026
   ===================================================================
   Tahap O2 versi online simulator (catatan lengkap: mhr-simulator\rencana-versi-online.md & riwayat #63).
   Battle Sim (menu setelah Tournament Decks, sebelum Events — keputusan pemilik O-9) dibuka sebagai <iframe>
   sim/index.html supaya CSS & skrip simulator terpisah total dari situs. Berkas ini:
   - window.MHRSimHost: jembatan yang dipakai simulator di dalam iframe (asal sama) — sesi login (token Supabase untuk
     server Battle Sim), Deck Saya, deck Tournament Decks, klien Supabase (riwayat online & laporan), buka modal login,
     dan mode layar penuh selama permainan.
   - renderSimPage(sub): isi halaman #sim. Beta O3 (11 Nov 2026, riwayat simulator #70): SEMUA akun yang login melihat
     menu & halaman (uji O2 dulu hanya admin); pengunjung tanpa login mendapat ajakan login, iframe tidak dimuat.
   - Link undangan room privat: #sim/room/KODE (dibagikan lewat WhatsApp) → iframe dibuka langsung di formulir gabung.
   - v7.35: link langsung ke layar mode dari Home — #sim/practice, #sim/find, #sim/online, #sim/custom, #sim/history →
     iframe dibuka dengan #<layar> (rute VIEWS yang sudah ada di sim-modes.js). Tanpa login: dibuka setelah login.
   - Kartu admin "🐞 Battle Sim reports" di My Lab: laporan bug & feedback dari tabel sim_feedback (hanya admin, RLS).
   Bergantung pada variabel global di blok <script> utama index.html (isAccountAdmin, isLoggedIn, state, TOURNAMENTS,
   loadTournaments) — semuanya dibaca saat fungsi dipanggil, bukan saat berkas ini dimuat.
   =================================================================== */
(function () {
  'use strict';
  const SIM_URL = 'sim/index.html?v=o2.97';   // o2.97: efek 20 kartu EB02/PB03 (mesin 0.14.26) · o2.96: bot Hard/Expert v0.15 (urutan langkah dari riwayat pemain) · o2.95: deck meta turnamen untuk bot (juara + varian), kartu menu dari thumbnail · o2.94: log Pym Arrow menyebut alasan biaya tak terbayar, aura yang diblokir efek kebal di rincian Power (laporan #127/#128/#130) · o2.93: Undo online satu permintaan per aksi (laporan #134) · o2.92: bar fase Arena tidak terpotong, log Play-by-play ikut turun · o2.91: Arena di layar besar (≥ 1700 px) — kartu papan maks. 170 px, mat dirapatkan ke tengah, kolom samping lebih besar · o2.89: Layout Arena = bawaan desktop (≥ 821 px), HP tetap Classic, ?layout=classic untuk Classic desktop; posisi gulir panel Order Effects dipertahankan · o2.88: Ranked Fair Gap (tabel poin baru, SQL v8.29) · o2.87: Layout Arena desktop (uji internal ?layout=arena) — mat lawan mirror, HAND 2 tingkat, jumlah efek di Order Effects; tampilan saja · o2.86: kartu promo TB02-001/002/003 Doctor Doom dan TB03-011 Scarlet Witch, mesin 0.14.25 · o2.85: kartu terpasang yang dilepas ke BATTLE = BATTLE-BASE MOVE / BATTLE MOVE (laporan #133, Sniper Beam), mesin 0.14.24 · o2.84: BP02 Doomsday DIBUKA di semua mode (izin pemilik 9 Des 2026), mesin 0.14.23 · o2.83: nomor & nama resmi 8 kartu BP02 (kunci resolver), target BP02-022 Invisible Woman = Karakter sendiri mana pun selama ada Lv4 (RS-100 revisi), BP02-020 nama sama = nama karakter (RS-095), riwayat simulator #190–#191. o2.82: efek BP02-021 Magneto & BP02-022 Invisible Woman (BP02 100/100, tetap tersembunyi), RS-100 (K-54), riwayat simulator #188. o2.81: efek BP02-001 Thor (BP02 98/98, tetap tersembunyi), RS-099, riwayat simulator #187. o2.80: ASSAULT + ONSLAUGHT yang menang bertarung = 2 Rush Point, mesin 0.14.22, RS-064 (keputusan pemilik, riwayat simulator #186) · o2.79: ruling BLOCK / Double Attack / target baru / ONSLAUGHT (RS-098), mesin 0.14.21 · o2.78: efek 10 kartu BP02 bernomor sementara 087–096 (97/97, BP02 tetap tersembunyi), mesin 0.14.20, RS-097 (keputusan pemilik) · o2.77: efek BP02 cicilan 4 (87/87, BP02 tetap tersembunyi), mesin 0.14.19, RS-095, RS-096 Anti-Venom · o2.76: efek BP02 cicilan 3 (78/87, BP02 tetap tersembunyi), mesin 0.14.17, RS-094 · o2.75: efek BP02 cicilan 2 (BP02 tetap tersembunyi), RS-093 · o2.74: laporan #117–#122 — abandon 2 timeout tanpa aksi, +5 dtk per pilihan efek, Battle Phase 0:45, peringatan jam tipis, Silk, Echo of Fate · o2.73: pemberitahuan Counter di-Pass otomatis + jeda tombol Pass (laporan #112)
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const q = s => document.querySelector(s);
  const admin = () => (typeof isAccountAdmin !== 'undefined' && isAccountAdmin);
  const loggedIn = () => (typeof isLoggedIn !== 'undefined' && isLoggedIn);
  const canPlay = () => loggedIn();        // beta O3: semua akun login (server: AUTH = "user"). Uji O2 dulu: admin()
  // sim #82: beta berakhir 18 Nov 2026 (#96: diperpanjang sampai 22 Nov) — sesudahnya tag BETA di tab menu ikut hilang (Battle Sim tetap bisa dimainkan).
  // v7.91 (keputusan pemilik 2 Des 2026, riwayat simulator #176): tag BETA di tab menu TETAP sampai Season 0 berakhir (31 Des 2026).
  // Catatan: sebelumnya tag tetap tampil karena CSS .sim-beta{display:inline-block} mengalahkan atribut hidden (diperbaiki di index.html).
  if (Date.now() > new Date('2026-12-31T23:59:59+07:00').getTime()) {
    const hideTag = () => document.querySelectorAll('[data-page="sim"] .sim-beta').forEach(e => { e.hidden = true; });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hideTag); else hideTag();
  }

  /* v7.47 — alias Battle Sim (tabel sim_aliases, hanya bisa dibaca pemilik akunnya sendiri; diisi lewat SQL v7.47).
     Bila akun punya alias, Battle Sim menampilkan alias itu (Playing as, lawan, leaderboard ranked) — login & bagian situs lain tetap memakai username.
     Server Battle Sim membaca alias yang sama (authUser) sehingga nama di pertandingan online ikut alias. */
  const aliasCache = {};
  async function simAlias(uid) {
    if (Object.prototype.hasOwnProperty.call(aliasCache, uid)) return aliasCache[uid];
    let a = null;
    try { const c = window.MHRAuth.client; const r = c ? await c.from('sim_aliases').select('alias').eq('user_id', uid).maybeSingle() : null; if (r && !r.error && r.data && r.data.alias) a = String(r.data.alias); } catch (e) { /* tabel belum ada = tanpa alias */ }
    aliasCache[uid] = a; return a;
  }

  /* ---------- jembatan untuk simulator di dalam iframe ---------- */
  window.MHRSimHost = {
    version: 1,
    async session() {
      if (!window.MHRAuth || !window.MHRAuth.ready) return null;
      const s = await window.MHRAuth.getSession();
      if (!s || !s.user) return null;
      return { token: s.access_token, userId: s.user.id, username: (await simAlias(s.user.id)) || await window.MHRAuth.getUsername(s), admin: admin() };
    },
    async myDecks() {
      if (!window.MHRDecks || !window.MHRDecks.ready) return [];
      const r = await window.MHRDecks.listMine();
      return (r.data || []).filter(d => d.deck_code).map(d => ({ name: d.name || 'Deck', code: d.deck_code }));
    },
    async tourneyDecks() {
      try { if (typeof loadTournaments === 'function') await loadTournaments(); } catch (e) { /* abaikan */ }
      const list = (typeof TOURNAMENTS !== 'undefined' && Array.isArray(TOURNAMENTS)) ? TOURNAMENTS : [];
      const out = [];
      list.forEach(ev => (ev.top || []).forEach(d => { if (d && d.cd) out.push({ name: [d.pk, d.nm, d.cr ? 'by ' + d.cr : '', ev.nama].filter(Boolean).join(' · ').slice(0, 60), code: d.cd }); }));
      return out;
    },
    client() { return window.MHRAuth && window.MHRAuth.client; },
    openLogin() { if (window.MHRUI && window.MHRUI.openAuthModal) window.MHRUI.openAuthModal(); },
    gameMode(on) { document.body.classList.toggle('sim-full', !!on); sizeFrame(); },
    shareUrl(code) { return location.origin + '/#sim/room/' + code; },
    replayUrl(code) { return location.origin + '/#sim/replay/' + code; },     // o2.5: link replay = kode log di alamat
    // v7.45 — statistik pemakaian anonim dari simulator (o2.34): hanya nama fitur sim_*, diteruskan ke usage.js
    mark(f) { if (/^sim_[a-z]{3,12}$/.test(String(f)) && window.MHRUsage) window.MHRUsage.mark(f); }
  };

  /* ---------- halaman #sim ---------- */
  function frame() { return q('#simFrame'); }
  function sizeFrame() {
    const f = frame(); if (!f) return;
    if (document.body.classList.contains('sim-full')) { f.style.height = ''; return; }
    const nav = q('#navTabs'), fixedNav = nav && getComputedStyle(nav).position === 'fixed';
    const top = Math.max(0, f.getBoundingClientRect().top + window.scrollY);
    f.style.height = Math.max(420, innerHeight - top - (fixedNav ? nav.offsetHeight : 0)) + 'px';
  }
  addEventListener('resize', sizeFrame);
  let lastRoom = null, lastReplay = null, lastView = null;
  const VIEW_RE = /^(practice|find|online|custom|history|ranked|stats|learn|rules|rules\/(?:RS-\d{3}|GB-\d{2}))$/;   // v7.35 — layar menu di iframe (ranked: v7.37; stats, learn, rules, rules/RS-xxx: sim o2.35)
  window.renderSimPage = function (sub) {
    const wrap = q('#simWrap'); if (!wrap) return;
    const room = sub && /^room\/([A-Z0-9]{6})$/i.test(sub) ? sub.slice(5).toUpperCase() : null;
    if (room) lastRoom = room;
    const rpm = sub && /^replay\/(MHRSIM1\.[A-Za-z0-9_-]+)$/.exec(sub), replay = rpm ? rpm[1] : null;
    if (replay) lastReplay = replay;
    const view = sub && VIEW_RE.test(sub) ? sub : null;
    if (view) lastView = view;
    if (!canPlay()) {
      if (frame()) wrap.innerHTML = '';
      const authReady = window.MHRAuth && window.MHRAuth.ready;
      const beta = Date.now() <= new Date('2026-11-22T23:59:59+07:00').getTime();   // sim #82 / #96: beta berakhir 22 Nov 2026
      wrap.innerHTML = '<div class="sim-gate"><h2>⚔️ Battle Sim' + (beta ? ' <span class="sim-beta">BETA</span>' : '') + '</h2>' +
        (beta ? '<p>Battle Sim is in beta (11–22 Nov 2026). Log in with your MHR Deck Lab account to play, and tell us about any bug you find.</p>' : '<p>Log in with your MHR Deck Lab account to play, and tell us about any bug you find.</p>') + (authReady ? '<p><button class="nw-btn ev-main" id="simLogin">Log in</button></p>' : '') +
        (lastRoom ? '<p class="ev-muted">Room invite: <b>' + esc(lastRoom) + '</b>. The room opens right after you log in.</p>' : '') +
        (lastReplay ? '<p class="ev-muted">Replay link: the replay opens right after you log in.</p>' : '') +
        '<p class="ev-muted">Free: practice against a bot, find a match or play a friend online. Every rule and card effect is handled for you.</p>' + '</div>';
      const b = q('#simLogin'); if (b) b.onclick = () => window.MHRSimHost.openLogin();
      return;
    }
    let f = frame();
    if (!f) {
      wrap.innerHTML = '<iframe id="simFrame" title="MHR Battle Sim" src="' + SIM_URL + (lastReplay ? '#replay=' + lastReplay : lastRoom ? '#room=' + lastRoom : lastView ? '#' + lastView : '') + '" allow="clipboard-write; web-share; fullscreen"></iframe>';
      f = frame(); lastRoom = null; lastReplay = null; lastView = null;
    } else if (replay) {
      try { f.contentWindow.MHRSimOnline.openReplay(replay); } catch (e) { f.src = SIM_URL + '#replay=' + replay; }
      lastReplay = null;
    } else if (room) {
      try { f.contentWindow.MHRSimOnline.joinRoom(room); } catch (e) { f.src = SIM_URL + '#room=' + room; }
      lastRoom = null;
    } else if (view) {
      // hashchange di sim-modes.js membuka layar itu (diabaikan bila permainan sedang berjalan)
      try { f.contentWindow.location.hash = view; } catch (e) { f.src = SIM_URL + '#' + view; }
      lastView = null;
    }
    requestAnimationFrame(sizeFrame);
  };
  // Dipanggil setelah status login/admin berubah (refreshAccountUI di index.html).
  window.refreshSimNav = function () {
    const b = q('#navTabs [data-page="sim"]'); if (b) b.hidden = false;      // v7.36: tab selalu tampil (tanpa login → ajakan login)
    if (typeof state !== 'undefined' && state.page === 'sim') window.renderSimPage();
    if (!canPlay()) document.body.classList.remove('sim-full');
  };

  /* ---------- laporan Battle Sim — v7.44: tampil di 🗼 Control Tower (tower.js, super-admin) ---------- */
  const KIND = { bug: '🐞 Bug', feedback: '💬 Feedback' };
  async function renderReports() {
    const w = q('#simRepWrap'), c = window.MHRSimHost.client(); if (!w) return;
    if (!c) { w.innerHTML = '<p class="ev-warn">Not connected.</p>'; return; }
    // v7.87 — baca filter SEBELUM daftar diganti "Loading…" (dulu terbalik: pilihan "All" hilang dan selalu kembali ke open)
    const st = (q('#simRepFilter') && q('#simRepFilter').value) || 'open';
    w.innerHTML = '<p class="ev-muted">Loading…</p>';
    let qq = c.from('sim_feedback').select('id,created_at,user_id,kind,message,contact,log_code,server_log,match_id,room,engine,mode,device,lang,status').order('created_at', { ascending: false }).limit(100);
    if (st === 'open') qq = qq.neq('status', 'closed');
    const { data, error } = await qq;
    if (error) { w.innerHTML = '<p class="ev-warn">Reports could not be loaded: ' + esc(error.message) + '</p>'; return; }
    const ids = [...new Set((data || []).map(r => r.user_id).filter(Boolean))];
    let names = {};
    const seen = (data && data[0] && data[0].created_at) || new Date().toISOString();
    if (ids.length) { const p = await c.from('profiles').select('id,username').in('id', ids); (p.data || []).forEach(x => { names[x.id] = x.username; }); }
    w.innerHTML = '<div class="simrep-head"><select id="simRepFilter"><option value="open">New & triaged</option><option value="all">All</option></select> <span class="ev-muted">' + (data || []).length + ' report(s)</span>' +
      ' <button class="nw-btn" data-simrep-dl="' + st + '" title="Download every report in this filter (with log codes) as one .json file to attach in the Claude chat">⬇ Download reports (.json)</button>' +
      ' <button class="nw-btn" data-simrep-bulk="triaged" data-since="' + esc(seen) + '" title="Set every report with status new to triaged">✓ Mark all new as triaged</button>' +
      ' <button class="nw-btn" data-simrep-bulk="closed" data-since="' + esc(seen) + '" title="Close every open report (new + triaged)">✕ Close all open</button></div>' +
      ((data || []).map(r => {
        const log = r.server_log || r.log_code;
        return '<div class="simrep" data-id="' + r.id + '"><div class="simrep-top"><b>' + (KIND[r.kind] || r.kind) + '</b> · ' + esc(new Date(r.created_at).toLocaleString()) + ' · ' + esc(names[r.user_id] || (r.user_id ? 'user' : 'guest')) +
          (r.contact ? ' · ' + esc(r.contact) : '') + ' <select data-simrep-st>' + ['new', 'triaged', 'closed'].map(s => '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>' +
          '<div class="simrep-msg">' + esc(r.message) + '</div><div class="ev-muted">' + esc([r.mode, r.room ? 'room ' + r.room : '', r.engine ? 'engine v' + r.engine : '', r.device, r.lang].filter(Boolean).join(' · ')) + '</div>' +
          (log ? '<button class="nw-btn" data-simrep-copy="' + esc(log) + '">Copy ' + (r.server_log ? 'server log (full)' : 'log code') + '</button>' : '') +
          ' <button class="nw-btn" data-simrep-dl1="' + r.id + '" title="Download this report as a .json file">⬇ Download</button></div>';
      }).join('') || '<p class="ev-muted">No reports.</p>');
    q('#simRepFilter').value = st;
    q('#simRepFilter').onchange = renderReports;
  }
  /* v7.87 — unduh laporan sebagai satu berkas .json untuk dilampirkan di chat Claude (permintaan pemilik 2 Des 2026),
     jadi Claude tidak perlu membuka situs untuk membaca laporan. Berisi semua kolom yang dibutuhkan untuk memeriksa
     bug: pesan, mode/room/mesin/perangkat, dan kode log (server_log = log lengkap dari server untuk permainan online).
     user_id tidak ikut (cukup username). Tombol atas mengambil SEMUA laporan sesuai filter (bukan hanya 100 yang
     tampil), per 200 baris sampai 2.000. Status laporan tidak diubah. */
  const REP_COLS = 'id,created_at,user_id,kind,message,contact,log_code,server_log,match_id,room,engine,mode,device,lang,status';
  async function reportRows(c, filter, id) {
    const rows = [];
    for (let from = 0; from < 2000; from += 200) {
      let qq = c.from('sim_feedback').select(REP_COLS).order('created_at', { ascending: false }).range(from, from + 199);
      if (id) qq = qq.eq('id', id); else if (filter === 'open') qq = qq.neq('status', 'closed');
      const { data, error } = await qq;
      if (error) throw error;
      rows.push(...(data || []));
      if (id || !data || data.length < 200) break;
    }
    const ids = [...new Set(rows.map(r => r.user_id).filter(Boolean))], names = {};
    for (let i = 0; i < ids.length; i += 100) {
      const p = await c.from('profiles').select('id,username').in('id', ids.slice(i, i + 100));
      (p.data || []).forEach(x => { names[x.id] = x.username; });
    }
    return rows.map(r => ({ id: r.id, created_at: r.created_at, status: r.status, kind: r.kind,
      username: names[r.user_id] || (r.user_id ? 'user' : 'guest'), contact: r.contact || null, message: r.message,
      mode: r.mode || null, room: r.room || null, match_id: r.match_id || null, engine: r.engine || null,
      device: r.device || null, lang: r.lang || null, log_code: r.log_code || null, server_log: r.server_log || null }));
  }
  function saveJson(name, obj) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  async function downloadReports(btn, filter, id) {
    const c = window.MHRSimHost.client(); if (!c) return;
    const label = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing…';
    try {
      const reports = await reportRows(c, filter, id);
      const now = new Date(), p = n => String(n).padStart(2, '0');
      const stamp = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate()) + '_' + p(now.getHours()) + p(now.getMinutes());
      const ver = (q('meta[name="version"]') || {}).content || '';
      saveJson('mhr-battle-sim-reports_' + (id ? 'report-' + String(id).slice(0, 8) : filter === 'open' ? 'open' : 'all') + '_' + stamp + '.json', {
        app: 'MHR Deck Lab — Battle Sim reports', exported_at: now.toISOString(), site_version: ver,
        filter: id ? 'single report' : filter === 'open' ? 'new & triaged' : 'all', count: reports.length,
        note: 'Attach this file in the Claude chat. log_code = log code sent by the player; server_log = full log stored by the server for online games (prefer this one when present). Load either in Battle Sim → Load log code to replay.',
        reports });
      btn.textContent = '✓ ' + reports.length + ' report(s) downloaded';
      setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 3000);
    } catch (er) {
      btn.textContent = label; btn.disabled = false;
      alert('Reports could not be downloaded: ' + (er.message || er));
    }
  }
  /* v7.87 — ubah status banyak laporan sekaligus (permintaan pemilik 2 Des 2026), supaya tidak menutup satu per satu.
     "triaged": semua yang berstatus new → triaged. "closed": semua yang belum closed (new + triaged) → closed.
     Hanya laporan yang masuk SAMPAI laporan terbaru di daftar yang sedang dibuka (data-since) — laporan baru yang masuk
     sesudahnya tidak ikut tertutup tanpa terbaca. Selalu minta konfirmasi dengan jumlahnya dulu. */
  async function bulkStatus(btn, to, since) {
    const c = window.MHRSimHost.client(); if (!c) return;
    const scope = qq => { qq = qq.lte('created_at', since); return to === 'triaged' ? qq.eq('status', 'new') : qq.neq('status', 'closed'); };
    const cnt = await scope(c.from('sim_feedback').select('id', { count: 'exact', head: true }));
    if (cnt.error) { alert('Reports could not be counted: ' + cnt.error.message); return; }
    const n = cnt.count || 0;
    if (!n) { alert(to === 'triaged' ? 'No reports with status new.' : 'No open reports.'); return; }
    const msg = to === 'triaged' ? 'Mark ' + n + ' new report(s) as triaged?' :
      'Close ' + n + ' open report(s) (new + triaged)?\n\nTip: download the reports (.json) first if you have not attached them in the Claude chat yet.';
    if (!confirm(msg)) return;
    const label = btn.textContent; btn.disabled = true; btn.textContent = 'Saving…';
    const { data, error } = await scope(c.from('sim_feedback').update({ status: to })).select('id');
    btn.disabled = false; btn.textContent = label;
    if (error) { alert('Status not saved: ' + error.message); return; }
    alert((data || []).length + ' report(s) set to ' + to + '.');
    renderReports();
  }
  document.addEventListener('click', async e => {
    const bk = e.target.closest('[data-simrep-bulk]');
    if (bk) { bulkStatus(bk, bk.getAttribute('data-simrep-bulk'), bk.getAttribute('data-since')); return; }
    const cp = e.target.closest('[data-simrep-copy]');
    if (cp) { const t = cp.getAttribute('data-simrep-copy'); try { await navigator.clipboard.writeText(t); cp.textContent = 'Copied'; } catch (er) { prompt('Copy', t); } return; }
    const dl = e.target.closest('[data-simrep-dl]');
    if (dl) { downloadReports(dl, dl.getAttribute('data-simrep-dl')); return; }
    const d1 = e.target.closest('[data-simrep-dl1]');
    if (d1) downloadReports(d1, null, d1.getAttribute('data-simrep-dl1'));
  });
  document.addEventListener('change', async e => {
    const s = e.target.closest('[data-simrep-st]'); if (!s) return;
    const id = s.closest('.simrep').dataset.id, c = window.MHRSimHost.client();
    const { error } = await c.from('sim_feedback').update({ status: s.value }).eq('id', id);
    if (error) alert('Status not saved: ' + error.message);
  });
  window.MHRSimHost.renderReports = renderReports;
})();
