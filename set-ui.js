/* ===================================================================
   MHR DECK LAB — set-ui.js (halaman Set & Spoiler, v6.64; v6.93 label "Released in China"; v8.03 tombol Buy in the US)
   ===================================================================
   Rute:
     #set          daftar set: "Segera rilis" (spoiler) + "Sudah rilis"
     #set/<KODE>   satu set: info produk, statistik (warna, rarity, level),
                   dan semua kartunya
   Data:
     window.SETS      (data.js)     — info produk, urutan, status, tanggal
     DB               (cards.js)    — kartu yang sudah rilis
     window.SPOILERS  (spoilers.js) — kartu yang baru diungkap (belum rilis)
   v7.02: set 'rilis' yang tanggal rilis Indonesia-nya belum lewat (preRel) ikut
   "Coming soon to Indonesia" + lencana PRE-RELEASE; set berisi kartu fan:2
   mendapat catatan "Unofficial translation".
   Klik kartu rilis → lightbox biasa (openLightbox). Klik kartu spoiler →
   panel spoiler sendiri (gambar + terjemahan fan), karena kartu spoiler
   tidak ada di DB dan tidak bisa dipakai di deck builder.
   Dipanggil dari setPage('set') di index.html (global $, DB, artFile, HEXC,
   CMAP, CORDER, RARITY_ORDER, openLightbox, state sudah ada saat jalan).
   =================================================================== */

(function(){
  const E = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $q = s => document.querySelector(s);
  const BULAN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const tgl = s => { if(!s) return ''; if(s==='TBA') return 'TBA'; const [y,m,d] = s.split('-'); return `${+d} ${BULAN[+m-1]} ${y}`; };
  const SETS = () => Array.isArray(window.SETS) ? window.SETS : [];
  const SPOIL = () => Array.isArray(window.SPOILERS) ? window.SPOILERS : [];
  const hex = c => (typeof HEXC !== 'undefined' && HEXC[c]) || '#8B96A5';
  const colOrder = c => (typeof CORDER !== 'undefined' && c in CORDER) ? CORDER[c] : 9;
  /* v6.66 — dulu punya peta warna sendiri (WARNA_ID, Indonesia-only, termasuk
     "Ungu" untuk Purple). Situs sekarang satu bahasa (Inggris), jadi label
     warna dipakai bareng dari WARNA_EN yang sudah ada di index.html (const
     top-level di script inline, terlihat di sini lewat lexical scope
     bersama antar tag <script> — bukan lewat window — makanya dicek pakai
     typeof, sama seperti pola hex()/colOrder() di atas). */
  const WARNA_ID = c => (typeof WARNA_EN !== 'undefined' && WARNA_EN[c]) || c;

  /* satu "cetakan" = satu gambar: kartu dasar + tiap varian rarity-nya */
  function setData(s){
    const spoiler = s.status === 'spoiler';
    let prints = [];
    if(spoiler){
      prints = SPOIL().filter(c=>c.no.startsWith(s.kode))
        .map(c=>({no:c.no, ra:c.ra, c:c.c, l:c.l, nm:c.nm, img:c.img, spoiler:true, base: c.ra !== 'SEC'}));
    } else {
      (typeof DB !== 'undefined' ? DB : []).filter(c=>c.no.startsWith(s.kode)).forEach(c=>{
        c.ra.forEach((r,i)=>prints.push({no:c.no, ra:r, c:c.c, l:c.l, nm:(typeof cardName==='function'?cardName(c):c.nm), img:artFile(c.no, r), base:i===0, fan2:c.fan===2, ido:!!c.ido}));
      });
    }
    const uniq = [...new Map(prints.map(p=>[p.no,p])).values()];
    return { prints, uniq, spoiler };
  }
  function title(s){
    return s.nama || s.namaSementara || s.kode;
  }
  function coverImg(d){
    const pick = d.uniq.slice().sort((a,b)=>b.l-a.l)[0];
    return pick ? pick.img : '';
  }
  /* v6.93 — set spoiler yang tanggal rilis China-nya sudah lewat: sudah beredar
     di China tapi belum di Indonesia. Tetap SPOILER + fan translation (kartunya
     masih di spoilers.js), cuma diberi label & catatan tambahan. */
  function cnOut(s){
    const t = s && s.rilis && s.rilis.cn;
    return !!t && Date.parse(t+'T00:00:00+08:00') <= Date.now();
  }
  /* v7.02 — set yang kartunya SUDAH di cards.js (status 'rilis', bisa dipakai di Deck
     Builder) tapi tanggal rilis Indonesia (rilis.id) belum lewat, mis. SD05/SD06/PB02
     sebelum 14 Nov 2026: tampil di "Coming soon to Indonesia" dengan lencana PRE-RELEASE. */
  function preRel(s){
    const t = s && s.status !== 'spoiler' && s.rilis && s.rilis.id;
    if(t === 'TBA') return true;   /* v8.41 — rilis.id:'TBA' = belum rilis di Indonesia, tanggal belum diumumkan (EB02/PB03) */
    return !!t && Date.parse(t+'T00:00:00+07:00') > Date.now();
  }
  function daysTo(s){
    const t = s.rilis && (s.rilis.id || s.rilis.cn);
    if(!t) return null;
    const ms = Date.parse(t+'T00:00:00+07:00') - Date.now();
    return ms > 0 ? Math.ceil(ms/864e5) : null;
  }
  function colorBar(uniq){
    const cnt = {}; uniq.forEach(p=>cnt[p.c]=(cnt[p.c]||0)+1);
    const tot = uniq.length || 1;
    return Object.entries(cnt).sort((a,b)=>colOrder(a[0])-colOrder(b[0]))
      .map(([c,n])=>`<i style="width:${n/tot*100}%;background:${hex(c)}" title="${E(WARNA_ID(c)||c)}: ${n}"></i>`).join('');
  }

  /* ---------------- daftar set ---------------- */
  function tile(s){
    const d = setData(s);
    const dd = daysTo(s);
    const out = cnOut(s);
    const pre = preRel(s);
    const rel = s.rilis ? [s.rilis.id?`ID ${tgl(s.rilis.id)}`:'', s.rilis.cn?`China ${tgl(s.rilis.cn)}${out?' (out now)':''}`:''].filter(Boolean).join(' · ') : '';
    return `<a class="st-tile${(d.spoiler||pre)?' st-sp':''}" href="#set/${E(s.kode)}">
      <div class="st-img">${coverImg(d)?`<img src="${E(coverImg(d))}" alt="" loading="lazy">`:''}</div>
      <div class="st-b">
        <div class="st-top"><span class="st-code">${E(s.kode)}</span>${d.spoiler?'<span class="st-badge">SPOILER</span>':''}${pre?'<span class="st-badge">PRE-RELEASE</span>':''}${(d.spoiler||pre)&&out?'<span class="st-badge st-cn">OUT IN CHINA</span>':''}</div>
        <b>${E(title(s))}</b>
        <span class="st-muted">${E(s.tipe||'')} · ${d.spoiler?`${d.uniq.length} cards revealed`:`${d.uniq.length} cards`}</span>
        ${rel?`<span class="st-muted">${E(rel)}${dd?` · <b class="st-dd">${dd} days left</b>`:''}</span>`:''}
        <div class="st-bar">${colorBar(d.uniq)}</div>
      </div>
    </a>`;
  }
  function renderList(w){
    const all = SETS();
    const sp = all.filter(s=>s.status==='spoiler' || preRel(s)), rl = all.filter(s=>s.status!=='spoiler' && !preRel(s));
    w.innerHTML = `
      <div class="st-head">
        <h2 class="nw-title">Set & Spoiler</h2>
        <p class="nw-lead">Every Marvel Hero Rush product: contents, colour & rarity stats, and its card list. Cards from a set that hasn't released yet are marked SPOILER.</p>
      </div>
      ${sp.length?`<section><div class="hm-sec-h"><h2>Coming soon to Indonesia</h2></div><div class="st-grid">${sp.map(tile).join('')}</div></section>`:''}
      <section><div class="hm-sec-h"><h2>Released</h2></div><div class="st-grid">${rl.map(tile).join('')}</div></section>`;
  }

  /* ---------------- satu set ---------------- */
  function rarityChips(prints){
    /* v6.91 — versi bertag (HR_616, TR_SILVER, ...) dihitung ke rarity aslinya */
    const base = r => (typeof rarBase === 'function') ? rarBase(r) : r;
    const cnt = {}; prints.forEach(p=>{ const b = base(p.ra); cnt[b]=(cnt[b]||0)+1; });
    const ord = (typeof RARITY_ORDER !== 'undefined') ? RARITY_ORDER : [];
    const idx = r => { const i = ord.indexOf(r); return i<0 ? 99 : i; };
    return Object.entries(cnt).sort((a,b)=>idx(a[0])-idx(b[0]))
      .map(([r,n])=>`<span class="st-chip"><b>${E(r)}</b> ${n}</span>`).join('');
  }
  function levelBars(uniq){
    const cnt = {}; uniq.forEach(p=>cnt[p.l]=(cnt[p.l]||0)+1);
    const lv = Object.keys(cnt).map(Number).sort((a,b)=>a-b);
    const max = Math.max(1, ...Object.values(cnt));
    return `<div class="st-lv">${lv.map(l=>`<div><span style="height:${Math.round(cnt[l]/max*100)}%"></span><b>${cnt[l]}</b><i>Lv${l}</i></div>`).join('')}</div>`;
  }
  function colorLegend(uniq){
    const cnt = {}; uniq.forEach(p=>cnt[p.c]=(cnt[p.c]||0)+1);
    return Object.entries(cnt).sort((a,b)=>colOrder(a[0])-colOrder(b[0]))
      .map(([c,n])=>`<span class="st-leg"><i style="background:${hex(c)}"></i>${E(WARNA_ID(c)||c)} ${n}</span>`).join('');
  }
  function renderDetail(w, kode){
    const s = SETS().find(x=>x.kode===kode);
    if(!s){ w.innerHTML = `<a class="nw-back" href="#set">← All sets</a><div class="nw-empty">Set ${E(kode)} not found.</div>`; return; }
    const d = setData(s);
    const dd = daysTo(s);
    const pre = preRel(s);
    const fan2 = d.prints.some(p=>p.fan2);
    const fan2All = fan2 && d.prints.every(p=>p.fan2);
    const fan2Ido = fan2 && d.prints.filter(p=>p.fan2).every(p=>p.ido);   // v8.40 (BP02): kartu fan:2 sudah punya teks & gambar Indonesia resmi   // 24 Nov 2026 (BP02): set campuran teks Inggris resmi + terjemahan China
    const out = (d.spoiler || pre) && cnOut(s);
    const shown = d.prints.slice().sort((a,b)=>a.no.localeCompare(b.no) || (b.base-a.base));
    const series = !d.spoiler ? [...new Set((DB||[]).filter(c=>c.no.startsWith(kode)).map(c=>c.s))] : [];
    document.title = `${kode} ${title(s)} — Marvel Hero Rush Set — MHR Deck Lab`;
    w.innerHTML = `
      <a class="nw-back" href="#set">← All sets</a>
      <div class="st-hero">
        <div class="st-hero-img">${coverImg(d)?`<img src="${E(coverImg(d))}" alt="">`:''}</div>
        <div class="st-hero-b">
          <div class="st-top"><span class="st-code">${E(s.kode)}</span>${d.spoiler?`<span class="st-badge">SPOILER · NOT YET RELEASED${out?' IN INDONESIA':''}</span>`:''}${pre?'<span class="st-badge">PRE-RELEASE · NOT YET RELEASED IN INDONESIA</span>':''}${out?'<span class="st-badge st-cn">RELEASED IN CHINA</span>':''}</div>
          <h1>${E(title(s))}</h1>
          ${!s.nama?'<span class="st-muted">Working title — the official product name hasn\'t been announced yet.</span>':''}
          <div class="st-facts">
            <div><i>Type</i><b>${E(s.tipe||'-')}</b></div>
            <div><i>${d.spoiler?'Cards revealed':'Card count'}</i><b>${d.uniq.length}</b></div>
            <div><i>Prints (including variants)</i><b>${d.prints.length}</b></div>
            ${s.rilis&&s.rilis.id?`<div><i>Indonesia release</i><b>${tgl(s.rilis.id)}</b></div>`:''}
            ${s.rilis&&s.rilis.cn?`<div><i>China release</i><b>${tgl(s.rilis.cn)}${out?' <small class="st-ok">Released</small>':dd?` <small>(${dd} days left)</small>`:''}</b></div>`:''}
            ${out&&!(s.rilis&&s.rilis.id)?'<div><i>Indonesia release</i><b>TBA</b></div>':''}
          </div>
          ${s.deskripsi?`<p class="st-desc">${E(s.deskripsi)}</p>`:''}
          <div class="st-actions">
            ${s.berita?`<a class="nw-btn" href="#berita/${E(s.berita)}">📰 Read the news</a>`:''}
            ${series.length===1?`<button class="nw-btn" data-stseri="${E(series[0])}">🃏 View in Cards page</button>`:''}
            ${!d.spoiler && window.MHRBuyUS ? window.MHRBuyUS.render('set-'+kode.toLowerCase(), kode) : ''}
            ${/^SD\d/.test(kode) && !d.spoiler ? '<a class="nw-btn" href="#learn">🎓 New to the game? Learn to play</a>' : ''}
          </div>
        </div>
      </div>
      ${d.uniq.length?`<div class="st-stats">
        <div class="hm-box"><h3 class="st-h3">Colour</h3><div class="st-bar st-bar-lg">${colorBar(d.uniq)}</div><div class="st-legs">${colorLegend(d.uniq)}</div></div>
        <div class="hm-box"><h3 class="st-h3">Rarity (all prints)</h3><div class="st-chips">${rarityChips(d.prints)}</div></div>
        <div class="hm-box"><h3 class="st-h3">Level spread</h3>${levelBars(d.uniq)}</div>
      </div>`:''}
      ${out?`<div class="st-note st-note-cn"><b>Released in China on ${E(tgl(s.rilis.cn))}.</b> ${s.rilis.id?`Indonesian release: ${E(tgl(s.rilis.id))}.`:'Not released in Indonesia yet; the Indonesian release date hasn\'t been announced.'} ${pre ? 'Its cards are already in the Cards page and the Deck Builder, but they aren\'t tournament-legal in Events until the Indonesian release.' : 'Until then this set stays a spoiler on MHR Deck Lab.'}</div>`:''}
      ${pre&&!out&&s.rilis.id==='TBA'?'<div class="st-note st-note-cn"><b>Not released in Indonesia yet.</b> The Indonesian release date hasn\'t been announced. Its cards are already in the Cards page and the Deck Builder, but they aren\'t tournament-legal in Events until the Indonesian release.</div>':''}
      ${fan2Ido?'<div class="st-note"><b>English text partly unofficial.</b> All Indonesian card text and images in this set are official. Cards marked ID+EN* still use a fan-made English translation of the official Chinese text; it will be updated once the official English text is published.</div>':fan2&&fan2All?'<div class="st-note"><b>Unofficial translation.</b> The Indonesian and English card text of this set is a fan-made translation of the official Chinese cards, and the images are the Chinese print. It will be updated regularly once the official Indonesian and English text is published on the official website.</div>':fan2?'<div class="st-note"><b>Partly unofficial.</b> Cards marked ID*+EN* are fan-made translations of the Chinese spoilers (Chinese print image); the others use the official English text, with an unofficial Indonesian translation. They will be updated once the official text is published.</div>':''}
      ${d.spoiler?'<div class="st-note">Spoiler card text is a <b>fan translation</b> from Chinese product sheets and may differ from the official version. These cards can\'t be used in the Deck Builder yet.</div>':''}
      <div class="hm-sec-h" style="margin-top:6px"><h2>Card list</h2><span class="st-muted">${shown.length} images</span></div>
      <div class="st-cards">${shown.map(p=>`<button class="st-card" data-${p.spoiler?'spoil':'card'}="${E(p.no)}" data-ra="${E(p.ra)}">
          <img src="${E(p.img)}" alt="${E(p.no+' '+p.nm)}" loading="lazy">
          <span><b>${E(p.no)}</b> ${E((!p.spoiler && typeof rarLabel === 'function') ? rarLabel(p.ra, (DB||[]).find(c=>c.no===p.no)) : p.ra)}</span>
        </button>`).join('')}</div>`;
  }

  /* ---------------- panel kartu spoiler ---------------- */
  function openSpoiler(no, ra){
    const c = SPOIL().find(x=>x.no===no && x.ra===ra) || SPOIL().find(x=>x.no===no); if(!c) return;
    const base = /Alternate art/.test((c.e||[]).join(' ')) ? SPOIL().find(x=>x.no===no && x!==c) : null;
    const eff = (base||c).e || [];
    let box = $q('#stSpoil');
    if(!box){ box = document.createElement('div'); box.id = 'stSpoil'; document.body.appendChild(box);
      box.addEventListener('click', e=>{ if(e.target===box || e.target.closest('[data-stclose]')) box.hidden = true; }); }
    box.innerHTML = `<div class="st-sp-in" role="dialog" aria-label="${E(c.nm)}">
      <button class="st-sp-x" data-stclose>✕</button>
      <img src="${E(c.img)}" alt="">
      <div class="st-sp-b">
        <div class="st-top"><span class="st-badge">SPOILER · FAN TRANSLATION</span>${cnOut(SETS().find(x=>c.no.startsWith(x.kode)))?'<span class="st-badge st-cn">RELEASED IN CHINA</span>':''}</div>
        <h3>${E(c.nm)}</h3>
        <div class="st-muted"><i class="st-dot" style="background:${hex(c.c)}"></i>${E(WARNA_ID(c.c)||c.c)} · ${E(c.no)} ${E(c.ra)} · Lv${c.l} · R-${c.r} · Power ${c.p}</div>
        <div class="st-muted">Trait: ${E(c.f)}</div>
        <div class="st-eff">${eff.map(x=>`<p>${E(x)}</p>`).join('')}</div>
      </div>
    </div>`;
    box.hidden = false;
  }
  document.addEventListener('keydown', e=>{ const b = $q('#stSpoil'); if(e.key==='Escape' && b && !b.hidden) b.hidden = true; });

  document.addEventListener('click', e=>{
    const pg = e.target.closest('#setPage'); if(!pg) return;
    const sp = e.target.closest('[data-spoil]');
    if(sp){ openSpoiler(sp.dataset.spoil, sp.dataset.ra); return; }
    const cd = e.target.closest('[data-card]');
    if(cd && typeof openLightbox === 'function'){ openLightbox(cd.dataset.card); return; }
    const sr = e.target.closest('[data-stseri]');
    if(sr){
      setPage('cards');
      const sel = $q('#fSeries'); if(sel){ sel.value = sr.dataset.stseri; sel.dispatchEvent(new Event('change')); }
    }
  });

  window.renderSet = function(kode){
    const w = $q('#setWrap'); if(!w) return;
    if(kode) renderDetail(w, kode.toUpperCase());
    else { document.title = 'Marvel Hero Rush Set & Spoiler — MHR Deck Lab'; renderList(w); }
  };
  window.setKodeFromHash = h => { const m = /^#set\/([A-Za-z0-9-]+)$/.exec(h||''); return m ? m[1].toUpperCase() : null; };
})();
