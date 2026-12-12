/* MHR Deck Lab — skrip utama situs. Dipindah dari <script> inline di index.html sejak v8.36.
   Dimuat sebagai app.js?v=… di posisi yang sama: mengubah berkas ini WAJIB menaikkan ?v= di index.html (sw.js cache-first). */
/* ==================== DATABASE KARTU ====================
   Data kartu ada di cards.js, bukan di berkas ini — supaya penambahan set
   baru tidak perlu mengganti index.html. Kalau cards.js gagal dimuat,
   aplikasi menampilkan pesan yang jelas alih-alih halaman kosong. */
const DB = (typeof window !== 'undefined' && Array.isArray(window.CARDS)) ? window.CARDS : [];


/* ============================ APLIKASI ============================ */
/* v6.18: enam warna resmi (201.5.b) sudah didaftarkan di sini, tapi COLORS
   (yang benar-benar dipakai UI) hanya memuat warna yang ADA kartunya di
   cards.js. Begitu set baru MHR menambah kartu Orange/Purple, warna itu
   otomatis muncul di tombol filter, statistik, dan validasi deck — tidak
   perlu ubah index.html lagi (pola yang sama dengan wilayahKota() untuk LGS). */
const CMAP_ALL = {Merah:'var(--merah)', Kuning:'var(--kuning)', Biru:'var(--biru)',
  Hijau:'var(--hijau)', Orange:'var(--orange)', Purple:'var(--purple)'};
const CORDER_ALL = {Merah:0, Kuning:1, Biru:2, Hijau:3, Orange:4, Purple:5};
const HEXC_ALL = {Merah:'#E4442E', Kuning:'#F2B01E', Biru:'#3B87E8', Hijau:'#33A45C',
  Orange:'#E8821E', Purple:'#8B5CF6'};
const WARNA_EN = {Merah:'Red', Kuning:'Yellow', Biru:'Blue', Hijau:'Green',
  Orange:'Orange', Purple:'Purple'};
const CMAP = CMAP_ALL, CORDER = CORDER_ALL, HEXC = HEXC_ALL;
const COLORS = Object.keys(CORDER_ALL).sort((a,b)=>CORDER_ALL[a]-CORDER_ALL[b])
  .filter(w => DB.some(c=>c.c===w));
/* objek akumulator {warna:0, ...} untuk statistik komposisi warna — dibangun dari
   COLORS, bukan ditulis literal, supaya tidak diam-diam jadi NaN kalau nanti ada
   kartu Orange/Purple (col[c.c]+=q pada key yang belum ada = NaN). */
function zeroCol(){ return Object.fromEntries(COLORS.map(c=>[c,0])); }
function renderColorButtons(){
  // dipanggil dari applyText() saat init — data-on mengikuti state.colors yang
  // sudah ada, BUKAN direset ke aktif semua
  $('#cbtns').innerHTML = COLORS.map(c=>
    `<button class="cbtn ${c.toLowerCase()}" data-c="${c}" data-on="${state.colors.has(c)?'1':'0'}" title="${c}"></button>`).join('');
}

/* pola pencocokan filter mekanik (dicek pada teks efek kartu) */
const MECH = {
  prune:   /\bPrune\b/i,
  /* Counter dipecah dua (lihat counterInfo()): [COUNTER]/[UNIQUE COUNTER] = kartu
     "call" yang dipanggil ke BATTLE; [COUNTER-ACTI] = efek yang diaktifkan dari
     zona tertentu. Sebelum v6.15 keduanya tercampur di satu filter "Counter". */
  countercall: /\[COUNTER\]|\[UNIQUE COUNTER\]/i,
  counteracti: /\[COUNTER-ACTI\]/i,
  move:    /BATTLE-BASE move|BATTLE-BASE/i,
  attach:  /\bPasang\b|dipasang|terpasang|[Pp]asangkan/,
  set:     /tertutup/i,
  retreat: /(masuk|ditempatkan|dibuang)[^.]{0,40}RETREAT/i,
  draw:    /(ambil|tarik|mengambil|menarik|draw)\s+\d*\s*kartu/i,   // 17 Nov 2026: teks resmi ID SD06 menulis "draw 1 kartu"
  debuff:  /Power ?-/,   // 17 Nov 2026: teks resmi ID SD05-015 menulis "Power-1000" (tanpa spasi)
  /* v6.18: "Kemampuan kunci" — masing-masing cuma 1-6 kartu (lihat rulebook-1.03-
     vs-1.00.md pasal 305), terlalu sedikit untuk tombol sendiri-sendiri di mechBar,
     jadi digabung satu dropdown #fKeyAbil (lihat KEY_ABIL + isiDropdown). */
  block:        /\[BLOCK\]/,
  doubleattack: /\[DOUBLE ATTACK\]/,
  assault:      /\[ASSAULT\]/,
  airstrike:    /\[AIR STRIKE\]/,
  unique:       /\[UNIQUE\]|\[UNIQUE COUNTER\]/,
  /* v7.02 — kata kunci baru SD05/SD06; nama resmi Inggris sejak 12 Nov 2026: ONSLAUGHT (dulu RAMPAGE*),
     QUICK ATTACK (dulu QUICK STRIKE*). Kunci 'rampage'/'quickstrike' dipertahankan supaya filter tersimpan tidak rusak. */
  rampage:      /\[ONSLAUGHT\]|\bONSLAUGHT\(/,
  quickstrike:  /\[QUICK ATTACK\]|\bQUICK ATTACK\(/,
};
const KEY_ABIL = ['block','doubleattack','assault','airstrike','unique','rampage','quickstrike'];

/* ---- v6.73: filter "Game area" / "Effect" (permintaan pemilik 5 Oktober 2026) ----
   Keduanya dihitung dari teks efek kartu (e = Indonesia, e_en = Inggris; kartu
   cocok kalau SALAH SATU bahasa cocok, sama seperti MECH di atas).
   - Teks pengingat kata kunci ([UNIQUE](...), [COUNTER](...), [BLOCK](...), dst.
     / UNIQUE(...), COUNTER(...) di teks Inggris) DIBUANG dulu: isinya cuma
     pengingat aturan (mis. "[AUTO/FIELD] Tidak diperbolehkan ada karakter lain…")
     dan bukan efek sungguhan kartu itu, jadi tanpa dibuang kartu yang cuma punya
     UNIQUE/COUNTER akan salah terhitung punya efek AUTO / area FIELD.
   - Efek: [TRIG]/[AUTO]/[ACTI] (Indonesia) atau TRIG【…】/AUTO【…】/ACTI【…】
     (Inggris). [COUNTER-ACTI] / COUNTER·ACTI termasuk Activated (Rulebook 305:
     "COUNTER-Activated Effect").
   - Area: kartu menyebut area itu di teks efeknya — baik di kurung zona aktif
     (mis. TRIG【RETREAT】) maupun di isi efek. Teks Inggris menulis "field" dan
     "deck" huruf kecil, dan "back"/"retreat" huruf kecil adalah kata kerja biasa
     (bukan area), jadi hanya FIELD/DECK/RUSH POINT DECK/TIMELINE yang dicek tanpa
     membedakan huruf besar-kecil. HAND selalu ditulis huruf besar di kedua bahasa.
     RUSH POINT DECK & TIMELINE saat ini belum disebut teks kartu mana pun →
     chip-nya otomatis non-aktif sampai ada kartu yang menyebutnya. */
const FX_AREAS = [
  ['FRONT',  /\bFRONT\b/],
  ['WING',   /\bWING\b/],
  ['BACK',   /\bBACK\b/],
  ['FIELD',  /\bfield\b/i],
  ['BATTLE', /\bBATTLE\b/],
  ['BASE',   /\bBASE\b/],
  ['VOID',   /\bVOID\b/],
  ['RETREAT',/\bRETREAT\b/],
  ['HAND',   /\bHAND\b/],
  ['DECK',   /\bdeck\b/i],              // dicek SETELAH "rush point deck" dibuang (lihat fxAreasOf)
  ['RUSH POINT DECK', /\brush point deck\b/i],
  ['TIMELINE', /\btimeline\b/i],
];
const FX_EFFECTS = [
  ['trig', 'fEffTrig', 'fEffTrigT', /\[TRIG\]|\bTRIG【/],
  ['auto', 'fEffAuto', 'fEffAutoT', /\[AUTO\]|\bAUTO【/],
  ['acti', 'fEffActi', 'fEffActiT', /\[(?:COUNTER-)?ACTI\]|\bACTI【/],
];
/* buang "[KATA KUNCI](...pengingat...)" / "KATA KUNCI(...pengingat...)" dengan
   kurung seimbang — pengingat BLOCK memuat kurung bersarang "(BATTLE/ONCE PER TURN)". */
function fxStripReminders(s){
  const re = /\[(?:UNIQUE COUNTER|UNIQUE|COUNTER|BLOCK|DOUBLE ATTACK|ASSAULT|AIR STRIKE|ONSLAUGHT|QUICK ATTACK)\]\(|\b(?:UNIQUE COUNTER|UNIQUE|COUNTER|BLOCK|DOUBLE ATTACK|ASSAULT|AIR STRIKE|ONSLAUGHT|QUICK ATTACK)\(/g;
  let out = '', last = 0, m;
  while((m = re.exec(s))){
    let depth = 1, i = re.lastIndex;
    while(i < s.length && depth > 0){ const ch = s[i++]; if(ch === '(') depth++; else if(ch === ')') depth--; }
    out += s.slice(last, m.index); last = i; re.lastIndex = i;
  }
  return out + s.slice(last);
}
const FX_CACHE = new Map();
function cardFx(c){
  let r = FX_CACHE.get(c.no);
  if(r) return r;
  r = {areas:new Set(), eff:new Set()};
  [c.e, c.e_en].forEach(raw=>{
    if(!raw) return;
    const txt = fxStripReminders(raw);
    FX_EFFECTS.forEach(([k,,,re])=>{ if(re.test(txt)) r.eff.add(k); });
    const noRp = txt.replace(/rush point deck/gi, ' ');
    FX_AREAS.forEach(([k,re])=>{ if(re.test(k==='DECK' ? noRp : txt)) r.areas.add(k); });
  });
  FX_CACHE.set(c.no, r);
  return r;
}
/* batas Power manual: '' = tanpa batas; hanya bilangan bulat >= 0 yang dianggap */
function fxPowBound(v){
  if(v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

/* daftar trait unik, dipecah dari field trait tiap kartu */
function traitsOf(c){
  return (c.f||'').split('/').map(t=>t.trim()).filter(t=>t && t!=='-');
}
const $ = s => document.querySelector(s);

const state = {
  q:'', colors:new Set(COLORS),
  series:'', level:'', range:'', rarity:'', trait:'', keyAbil:'', sort:'no', view:'list',
  mech:new Set(), page:'cards', onlyDeck:false,
  ctype:'char',  // v6.86 — tipe kartu di halaman Kartu: 'char' | 'rp' (tidak disimpan)
  area:'', effect:'', powMin:'', powMax:'',  // v6.73 (area/effect jadi dropdown tunggal di v6.77)
  /* v6.46 — bahasa TEKS kartu (nama & efek + gambar). state.lang (toggle bahasa
     chrome UI ID/EN) DIHAPUS TOTAL di v6.46 — teks UI sekarang satu set string
     dwibahasa tunggal (lihat kamus T), bukan lagi dua varian yang dipilih lewat
     tombol. cardLang tetap ada sendiri — cuma preferensi bahasa kartu, dipilih
     lewat filter bar, disimpan di store.cardLang. */
  cardLang:'id',
  pdTab:'guide',  // v6.67 — sub-tab halaman Panduan: 'guide' | 'official'
  deck:{}  // key: card no -> qty
};

/* --- penyimpanan multi-deck (localStorage) --- */
const STORE_KEY = 'mhrDeckLab_v1';
let store = { active:'Deck 1', decks:{'Deck 1':{}}, size:50, max:3, bp02v823:1 };
try {
  const raw = localStorage.getItem(STORE_KEY);
  if(raw){ const p = JSON.parse(raw);
    if(p && p.decks && Object.keys(p.decks).length) store = p; }
} catch(e){ /* localStorage tidak tersedia — jalan tanpa penyimpanan */ }
/* v8.23 — 8 kartu BP02 pindah dari nomor sementara ke nomor resmi (087↔097, 088↔098, 089→094→095→096→089).
   Deck yang tersimpan di browser ini sebelum v8.23 ditukar SEKALI (penanda store.bp02v823), dengan aturan yang sama
   seperti migrasi Supabase mhr_decklab_v823_bp02_renumber_migrate.sql (repo internal): isi deck, versi kartu per deck
   & umum, dan kode sinkron terakhir (cloudCode, supaya deck tertaut tidak dianggap diedit). */
if(!store.bp02v823){
  try {
    const MAP = {'087':'097','088':'098','089':'094','094':'095','095':'096','096':'089','097':'087','098':'088'};
    const no = k => { const m = /^BP02-(\d{3})$/.exec(k); return m && MAP[m[1]] ? 'BP02-' + MAP[m[1]] : k; };
    const keys = o => { const r = {}; Object.keys(o || {}).forEach(k => { r[no(k)] = o[k]; }); return r; };
    const code = c => { if(typeof c !== 'string') return c; const s = c.split('.'); if(s[0] !== '1') return c;
      let b = s[2] || '', out = '', i = 0;
      for(; i + 5 <= b.length; i += 5){ let t = b.slice(i, i + 5); if(t[0] === 'M' && MAP[t.slice(1, 4)]) t = 'M' + MAP[t.slice(1, 4)] + t[4]; out += t; }
      s[2] = out + b.slice(i);
      if(s.length >= 4 && s[3]) s[3] = s[3].split('-').map(a => (/^M\d{3}/.test(a) && MAP[a.slice(1, 4)]) ? 'M' + MAP[a.slice(1, 4)] + a.slice(4) : a).join('-');
      return s.join('.'); };
    Object.keys(store.decks).forEach(n => { store.decks[n] = keys(store.decks[n]); });
    if(store.deckArt) Object.keys(store.deckArt).forEach(n => { store.deckArt[n] = keys(store.deckArt[n]); });
    if(store.art) store.art = keys(store.art);
    if(store.cloudCode) Object.keys(store.cloudCode).forEach(n => { store.cloudCode[n] = code(store.cloudCode[n]); });
  } catch(e){ /* data rusak: biarkan apa adanya */ }
  store.bp02v823 = 1;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch(e){}
}
if(!store.decks[store.active]) store.active = Object.keys(store.decks)[0];
state.deck = store.decks[store.active];

let saveTmr=null;
function persist(){
  store.decks[store.active] = state.deck;
  if(window.MHRCloudSync) window.MHRCloudSync.mark();   // v6.95 — tandai untuk sinkron otomatis ke akun
  store.size = parseInt($('#setSize').value)||50;
  store.max  = parseInt($('#setMax').value)||3;
  store.view = state.view;
  store.art  = store.art || {};
  store.deckArt = store.deckArt || {};   // v7.58 — versi kartu per deck (ikut kode deck, dipakai Battle Sim)
  store.cardLang = state.cardLang;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
    const n=$('#saveNote'); if(n){ n.textContent=t('savedAuto');
      clearTimeout(saveTmr); saveTmr=setTimeout(()=>n.textContent='',1600); }
  } catch(e){}
}

function renderDeckSelect(){
  const sel=$('#deckSelect');
  sel.innerHTML = Object.keys(store.decks).map(n=>
    `<option${n===store.active?' selected':''}>${n.replace(/</g,'&lt;')}</option>`).join('');
}

/* v6.59 — arti & urutan resmi rarity (Comprehensive Rules 1.03 § 201.14 untuk
   Character, § 202.6 untuk Rush Point — C cuma ada di Rush Point). Dipakai
   dropdown filter rarity dan tooltip lencana rarity di kartu. */
const RARITY_INFO = {R:'Rare', SR:'Super Rare', GR:'Grand Rare', UR:'Ultimate Rare',
  MR:'Alternate Art tingkat 1', SEC:'Alternate Art tingkat 2', HR:'Alternate Art tingkat 3',
  LR:'Legendary Alternate Art', PR:'Promotional Rare', ER:'Event Rare', TR:'Treasure Rare', C:'Common',
  CR:'Destined Convergence (CB01)'};   /* v7.55 — CB01: kode rarity resmi "CR" (artinya belum dijelaskan di Comprehensive Rules) */
const RARITY_ORDER = ['R','SR','GR','UR','MR','SEC','HR','LR','PR','ER','TR','CR','C'];
/* v6.91 — versi berbeda dengan kode rarity SAMA (dicek ke gambar resmi & folder
   Database Image Kartu): kodenya diberi akhiran "_TAG" di cards.js, mis. HR_616.
   rarBase() = kode rarity aslinya (dipakai filter & arti rarity), rarLabel() =
   teks yang ditampilkan. Kalau kartu punya versi bertag, versi tanpa tag ikut
   diberi label pembeda (HR → "HR /99", ER → "ER Top 4", TR → "TR Gold"). */
const VARIANT_LABEL = {HR_616:'HR /616', ER_CHAMPION:'ER Champion', TR_SILVER:'TR Silver', TR_FULLART:'TR Full Art', CR_199:'CR /199'};   // v7.55 — CB01 bernomor seri 001/199
const VARIANT_BASE_LABEL = {HR_616:['HR','HR /99'], ER_CHAMPION:['ER','ER Top 4'], TR_SILVER:['TR','TR Gold']};
function rarBase(r){ return String(r||'').split('_')[0]; }
function rarLabel(r, c){
  if(VARIANT_LABEL[r]) return VARIANT_LABEL[r];
  if(c && Array.isArray(c.ra)) for(const k of c.ra){ const b = VARIANT_BASE_LABEL[k]; if(b && b[0]===r) return b[1]; }
  return r;
}
function rarTitle(r, c){ const b = rarBase(r); return `${rarLabel(r,c)} — ${RARITY_INFO[b]||b}`; }
function rarityCmp(a,b){
  const x = RARITY_ORDER.indexOf(a), y = RARITY_ORDER.indexOf(b);
  return (x<0?99:x) - (y<0?99:y) || a.localeCompare(b);
}
/* --- isi dropdown --- */
function isiDropdown(){
  const uniq = (arr)=>[...new Set(arr)];
  const simpan = {fSeries:state.series,fLevel:state.level,fRange:state.range,fTrait:state.trait,fRarity:state.rarity,fKeyAbil:state.keyAbil,fArea:state.area,fEffect:state.effect,fSort:state.sort};
  $('#fSeries').innerHTML = `<option value="">${t('allSeries')}</option>`;
  $('#fLevel').innerHTML  = `<option value="">${t('allLevel')}</option>`;
  $('#fRange').innerHTML  = `<option value="">${t('allRange')}</option>`;
  $('#fTrait').innerHTML  = `<option value="">${t('allTrait')}</option>`;
  $('#fRarity').innerHTML = `<option value="">${t('allRarity')}</option>`;
  $('#fKeyAbil').innerHTML = `<option value="">${t('allKeyAbil')}</option>`;
  $('#fArea').innerHTML   = `<option value="">${t('allArea')}</option>`;
  $('#fEffect').innerHTML = `<option value="">${t('allEffect')}</option>`;
  $('#fSort').innerHTML =
    `<option value="no">${t('sortNo')}</option><option value="lv">${t('sortLv')}</option>` +
    `<option value="pw">${t('sortPw')}</option><option value="nm">${t('sortNm')}</option>`;
  uniq(DB.filter(cardVisible).map(c=>c.s)).sort().forEach(v=>$('#fSeries').insertAdjacentHTML('beforeend',`<option>${v}</option>`));
  uniq(DB.map(c=>c.l)).sort((a,b)=>a-b).forEach(v=>$('#fLevel').insertAdjacentHTML('beforeend',`<option value="${v}">${t('levelLbl')} ${v}</option>`));
  uniq(DB.map(c=>c.r)).sort((a,b)=>a-b).forEach(v=>$('#fRange').insertAdjacentHTML('beforeend',`<option value="${v}">${t('rangeLbl')} ${v}</option>`));
  uniq(DB.filter(cardVisible).flatMap(c=>c.ra.map(rarBase))).sort(rarityCmp).forEach(v=>$('#fRarity').insertAdjacentHTML('beforeend',`<option value="${v}">${v} — ${RARITY_INFO[v]||v}</option>`));
  uniq(DB.filter(cardVisible).flatMap(traitsOf)).sort().forEach(v=>$('#fTrait').insertAdjacentHTML('beforeend',`<option>${v}</option>`));
  /* Kemampuan kunci (305): BLOCK/DOUBLE ATTACK/ASSAULT/AIR STRIKE/UNIQUE — masing-
     masing cuma 1-6 kartu, digabung satu dropdown alih-alih lima tombol mechBar.
     Kunci yang 0 kartu di database (mis. set baru belum menyentuhnya) tidak
     ditampilkan sebagai opsi. */
  KEY_ABIL.map(k=>({k, n: DB.filter(cardVisible).filter(c=>MECH[k].test(c.e)||MECH[k].test(c.e_en||'')).length}))
    .filter(x=>x.n>0)
    .forEach(({k,n})=>$('#fKeyAbil').insertAdjacentHTML('beforeend',`<option value="${k}">${t('mk_'+k)} (${n})</option>`));
  /* v6.77 — Game area / Effect: hitungan kartu di tiap opsi; opsi dengan 0 kartu
     (mis. RUSH POINT DECK / TIMELINE, belum disebut teks kartu mana pun) tampil
     tapi nonaktif, dan menyala sendiri begitu ada kartu yang menyebutnya. */
  const nA = {}, nE = {};
  DB.filter(cardVisible).forEach(c=>{ const f = cardFx(c); f.areas.forEach(k=>nA[k]=(nA[k]||0)+1); f.eff.forEach(k=>nE[k]=(nE[k]||0)+1); });
  FX_AREAS.forEach(([k])=>{
    const n = nA[k]||0;
    $('#fArea').insertAdjacentHTML('beforeend',
      `<option value="${k}"${n?'':' disabled'} title="${n ? '' : t('fAreaNone')}">${k} (${n})</option>`);
  });
  FX_EFFECTS.forEach(([k,lbl,tip])=>{
    const n = nE[k]||0;
    $('#fEffect').insertAdjacentHTML('beforeend',
      `<option value="${k}"${n?'':' disabled'} title="${t(tip)}">${t(lbl)} (${n})</option>`);
  });
  Object.entries(simpan).forEach(([id,v])=>{ if(v) $('#'+id).value = v; });
  $('#hTotal').textContent = DB.filter(cardVisible).length;
}

function filtered(){
  const q = state.q.toLowerCase();
  let arr = DB.filter(c=>
    cardVisible(c) &&
    state.colors.has(c.c) &&
    (!state.series || c.s===state.series) &&
    (!state.level  || String(c.l)===state.level) &&
    (state.range==='' || String(c.r)===state.range) &&
    (!state.rarity || c.ra.some(r=>rarBase(r)===state.rarity)) &&
    (!state.trait || traitsOf(c).includes(state.trait)) &&
    (!state.keyAbil || (MECH[state.keyAbil] && (MECH[state.keyAbil].test(c.e) || MECH[state.keyAbil].test(c.e_en||'')))) &&
    (!state.onlyDeck || (state.deck[c.no]||0) > 0) &&
    [...state.mech].every(m => MECH[m] && (MECH[m].test(c.e) || MECH[m].test(c.e_en||''))) &&
    (!state.area   || cardFx(c).areas.has(state.area)) &&
    (!state.effect || cardFx(c).eff.has(state.effect)) &&
    (fxPowBound(state.powMin) === null || c.p >= fxPowBound(state.powMin)) &&
    (fxPowBound(state.powMax) === null || c.p <= fxPowBound(state.powMax)) &&
    (!q || (cardName(c)+' '+cardEff(c)+' '+c.nm+' '+c.e+' '+c.f+' '+c.no).toLowerCase().includes(q))
  );
  const s = state.sort;
  if(s==='lv') arr.sort((a,b)=>a.l-b.l || a.no.localeCompare(b.no));
  else if(s==='pw') arr.sort((a,b)=>b.p-a.p || a.no.localeCompare(b.no));
  else if(s==='nm') arr.sort((a,b)=>cardName(a).localeCompare(cardName(b)));
  else arr.sort((a,b)=>a.no.localeCompare(b.no));
  return arr;
}

/* ---- varian artwork (alternate art) ----
   Pilihan versi disimpan per pengguna di browser: store.art[nomorKartu] = kode rarity.
   Rarity pertama pada daftar `ra` tiap kartu dianggap versi utama dan memakai
   berkas `images/BP01-001.jpg`. Varian lain memakai akhiran kode rarity, contoh:
     images/BP01-001_MR.jpg   images/BP01-001_SEC.jpg
   Varian TIDAK dihitung terpisah saat menyusun deck — batas 3 salinan tetap
   berlaku per nomor kartu, apa pun versinya. */
function artOf(no){
  const c = DB.find(d=>d.no===no);
  if(!c) return null;
  const pilih = (store.art||{})[no];
  return (pilih && c.ra.includes(pilih)) ? pilih : c.ra[0];
}
/* v6.45 — gambar kartu sekarang ikut cardLangInfo() per kartu (bukan lagi
   state.cardLang, BUKAN lagi state.lang yang sudah dihapus): images/ = printing Indonesia (termasuk teks Errata V.1
   yang sudah dibakar ke pixel untuk beberapa kartu), images/en/ = printing
   Inggris asli. Beberapa seri (PB01/EB01/TB01) cuma punya satu printing —
   images/en/ tidak punya berkasnya sama sekali — makanya imgFallback() di
   bawah mencoba direktori LAIN dulu sebelum menyerah ke ekstensi lain. */
function artDir(c){
  /* v7.02 — kartu fan:2 (SD05/SD06/PB02) baru punya cetakan China di images/, belum ada
     images/en/ — langsung ke images/ supaya mode EN tidak menembak 404 dulu. */
  if(c && c.fan === 2) return 'images/';
  const lang = c ? cardLangInfo(c).shown : state.cardLang;
  return lang === 'en' ? 'images/en/' : 'images/';
}
function artFile(no, rar){
  const c = DB.find(d=>d.no===no);
  const d = artDir(c);
  if(!c) return `${d}${no}.jpg`;
  const r = rar || artOf(no);
  return (r === c.ra[0]) ? `${d}${no}.jpg` : `${d}${no}_${r}.jpg`;
}
/* Berkas yang sama tapi di direktori SEBALIKNYA dari yang baru gagal dimuat —
   dipakai imgFallback()/gridImgFallback()/lbImgFallback() sebagai langkah
   pertama, sebelum coba ekstensi lain. */
function altArtFile(no, rar){
  const c = DB.find(d=>d.no===no);
  if(!c) return null;
  const curDir = artDir(c);
  const altDir = curDir === 'images/en/' ? 'images/' : 'images/en/';
  const r = (rar && c.ra.includes(rar)) ? rar : artOf(no);   // v7.58 — versi kartu per deck (data-rar)
  return (r === c.ra[0]) ? `${altDir}${no}.jpg` : `${altDir}${no}_${r}.jpg`;
}

/* v7.81 — thumbnail kartu (lebar 240 px, ±28 KB; gambar penuh ±110 KB) untuk tempat kartu tampil kecil (<= ~115 px):
   images/t/<berkas> dan images/en/t/<berkas>, dibuat tools/make_thumbs.ps1. Grid kartu utama, grid koleksi, lightbox
   dan semua ekspor canvas tetap memakai artFile() (gambar penuh). */
function artThumb(no, rar){ return artFile(no, rar).replace(/^images\/(en\/)?/, (m, en)=>'images/' + (en || '') + 't/'); }
/* Thumbnail belum ada (mis. kartu baru, skrip belum dijalankan) → pakai gambar penuh yang sama dulu. Ditangkap di fase
   capture supaya onerror bawaan (imgFallback dkk.) tidak ikut jalan untuk kegagalan thumbnail ini. */
document.addEventListener('error', e=>{
  const im = e.target;
  if(!im || im.tagName !== 'IMG' || im.dataset.tfull) return;
  const s = im.getAttribute('src') || '';
  if(!/(^|\/)images\/(en\/)?t\//.test(s)) return;
  im.dataset.tfull = '1';
  e.stopPropagation();
  im.removeAttribute('srcset');   // srcset (kipas kartu Beranda) tidak boleh memilih thumbnail lagi
  im.src =s.replace(/(^|\/)images\/(en\/)?t\//, (m, a, en)=>a + 'images/' + (en || ''));
}, true);

function imgFallback(img,no){
  const exts=['jpg','png','webp'];
  if(!img.dataset.dirFallback){
    img.dataset.dirFallback = '1';
    const alt = altArtFile(no, img.dataset.rar);
    if(alt){ img.dataset.ext = '0'; img.src = alt; return; }
  }
  let i=parseInt(img.dataset.ext)+1;
  if(i<exts.length){ img.dataset.ext=i; img.src=`${artDir(DB.find(d=>d.no===no))}${no}.${exts[i]}`; }
  else { img.onerror=null; img.classList.add('failed'); }
}

/* kartu ini punya nama kembar di seri lain? (kuota salinan digabung) */
function kembar(c){ return DB.some(d=>d.nm===c.nm && d.no!==c.no); }
/* kuota nama sudah penuh? */
function penuh(c){
  const max = maxCopy();
  let n = 0;
  for(const [no,q] of Object.entries(state.deck)){
    const x = DB.find(d=>d.no===no);
    if(x && x.nm === c.nm) n += q;
  }
  return n >= max;
}

/* ikon share generik (bukan logo WhatsApp) -- dipakai di tombol "Bagikan
   kartu ini" karena tombolnya bisa memicu share-sheet asli HP (WhatsApp
   cuma salah satu opsi di situ), bukan cuma buka WhatsApp secara khusus. */
const SHARE_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>';

function cardListHTML(c,q){
  return `<div class="card" style="--cardc:${CMAP[c.c]}" data-no="${c.no}">
      <div class="card-body">
        <img class="card-img" alt="" data-ext="0" src="${artFile(c.no)}" data-zoom="${c.no}"
          loading="lazy" decoding="async" width="78" height="109"
          onerror="imgFallback(this,'${c.no}')" onload="this.classList.add('loaded')">
        <div class="card-main">
          <div class="card-top">
            <span class="card-name" data-zoom="${c.no}">${cardName(c)}</span>
            <span class="card-no">${c.no}</span>
            ${c.ra.map(r=>`<span class="rar${r===artOf(c.no)&&c.ra.length>1?' alt':''}" title="${rarTitle(r,c)}">${rarLabel(r,c)}</span>`).join('')}
            ${errataBadgeHTML(c)}
            ${counterBadgeHTML(c)}
            ${cardLangBadgeHTML(c)}
          </div>
          <div class="card-stats">
            <span class="stat">${t('cLv')} <b>${c.l}</b></span>
            <span class="stat">${t('cRange')} <b>${c.r}</b></span>
            <span class="stat">${t('cPower')} <b>${c.p}</b></span>
            <span class="stat">${t('cColor')} <b>${t(c.c)}</b></span>
          </div>
          <div class="card-trait">${c.f} · <a class="card-link" target="_blank" rel="noopener"
            href="https://www.marvelherorush.com/id/cards">${t('cOfficial')}</a></div>
          <div class="card-eff">${cardEff(c)}</div>
        </div>
      </div>
      <div class="card-actions">
        ${q?`<span class="in-deck">×${q}</span>`:''}
        ${kembar(c) ? `<span class="twin" title="${t('cSameName')}">⇄</span>` : ''}
        <button class="btn-share" data-act="share" title="${t('cShare')}" aria-label="${t('cShare')}">${SHARE_ICON}</button>
        <button class="btn-add" data-act="add"${penuh(c)?' disabled':''}>${penuh(c)?t('cFull'):t('cAdd')}</button>
      </div>
    </div>`;
}

function cardGridHTML(c,q){
  return `<div class="card" style="--cardc:${CMAP[c.c]}" data-no="${c.no}">
      <div class="g-wrap" data-zoom="${c.no}">
        <div class="g-top-right">
          ${q?`<span class="in-deck">×${q}</span>`:''}
          <button class="btn-share-grid" data-act="share" title="${t('cShare')}" aria-label="${t('cShare')}">${SHARE_ICON}</button>
        </div>
        ${errataBadgeHTML(c)}
        ${counterBadgeHTML(c)}
        ${cardLangBadgeHTML(c)}
        <img class="card-img" alt="" data-ext="0" src="${artFile(c.no)}"
          loading="lazy" decoding="async" width="450" height="629"
          onerror="gridImgFallback(this,'${c.no}')" onload="this.classList.add('loaded')">
        <div class="g-ph" style="display:none">
          <div class="g-lv">${c.l}</div>
          <div class="g-nm">${cardName(c)}</div>
          <div class="g-bt">${c.no} · R-${c.r} / ${c.p}</div>
        </div>
      </div>
      <div class="g-cap">${cardName(c)}</div>
      <div class="g-sub">${c.no} · Lv${c.l} · R-${c.r} · ${c.p}</div>
      <div class="card-actions">
        <button class="btn-add" data-act="add">+ Deck</button>
      </div>
    </div>`;
}

function gridImgFallback(img,no){
  const exts=['jpg','png','webp'];
  if(!img.dataset.dirFallback){
    img.dataset.dirFallback = '1';
    const alt = altArtFile(no);
    if(alt){ img.dataset.ext = '0'; img.src = alt; return; }
  }
  let i=parseInt(img.dataset.ext)+1;
  if(i<exts.length){ img.dataset.ext=i; img.src=`${artDir(DB.find(d=>d.no===no))}${no}.${exts[i]}`; }
  else { img.onerror=null; img.classList.add('failed');
         const ph=img.nextElementSibling; if(ph) ph.style.display='flex'; }
}

/* v6.20 — dilindungi token supaya render kartu yang lama (masih dicicil di
   requestAnimationFrame) berhenti sendiri kalau renderCards() dipanggil lagi
   sebelum selesai (mis. filter diganti cepat) — tidak menambah kartu ke
   daftar yang sudah tidak relevan. */
let renderCardsToken = 0;
/* Daftar kartu (sampai 208 buah tanpa filter) SEBELUMNYA dibangun sekaligus
   lewat satu innerHTML — kerja DOM/layout sebesar itu jadi satu "long task"
   yang menahan thread utama, salah satu dugaan penyumbang selisih P75 Mobile
   Safari vs Chrome Mobile (±68%) di analitik-agustus-2026.md (Safari dikenal
   lebih berat untuk reflow/layout dalam jumlah besar dibanding Chromium).
   Sekarang: batch pertama (cukup untuk mengisi 2 layar HP) digambar segera
   biar terasa instan, sisanya dicicil per batch lewat requestAnimationFrame
   supaya browser sempat bernapas (mengecat, merespons ketukan) di antaranya.
   loading="lazy" pada <img> tetap jalan seperti biasa — batch ini hanya
   soal KAPAN elemen kartunya masuk DOM, bukan kapan gambarnya diunduh. */
/* tanggal rilis "14 November 2026" (dipakai catatan pra-rilis di detail kartu) */
function tglRilis(iso){
  if(iso === 'TBA') return 'not announced yet';   /* v8.41 — rilis.id:'TBA' (EB02/PB03) */
  const [y,m,d] = String(iso).split('-').map(Number);
  return new Date(Date.UTC(y, m-1, d)).toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
}
function renderCards(){
  const fb = document.querySelector('.filters');
  if(fb) fb.classList.toggle('rp-mode', rpMode());
  if(rpMode()){ renderRushPoints(); return; }
  const arr = filtered();
  $('#hShown').textContent = arr.length;
  const nc = $('#navCard'); if(nc) nc.textContent = arr.length;
  updateFilterBadge();
  $('#noteShown').textContent = `${arr.length} ${t('matchCount')}.`;
  const grid = state.view === 'grid';
  const myToken = ++renderCardsToken;
  const cardsEl = $('#cards');
  cardsEl.className = 'cards' + (grid ? ' grid' : '');
  if(!arr.length){ cardsEl.innerHTML = `<div class="empty">${t('noMatch')}</div>`; return; }
  const htmlOf = c => grid ? cardGridHTML(c, state.deck[c.no]||0) : cardListHTML(c, state.deck[c.no]||0);
  const BATCH_AWAL = 24, BATCH_LANJUT = 40;
  cardsEl.innerHTML = arr.slice(0, BATCH_AWAL).map(htmlOf).join('');
  if(arr.length <= BATCH_AWAL) return;
  let i = BATCH_AWAL;
  const lanjut = () => {
    if(myToken !== renderCardsToken) return;   // render lain sudah menggantikan ini
    const potong = arr.slice(i, i+BATCH_LANJUT);
    cardsEl.insertAdjacentHTML('beforeend', potong.map(htmlOf).join(''));
    i += BATCH_LANJUT;
    if(i < arr.length) requestAnimationFrame(lanjut);
  };
  requestAnimationFrame(lanjut);
}

/* ==================== RUSH POINT (v6.86) ====================
   Rush Point Card disimpan di window.RUSH_POINTS (cards.js), TERPISAH dari DB:
   bukan karakter (tanpa nama/efek/warna/Lv/Power/R/trait) dan tidak masuk deck
   utama, sedangkan semua kode yang membaca DB (deck, statistik, validasi,
   koleksi, simulator) mengasumsikan isinya karakter. Tahap 1 (permintaan
   pemilik 9 Oktober 2026): cuma ditampilkan di halaman Kartu lewat pengalih
   Tipe (Karakter / Rush Point). Deck Builder tetap karakter saja; Rush Point
   Deck belum didukung. Filter yang berlaku di mode ini cuma pencarian (nomor)
   dan seri — filter karakter lain disembunyikan (.filters.rp-mode). */
const RP = (typeof window !== 'undefined' && Array.isArray(window.RUSH_POINTS)) ? window.RUSH_POINTS : [];
function rpMode(){ return state.ctype === 'rp' && state.page === 'cards'; }
function rpFile(no, rar){
  const r = RP.find(x=>x.no===no);
  if(!r) return `images/${no}.jpg`;
  const k = rar || r.ra[0];
  return k === r.ra[0] ? `images/${no}.jpg` : `images/${no}_${k}.jpg`;
}
function rpFiltered(){
  const q = state.q.trim().toLowerCase();
  return RP.filter(r =>
    (!state.series || r.s === state.series) &&
    (!q || (r.no + ' rush point ' + r.ra.join(' ')).toLowerCase().includes(q))
  ).sort((a,b)=>a.no.localeCompare(b.no));
}
function rpGridHTML(r){
  return `<div class="card rp-card" data-rp="${r.no}">
      <div class="g-wrap" data-rpzoom="${r.no}">
        <div class="g-top-right">
          <button class="btn-share-grid" data-act="share" title="${t('cShare')}" aria-label="${t('cShare')}">${SHARE_ICON}</button>
        </div>
        <img class="card-img" alt="Rush Point ${r.no}" src="${rpFile(r.no)}"
          loading="lazy" decoding="async" width="450" height="629"
          onerror="this.onerror=null;this.classList.add('failed');this.nextElementSibling.style.display='flex'"
          onload="this.classList.add('loaded')">
        <div class="g-ph" style="display:none">RUSH POINT</div>
      </div>
      <div class="g-cap">Rush Point</div>
      <div class="g-sub">${r.no} · ${r.ra.join(' / ')}</div>
    </div>`;
}
function renderRushPoints(){
  ++renderCardsToken;                            // hentikan cicilan render karakter yang masih jalan
  const arr = rpFiltered();
  $('#hShown').textContent = arr.length;
  const nc = $('#navCard'); if(nc) nc.textContent = arr.length;
  updateFilterBadge();
  $('#noteShown').textContent = `${arr.length} ${t('rpMatchCount')}.`;
  const cardsEl = $('#cards');
  cardsEl.className = 'cards grid rp-grid';
  const intro = `<div class="rp-intro">${t('rpIntro')}</div>`;
  cardsEl.innerHTML = intro + (arr.length ? arr.map(rpGridHTML).join('') : `<div class="empty">${t('noMatch')}</div>`);
}
function syncTypeTog(){
  document.querySelectorAll('#typeTog [data-ctype]').forEach(b=>
    b.setAttribute('aria-pressed', String(b.dataset.ctype === state.ctype)));
}
let lbRp = null;                                 // nomor Rush Point yang sedang tampil di popup
function openRpLightbox(no, rar){
  const r = RP.find(x=>x.no===no); if(!r) return;
  lbNo = null; lbRp = no;
  const aktif = (rar && r.ra.includes(rar)) ? rar : r.ra[0];
  $('#lbInner').innerHTML = `
    <div>
      <img class="lb-img" alt="Rush Point ${r.no}" decoding="async" src="${rpFile(r.no, aktif)}"
        onerror="this.onerror=null;this.classList.add('failed')">
    </div>
    <div class="lb-info">
      <h3>Rush Point</h3>
      <div class="no">${r.no} · ${r.s} · ${r.ra.join(' / ')}</div>
      <div class="lb-eff">${t('rpInfo')}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:8px">${r.id ? t('rpLangBoth') : r.cn ? t('rpLangCn') : t('rpLangEn')}</div>
      ${r.ra.length>1 ? `
      <div class="lb-var">
        <div class="t">${t('cArtwork')}</div>
        <div class="chips">${r.ra.map(x=>
          `<button data-rpvar="${x}" aria-pressed="${x===aktif}" title="${x} — ${RARITY_INFO[x]||x}">${x}${x===r.ra[0]?' · '+t('cMain'):''}</button>`).join('')}</div>
      </div>` : ''}
    </div>`;
  $('#lightbox').hidden = false;
  $('#lightbox').scrollTop = 0;   /* v7.04 — mulai dari atas setiap buka / pindah kartu */
  document.body.style.overflow = 'hidden';
}
$('#typeTog').addEventListener('click', e=>{
  const b = e.target.closest('[data-ctype]'); if(!b) return;
  if(state.ctype === b.dataset.ctype) return;
  state.ctype = b.dataset.ctype;
  syncTypeTog();
  renderCards();
  const fb = document.querySelector('.filters');            // bawa awal daftar ke bawah bar filter
  if(fb && fb.getBoundingClientRect().top <= 50) window.scrollTo({top: Math.max(0, window.scrollY + $('#cards').getBoundingClientRect().top - fb.getBoundingClientRect().bottom - 8)});
});

/* --- deck --- */
function deckCount(){ return Object.values(state.deck).reduce((a,b)=>a+b,0); }
function maxCopy(){ return Math.max(1, parseInt($('#setMax').value)||3); }
/* Aturan resmi 101.1.d: batas salinan dihitung per NAMA karakter, bukan per
   nomor kartu. Sejumlah kartu BP01 dicetak ulang di seri SD dengan nomor
   berbeda tetapi nama sama, sehingga keduanya berbagi kuota yang sama. */
function salinanNama(nama, kecuali){
  let n = 0;
  for(const [no,q] of Object.entries(state.deck)){
    if(no === kecuali) continue;
    const c = DB.find(d=>d.no===no);
    if(c && c.nm === nama) n += q;
  }
  return n;
}
function addCard(no){
  const max = maxCopy();
  const cur = state.deck[no]||0;
  const c0 = DB.find(d=>d.no===no);
  if(c0 && salinanNama(c0.nm, no) + cur >= max) return;
  if(cur >= max) return;
  state.deck[no] = cur+1;
  if(window.MHRUsage){ window.MHRUsage.mark('bld_add'); if(Object.values(state.deck).reduce((a,b)=>a+b, 0) === 50) window.MHRUsage.mark('bld_full'); }   // v7.25
  renderSetelahUbahDeck(no);
}
function decCard(no){
  if(!state.deck[no]) return;
  state.deck[no]--;
  if(state.deck[no]<=0) delete state.deck[no];
  renderSetelahUbahDeck(no);
}
/* Fix flicker +Deck: sebelumnya addCard/decCard memanggil renderAll(), yang
   membangun ulang SELURUH #cards — semua <img> dibuat baru (mulai opacity:0
   lalu fade-in) dan kartu di atas 24 dicicil ulang lewat rAF, sehingga
   tinggi halaman sempat menyusut dan daftar berkedip/melompat. Sekarang hanya
   kartu yang terkena (semua kartu bernama sama, karena kuota dihitung per
   nama) yang ditambal: badge ×N dan status tombol + Deck. Render penuh tetap
   dipakai bila filter "★ Di deck" aktif (isi daftar bisa berubah). */
function renderSetelahUbahDeck(no){
  if(!tambalKartuDeck(no)) renderCards();
  renderDeck(); persist();
}
function tambalKartuDeck(no){
  const c0 = DB.find(d=>d.no===no);
  const cardsEl = $('#cards');
  if(!c0 || !cardsEl || state.onlyDeck || rpMode()) return false;
  const grid = cardsEl.classList.contains('grid');
  DB.filter(d=>d.nm===c0.nm).forEach(c=>{
    const q = state.deck[c.no]||0;
    cardsEl.querySelectorAll(`.card[data-no="${c.no}"]`).forEach(el=>{
      const host = el.querySelector(grid ? '.g-top-right' : '.card-actions');
      let b = el.querySelector('.in-deck');
      if(q && host){
        if(!b){ b = document.createElement('span'); b.className = 'in-deck'; host.prepend(b); }
        b.textContent = '×' + q;
        if(c.no === no){ b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
      } else if(b) b.remove();
      if(!grid){
        const btn = el.querySelector('.btn-add');
        if(btn){ const full = penuh(c); btn.disabled = full; btn.textContent = full ? t('cFull') : t('cAdd'); }
      }
    });
  });
  return true;
}
/* Fix flicker panel deck: innerHTML baru membuat ulang semua gambar strip/grid
   sehingga sempat kosong sekejap. Gambar lama yang src-nya sama dipakai ulang
   (sudah ter-decode), jadi yang berubah hanya baris yang benar-benar baru. */
function setDeckListHTML(html){
  const el = $('#deckList');
  const lama = new Map();
  el.querySelectorAll('img[data-rar]').forEach(img=>{
    if(img.complete && img.naturalWidth && !lama.has(img.src)) lama.set(img.src, img);
  });
  el.innerHTML = html;
  if(!lama.size) return;
  el.querySelectorAll('img[data-rar]').forEach(img=>{
    const old = lama.get(img.src);
    if(old && old.className === img.className){ lama.delete(img.src); img.replaceWith(old); }
  });
}

/* v6.20 — flag untuk fix CLS #deckList: true sampai renderDeck() pertama
   kali selesai menaruh isi final ke #deckList, lalu langsung dikunci false
   selamanya. Dipakai supaya teknik sembunyi/tampilkan di bawah HANYA jalan
   sekali saat halaman pertama dibuka, tidak setiap kali kartu ditambah/
   dikurangi (lihat komentar di div#deckList). */
let renderPertamaDeckList = true;
/* v6.94 — tampilan daftar kartu di panel deck ('list' | 'grid'), per perangkat */
const DL_VIEW_KEY = 'mhr_decklist_view';
let deckListView = 'list';
try{ if(localStorage.getItem(DL_VIEW_KEY) === 'grid') deckListView = 'grid'; }catch(e){}
/* v6.96 — koleksi kartu akun (dari MHRCollection) untuk badge "dimiliki/dibutuhkan"
   di daftar kartu deck. null = belum login / belum termuat → fitur disembunyikan. */
const deckColl = { map:null, raw:null, missingOnly:false };
/* v6.97 — koleksi yang masih kosong (belum pernah dipakai) dianggap tidak ada, supaya
   pengguna yang tidak memakai fitur koleksi tidak melihat badge merah 0/3 di semua kartu */
/* v7.05 — koleksi per versi: deckColl.raw = peta asli (kunci per versi), deckColl.map = total
   semua versi per nomor kartu (collTotals) — Deck Builder tetap membaca deckColl.map[no]. */
function setDeckCollection(map){
  const has = !!(map && Object.keys(map).length);
  deckColl.raw = has ? map : null;
  deckColl.map = has ? collTotals(map) : null;
  if(!deckColl.map) deckColl.missingOnly = false;
  renderDeck();
}
/* warna kartu yang terang: angka level di strip pakai teks gelap supaya terbaca */
const DARK_TXT = new Set(['Kuning','Orange']);
function syncDeckListToggle(){
  document.querySelectorAll('[data-dlview]').forEach(b=>{
    const on = b.dataset.dlview === deckListView;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = t(b.dataset.dlview === 'grid' ? 'dlGridT' : 'dlListT');
  });
}
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-dlview]'); if(!b) return;
  if(b.dataset.dlview === deckListView) return;
  deckListView = b.dataset.dlview;
  try{ localStorage.setItem(DL_VIEW_KEY, deckListView); }catch(err){}
  sembunyikanPratinjau();
  syncDeckListToggle(); renderDeck();
});

function renderDeck(){
  const total = deckCount();
  syncDeckListToggle();
  const target = Math.max(1, parseInt($('#setSize').value)||50);
  $('#hDeck').textContent = total;
  const nd = $('#navDeck'); if(nd) nd.textContent = total;
  const diff = target-total;
  $('#deckTotal').innerHTML = `<b>${total}</b> / ${target} ${t('cards')} · ` +
    (diff===0 ? `<span class="ok">${t('onTarget')}</span>`
     : diff>0 ? `${t('short')} <b>${diff}</b>` : `<span class="warn">${t('over')} ${-diff}</span>`);

  // kurva level
  const lv = {1:0,2:0,3:0,4:0,5:0,6:0};
  const col = zeroCol();
  const entries = Object.entries(state.deck).map(([no,q])=>({c:DB.find(d=>d.no===no),q}));
  entries.forEach(({c,q})=>{ lv[c.l]+=q; col[c.c]+=q; });
  const maxLv = Math.max(1,...Object.values(lv));
  $('#curve').innerHTML = Object.entries(lv).map(([l,n])=>
    `<div class="bar" style="height:${Math.round(n/maxLv*100)}%;background:${n?'var(--accent)':'var(--line)'}"><span>${n||''}</span></div>`).join('');
  $('#curveX').innerHTML = Object.keys(lv).map(l=>`<div>Lv${l}</div>`).join('');

  // distribusi warna
  $('#cdist').innerHTML = total===0 ? '' :
    Object.entries(col).filter(([,n])=>n>0)
      .map(([c,n])=>`<div style="width:${n/total*100}%;background:${CMAP[c]}" title="${escHtml(t(c))}: ${n}"></div>`).join('');

  // ---- validasi aturan deck ----
  const dipakai = Object.entries(col).filter(([,n])=>n>0).map(([c])=>c);
  // hitung total salinan per nama karakter
  const perNama = {};
  Object.entries(state.deck).forEach(([no,q])=>{
    const c = DB.find(d=>d.no===no);
    if(c) perNama[c.nm] = (perNama[c.nm]||0) + q;
  });
  const lebih = Object.entries(perNama).filter(([,q])=>q > maxCopy())
    .map(([nm,q])=>`${cardName(DB.find(d=>d.nm===nm)||{nm})} ×${q}`);
  const masalah = [];
  if(dipakai.length > 2)
    masalah.push(`${t('ruleColors')} <b>${dipakai.length} ${t('ruleColors2')}</b> (${dipakai.map(x=>t(x)).join(', ')}) — ${t('ruleMax2')}`);
  if(lebih.length)
    masalah.push(`${t('ruleCopies')} <b>${maxCopy()}</b> ${t('ruleCopies2')} ${lebih.slice(0,4).join(', ')}${lebih.length>4?' …':''}`);
  if(total > target)
    masalah.push(`${t('ruleOver')} (<b>${total}</b> / ${target}).`);

  const rb = $('#ruleBox');
  if(total === 0) rb.innerHTML = '';
  else if(masalah.length)
    rb.innerHTML = `<div class="rule bad"><span>⚠</span><div>${masalah.join('<br>')}</div></div>`;
  else if(total === target)
    rb.innerHTML = `<div class="rule ok"><span>✓</span><div>${t('ruleOk')} ${total} ${t('cards')}, ${dipakai.length} ${t('ruleOkColors')} (${dipakai.map(x=>t(x)).join(' + ')}).</div></div>`;
  else
    rb.innerHTML = `<div class="rule ok"><span>✓</span><div>${t('rulePartial')}${dipakai.length?` — ${dipakai.map(x=>t(x)).join(' + ')}`:''}. ${t('ruleStillNeed')} ${target-total} ${t('cards')}.</div></div>`;

  // ---- statistik deck ----
  const st = $('#stats2');
  if(total === 0){ st.innerHTML = ''; $('#rbar').innerHTML=''; $('#rbarx').innerHTML=''; $('#traits').innerHTML=''; }
  else {
    let totLv = 0, totPw = 0, ctrCallQ = 0, ctrActiQ = 0, sumFreeQ = 0, sumPaidQ = 0;
    const rr = {0:0,1:0,2:0,3:0,4:0,5:0}, tr = {};
    entries.forEach(({c,q})=>{
      totLv += c.l*q; totPw += c.p*q;
      rr[c.r] = (rr[c.r]||0) + q;
      traitsOf(c).forEach(t=>tr[t] = (tr[t]||0) + q);
      const info = counterInfo(c);
      if(info && info.type==='call') ctrCallQ += q;
      else if(info && info.type==='acti') ctrActiQ += q;
      // biaya CALL (301.19): Lv1-3 langsung, Lv4+ harus RETREAT setara dari FIELD
      if(c.l<=3) sumFreeQ += q; else sumPaidQ += q;
    });
    st.innerHTML = `
      <div><span>${t('avgLv')}</span><b>${(totLv/total).toFixed(2)}</b></div>
      <div><span>${t('avgPower')}</span><b>${Math.round(totPw/total)}</b></div>
      <div><span>${t('totalPower')}</span><b>${totPw.toLocaleString('en-US')}</b></div>
      <div><span>${t('ctrCall')}</span><b>${ctrCallQ}</b></div>
      <div><span>${t('ctrActi')}</span><b>${ctrActiQ}</b></div>
      <div title="${t('summonCostT')}"><span>${t('summonCost')}</span><b>${sumFreeQ} / ${sumPaidQ}</b></div>`;

    const maxR = Math.max(1,...Object.values(rr));
    $('#rbar').innerHTML = Object.entries(rr).map(([r,n])=>
      `<div class="b" style="height:${Math.round(n/maxR*100)}%;background:${n?'var(--biru)':'var(--line)'}"><span>${n||''}</span></div>`).join('');
    $('#rbarx').innerHTML = Object.keys(rr).map(r=>`<div>R-${r}</div>`).join('');

    $('#traits').innerHTML = Object.entries(tr).sort((a,b)=>b[1]-a[1]).slice(0,8)
      .map(([t,n])=>`<span>${t} <b>${n}</b></span>`).join('');
  }

  // daftar
  if(entries.length===0){
    $('#deckList').innerHTML = `<div class="empty">${t('deckEmpty')}<br>${t('deckEmptyHint')}</div>`;
  } else {
    entries.sort((a,b)=>a.c.l-b.c.l || a.c.no.localeCompare(b.c.no));
    /* v6.96 — koleksi: ringkasan "x / 50 dari koleksimu", badge per kartu,
       filter "hanya yang kurang" dan tombol daftar kartu yang kurang. */
    const own = deckColl.map;
    const ownOf = (no,q) => own ? Math.min(own[no]||0, q) : 0;
    let collBox = '';
    if(own){
      const punya = entries.reduce((s,{c,q})=>s + ownOf(c.no,q), 0);
      const kurang = total - punya;
      collBox = `<div class="dl-coll">
        <div class="dl-coll-top"><span>${t('dlCollHead')}</span><b>${punya} / ${total}</b></div>
        <div class="dl-coll-bar"><i style="width:${total?punya/total*100:0}%"></i></div>
        ${kurang ? `<div class="dl-coll-acts">
          <button type="button" class="main" data-dlcoll="missing">${t('dlCollMissing').replace('{n}', kurang)}</button>
          <button type="button" data-dlcoll="filter" aria-pressed="${deckColl.missingOnly}">${t(deckColl.missingOnly ? 'dlCollAll' : 'dlCollOnlyMissing')}</button>
        </div>` : `<div class="dl-coll-ok">${t('dlCollAllOwned')}</div>`}
      </div>`;
    }
    const tampil = (own && deckColl.missingOnly) ? entries.filter(({c,q})=>ownOf(c.no,q) < q) : entries;
    const ownBadge = (c,q,cls) => {
      if(!own) return '';
      const o = ownOf(c.no,q);
      return `<span class="${cls} ${o>=q?'full':o>0?'part':'none'}" title="${t('dlCollBadgeT').replace('{o}', own[c.no]||0).replace('{q}', q)}">${o}/${q}</span>`;
    };
    /* v6.94 — dua tampilan: 'list' = strip artwork (default), 'grid' = gambar
       kartu 3 kolom. Atribut data-dec/data-inc/data-zoom/data-prev sama dengan
       versi teks lama, jadi listener klik & pratinjau hover di bawah tetap dipakai. */
    if(deckListView === 'grid'){
      setDeckListHTML(collBox + `<div class="dl-grid">${tampil.map(({c,q})=>
        `<div class="dg">
          <button type="button" class="dg-img" data-zoom="${c.no}" title="${cardName(c).replace(/"/g,'&quot;')} · ${c.no} · ${c.f}">
            <img src="${artFile(c.no, deckRar(store.active, c.no))}" data-rar="${deckRar(store.active, c.no)}" alt=""${cardName(c).replace(/"/g,'&quot;')}" loading="lazy" data-ext="0" onerror="imgFallback(this,'${c.no}')">
            <span class="dg-q">×${q}</span>
            ${ownBadge(c,q,'dg-own')}
          </button>
          <div class="dg-ctl">
            <button class="qbtn" data-dec="${c.no}" aria-label="−1 ${c.no}">−</button>
            <span class="dg-no">${c.no}</span>
            <button class="qbtn" data-inc="${c.no}" aria-label="+1 ${c.no}">+</button>
          </div>
          ${varChips(c, true)}
        </div>`).join('')}</div>`);
    } else {
      setDeckListHTML(collBox + `<div class="dl-strip">${tampil.map(({c,q})=>
        `<div class="ds">
          <img class="ds-art" src="${artFile(c.no, deckRar(store.active, c.no))}" data-rar="${deckRar(store.active, c.no)}" alt=""" loading="lazy" data-ext="0" onerror="imgFallback(this,'${c.no}')">
          <div class="ds-hit" data-zoom="${c.no}" data-prev="${c.no}" title="${cardName(c).replace(/"/g,'&quot;')} · ${c.no} · ${c.f}">
            <span class="ds-lv${DARK_TXT.has(c.c)?' dk':''}" style="background:${CMAP[c.c]}" aria-label="Lv${c.l}">${c.l}</span>
            <span class="ds-nm">${cardName(c)}</span>
          </div>
          ${varChips(c)}
          ${ownBadge(c,q,'ds-own')}
          <span class="ds-q">
            <button class="qbtn" data-dec="${c.no}" aria-label="−1 ${c.no}">−</button>
            <span class="qty">${q}</span>
            <button class="qbtn" data-inc="${c.no}" aria-label="+1 ${c.no}">+</button>
          </span>
        </div>`).join('')}</div>`);
    }
  }

  // v6.20 — fix CLS: baru tampakkan #deckList di render pertama (lihat
  // komentar di div#deckList dan flag renderPertamaDeckList di atas).
  if(renderPertamaDeckList){
    renderPertamaDeckList = false;
    $('#deckList').style.visibility = 'visible';
  }
}

function renderAll(){ renderCards(); renderDeck(); persist(); }

/* --- events --- */
/* Pencarian diberi jeda 150 ms sebelum menggambar ulang daftar kartu.
   Tanpa ini, tiap ketukan tombol membangun ulang HTML 208 kartu — penyebab
   INP 312 ms pada #q di laporan Cloudflare. */
let qTmr = null;
function renderCardsNanti(ms){
  clearTimeout(qTmr);
  qTmr = setTimeout(()=>{ qTmr = null; renderCards(); }, ms || 150);
}
$('#q').addEventListener('input', e=>{ state.q = e.target.value; renderCardsNanti(150); });
$('#fSeries').addEventListener('change', e=>{ state.series=e.target.value; renderCards(); });
$('#fLevel').addEventListener('change', e=>{ state.level=e.target.value; renderCards(); });
$('#fRange').addEventListener('change', e=>{ state.range=e.target.value; renderCards(); });
$('#fRarity').addEventListener('change', e=>{ state.rarity=e.target.value; renderCards(); });
$('#fTrait').addEventListener('change', e=>{ state.trait=e.target.value; renderCards(); });
$('#fKeyAbil').addEventListener('change', e=>{ state.keyAbil=e.target.value; renderCards(); });
/* v6.45 — preferensi bahasa kartu: BUKAN filter yang menyempitkan hasil, jadi
   sengaja tidak masuk hitungan updateFilterBadge(). Perlu renderDeck() juga
   (bukan cuma renderCards()) karena panel deck ikut menampilkan nama kartu. */
$('#fCardLang').addEventListener('change', e=>{
  state.cardLang = e.target.value;
  persist();
  renderCards(); renderDeck();
});
$('#btnOnlyDeck').addEventListener('click', ()=>{
  state.onlyDeck = !state.onlyDeck;
  $('#btnOnlyDeck').setAttribute('aria-pressed', String(state.onlyDeck));
  renderCards();
});

/* tombol lipat filter (hanya tampil di layar HP) */
$('#btnFilter').addEventListener('click', ()=>{
  const bar = document.querySelector('.filters');
  const buka = !bar.classList.contains('open');
  bar.classList.toggle('open', buka);
  $('#btnFilter').setAttribute('aria-expanded', String(buka));
});

/* jumlah filter yang sedang aktif — supaya tetap terlihat walau menu dilipat */
function updateFilterBadge(){
  let n = 0;
  if(rpMode()){                                 /* v6.86 — mode Rush Point cuma punya filter seri */
    const b0 = $('#fBadge'); if(!b0) return;
    n = state.series ? 1 : 0; b0.textContent = n; b0.hidden = n === 0; return;
  }
  if(state.colors.size < COLORS.length) n++;
  ['series','level','range','trait','rarity','keyAbil'].forEach(k=>{ if(state[k]) n++; });
  n += state.mech.size;
  if(state.area) n++;
  if(state.effect) n++;
  if(state.powMin !== '' || state.powMax !== '') n++;      /* satu filter Power, walau Min & Max terisi */
  if(state.onlyDeck) n++;
  const b = $('#fBadge');
  if(!b) return;
  b.textContent = n;
  b.hidden = n === 0;
}

$('#mechBar').addEventListener('click', e=>{
  const b=e.target.closest('[data-m]'); if(!b) return;
  const m=b.dataset.m;
  if(state.mech.has(m)){ state.mech.delete(m); b.setAttribute('aria-pressed','false'); }
  else { state.mech.add(m); b.setAttribute('aria-pressed','true'); }
  renderCards();
});
/* v6.77 — dropdown Game area / Effect */
$('#fArea').addEventListener('change', e=>{ state.area=e.target.value; renderCards(); });
$('#fEffect').addEventListener('change', e=>{ state.effect=e.target.value; renderCards(); });
function fxPowSync(){
  const lo = fxPowBound(state.powMin), hi = fxPowBound(state.powMax);
  const bad = lo !== null && hi !== null && lo > hi;
  ['fPowMin','fPowMax'].forEach(id=>{
    if(bad) $('#'+id).setAttribute('aria-invalid','true'); else $('#'+id).removeAttribute('aria-invalid');
  });
  $('#pwBad').hidden = !bad;
}
['fPowMin','fPowMax'].forEach(id=>{
  $('#'+id).addEventListener('input', e=>{
    const v = e.target.value.trim();
    const n = fxPowBound(v);
    state[id==='fPowMin' ? 'powMin' : 'powMax'] = n === null ? '' : String(n);
    fxPowSync();
    renderCardsNanti(150);
  });
});
$('#fSort').addEventListener('change', e=>{ state.sort=e.target.value; renderCards(); });
$('#cbtns').addEventListener('click', e=>{
  const b=e.target.closest('.cbtn'); if(!b) return;
  const c=b.dataset.c;
  if(b.dataset.on==='1'){ b.dataset.on='0'; state.colors.delete(c); }
  else { b.dataset.on='1'; state.colors.add(c); }
  renderCards();
});
$('#btnReset').addEventListener('click', ()=>{
  clearTimeout(qTmr); qTmr = null;
  state.q=''; state.series=''; state.level=''; state.range=''; state.rarity=''; state.trait=''; state.keyAbil=''; state.sort='no';
  state.mech.clear();
  state.area = ''; state.effect = ''; state.powMin = ''; state.powMax = '';
  $('#fPowMin').value = ''; $('#fPowMax').value = ''; fxPowSync();
  state.onlyDeck = false;
  $('#btnOnlyDeck').setAttribute('aria-pressed','false');
  document.querySelectorAll('#mechBar [data-m]').forEach(b=>b.setAttribute('aria-pressed','false'));
  state.colors=new Set(COLORS);
  $('#q').value=''; ['fSeries','fLevel','fRange','fRarity','fTrait','fKeyAbil','fArea','fEffect'].forEach(id=>$('#'+id).value='');
  $('#fSort').value='no';
  document.querySelectorAll('.cbtn').forEach(b=>b.dataset.on='1');
  renderCards();
});
/* ==================== BAGIKAN SATU KARTU ====================
   Dipicu tombol share di tiap kartu (grid & daftar). Dua jalur:
   1) Web Share API dengan FILE gambar -- ini yang bikin share-sheet asli
      HP muncul (Android/iOS), WhatsApp otomatis jadi salah satu opsi, dan
      gambarnya langsung ter-attach (bukan cuma link). Didukung mayoritas
      browser HP modern; TIDAK didukung di desktop / sebagian in-app browser.
   2) Fallback: buka wa.me dengan teks berisi nama kartu + link ke halaman
      statis kartu itu (cards/<no>.html, lihat tools/generate_card_pages.py) --
      halaman itu yang punya preview og:image/og:title sendiri per kartu,
      supaya link yang dikirim tetap muncul dengan gambar kartunya di WA,
      bukan cuma teks polos. */
async function shareCard(no){
  const c = DB.find(d=>d.no===no);
  /* v6.87 — Rush Point juga bisa dibagikan (halaman cards/<no>.html-nya dibuat
     generate_card_pages.py sejak v6.87). */
  const rp = c ? null : RP.find(r=>r.no===no);
  if(!c && !rp) return;
  const nama = c ? cardName(c) : 'Rush Point';
  const teks = `${nama} (${no}) — MHR Deck Lab`;
  const pageUrl = `https://mhrdecklab.com/cards/${no}.html`;

  try{
    if(navigator.canShare){
      const res = await fetch(c ? artFile(no) : rpFile(no));
      if(res.ok){
        const blob = await res.blob();
        const file = new File([blob], `${no}.jpg`, {type: blob.type || 'image/jpeg'});
        if(navigator.canShare({files:[file]})){
          await navigator.share({files:[file], title: teks, text: teks});
          return;
        }
      }
    }
  }catch(err){
    if(err && err.name === 'AbortError') return;   // pengguna batal share dari share-sheet, jangan lanjut
  }

  const waText = encodeURIComponent(`${teks}\n${pageUrl}`);
  window.open(`https://wa.me/?text=${waText}`, '_blank', 'noopener');
}

$('#cards').addEventListener('click', e=>{
  const rs = e.target.closest('.rp-card [data-act="share"]');   /* v6.87 — share Rush Point */
  if(rs){ shareCard(rs.closest('.rp-card').dataset.rp); return; }
  const rz = e.target.closest('[data-rpzoom]');            /* v6.86 — kartu Rush Point */
  if(rz){ openRpLightbox(rz.dataset.rpzoom); return; }
  const card=e.target.closest('.card'); if(!card) return;
  /* tombol share dicek LEBIH DULU: di mode grid ia bersarang di dalam
     .g-wrap yang punya data-zoom di dirinya sendiri, jadi kalau urutan
     dibalik, klik tombol share akan salah kena delegasi zoom juga. */
  const shareBtn = e.target.closest('[data-act="share"]');
  if(shareBtn){ shareCard(card.dataset.no); return; }
  const z = e.target.closest('[data-zoom]');
  if(z){ openLightbox(z.dataset.zoom); return; }
  if(e.target.dataset.act==='add') addCard(card.dataset.no);
});
/* v7.58 — pilih versi kartu (rarity) langsung dari daftar deck. Tampilan strip: satu chip versi aktif, diketuk = versi
   berikutnya. Tampilan grid: semua versi. Pilihan disimpan per deck (store.deckArt) dan ikut kode/link deck & akun,
   jadi juga tampil di Battle Sim (untuk pemain sendiri dan lawan online). Jumlah salinan tetap per nomor kartu. */
function varChips(c, all){
  if(!c || !Array.isArray(c.ra) || c.ra.length < 2) return '';
  const cur = deckRar(store.active, c.no);
  if(!all){
    const nx = c.ra[(c.ra.indexOf(cur) + 1) % c.ra.length];
    return `<button type="button" class="ds-var" data-dvar="${c.no}|${nx}" title="${escHtml(t('varNext'))}: ${escHtml(rarLabel(nx,c))}">${escHtml(rarLabel(cur,c))} ⟳</button>`;
  }
  return `<div class="dg-var">${c.ra.map(r=>`<button type="button" data-dvar="${c.no}|${r}" aria-pressed="${r===cur}">${escHtml(rarLabel(r,c))}</button>`).join('')}</div>`;
}
function setDeckRar(no, rar){
  const c = DB.find(d=>d.no===no); if(!c || !c.ra.includes(rar)) return;
  store.deckArt = store.deckArt || {};
  (store.deckArt[store.active] = store.deckArt[store.active] || {})[no] = rar;
  persist(); renderDeck();
}
$('#deckList').addEventListener('click', e=>{
  const dv = e.target.closest('[data-dvar]');
  if(dv){ const [no, rar] = dv.dataset.dvar.split('|'); setDeckRar(no, rar); return; }
  if(e.target.dataset.inc) return addCard(e.target.dataset.inc);
  if(e.target.dataset.dec) return decCard(e.target.dataset.dec);
  const z = e.target.closest('[data-zoom]');
  if(z){ sembunyikanPratinjau(); openLightbox(z.dataset.zoom); }
});



/* ==================== DUA BAHASA (ID / EN) ====================
   Menambah teks baru: tambahkan satu baris di kamus T di bawah, lalu pakai
   t('kunci') di JavaScript, atau data-i18n="kunci" pada elemen HTML statis. */
const T = {
  /* --- navigasi & kepala halaman --- */
  /* v6.45 — jumlah kartu disamakan di kedua bahasa (288, semua seri) karena
     cardVisible() tidak lagi menyembunyikan kartu berdasarkan bahasa aktif
     (lihat catatan di cardVisible()). Kualifier "Ver. Indonesia"/"English Ver."
     dihapus — sudah tidak akurat, keduanya sekarang menampilkan database yang
     sama persis. */
  navCards: 'Cards',
  navCardsS: 'Cards',
  navBuild: 'Deck Builder',
  navBuildS: 'Builder',
  navMeta: 'User Decks',
  navMetaS: 'User Decks',
  navTourney: 'Tournament Decks',
  navTourneyS: 'Tournament Decks',
  navLgs: 'Weekly Rush LGS',
  navLgsS: 'Weekly Rush LGS',
  navPanduan: 'Guide',
  navPanduanS: 'Guide',
  statUnique: 'Total cards',
  statShown: 'Shown',
  statDeck: 'Deck',
  follow: 'Follow @deteprtm',
  support: 'Support',
  supportNote: 'MHR Deck Lab is free and ad-free. If this tool helps you out, voluntary support helps cover domain and development costs.',
  dkTitle: 'Support Us',
  dkAtasNama: 'Account name',
  dkCta: 'Send Feedback/Comment',
  dkCtaSubjek: 'Feedback/Comment for MHR Deck Lab',
  dkCtaBadan: 'Write your feedback or comment here:\n\n',
  dkKosong: 'Support methods have not been set up yet.',

  /* --- filter --- */
  searchPh: 'Search name, effect, or trait…',
  allSeries: 'All series',
  allLevel: 'All levels',
  allRange: 'All ranges',
  allTrait: 'All traits',
  allRarity: 'All rarities',
  allKeyAbil: 'Key ability',
  fKeyAbilT: 'Key ability filter (305): BLOCK/DOUBLE ATTACK/ASSAULT/AIR STRIKE (in the rulebook: AIR-ATTACK)/UNIQUE, plus ONSLAUGHT/QUICK ATTACK from SD05/SD06 — combined into one dropdown since each only has a few cards',
  mk_block: 'BLOCK',
  mk_doubleattack: 'DOUBLE ATTACK',
  mk_assault: 'ASSAULT',
  mk_airstrike: 'AIR STRIKE',
  mk_unique: 'UNIQUE',
  /* v6.45 — filter/preferensi bahasa teks kartu (state.cardLang), lihat
     cardLangInfo(). Terpisah dari filter lain: tidak menyembunyikan kartu,
     cuma menentukan bahasa nama/efek/gambar yang ditampilkan. */
  fCardLangT: 'Language of the card name & effect shown. If a card doesn\'t have one of the languages yet, it automatically shows whichever is available.',
  cardLangIdOpt: '🇮🇩 Cards: Indonesian',
  cardLangEnOpt: '🇬🇧 Cards: English',
  langBothTip: 'Available in Indonesian & English',
  langBothFanTip: 'This card\'s Indonesian text is still a fan-made translation (NOT yet official from MHR Indonesia/CARDFUN) — the English text is official.',
  langFanNote: '⚠ The Indonesian text above is still a fan-made translation, not yet official from MHR Indonesia/CARDFUN.',
  /* v8.26 — fan:3: teks Indonesia resmi, teks Inggris terjemahan fan (TB02-002) */
  langEnFanTip: 'This card\'s Indonesian text is official — the English text is still a fan-made translation (no official English text yet).',
  langEnFanNote: '⚠ The English text above is a fan-made translation of the official Indonesian text (no official English text yet).',
  /* v7.02 — fan:2 (SD05/SD06/PB02) */
  langFan2Tag: 'UNOFFICIAL',   /* v7.20 — lencana kartu fan:2 (pengganti kotak catatan di atas daftar kartu) */
  langFan2Tip: 'Unofficial translation: both the Indonesian and English text are fan-made translations of the official Chinese card text. They will be updated once the official text is published on the official website.',
  langFan2Note: '⚠ Unofficial translation: the Indonesian and English text of this card are fan-made translations of the official Chinese card text (the image is the Chinese print). They will be updated regularly once the official Indonesian and English text is published on the official website.',
  /* v8.40 — fan:2 + ido:1 (BP02: teks & gambar Indonesia resmi, teks Inggris masih terjemahan penggemar) */
  langFan2IdoTag: 'ID+EN*',
  langFan2IdoTip: 'The Indonesian text and card image are official. The English text is still a fan-made translation of the official Chinese text and will be updated once the official English text is published.',
  langFan2IdoNote: '⚠ The English text of this card is still a fan-made translation of the official Chinese text (the Indonesian text and image are official). It will be updated once the official English text is published.',
  npNote: '⚠ Provisional card number: the official number of this card is not known yet and may change once it is confirmed.',
  preRelNote: 'Indonesian release: {d}. Not tournament-legal in Events until then.',
  rpLangCn: 'Only in the official Chinese card list so far (Indonesian release: 14 November 2026).',
  mk_rampage: 'ONSLAUGHT',
  mk_quickstrike: 'QUICK ATTACK',
  langEnOnlyTip: 'This card is currently only available in English',
  langIdOnlyTip: 'This card is currently only available in Indonesian',
  metaAll: 'All',
  sortNo: 'Sort: Number',
  sortLv: 'Sort: Level',
  sortPw: 'Sort: Power',
  sortNm: 'Sort: Name',
  viewList: '☰ List',
  viewGrid: '▦ Grid',
  onlyDeck: '★ In deck',
  onlyDeckT: 'Show only cards already in the deck',
  reset: 'Reset',
  filterBtn: '⚙ Filter',
  mech: 'Mechanic',
  mPrune: 'Prune',
  mCounterCall: 'Counter call',
  mCounterCallT: 'Cards with the [COUNTER] ability — can be COUNTER CALLed from HAND during the Counter Step or Counter Phase (305.1)',
  mCounterActi: 'Counter effect',
  mCounterActiT: 'Cards with [COUNTER-ACTI] — effect is activated from HAND/FIELD/BACK/BATTLE during your own Action Phase, Counter Step, or Counter Phase (201.10.f.3)',
  mMove: 'BATTLE-BASE move',
  mAttach: 'Attach',
  mSet: 'Face-down card',
  mRetreat: 'Trigger RETREAT',
  mDraw: 'Draw card',
  mDebuff: 'Lower Power',
  /* v6.73 — filter Game area / Effect / Power (v6.77: dropdown + kotak angka) */
  allArea: 'All game areas',
  allEffect: 'All effects',
  fAreaT: 'Game area filter: cards whose effect text mentions the area — either where the effect activates (e.g. TRIG【RETREAT】) or where it moves or checks cards',
  fAreaNone: 'No card text mentions this area yet',
  fEffT: 'Effect type filter: Trigger, Auto or Activated (Activated includes COUNTER-ACTI)',
  fEffTrig: 'Trigger',
  fEffTrigT: 'Cards with a [TRIG] Trigger effect',
  fEffAuto: 'Auto',
  fEffAutoT: 'Cards with an [AUTO] Auto effect (the reminder text of [UNIQUE] or [COUNTER] alone does not count)',
  fEffActi: 'Activated',
  fEffActiT: 'Cards with an [ACTI] Activated effect, including [COUNTER-ACTI]',
  fPowMin: 'Min power',
  fPowMax: 'Max power',
  fPowT: 'Show only cards whose Power is inside this range (both ends included). Leave a box empty for no limit.',
  fPowBad: 'Min is higher than Max — nothing can match.',
  matchCount: 'cards match the filter',
  noMatch: 'No cards match. Try loosening the filter.',
  /* v6.86 — Rush Point di halaman Kartu */
  typeChar: 'Characters',
  typeRp: 'Rush Point',
  typeTogT: 'Card type shown on this page',
  rpMatchCount: 'Rush Point cards',
  rpIntro: 'Rush Point cards are not part of your main deck — they make up the separate Rush Point Deck. They are listed here for reference; the Deck Builder does not build Rush Point Decks yet. Search works on the card number.',
  rpInfo: 'Rush Point card — goes in the Rush Point Deck, not in your main deck. It has no name, effect, Level, Power or Range.',
  rpLangBoth: 'In the official card list in Indonesian and English.',
  rpLangEn: 'In the official English card list (not in the Indonesian list yet).',
  levelLbl: 'Level',
  simLvSpread: 'Level spread',
  lbPrev: 'Previous card',
  lbNext: 'Next card',
  lbRelated: 'Related cards',
  rangeLbl: 'Range',

  /* --- kartu --- */
  cLv: 'Lv',
  cRange: 'Range',
  cPower: 'Power',
  /* v6.52 — pemilik minta "Warna" -> "Colour" berlaku di MANA SAJA (bukan
     cuma popup detail seperti v6.51) — jadi cColorFull (key sementara khusus
     popup detail) digabung balik ke cColor, dipakai lagi di ketiga tempat
     (grid preview, baris Simulator, popup detail) dengan satu key yang sama. */
  cColor: 'Colour',
  cAdd: '+ Deck',
  cFull: 'Quota full',
  cShare: 'Share this card',
  cSameName: 'Same name reprinted in another series — copy quota is combined',
  cOfficial: 'view card on official site ↗',
  /* v6.51 — cAttack & cFight cuma dipakai di popup detail kartu (.lb-stats,
     lihat renderLightbox()), TIDAK dipakai di grid preview (yang pakai
     cRange/cPower terpisah, tetap "Jarak"/"Power") — jadi aman diringkas
     tanpa mempengaruhi tempat lain. */
  cAttack: 'R',
  cFight: 'Power',
  cAddDeck: '+ Add to deck',
  errata: 'Errata',
  errataTip: 'This card\'s effect text was officially revised by the MHR Indonesia team (Errata {v}).',
  ctrCall: 'Counter call',
  ctrActi: 'Counter effect',
  summonCost: 'CALL cost (free/paid)',
  summonCostT: 'Lv1-3 = CALL directly, free. Lv4+ = must RETREAT Character(s) on the FIELD (BATTLE or BASE) with a matching total Lv; a Face-Down Card counts as Lv1 (301.19, 301.21.g)',
  ctrFree: 'free',
  ctrPay: 'paid',
  ctrFrom: 'from',
  ctrCallTip: 'The [COUNTER] ability: can be COUNTER CALLed from HAND during the Counter Step (in battle) or Counter Phase — max. 1× per player per turn in each of those phases. The CALL cost still applies: Lv1–3 free, Lv4+ needs a RETREAT of Character(s) on the FIELD with a matching total Lv (301.19, 303.2.a.4.3.2.3.1, 303.2.a.5.2.1).',
  ctrActiTip: 'The [COUNTER-ACTI] ability: its effect is activated directly from this zone — during your own Action Phase, Counter Step, or Counter Phase — rather than being CALLed as a new Character (201.10.f.3).',
  cNow: 'now',
  cArtwork: 'Artwork version',
  cMain: 'main',
  cChecking: 'Checking image…',
  cUseMain: 'Using the main version.',
  varNext: 'Tap to switch this card to the next version (saved in this deck, also shown in Battle Sim)',
  cClose: '✕ Close',

  /* --- warna --- */
  Merah: 'Red',
  Kuning: 'Yellow',
  Biru: 'Blue',
  Hijau: 'Green',
  Orange: 'Orange',
  Purple: 'Purple',

  /* --- panel deck --- */
  myDeck: 'My Deck',
  cards: 'cards',
  onTarget: 'matches target',
  short: 'short',
  over: 'over',
  targetSize: 'Target deck size',
  maxCopies: 'Max. copies per card',
  statistics: 'Statistics',
  avgLv: 'Average Lv',
  avgPower: 'Average Power',
  totalPower: 'Total Power',
  levelCurve: 'Level curve',
  colorComp: 'Colour composition',
  rangeSpread: 'Attack range spread (R)',
  topTraits: 'Most common traits',
  cardList: 'Card list',
  dlList: 'List',
  dlGrid: 'Grid',
  dlListT: 'List view: one row per card with its artwork',
  dlGridT: 'Grid view: full card images',
  deckEmpty: 'Deck is still empty.',
  deckEmptyHint: 'Click <b>+ Deck</b> on a card to add it.',
  ruleColors: 'Deck uses',
  ruleColors2: 'colour(s)',
  ruleMax2: 'maximum 2 colours.',
  ruleCopies: 'There are character names exceeding',
  ruleCopies2: 'copies — the limit is counted per character name:',
  ruleOver: 'Card count exceeds the target',
  ruleOk: 'Deck is valid:',
  ruleOkColors: 'colour(s)',
  rulePartial: 'Colour & copy rules satisfied',
  ruleStillNeed: 'Still need',
  simBtn: '🎴 Simulate drawing 6 cards',
  viewDeckBtn: '🖼 View deck — shareable display',
  copyLink: '🔗 Copy deck link',
  copyTable: 'Copy table',
  impBtn: '📋 Import from text',
  impPh: 'Paste here: the result of "Copy table", a list of card codes (e.g. 3x BP01-004), or a shared deck link/code…',
  impApply: 'Process this text',
  impCancel: 'Cancel',
  impNone: 'No cards were recognised from this text. Make sure card codes like BP01-004 are included.',
  impFromLink: 'Detected as a shared deck code/link.',
  impReplace: 'Replace active deck',
  impMerge: 'Add to active deck',
  /* --- halaman & panel (v6.2) --- */
  metaTitle: 'MHR Deck Lab — Marvel Hero Rush Deck Builder',
  metaDesc: 'Free Marvel Hero Rush TCG companion: search every card with official English and Indonesian text, build and share decks, find weekly LGS tournaments, study tournament decklists, and track your collection and win rate.',   /* v7.16 — deskripsi baru (dulu masih menyebut 288 kartu) */
  metaHead: 'User Decks',
  metaIntro: 'Decks that are popular in the MHR community right now. Load one into the Deck Builder to see its contents or tweak it — the deck you\'re currently building won\'t be overwritten.',
  metaLoad: 'Load into Deck Builder',
  metaView: 'View visual',
  /* --- v6.96: koleksi di Deck Builder, bandingkan deck, statistik turnamen kartu --- */
  dlCollHead: '📦 From your collection',
  dlCollMissing: '🛒 Missing cards ({n})',
  dlCollOnlyMissing: 'Show missing only',
  dlCollAll: 'Show all cards',
  dlCollAllOwned: '✓ You own every card in this deck.',
  dlCollBadgeT: 'You own {o} · this deck uses {q}',
  missTitle: '🛒 Missing cards',
  missSub: 'You still need {n} card(s) to build “{deck}” from your collection.',
  missNone: 'You already own every card in this deck. 🎉',
  missCard: 'Card', missRar: 'Rarity', missOwned: 'Owned', missNeed: 'Need',
  missCopy: '📋 Copy list',
  missCopyHead: 'Missing cards for “{deck}”:',
  missBought: '✓ I bought these — add to my collection',
  missBoughtConfirm: 'Add these {n} card(s) to your collection?',
  missSaveErr: 'Couldn\'t save to your collection. Please try again.',
  missOpenColl: '🗂 Open my collection',
  missNote: 'Counts are based on the card collection in My Lab (all versions of a card number count together). “I bought these” adds them as the main version.',
  mxCopied: '✓ Copied',
  mxCopyManual: 'Copy this text:',
  cmpBtn: '⇄ Compare decks',
  cmpShort: '⇄ Compare',
  cmpWithMine: 'Compare with my active deck',
  cmpTitle: '⇄ Compare decks',
  cmpSwap: 'Swap A and B',
  cmpPastePh: 'Or paste a deck link / code for B…',
  cmpPasteBtn: 'Use',
  cmpSame: 'Same cards', cmpOverlap: 'Overlap', cmpOnlyA: 'Only in A', cmpOnlyB: 'Only in B',
  cmpColA: 'Only in 🅰', cmpColB: 'Only in 🅱', cmpColBoth: 'In both',
  cmpSaveB: '📥 Save 🅱 as a new deck',
  cmpOpenB: '🛠 Open 🅱 in Deck Builder',
  cmpCopy: '📋 Copy comparison',
  lbTnyHead: '🏆 Tournament usage',
  lbTnyIn: 'In Top-cut decks',
  lbTnyAvg: 'Avg copies',
  lbTny90: 'Last 90 days',
  lbTnyView: 'View',
  lbTnyMore: '+ {n} more on the Tournament Decks page',
  lbTnyWith: 'Often played with:',
  lbTnyNone: 'Not in any recorded Top-cut deck yet ({n} decks recorded).',
  lbTnySmall: 'Based on {n} Top-cut decks — still a small sample.',
  /* --- v6.97: riwayat versi deck --- */
  histBtn: '🕘 Version history',
  histLbl: 'History',
  histTitle: '🕘 Version history',
  histSub: 'Earlier versions of “{deck}”. A version is saved automatically before you change the deck (at most one every 30 minutes), and you can save your own named versions.',
  histLogin: 'Log in to keep a version history of your decks. Versions are saved automatically in your account.',
  histLoading: 'Loading versions…',
  histNotSaved: 'This deck isn\'t saved to your account yet. Please try again in a moment.',
  histEmptyDeck: 'Add some cards first — the history starts once this deck is saved to your account.',
  histMissing: 'Version history isn\'t switched on yet on this site. Please try again later.',
  histErr: 'Couldn\'t load or save the version history. Please try again.',
  histNow: 'Now',
  histAuto: 'Auto-saved before editing',
  histSame: 'Same as now',
  histVsNow: 'vs now:',
  histCompare: '⇄ Compare',
  histRestore: '↩ Restore',
  histDelete: 'Delete this version',
  histDeleteConfirm: 'Delete this version from the history?',
  histSaveNow: '📌 Save current as version',
  histLabelPrompt: 'Name this version (e.g. “Before Jakarta Qualifier”):',
  histLabelDefault: 'Saved version',
  histBeforeRestore: 'Before restore',
  histRestoreConfirm: 'Restore the version from {when}? Your current list is saved in the history first, so you can undo this.',
  histRestoreNoBackup: 'Couldn\'t back up the current list to the history. Restore anyway?',
  histRestored: '↩ Version restored',
  histVersionOf: 'Version',
  histNone: 'No earlier versions yet. They appear here after you edit this deck.',
  histNote: 'Up to 30 automatic and 20 named versions are kept per deck. Deleting a deck also deletes its history.',
  histJustNow: 'just now', histMinAgo: '{n} min ago', histHourAgo: '{n} h ago', histDayAgo: '{n} days ago',
  metaNone: 'No community decks match this filter yet.',
  metaAvgLv: 'average Lv',

  /* --- v6.36: galeri publik "Dari Pengguna" (Phase 3) --- */
  pubHead: '🌐 From Users',
  pubSub: 'Published directly by players through their own accounts.',
  curatedHead: '⭐ Owner\'s Picks',
  pubNone: 'No user-published decks yet.',
  pubListErr: 'Failed to load the public gallery.',
  pubPublishBtn: '🌐 Publish',
  pubUnpublishBtn: 'Unpublish',
  pubPlaystylePrompt: 'Playstyle notes to show in the public gallery (optional, can be left blank):',
  pubPublishOk: 'Published to User Decks.',
  pubUnpublishOk: 'Publish cancelled.',
  pubErr: 'Failed to update publish status. Please try again.',
  pubModHide: 'Hide',
  pubModDelete: 'Delete',
  pubModConfirmHide: 'Hide this deck from the public gallery? The owner still keeps it in their account, it just won\'t show here anymore.',
  pubModConfirmDelete: 'Permanently delete this deck (including from the owner\'s account)? This action cannot be undone.',
  pubModErr: 'Failed to perform the moderation action.',
  lgsHead: 'Hero Base',
  /* v6.26: halaman Tournament Decks — deck Top-N dari turnamen resmi Marvel Hero Rush
     (nama tab & judul halaman diganti dari "Tournaments" jadi "Tournaments Deck" di v6.42,
     lalu jadi "Tournament Decks" di v6.70) */
  tourneyHead: 'Tournament Decks',
  tourneyIntro: 'Decks from the Top rounds of official Marvel Hero Rush tournaments. Load one into the Deck Builder to see its contents — the deck you\'re currently building won\'t be overwritten.',
  tourneyNone: 'No tournament data yet.',
  tourneySrc: 'Source',
  /* v6.27: analisis kartu paling sering dipakai (dihitung otomatis dari deck.top) */
  tourneyUsageHead: '📊 Most frequently used cards',
  tnyShow: 'Show', tnyHide: 'Hide',
  tnyPeriod: 'Period', tnyAllTime: 'All time', tnyLast30: 'Last 30 days', tnyLast90: 'Last 90 days',
  tnyPlace: 'Venue', tnyAllPlaces: 'All venues', tnyColor: 'Colour in Top decks', tnyReset: 'Reset filters',
  tnyNoMatch: 'No tournaments match these filters.', tnyShowDecks: 'Show {n} decks', tnyHideDecks: 'Hide decks',
  tourneyUsageSub: 'Calculated automatically from the Top decks above — the percentage shows how many decks use this card.',
  tourneyUsageDeck: 'deck',
  tourneyUsageCopy: 'copies',
  /* v6.65 (Fase 4): statistik meta gabungan — semua turnamen resmi sekaligus */
  tnyStatsHead: '📈 Meta Statistics',
  tnyStatsSub: 'From {n} official tournaments ({d} Top decks) — calculated automatically, not manual figures.',
  tnyStatsColorHead: 'Colour Usage',
  tnyStatsCardHead: 'Most Frequently Used Cards',
  tnyStatsTrendHead: 'Monthly Trend',
  tnyStatsCardNone: 'Not enough deck data yet to calculate this.',
  tnyStatsTrendNone: 'Needs tournaments across more than one month to show a trend.',
  close: '✕ Close',
  /* --- simulasi draw --- */
  simHead: 'Opening Draw Simulation',
  simSub: 'Simulates 6 opening cards from the deck you\'re currently building. Mulligan rule: cards you swap out go back to the <b>bottom</b> of the deck, then an equal number of new cards are drawn from the <b>top</b> of the deck, and the deck is reshuffled.<br><span style="color:#C9CFD8">Note: in official play, a mulligan can only be done <b>once</b>. This simulator deliberately allows it any number of times so you can try many possible openings from the same deck.</span>',
  simDraw: '🔀 Shuffle & draw 6 cards',
  simMull: '♻ Mulligan',
  simMullN: '♻ Mulligan',
  simHint: 'Click a card to mark it for swapping. Click a card\'s name in the list below to see its details.',
  simHandSec: 'Current hand',
  simOddsSec: 'Odds of appearing in the 6 opening cards',
  simEmptyDeck: 'Deck is still empty — add some cards first in the Deck Builder.',
  simTooFew: 'Deck only has',
  simTooFew2: 'cards, fewer than 6.',
  simOffTarget: 'not yet at target',
  simOffTarget2: 'The odds below are calculated from',
  simOffTarget3: 'cards currently in the deck.',
  simNoCards: 'No cards yet. Press the shuffle button above.',
  simMullDone: 'mulligan(s)',
  /* --- layar lihat deck & ekspor --- */
  hdTitle: 'Downloaded image resolution',
  hdAuto: 'Resolution: Auto',
  hd1: '1× (original card resolution)',
  hd3: '3× (very large file)',
  hdBtn: '⬇ Download HD',
  pngBtn: '⬇ Regular PNG',
  dvTip: '💡 For the sharpest result: use <b>Download HD</b>, then send it on WhatsApp <b>as a Document</b> (📎 icon → Document), not as a photo — if sent as a photo, WhatsApp will recompress the image.',
  hdLoading: 'Loading…',
  hdBuilding: 'Building…',
  hdClamped: 'Resolution was automatically lowered because the number of cards at the selected scale exceeds this browser\'s capability.',
  hdClampIOS: 'iPhone/iPad is more limited.',
  hdClampTip: 'For a sharper result: split the deck into multiple images, or download from a laptop.',
  hdFail: 'Failed to create the image.',
  /* --- varian artwork --- */
  artUsed: 'used for this card across the whole site, including deck displays and downloads.',
  artMissing: 'not yet available in the collection',
  artVersion: 'Version',
  /* --- link deck dibagikan --- */
  shShared: 'A deck was shared:',
  shUnknown: 'cards not recognised and skipped',
  impFound: '{n} cards recognised from this text.',
  impUnknown: ' {n} codes ignored (didn\'t match any card).',
  shSave: 'Save as my deck',
  shView: 'Just view',
  copyManual: 'Copy manually from the box ↓',
  /* --- footer --- */
  footBy: 'Made by',
  footFollow: '— follow for deck updates, tips, and Marvel Hero Rush discussion.',
  footDisc: 'MHR Deck Lab is a fan-made tool and <b>is not affiliated with or endorsed by Marvel or the publisher of Marvel Hero Rush</b>. All card names, effect text, and related trademarks belong to their respective rights holders. Card data is referenced from the <a href="https://www.marvelherorush.com/id/cards" target="_blank" rel="noopener">official marvelherorush.com database</a>. This tool will be taken down if requested by the rights holder.',
  /* --- lembar decklist PDF (teks) --- */
  dlBtn: '📄 Decklist PDF',
  dlBusy: 'Building…',
  dlCode: 'Deck Code',
  dlPlayer: 'Player Info — please fill in by hand',
  dlPName: 'Player Name',
  dlPContact: 'Contact / WhatsApp',
  dlPEvent: 'Event Name',
  dlPDate: 'Date',
  dlSeries: 'SERIES',
  dlMenuText: 'Text list',
  dlMenuTextD: 'Card table with QR code, to print and fill in by hand',
  dlMenuImg: 'Full image',
  dlMenuImgD: 'Card art grid with level curve and QR code',
  dlImgCards: 'Cards',
  dlImgAvgLv: 'Avg Lv',
  dlImgCounter: 'Counter',
  dlImgScan: 'Scan to open this deck in the Deck Builder',
  dlImgSub: 'Marvel Hero Rush deck builder',
  dlImgFoot: 'Card art © MARVEL © JASON · fan-made content, unofficial',
  dlSub: 'Subtotal',
  dlTargetOk: 'on target',
  dlTargetNo: 'not on target',
  dlPage: 'p.',
  dlNoLib: 'The PDF-generation library failed to load — an internet connection is required. Please try again once connected.',
  tblDeck: 'Deck',
  tblTotal: 'Total',
  tblAvgLv: 'Average Lv',
  tblQty: 'QTY',
  tblNo: 'NUMBER',
  tblLv: 'LV',
  tblName: 'CARD NAME',
  tblMade: 'Made with MHR Deck Lab',
  clearDeck: 'Clear',
  linkCopied: '✓ Link copied',
  copied: 'Copied ✓',
  newDeck: 'Create new deck',
  dupDeck: 'Duplicate this deck',
  dupSuffix: '(copy)',
  renDeck: 'Rename this deck',
  delDeck: 'Delete this deck',
  pickDeck: 'Select deck',
  savedAuto: '✓ saved automatically',
  panelNote: 'Note: target deck size and the copy limit can be adjusted to match whatever official tournament rules apply. Card data is sourced from the official marvelherorush.com database. Decks are saved automatically in this device\'s browser (localStorage) — safe to close and reopen.',

  /* --- pesan --- */
  mDeckEmpty: 'Deck is still empty.',
  mDeckEmptyAdd: 'The active deck is still empty. Build it first in the Deck Builder.',
  mNameUsed: 'That deck name is already in use.',
  mMinOne: 'There must be at least 1 deck.',
  mDelConfirm: 'Delete deck',
  mNewName: 'New deck name:',
  mRenName: 'New name for this deck:',
  mClearAll: 'Clear the entire deck?',
  mBadLink: 'The deck link couldn\'t be read — it may have been made with a different version.',
  mBadCode: 'The deck code couldn\'t be read.',
  mNoImgLib: 'The PNG download library hasn\'t loaded yet (needs internet). Please take a manual screenshot instead.',
  mPngFail: 'Failed to create the PNG — please take a manual screenshot instead.',

  /* --- v6.30: akun pengguna (login/signup/logout) --- */
  acctLogin: 'Login',
  acctSignup: 'Sign Up',
  acctLoginCta: 'Login',
  acctSignupCta: 'Create account',
  acctEmail: 'Email',
  acctPassword: 'Password',
  acctUsername: 'Username',
  acctUsernamePh: '3-20 characters: letters, numbers, _ (no spaces)',
  acctNote: 'Your account is used to save & share decks, and to track your card collection (coming soon).',
  acctHi: 'Logged in as',
  acctLogout: 'Logout',
  /* v7.19 — ganti kata sandi saat login */
  acctChangePw: '🔑 Change password',
  acctCurPassword: 'Current password',
  acctNewPassword2: 'Repeat new password',
  acctShowPw: 'Show passwords',
  acctCancel: 'Cancel',
  acctChangeCta: 'Save new password',
  acctChangeForgot: 'Forgot your current password? Email me a reset link',
  acctChangeOk: 'Password updated. Use your new password next time you log in.',
  acctErrPwFill: 'Please fill in all three fields.',
  acctErrPwShort: 'The new password needs at least 6 characters.',
  acctErrPwMismatch: 'The two new passwords don\'t match.',
  acctErrPwSameInput: 'The new password must be different from your current password.',
  acctErrPwWrong: 'Your current password is incorrect.',
  acctErrPwWeak: 'That password is too weak. Try a longer one with letters and numbers.',
  acctErrPwReauth: 'For your security, please log out, log in again, then change your password.',
  acctErrPwFailed: 'Could not change your password. Please try again.',
  acctChangeMailOk: 'A reset link has been sent to the email on this account. Check your inbox (and spam folder).',
  acctLoginTitle: 'Log In / Sign Up',
  acctModalTitleLogin: 'Log in to your account',
  acctModalTitleAccount: 'My account',   /* v7.19 — judul modal saat sudah login */
  acctErrGeneric: 'Something went wrong. Please try again.',
  acctErrInvalid: 'Incorrect username/password.',
  acctSignupOk: 'Account created! You can log in with your username and password.',
  /* v7.48 — pemeriksaan email sebelum daftar / kirim link reset (email Supabase 23 Nov 2026: banyak email bounce) */
  acctPasswordOrPin: 'Password or PIN',
  acctModeEmail: 'With email',
  acctModePin: 'With PIN (no email)',
  acctPin: 'PIN (6–12 digits)',
  acctPin2: 'Repeat PIN',
  acctNewPin: 'New PIN (6–12 digits)',
  acctPinHint: 'No email needed. You log in with your username and PIN. After signing up you get a recovery code: keep it, it is the only way to reset a forgotten PIN.',
  acctPinBad: 'The PIN must be 6 to 12 digits (numbers only).',
  acctPinWeak: 'That PIN is too easy to guess (like 111111 or 123456). Choose another one.',
  acctPinMismatch: 'The two PINs don\'t match.',
  acctPinNotAllowed: 'PIN sign-up is not available right now. Please sign up with email, or try again later.',
  acctPinResetLink: 'Signed up with a PIN? Reset it with your recovery code',
  acctPinResetNote: 'Enter your username, the recovery code you saved when you signed up, and a new PIN.',
  acctRecoveryCode: 'Recovery code',
  acctPinResetCta: 'Save new PIN',
  acctPinResetFail: 'Username or recovery code is incorrect (or too many tries: wait 15 minutes).',
  acctPinResetOk: 'PIN updated. Log in with your username and new PIN. Here is your NEW recovery code:',
  acctSignupPinOk: 'Account created! You are logged in.',
  acctCodeTitle: 'Your recovery code',
  acctCodeNote: 'Save it now (screenshot or write it down). It is the only way to reset your PIN if you forget it, and it is shown only once. Each code works once; you get a new one after using it.',
  acctCodeCopy: 'Copy',
  acctCodeCopied: 'Copied',
  acctCodeDone: 'I saved it',
  acctNewCode: '🧾 New recovery code',
  acctNewCodeAsk: 'Make a new recovery code? Your old code will stop working.',
  acctChangePin: '🔑 Change PIN',
  acctGoogle: 'Continue with Google',
  acctOr: 'or with username',
  acctGoogleOff: 'Google login is not available yet. Please use your username and password.',
  acctPickNote: 'Welcome! Choose a username. It is shown on your decks, binders and in Battle Sim.',
  acctPickCta: 'Save username',
  acctPickOk: 'Username saved.',
  acctGoogleNote: 'You log in with Google. Use the Continue with Google button next time.',
  acctEmailHint: 'Use an email you can open: it is the only way to reset your password if you forget it.',
  acctEmailTypo: 'Did you mean {s}?',
  acctEmailUse: 'Use it',
  acctEmailTypoKeep: 'If your email is right as typed, press the button again.',
  acctEmailBad: 'That email address can\'t receive mail. Please use your real email.',
  acctEmailFormat: 'Please check your email address. It should look like name@gmail.com.',
  acctErrUsernameFormat: 'Username must be 3-20 characters: letters, numbers, or underscores only (no spaces).',
  acctErrUsernameTaken: 'That username is already taken — try another one.',
  acctForgotLink: 'Forgot password?',
  acctForgotNote: 'Enter the email you used to sign up. If that email is registered, we\'ll send a link to set a new password.',
  acctForgotCta: 'Send reset link',
  acctForgotBack: '← Back to Login',
  acctForgotSentOk: 'If that email is registered, a reset link has been sent — check your inbox (and spam folder).',
  acctErrResetFailed: 'Failed to send the reset link. Please try again shortly.',
  acctResetNote: 'Enter a new password for your account.',
  acctNewPassword: 'New password',
  acctResetCta: 'Save new password',
  acctResetOk: 'Password updated successfully.',
  acctErrUpdateFailed: 'Failed to save the new password. Try requesting a new reset link.',

  /* --- v6.35: Deck Saya (Akun) — simpan/muat/hapus deck ke akun (Phase 2) --- */
  cloudTitle: '☁️ My Decks (Account)',
  cloudHintLoggedOut: 'Log in and your decks save automatically, so you can open them on any device.',
  syncSaving: '☁️ Saving to your account…',
  syncOk: '☁️ All decks saved to your account',
  syncErr: '⚠ Couldn\'t reach your account. Your decks are safe in this browser and will sync automatically when the connection is back.',
  syncNowBtn: '↻ Sync now',
  syncNote: '☁️ Synced to your account',
  mDelConfirmCloud: 'It will also be deleted from your account on all devices.',
  cloudSaveBtn: '☁️ Save active deck to account',
  cloudSaving: 'Saving…',
  cloudSaveOk: 'Saved to your account.',
  cloudSaveErr: 'Failed to save to your account. Please try again.',
  cloudEmpty: 'No decks saved to this account yet.',
  cloudLoadingList: 'Loading account decks…',
  cloudListErr: 'Failed to load the account deck list.',
  cloudLoadBtn: 'Load',
  cloudDeleteBtn: 'Delete',
  /* v6.43: label teks kecil di bawah icon tombol Deck Saya (beda dari title/
     aria-label di atas yang dipakai untuk tooltip lengkap) */
  cloudPubLbl: 'Publish',
  cloudUnpubLbl: 'Unpublish',
  cloudLoadLbl: 'Load',
  cloudDelLbl: 'Delete',
  cloudDeleteConfirm: 'Delete this deck from your account? It will also be removed from the Deck Builder on all your devices.',
  cloudDeleteErr: 'Failed to delete this deck.',
  cloudLoadOk: 'Opened in the Deck Builder.',
  cloudUpdatedLbl: 'Updated',
  cloudImportQuestion: 'You have {n} deck(s) in this browser that aren\'t in this account yet. Import them now so you can open them from other devices too?',
  cloudImportYes: 'Import all',
  cloudImportNo: 'Skip',
  cloudImportOk: 'Successfully imported to your account.',
  cloudImportErr: 'Import failed. Try again one at a time using the "Save active deck to account" button.',
  cloudDashHint: 'View, load, or delete saved decks in <a href="#dashboard">🧪 My Lab</a> (My Decks).',

  /* v6.37 — revamp galeri "Dari Pengguna": like + komentar */
  pubLikeTitle: 'Like',
  pubDateTip: 'Date this deck was published to the gallery',
  pubCommentsTitle: 'View comments',
  pubCommentsLoading: 'Loading comments…',
  pubCommentsErr: 'Failed to load comments.',
  pubCommentsEmpty: 'No comments yet. Be the first!',
  pubCommentPh: 'Write a comment…',
  pubCommentSend: 'Send',
  pubCommentLoginHint: 'Log in to leave a comment.',
  pubCommentPostErr: 'Failed to post the comment. Please try again.',
  pubCommentDeleteBtn: 'Delete comment',
  pubCommentDeleteConfirm: 'Delete this comment? This cannot be undone.',
  pubCommentDeleteErr: 'Failed to delete the comment.',

  /* v6.37 — halaman Dashboard Saya (Phase 4/5) */
  navDashboard: 'My Lab',          /* v7.17 — dulu 'My Dashboard' */
  navDashboardS: 'My Lab',
  dashHead: '🧪 My Lab',
  dashIntro: 'Your saved decks, your card collection, your binders and your match results.',
  dashLoginHint: 'Log in to see your saved decks and card collection.',
  dashLoginBtn: '👤 Log In / Sign Up',
  dashDeckHead: '☁️ My Decks',
  dashCollHead: '🎴 My Card Collection',
  dashCollIntro: 'Pick a set, then type or use +/- to record how many copies you own. Cards with several versions (UR, MR, SEC…) have a Versions button so you can count each one. Saved to your account; the Deck Builder counts all versions together.',
  dashCollSearchPh: 'Search card name/number...',
  /* v6.44: dropdown 3-state (ganti checkbox "hanya belum punya" tunggal) */
  dashCollFilterAll: 'All cards',
  dashCollFilterOwned: 'Owned',
  dashCollFilterMissing: 'Not owned',
  dashCollProgressLbl: 'cards with at least 1 copy',
  dashCollNone: 'No cards match.',

  /* v6.37 — perbaikan bug ketemu saat verifikasi: tombol "Salin" di halaman
     Dukung (nomor rekening/e-wallet) TERNYATA ikut memakai key `subCopyBtn`
     yang sama dengan punya kotak submission manual lama — waktu v6.36
     menghapus 16 key `subXxx` (termasuk `subCopyBtn`) untuk kotak yang
     dihapus itu, tombol Dukung ini ikut kebobolan (tampil sebagai teks
     mentah "subCopyBtn" alih-alih "Salin"/"Copy"). Diberi key SENDIRI di
     sini (`dkCopyBtn`, bukan dipakai bersama lagi) supaya tidak terulang. */
  dkCopyBtn: 'Copy',
  /* v6.71 — tombol untuk metode Dukung berbentuk link eksternal (mis. Ko-fi),
     beda dari dkCopyBtn yang untuk metode bernomor (rekening/e-wallet). */
  dkOpenBtn: 'Open',
};

function t(k){
  const v = T[k];
  return (v === undefined || v === null) ? k : v;
}
/* v6.45 — nama & teks efek kartu SEKARANG mengikuti state.cardLang (preferensi
   bahasa kartu — lihat state.cardLang di atas). state.lang/tombol ganti bahasa
   chrome UI sudah dihapus total di v6.46. Permintaan pemilik 18 September 2026: kartu
   tidak boleh lagi disembunyikan hanya karena belum punya terjemahan di salah
   satu bahasa (ke depannya akan ada kartu eksklusif ID-saja atau EN-saja) —
   jadi ada fallback otomatis ke bahasa yang TERSEDIA kalau bahasa pilihan
   pengguna tidak ada untuk kartu itu. cardLangInfo() adalah satu sumber
   kebenaran dipakai bareng oleh cardName/cardEff/artDir/cardLangBadgeHTML,
   supaya keempatnya selalu konsisten kartu per kartu.

   PENTING soal SP01 (koreksi dari asumsi awal): dicek langsung ke cards.js —
   SEMUA 288 kartu (termasuk SP01) sudah punya field `nm`/`e` (Indonesia) TERISI.
   Bekas ID_PENDING_SETS TIDAK menyembunyikan SP01 karena ID-nya kosong — field
   itu memang SUDAH diisi teks Indonesia, tapi hasil FAN-TRANSLATION sesi Claude
   (bukan resmi dari MHR Indonesia/CARDFUN), makanya sengaja disembunyikan total
   di mode ID supaya tidak terlihat seperti terjemahan resmi. Cuma 16 kartu dasar
   (dari 208 kartu pra-SP01) yang benar-benar tidak punya `nm_en` sama sekali.
   Menghapus ID_PENDING_SETS berarti fan-translation SP01 itu SEKARANG IKUT
   TERLIHAT ke pengguna yang pilih cardLang=ID — bukan sekadar "kartu yang
   tadinya kosong sekarang tampil", tapi "teks tidak resmi yang tadinya sengaja
   disembunyikan sekarang ditampilkan". Sesuai permintaan pemilik (tampilkan apa
   adanya, jangan gating), tapi diberi FAN_TRANSLATED_ID_SETS di bawah supaya
   badge bahasa memberi peringatan jelas — bukan dihilangkan diam-diam.

   v6.53 — 5 kartu promo turnamen baru (EB01-010..014, scan bahasa Inggris dari
   folder "Database Image Kartu", tidak ada scan Indonesia sama sekali) memakai
   kode seri BARU "EB01" (BUKAN "PR" seperti EB01-006..009 yang scan resminya
   [catatan v6.90: seri "PR" sudah dihapus — EB01-006..009 kini juga s:"EB01" dan
   TB01-001 s:"TB01"; seri selalu = awalan nomor kartu. Penanda fan-translation
   sudah per kartu (field fan) sejak v6.60, jadi penggabungan ini aman]
   memang Indonesia) justru supaya bisa ditambahkan ke FAN_TRANSLATED_ID_SETS di
   sini tanpa ikut menandai EB01-006..009 (yang resmi, bukan fan-translation).
   Field nm/e kelima kartu ini adalah hasil fan-translation sesi Claude dari teks
   Inggris di kartu (sama seperti pola SP01), jadi tetap tunduk aturan yang sama:
   badge "ID*+EN" + peringatan langFanNote saat ditampilkan dalam bahasa
   Indonesia. */
/* v6.60 — penanda fan-translation sekarang PER KARTU (field `fan:1` di
   cards.js), bukan per seri lagi: 79 kartu SP01 sudah memakai teks resmi
   Indonesia (dari gambar kartu resmi MHR Indonesia), tinggal SP01-029 dan
   EB01-010..014 yang masih fan-translation. */
function isFanId(c){ return !!(c && (c.fan === 1 || (c.fan === 2 && !c.ido))); }   /* v8.26: fan:3 = teks Indonesia resmi · v8.40 — fan:2 + ido:1 (BP02): teks Indonesia RESMI, hanya teks Inggris yang terjemahan penggemar */
/* v7.02 — fan:2 = teks Inggris JUGA fan-translation (SD05/SD06/PB02: baru ada teks
   resmi China). Dipakai cardLangInfo() (fanEn), cardLangBadgeHTML() ("ID*+EN*") dan
   catatan di lightbox. */
function isFanEn(c){ return !!(c && c.fan === 2); }
/* v8.26 — fan:3 = hanya teks Inggris yang fan-translation (teks Indonesia resmi, mis. TB02-002). */
function isFanEnOnly(c){ return !!(c && c.fan === 3); }
/* v7.02 — set yang tanggal rilis Indonesia-nya (SETS.rilis.id di data.js) belum
   lewat: kartunya sudah bisa dilihat & dipakai di Deck Builder, tapi belum legal di
   Events. Mengembalikan 'YYYY-MM-DD' kalau belum rilis, '' kalau sudah/tidak diatur. */
function setBelumRilis(seri){
  const s = (window.SETS||[]).find(x=>x.kode===seri);
  const t = s && s.rilis && s.rilis.id;
  if(t === 'TBA') return 'TBA';   /* v8.41 — belum rilis di Indonesia, tanggal belum diumumkan (EB02/PB03): belum legal di Events */
  return (t && Date.parse(t+'T00:00:00+07:00') > Date.now()) ? t : '';
}
/* v8.21 — kartu dengan e:"" (teks Indonesia belum ada, mis. BP02-021/022) dihitung TIDAK punya teks ID:
   tampil sebagai EN (fallback), tanpa lencana "ID*" / catatan fan-translation yang menyesatkan. */
function hasIdText(c){ return !!c.nm && c.e !== ''; }
function cardLangInfo(c){
  const hasId = hasIdText(c), hasEn = !!c.nm_en;
  const want = state.cardLang;
  let shown = want;
  if(want === 'en' && !hasEn) shown = hasId ? 'id' : 'en';
  else if(want === 'id' && !hasId) shown = hasEn ? 'en' : 'id';
  const fanId = shown === 'id' && isFanId(c);
  const fanEn = shown === 'en' && isFanEn(c);
  return { hasId, hasEn, shown, fallback: shown !== want, fanId, fanEn };
}
function cardName(c){ const li = cardLangInfo(c); return li.shown==='en' ? (c.nm_en||c.nm) : (c.nm||c.nm_en); }
function cardEff(c){  const li = cardLangInfo(c); return li.shown==='en' ? (c.e_en||c.e)   : (c.e||c.e_en); }
/* v6.45 — semua kartu yang punya nama di SALAH SATU bahasa dianggap valid untuk
   ditampilkan (praktis selalu true di database sekarang — cek langsung: 0 dari
   288 kartu tidak punya `nm`). Kartu tidak lagi digating berdasarkan bahasa
   aktif apa pun. */
function cardVisible(c){ return !!(c.nm || c.nm_en); }
/* lencana kecil menandai bahasa yang TERSEDIA untuk kartu ini (bukan cuma yang
   sedang ditampilkan) — supaya pengguna tahu kalau teks yang mereka lihat
   sebenarnya fallback, bukan pilihan mereka. Kartu ber-`fan:1` dapat tanda "*" +
   tooltip peringatan fan-translation (lihat isFanId() di atas). cls opsional untuk gaya beda di grid/
   lightbox (lihat .langtag di CSS). */
function cardLangBadgeHTML(c, cls){
  const hasId = hasIdText(c), hasEn = !!c.nm_en;
  const base = cls || 'langtag';
  const fanId = isFanId(c);
  if(hasId && hasEn){
    if(isFanEn(c) && c.ido) return `<span class="${base} both fan" title="${t('langFan2IdoTip')}">${t('langFan2IdoTag')}</span>`;   /* v8.40 — fan:2 + ido:1 */
    if(isFanEn(c)) return `<span class="${base} both fan" title="${t('langFan2Tip')}">${t('langFan2Tag')}</span>`;   /* v7.20 — dulu "ID*+EN*" */
    if(isFanEnOnly(c)) return `<span class="${base} both fan" title="${t('langEnFanTip')}">ID+EN*</span>`;   /* v8.26 */
    return fanId
      ? `<span class="${base} both fan" title="${t('langBothFanTip')}">ID*+EN</span>`
      : `<span class="${base} both" title="${t('langBothTip')}">ID+EN</span>`;
  }
  if(hasEn) return `<span class="${base} en" title="${t('langEnOnlyTip')}">EN</span>`;
  return `<span class="${base} id" title="${t('langIdOnlyTip')}">ID</span>`;
}

/* lencana kecil untuk kartu yang teks efeknya pernah direvisi resmi (field `er`
   di cards.js, mis. "V.1"). cls opsional untuk gaya berbeda di grid/lightbox. */
function errataBadgeHTML(c, cls){
  if(!c.er) return '';
  const tip = t('errataTip').replace('{v}', c.er);
  return `<span class="${cls||'errata'}" title="${tip}">${t('errata')}</span>`;
}

/* Deteksi kartu ber-mekanik Counter dari teks efek Indonesia (c.e, selalu ada
   apa pun bahasa aktif) dan pecah jadi dua kategori (lihat counter-taksonomi):
   - "call": kemampuan [COUNTER] atau [UNIQUE COUNTER] — dipanggil ke BATTLE
   - "acti": [COUNTER-ACTI](ZONA) — efek diaktifkan dari ZONA (HAND/FIELD/BACK/BATTLE)
   Tidak ada kartu yang keduanya sekaligus (0 tumpang tindih, per audit database). */
function counterInfo(c){
  const e = c.e || '';
  if(/\[COUNTER\]|\[UNIQUE COUNTER\]/i.test(e)) return {type:'call', lvl:c.l};
  const m = e.match(/\[COUNTER-ACTI\]\s*\(([^/)]+)/i);
  if(m) return {type:'acti', zone:m[1].trim().toUpperCase()};
  if(/\[COUNTER-ACTI\]/i.test(e)) return {type:'acti', zone:'?'};
  return null;
}
/* lencana kecil di daftar/grid/lightbox untuk kartu ber-mekanik Counter.
   cls opsional untuk gaya berbeda di grid. */
function counterBadgeHTML(c, cls){
  const info = counterInfo(c);
  if(!info) return '';
  if(info.type === 'call'){
    const label = `${t('ctrCall')} · ${info.lvl>=4?t('ctrPay'):t('ctrFree')} (Lv${info.lvl})`;
    return `<span class="${cls||'ctrbadge'}" title="${t('ctrCallTip')}">${label}</span>`;
  }
  const label = `${t('ctrActi')} · ${t('ctrFrom')} ${info.zone}`;
  return `<span class="${cls||'ctrbadge'}" title="${t('ctrActiTip')}">${label}</span>`;
}

/* v6.18: dipakai untuk field yang bisa datang dari SUBMISSION PUBLIK (nama/kredit/
   deskripsi deck komunitas) sebelum ditaruh ke innerHTML — mencegah HTML/script
   nyelip ke tampilan kalau pemilik lengah saat menempel kode kiriman ke data.js.
   Bukan sanitasi penuh, cukup untuk memblokir pembentukan tag.
   v6.58 — sekarang meng-escape & < > " ' (bukan cuma <), supaya juga aman
   dipakai DI DALAM atribut HTML (title="…", href="…", data-…="…"). Hasil
   tampilan teks biasa tidak berubah. */
const ESC_MAP = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
function escHtml(s){ return String(s==null?'':s).replace(/[&<>"']/g, ch=>ESC_MAP[ch]); }
/* v6.46 — dulu menerjemahkan kata warna (Merah/Kuning/Biru/Hijau) ke Inggris
   saat mode bahasa chrome UI = EN. Mode itu (state.lang/#btnLang) sudah dihapus
   total; nama deck komunitas sekarang selalu ditampilkan apa adanya sesuai yang
   ditulis pemiliknya (biasanya Bahasa Indonesia) — sesuai arah 'komunitas sendiri
   akan terbentuk' dari pemilik. WARNA_EN (dekat COLORS) jadi tidak dipakai lagi
   di sini tapi dibiarkan ada kalau suatu saat dibutuhkan lagi. Nama fungsi
   dipertahankan (bukan dihapus) supaya semua pemanggilnya tidak perlu diubah. */
function namaDeckLokal(nm){ return nm; }

/* v6.46 — dulu bernama applyLang(), dipanggil ulang tiap tombol #btnLang
   dipencet untuk menukar semua teks chrome UI antara Indonesia/Inggris
   (termasuk menyembunyikan tab LGS/Tournament Decks/User Decks saat mode
   EN). Tombol & mekanisme itu sudah dihapus total: kamus T sekarang cuma
   berisi SATU string dwibahasa per key (lihat komentar DUA BAHASA di atas T),
   dan ketiga tab itu SELALU tampil untuk semua pengunjung (permintaan pemilik
   18 September 2026 — visinya website ini jadi lebih universal, komunitas
   Indonesia yang sudah ada tidak masalah kalau tetap mayoritas berkomentar
   Bahasa Indonesia). Fungsi ini jadi murni SEKALI-JALAN saat halaman dimuat
   (dipanggil dari amanJalankan('bahasa', applyText) di bagian init), bukan lagi
   dipanggil ulang tiap toggle — makanya nama diganti applyText(). */
function applyText(){
  document.documentElement.lang = 'en';
  document.title = t('metaTitle');
  const md = document.querySelector('meta[name="description"]');
  if(md) md.setAttribute('content', t('metaDesc'));
  const ogt = document.querySelector('meta[property="og:title"]');
  if(ogt) ogt.setAttribute('content', t('metaTitle'));
  const ogd = document.querySelector('meta[property="og:description"]');
  if(ogd) ogd.setAttribute('content', t('metaDesc'));
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const k = el.dataset.i18n;
    if(T[k] !== undefined) el.innerHTML = t(k);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el=>{
    const k = el.dataset.i18nPh;
    if(T[k] !== undefined) el.placeholder = t(k);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el=>{
    const k = el.dataset.i18nTitle;
    if(T[k] !== undefined) el.title = t(k);
  });
  // dropdown & tombol warna yang isinya dibuat oleh JavaScript perlu digambar ulang
  renderColorButtons();
  isiDropdown();
  renderCards(); renderDeck();
  if(typeof renderDukung === 'function') renderDukung();
  if(state.page === 'meta') renderMeta();
  if(state.page === 'tourney') renderTourney();
  if(state.page === 'lgs')  renderLgs();
  if(state.page === 'panduan') renderPanduan();
  if(state.page === 'dukung') renderDukungPage();
}


/* ==================== SIMULASI DRAW AWAL ====================
   Aturan yang diterapkan:
   - Ambil 6 kartu dari deck yang sudah dikocok
   - Mulligan: kartu yang ditukar dikembalikan ke BAWAH deck, lalu diambil
     kartu baru sejumlah sama dari ATAS deck
   - Setelah mulligan, deck dikocok ulang
   Karena kartu yang dikembalikan berada di dasar tumpukan, kartu itu tidak
   mungkin langsung terambil lagi pada mulligan yang sama. */
const UKURAN_TANGAN = 6;
let simDeck = [], simTangan = [], simTukar = new Set(), simRonde = 0;

function kocok(a){
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
function tumpukanDariDeck(){
  const arr = [];
  for(const [no,q] of Object.entries(state.deck)){
    if(!DB.some(d=>d.no===no)) continue;
    for(let i=0;i<q;i++) arr.push(no);
  }
  return arr;
}
function urutTangan(){
  simTangan.sort((a,b)=>{
    const x = DB.find(d=>d.no===a), y = DB.find(d=>d.no===b);
    return CORDER[x.c]-CORDER[y.c] || x.l-y.l || x.no.localeCompare(y.no);
  });
}

function simMulai(){
  simDeck = kocok(tumpukanDariDeck());
  simTangan = simDeck.splice(0, Math.min(UKURAN_TANGAN, simDeck.length));
  simTukar.clear();
  simRonde = 0;
  urutTangan();
  renderSim();
}

function simMulligan(){
  if(!simTukar.size) return;
  const dibuang = [...simTukar].map(i=>simTangan[i]).filter(Boolean);
  simTangan = simTangan.filter((_,i)=>!simTukar.has(i));
  simDeck.push(...dibuang);                                  // kembalikan ke bawah deck
  simTangan.push(...simDeck.splice(0, dibuang.length));       // ambil dari atas deck
  kocok(simDeck);                                            // kocok ulang
  simTukar.clear();
  simRonde++;
  urutTangan();
  renderSim();
}

/* peluang hipergeometrik: minimal 1 salinan terambil dalam n kartu */
function kombinasi(n,k){
  if(k<0 || k>n) return 0;
  k = Math.min(k, n-k);
  let r = 1;
  for(let i=0;i<k;i++) r = r*(n-i)/(i+1);
  return r;
}
function peluangMinimal1(N, K, n){
  if(N<=0 || K<=0) return 0;
  if(n>=N) return 1;
  return 1 - kombinasi(N-K, n)/kombinasi(N, n);
}

function renderSim(){
  const totalDeck = deckCount();
  const target = parseInt($('#setSize').value)||50;
  $('#simWarn').innerHTML =
    totalDeck === 0 ? `<div class="sim-warn">${t('simEmptyDeck')}</div>`
    : totalDeck < UKURAN_TANGAN ? `<div class="sim-warn">${t('simTooFew')} ${totalDeck} ${t('simTooFew2')}</div>`
    : totalDeck !== target
      ? `<div class="sim-warn">${totalDeck} ${t('cards')} — ${t('simOffTarget')} ${target}. ` +
        `${t('simOffTarget2')} ${totalDeck} ${t('simOffTarget3')}</div>`
      : '';

  $('#simHand').innerHTML = simTangan.map((no,i)=>{
    const c = DB.find(d=>d.no===no);
    return `<div class="sim-card" data-idx="${i}" data-tukar="${simTukar.has(i)?1:0}">
      <span class="sim-tag">TUKAR</span>
      <img src="${artFile(no)}" alt="" data-ext="0" decoding="async" style="display:none"
        onerror="simImgFallback(this,'${no}')"
        onload="this.style.display='block';this.nextElementSibling.style.display='none'">
      <div class="sim-ph" style="--sc:${CMAP[c.c]}">
        <div class="lv">${c.l}</div>
        <div class="nm">${cardName(c)}</div>
        <div class="bt">${c.no} · R-${c.r} / ${c.p}</div>
      </div>
    </div>`;
  }).join('') || `<div class="empty" style="grid-column:1/-1">${t('simNoCards')}</div>`;

  $('#simMull').disabled = simTukar.size === 0;
  $('#simMull').textContent = simTukar.size ? `${t('simMull')} ${simTukar.size} ${t('cards')}` : t('simMull');
  $('#simInfo').innerHTML = simTangan.length
    ? `sisa deck <b>${simDeck.length}</b> · mulligan <b>${simRonde}×</b>` +
      (simRonde > 1 ? ` <span style="color:var(--merah)">(resmi maks 1×)</span>` : '')
    : '';

  if(!simTangan.length){ $('#simTangan').innerHTML = '<div class="sim-row">—</div>'; }
  else {
    const lv = {}, col = {};
    simTangan.forEach(no=>{
      const c = DB.find(d=>d.no===no);
      lv[c.l] = (lv[c.l]||0)+1; col[c.c] = (col[c.c]||0)+1;
    });
    $('#simTangan').innerHTML = simTangan.map(no=>{
      const c = DB.find(d=>d.no===no);
      return `<div class="sim-row">
        <span class="kartu" data-zoom="${c.no}" style="cursor:zoom-in">
          <i style="background:${CMAP[c.c]}"></i><span>${cardName(c)}</span></span>
        <b>Lv${c.l}</b></div>`;
    }).join('') +
      `<div class="sim-row" style="margin-top:8px;border-top:1px solid var(--line);padding-top:8px">
        <span>${t('simLvSpread')}</span>
        <b>${Object.keys(lv).sort().map(k=>`Lv${k}×${lv[k]}`).join(' · ')}</b></div>
       <div class="sim-row"><span>${t('cColor')}</span>
        <b>${Object.entries(col).sort((a,b)=>CORDER[a[0]]-CORDER[b[0]]).map(([k,v])=>`${t(k)} ${v}`).join(' · ')}</b></div>`;
  }

  const N = totalDeck;
  const baris = Object.entries(state.deck).map(([no,q])=>({c:DB.find(d=>d.no===no), q}))
    .filter(x=>x.c)
    .map(x=>({...x, p: peluangMinimal1(N, x.q, UKURAN_TANGAN)}))
    .sort((a,b)=>b.p-a.p || a.c.l-b.c.l);
  $('#simPeluang').innerHTML = N
    ? baris.map(({c,q,p})=>`<div class="sim-row">
        <span class="kartu" data-zoom="${c.no}" style="cursor:zoom-in">
          <i style="background:${CMAP[c.c]}"></i><span>${cardName(c)}</span></span>
        <b>${q}× · ${(p*100).toFixed(1)}%</b></div>`).join('')
    : '<div class="sim-row">—</div>';
}

function simImgFallback(img,no){
  const exts=['jpg','png','webp'];
  let i=parseInt(img.dataset.ext)+1;
  if(i<exts.length){ img.dataset.ext=i; img.src=`images/${no}.${exts[i]}`; }
  else { img.onerror=null; img.remove(); }
}

$('#btnSim').addEventListener('click', ()=>{
  if(!deckCount()){ alert(t('mDeckEmpty')); return; }
  simMulai();
  $('#simView').hidden = false;
  document.body.style.overflow = 'hidden';
});
$('#btnSimClose').addEventListener('click', ()=>{
  $('#simView').hidden = true;
  document.body.style.overflow = '';
});
$('#simDraw').addEventListener('click', simMulai);
$('#simMull').addEventListener('click', simMulligan);
$('#simHand').addEventListener('click', e=>{
  const k = e.target.closest('[data-idx]');
  if(!k) return;
  const i = parseInt(k.dataset.idx);
  if(simTukar.has(i)) simTukar.delete(i); else simTukar.add(i);
  renderSim();
});
$('#simTangan').addEventListener('click', e=>{
  const z = e.target.closest('[data-zoom]');
  if(z) openLightbox(z.dataset.zoom);
});
$('#simPeluang').addEventListener('click', e=>{
  const z = e.target.closest('[data-zoom]');
  if(z) openLightbox(z.dataset.zoom);
});
/* ==================== SIMULASI DRAW SELESAI ==================== */

/* ---- pratinjau melayang saat kursor menyorot nama kartu di daftar deck.
   Hanya untuk perangkat yang punya kursor; di layar sentuh cukup ketuk namanya. ---- */
const adaKursor = typeof window.matchMedia === 'function' &&
                  window.matchMedia('(hover: hover)').matches;

/* v6.17 — fix CLS: #hoverPrev posisinya `position:fixed` (di luar alur dokumen),
   jadi bergesernya TIDAK menggeser elemen lain — tapi API Layout Instability tetap
   menghitungnya sebagai "elemen sudah tampil lalu berpindah" setiap kali tooltip
   yang SEDANG TERLIHAT dipindah ke kartu lain yang jauh (mis. lompat antar baris
   deck) — memakai `transform` (bukan left/top) hanya menghemat reflow, TIDAK
   membebaskannya dari skor CLS. Solusinya: saat pindah ke kartu (`no`) yang
   BERBEDA, sembunyikan dulu → pindahkan posisinya SAAT tersembunyi → baru
   tampakkan lagi di frame berikutnya. Elemen yang "baru pertama tampil" di
   posisi barunya (bukan "berpindah" dari yang sudah terlihat) tidak dihitung
   CLS sama sekali. Gerakan kecil saat mouse bergeser DI baris yang sama sengaja
   dibiarkan langsung (tanpa sembunyikan dulu) supaya tetap terasa mengikuti
   kursor secara halus — dampaknya ke CLS kecil karena jaraknya pendek. */
function tampilkanPratinjau(no, x, y){
  const el = $('#hoverPrev');
  if(!el) return;
  if(el.dataset.no !== no){
    const gantiKartu = !el.hidden;      // sudah tampil & pindah ke kartu lain?
    el.dataset.no = no;
    el.dataset.ext = '0';
    el.src = artFile(no);
    if(gantiKartu){
      el.hidden = true;                 // sembunyikan dulu — supaya kemunculan
      posisikanPratinjau(x, y, true);   // di posisi baru dihitung "baru", bukan "pindah"
      requestAnimationFrame(()=>{ el.hidden = false; });
      return;
    }
  }
  el.hidden = false;
  posisikanPratinjau(x, y);
}
function posisikanPratinjau(x, y, paksa){
  const el = $('#hoverPrev');
  if(!el || (el.hidden && !paksa)) return;
  const w = 216, h = w * 88/63, m = 12;
  let kiri = x - w - m;                       // utamakan sisi kiri kursor
  if(kiri < m) kiri = Math.min(x + m, window.innerWidth - w - m);
  let atas = y - h/2;
  atas = Math.max(m, Math.min(atas, window.innerHeight - h - m));
  el.style.transform = `translate3d(${Math.round(kiri)}px, ${Math.round(atas)}px, 0)`;
}
function sembunyikanPratinjau(){
  const el = $('#hoverPrev');
  if(el){ el.hidden = true; el.dataset.no = ''; }
}
$('#hoverPrev').addEventListener('error', function(){
  const exts = ['jpg','png','webp'];
  let i = parseInt(this.dataset.ext||'0') + 1;
  if(i < exts.length && this.dataset.no){
    this.dataset.ext = i;
    this.src = `images/${this.dataset.no}.${exts[i]}`;
  } else { sembunyikanPratinjau(); }
});

if(adaKursor){
  $('#deckList').addEventListener('mouseover', e=>{
    const t = e.target.closest('[data-prev]');
    if(t) tampilkanPratinjau(t.dataset.prev, e.clientX, e.clientY);
  });
  $('#deckList').addEventListener('mousemove', e=>{
    if(e.target.closest('[data-prev]')) posisikanPratinjau(e.clientX, e.clientY);
    else sembunyikanPratinjau();
  });
  $('#deckList').addEventListener('mouseleave', sembunyikanPratinjau);
  window.addEventListener('scroll', sembunyikanPratinjau, {passive:true});
}
$('#setSize').addEventListener('input', ()=>{ renderDeck(); persist(); });
$('#setMax').addEventListener('input', ()=>{ renderDeck(); persist(); });
$('#btnClear').addEventListener('click', ()=>{
  if(deckCount()===0) return;
  if(confirm(t('mClearAll'))){ state.deck={}; renderAll(); }
});
/* Format tabel teks: dikelompokkan per warna, memuat jumlah, nomor kartu,
   level, dan nama. Cocok ditempel ke WhatsApp/Discord atau lembar kerja. */
function tabelDeck(){
  const entries = Object.entries(state.deck).map(([no,q])=>({c:DB.find(d=>d.no===no), q}))
    .filter(x=>x.c);
  if(!entries.length) return '';
  const total = entries.reduce((a,x)=>a+x.q, 0);
  const col = {};
  let lvSum = 0;
  entries.forEach(({c,q})=>{ col[c.c] = (col[c.c]||0)+q; lvSum += c.l*q; });

  const pad = (s2,n)=>String(s2).padEnd(n);
  const baris = [];
  baris.push('=== MHR DECK LAB ===');
  baris.push(`${t('tblDeck')}: ${store.active}`);
  baris.push(`${t('tblTotal')}: ${total} ${t('cards')}  |  ` +
    Object.entries(col).sort((a,b)=>CORDER[a[0]]-CORDER[b[0]])
      .map(([k,v])=>`${t(k)} ${v}`).join(' · ') +
    `  |  ${t('tblAvgLv')} ${(lvSum/total).toFixed(2)}`);
  baris.push('');

  Object.keys(col).sort((a,b)=>CORDER[a]-CORDER[b]).forEach(warna=>{
    const isi = entries.filter(x=>x.c.c===warna)
      .sort((a,b)=>a.c.l-b.c.l || a.c.no.localeCompare(b.c.no));
    baris.push(`--- ${t(warna).toUpperCase()} (${col[warna]}) ---`);
    baris.push(`${pad(t('tblQty'),4)}${pad(t('tblNo'),11)}${pad(t('tblLv'),4)}${t('tblName')}`);
    isi.forEach(({c,q})=>{
      baris.push(`${pad(q+'x',4)}${pad(c.no,11)}${pad('Lv'+c.l,4)}${cardName(c)}`);
    });
    baris.push('');
  });
  baris.push(`${t('tblMade')} — ${location.origin}${location.pathname}`);
  return baris.join('\n');
}

$('#btnTabel').addEventListener('click', ()=>{
  const teks = tabelDeck();
  if(!teks){ alert(t('mDeckEmpty')); return; }
  window.MHRUsage && window.MHRUsage.mark('bld_share');   // v7.25
  const box = $('#exportBox');
  box.value = teks; box.classList.add('show'); box.select();
  const b = $('#btnTabel');
  navigator.clipboard.writeText(teks)
    .then(()=>{ b.textContent = t('copied'); })
    .catch(()=>{ try{ document.execCommand('copy'); b.textContent = t('copied'); }catch(e){} });
  setTimeout(()=>b.textContent = t('copyTable'), 1800);
});

/* Tombol "Salin daftar" dihapus di v5.8 — "Salin tabel" sudah mencakup
   kebutuhannya, dan untuk versi cetak ada tombol Decklist PDF. */

/* ---- Impor deck dari teks (v6.16) — lihat parseDeckText() ---- */
$('#btnImport').addEventListener('click', ()=>{
  const panel = $('#importPanel');
  panel.hidden = !panel.hidden;
  if(!panel.hidden){ $('#importBox').value = ''; $('#importResult').innerHTML = ''; $('#importBox').focus(); }
});
$('#btnImportCancel').addEventListener('click', ()=>{
  $('#importPanel').hidden = true;
  $('#importBox').value = '';
  $('#importResult').innerHTML = '';
});
$('#btnImportGo').addEventListener('click', ()=>{
  const teks = $('#importBox').value;
  const hasil = $('#importResult');
  if(!teks.trim()){ hasil.innerHTML = `<div class="imp-err">${t('impNone')}</div>`; return; }
  const parsed = parseDeckText(teks);
  if(!parsed.dikenali){ hasil.innerHTML = `<div class="imp-err">${t('impNone')}</div>`; return; }

  const jml = parsed.dikenali;
  const box = document.createElement('div');
  box.className = 'imp-note';
  box.innerHTML =
    (parsed.lewatLink ? `${t('impFromLink')}<br>` : '') +
    t('impFound').replace('{n}', jml) +
    (parsed.takDikenal ? t('impUnknown').replace('{n}', parsed.takDikenal) : '') +
    `<div class="row">
       <button class="btn2" id="impReplaceBtn" style="border-color:var(--accent);color:var(--accent);font-weight:700">${t('impReplace')}</button>
       <button class="btn2" id="impMergeBtn">${t('impMerge')}</button>
       <button class="btn2" id="impCancelBtn" style="flex:none;padding:9px 12px">✕</button>
     </div>`;
  hasil.innerHTML = '';
  hasil.appendChild(box);

  box.querySelector('#impReplaceBtn').addEventListener('click', ()=>{
    state.deck = {...parsed.deck};
    store.decks[store.active] = state.deck;
    renderAll();
    $('#importPanel').hidden = true; $('#importBox').value = ''; hasil.innerHTML = '';
  });
  box.querySelector('#impMergeBtn').addEventListener('click', ()=>{
    Object.entries(parsed.deck).forEach(([no,q])=>{
      state.deck[no] = Math.min(99, (state.deck[no]||0) + q);
    });
    store.decks[store.active] = state.deck;
    renderAll();
    $('#importPanel').hidden = true; $('#importBox').value = ''; hasil.innerHTML = '';
  });
  box.querySelector('#impCancelBtn').addEventListener('click', ()=> hasil.innerHTML = '');
});

/* ==================== LEMBAR DECKLIST PDF (teks saja) ====================
   Berkas PDF A4 berisi kop (logo MHR Deck Lab + tanggal), QR deck (v6.76, dulu
   kotak kode teks), blok data
   pemain yang diisi tangan (Player Name, Date, Contact / WhatsApp, Event Name),
   lalu tabel kartu per warna dengan subtotal dan total — mengikuti gaya
   lembar decklist turnamen. Satu-satunya gambar adalah logo di kop (v6.74,
   icons/logo-header.png); selebihnya teks, jadi berkasnya tetap kecil dan
   enak dicetak di printer hitam-putih.
   Fitur ini untuk semua pengguna (bukan admin-only). */

/* jsPDF memakai font standar (WinAnsi), jadi karakter di luar Latin-1 —
   mis. 「 」 pada nama kartu Inggris atau emoji di nama deck — harus
   diganti dulu, kalau tidak hasilnya jadi karakter aneh. */
function pdfSafe(s){
  return String(s == null ? '' : s)
    .replace(/[「『“]/g, '"')
    .replace(/[」』”]/g, '" ')      /* 「Nama」Karakter -> "Nama" Karakter */
    .replace(/[‘’]/g, "'")
    .replace(/【/g, '[').replace(/】/g, ']')
    .replace(/[—–]/g, '-')
    .replace(/[×✕]/g, 'x')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '')
    .replace(/" {2,}/g, '" ')
    .trim();
}

function tanggalCetak(){
  try {
    return new Date().toLocaleDateString('en-US',
      {day:'2-digit', month:'long', year:'numeric'});
  } catch(e){ return ''; }
}

/* v6.74 — logo kop PDF. Dimuat dari icons/logo-header.png (berkas yang sama
   dengan logo header situs), digambar ke canvas supaya jadi data-URL PNG yang
   bisa dimasukkan ke jsPDF. Hasilnya di-cache; kalau gagal dimuat (offline dan
   belum ter-cache, dsb.) fungsi mengembalikan null dan kop jatuh kembali ke
   teks "MHR DECK LAB" seperti sebelumnya, jadi PDF tetap jadi.
   Logo aslinya dirancang untuk latar gelap: teks "DECK LAB" putih dengan kontur
   gelap yang tipis (~1,5 px dari 759 px), jadi di kertas putih hampir hilang.
   Karena itu kontur gelapnya DITEBALKAN khusus untuk cetak: siluet logo diwarnai
   gelap lalu distempel di sekeliling logo (lingkaran berjari-jari PDF_LOGO_KONTUR
   px) sebelum logo aslinya digambar di atasnya. Berkas logo aslinya tidak diubah.
   v7.03 — logo baru (kipas 6 kartu). Kop PDF sekarang memakai versi latar
   terang icons/logo-light.png (tulisan gelap), jadi kontur tambahan tidak
   diperlukan lagi: PDF_LOGO_KONTUR = 0 melewati langkah siluet sepenuhnya. */
const PDF_LOGO_KONTUR = 0;          /* 0 = tanpa kontur (logo-light.png); >0 hanya untuk logo latar gelap */
let PDF_LOGO = null;
function pdfMuatLogo(){
  if(PDF_LOGO) return Promise.resolve(PDF_LOGO);
  return new Promise(res=>{
    const img = new Image();
    img.onload = ()=>{
      try {
        const iw = img.naturalWidth, ih = img.naturalHeight, r = PDF_LOGO_KONTUR, pad = r + 1;
        /* siluet gelap */
        const sil = document.createElement('canvas');
        sil.width = iw; sil.height = ih;
        const sx = sil.getContext('2d');
        sx.drawImage(img, 0, 0);
        sx.globalCompositeOperation = 'source-in';
        sx.fillStyle = '#14181F'; sx.fillRect(0, 0, iw, ih);
        /* buang piksel nyaris transparan (sisa antialias di berkas logo) dan buat
           siluet padat — kalau tidak, piksel-piksel itu menumpuk jadi bintik gelap
           setelah distempel puluhan kali */
        const dat = sx.getImageData(0, 0, iw, ih), px = dat.data;
        for(let i = 3; i < px.length; i += 4) px[i] = px[i] >= 64 ? 255 : 0;
        sx.putImageData(dat, 0, 0);
        /* kanvas hasil: siluet distempel melingkar, logo asli di atasnya */
        const cv = document.createElement('canvas');
        cv.width = iw + pad*2; cv.height = ih + pad*2;
        const cx = cv.getContext('2d');
        const LANGKAH = 24;
        for(let ring = 1; ring <= r; ring++){
          for(let k = 0; k < LANGKAH; k++){
            const a = k * 2 * Math.PI / LANGKAH;
            cx.drawImage(sil, pad + Math.cos(a)*ring, pad + Math.sin(a)*ring);
          }
        }
        if(r > 0) cx.drawImage(sil, pad, pad);
        cx.drawImage(img, pad, pad);
        PDF_LOGO = {data: cv.toDataURL('image/png'), w: cv.width, h: cv.height, pad, iw, ih};
      } catch(e){ PDF_LOGO = null; }
      res(PDF_LOGO);
    };
    img.onerror = ()=>res(null);
    img.src = 'icons/logo-light.png?v=7.03';
  });
}

async function buatDecklistPDF(){
  window.MHRUsage && window.MHRUsage.mark('bld_export');   // v7.25
  const btn = $('#btnDlPdf');
  const entries = Object.entries(state.deck).map(([no,q])=>({c:DB.find(d=>d.no===no), q}))
    .filter(x=>x.c);
  if(!entries.length){ alert(t('mDeckEmpty')); return; }

  btn.disabled = true; btn.textContent = t('dlBusy');
  if(!await pxEnsureJsPDF()){
    btn.disabled = false; btn.textContent = t('dlBtn');
    alert(t('dlNoLib')); return;
  }

  const logo   = await pdfMuatLogo();
  const adaQR  = await pxEnsureQR();       /* v6.76: QR menggantikan kotak Deck Code; gagal = kotak kode dipakai lagi */
  const total  = entries.reduce((a,x)=>a+x.q, 0);
  const lvSum  = entries.reduce((a,x)=>a + x.c.l*x.q, 0);
  const col    = {};
  entries.forEach(({c,q})=>col[c.c] = (col[c.c]||0) + q);
  const target = Math.max(1, parseInt($('#setSize').value) || 50);

  const {jsPDF} = window.jspdf;
  const pdf = new jsPDF({unit:'mm', format:'a4', orientation:'portrait', compress:true});
  const PW = 210, PH = 297, M = 15, R = PW - M;      // kiri 15, kanan 195
  const COL = { nama:M, seri:103, no:126, lv:156, jml:170 };
  const BARIS = 6.2, BATAS_BAWAH = PH - 14;
  let y = 0, halaman = 0;

  const garis = (yy, tebal)=>{
    pdf.setLineWidth(tebal || 0.1);
    pdf.setDrawColor(tebal ? 60 : 175);
    pdf.line(M, yy, R, yy);
  };
  const kepalaKolom = ()=>{
    pdf.setFillColor(238,238,238);
    pdf.rect(M, y, R-M, BARIS, 'F');
    pdf.setFont('helvetica','bold'); pdf.setFontSize(7.6); pdf.setTextColor(60);
    const yt = y + BARIS - 2;
    pdf.text(pdfSafe(t('tblName')),  COL.nama + 1.5, yt);
    pdf.text(pdfSafe(t('dlSeries')), COL.seri + 1.5, yt);
    pdf.text(pdfSafe(t('tblNo')),    COL.no   + 1.5, yt);
    pdf.text(pdfSafe(t('tblLv')),    COL.lv   + 1.5, yt);
    pdf.text(pdfSafe(t('tblQty')),   R - 1.5, yt, {align:'right'});
    y += BARIS;
    garis(y);
  };
  const halamanBaru = (ulangKepala)=>{
    if(halaman > 0) pdf.addPage();
    halaman++;
    y = M;
    if(ulangKepala){
      pdf.setFont('helvetica','bold'); pdf.setFontSize(9); pdf.setTextColor(90);
      pdf.text(pdfSafe(store.active), M, y);
      y += 5; garis(y, 0.3); y += 3;
      kepalaKolom();
    }
  };

  /* ---------- halaman 1: kop ---------- */
  halamanBaru(false);
  pdf.setFont('helvetica','normal'); pdf.setFontSize(9.5); pdf.setTextColor(110);
  if(logo){
    /* logo kiri (tinggi 13 mm menurut logo asli tanpa bantalan kontur), tanggal
       rata kanan sejajar dasar logo. Kanvas logo punya bantalan `pad` px di tiap
       sisi untuk kontur tebal, jadi gambar digeser mundur sebesar bantalan itu. */
    const LOGO_H = 13, K = LOGO_H / logo.ih;
    pdf.addImage(logo.data, 'PNG', M - 1 - logo.pad*K, y - logo.pad*K, logo.w*K, logo.h*K);
    pdf.text(pdfSafe(tanggalCetak()), R, y + LOGO_H - 3.5, {align:'right'});
    y += LOGO_H + 1.5; garis(y, 0.4); y += 6;
  } else {
    pdf.setFont('helvetica','bold'); pdf.setFontSize(16); pdf.setTextColor(20);
    pdf.text('MHR DECK LAB', M, y + 4);
    pdf.setFont('helvetica','normal'); pdf.setFontSize(9.5); pdf.setTextColor(110);
    pdf.text(pdfSafe(tanggalCetak()), R, y + 4, {align:'right'});
    y += 7; garis(y, 0.4); y += 6;
  }

  /* nama deck + ringkasan di kiri, QR deck di kanan.
     v6.76 — QR (membuka deck ini di Deck Builder, isi sama dengan "Salin link deck")
     MENGGANTIKAN kotak "Deck Code" yang berisi kode teks panjang. Kalau pustaka QR
     gagal dimuat, kotak kode teks lama dipakai lagi supaya deck tetap bisa dibuka
     ulang dari lembar cetaknya. */
  const QRS = adaQR ? pdfUkuranQR(22, 34) : 22;
  const lebarTeks = adaQR ? (R - M) - QRS - 6 : (R - M);
  const yAwal = y;

  let namaDeck = pdfSafe(store.active);
  pdf.setFont('helvetica','bold'); pdf.setFontSize(13); pdf.setTextColor(20);
  while(pdf.getTextWidth(namaDeck) > lebarTeks && namaDeck.length > 4) namaDeck = namaDeck.slice(0,-2) + '.';
  pdf.text(namaDeck, M, y + 3);
  y += 8;

  /* ringkasan singkat */
  const ringkas = `${t('tblTotal')}: ${total} ${t('cards')}  ·  ` +
    Object.keys(col).sort((a,b)=>CORDER[a]-CORDER[b]).map(k=>`${t(k)} ${col[k]}`).join(' · ') +
    `  ·  ${t('tblAvgLv')} ${(lvSum/total).toFixed(2)}  ·  target ${target} ` +
    `(${total === target ? t('dlTargetOk') : t('dlTargetNo')})`;
  pdf.setFont('helvetica','normal'); pdf.setFontSize(8.6); pdf.setTextColor(70);
  const barisRingkas = pdf.splitTextToSize(pdfSafe(ringkas), lebarTeks);
  pdf.text(barisRingkas, M, y);
  y += 3.8 * (barisRingkas.length - 1) + 6;

  if(adaQR && pdfGambarQR(pdf, R - QRS, yAwal, QRS)){
    pdf.setFont('helvetica','normal'); pdf.setFontSize(7); pdf.setTextColor(120);
    pdf.text(pdfSafe(t('dlImgScan')), R - QRS - 3.5, yAwal + QRS - 1.2, {align:'right'});
    y = Math.max(y, yAwal + QRS + 6);
  } else {
    const kode = deckCodeOf(store.active, state.deck);
    const potong = pdf.splitTextToSize(kode, R - M - 4);
    const tinggiKode = 5.5 + potong.length * 3.4;
    pdf.setDrawColor(175); pdf.setLineWidth(0.2);
    pdf.rect(M, y, R - M, tinggiKode);
    pdf.setFont('helvetica','bold'); pdf.setFontSize(7.4); pdf.setTextColor(110);
    pdf.text(pdfSafe(t('dlCode')), M + 2, y + 3.6);
    pdf.setFont('courier','normal'); pdf.setFontSize(7); pdf.setTextColor(40);
    potong.forEach((ln,i)=>pdf.text(ln, M + 2, y + 7.2 + i*3.4));
    y += tinggiKode + 6;
  }

  /* ---------- blok data pemain ---------- */
  pdf.setFont('helvetica','bold'); pdf.setFontSize(8.4); pdf.setTextColor(60);
  pdf.text(pdfSafe(t('dlPlayer')), M, y);
  y += 3;
  /* v6.74 — baris "LGS / Venue" dan "Signature" dihapus (permintaan pemilik):
     tinggal dua baris, empat sel. */
  const kolomKiri = [t('dlPName'), t('dlPContact')];
  const kolomKanan = [t('dlPDate'), t('dlPEvent')];
  const lebar = (R - M) / 2, tinggiSel = 11;
  pdf.setDrawColor(175); pdf.setLineWidth(0.2);
  for(let i=0;i<kolomKiri.length;i++){
    const yy = y + i*tinggiSel;
    pdf.rect(M, yy, lebar, tinggiSel);
    pdf.rect(M + lebar, yy, lebar, tinggiSel);
    pdf.setFont('helvetica','normal'); pdf.setFontSize(7.2); pdf.setTextColor(120);
    pdf.text(pdfSafe(kolomKiri[i]),  M + 2, yy + 3.6);
    pdf.text(pdfSafe(kolomKanan[i]), M + lebar + 2, yy + 3.6);
  }
  y += kolomKiri.length*tinggiSel + 7;

  /* ---------- tabel kartu per warna ---------- */
  kepalaKolom();
  const urutWarna = Object.keys(col).sort((a,b)=>CORDER[a]-CORDER[b]);
  urutWarna.forEach(warna=>{
    const isi = entries.filter(x=>x.c.c === warna)
      .sort((a,b)=>a.c.l-b.c.l || a.c.no.localeCompare(b.c.no));

    if(y + BARIS*3 > BATAS_BAWAH) halamanBaru(true);

    /* judul kelompok warna */
    pdf.setFillColor(248,248,248);
    pdf.rect(M, y, R-M, BARIS, 'F');
    pdf.setFont('helvetica','bold'); pdf.setFontSize(8.6); pdf.setTextColor(30);
    pdf.text(pdfSafe(t(warna).toUpperCase()), COL.nama + 1.5, y + BARIS - 2);
    pdf.text(pdfSafe(`${col[warna]} ${t('cards')}`), R - 1.5, y + BARIS - 2, {align:'right'});
    y += BARIS; garis(y);

    isi.forEach(({c,q})=>{
      if(y + BARIS > BATAS_BAWAH) halamanBaru(true);
      pdf.setFont('helvetica','normal'); pdf.setFontSize(8.8); pdf.setTextColor(25);
      let nama = pdfSafe(cardName(c));
      while(pdf.getTextWidth(nama) > COL.seri - COL.nama - 4 && nama.length > 6){
        nama = nama.slice(0, -2) + '.';
      }
      pdf.text(nama, COL.nama + 1.5, y + BARIS - 2);
      pdf.setTextColor(70);
      pdf.text(pdfSafe(c.s), COL.seri + 1.5, y + BARIS - 2);
      pdf.setFont('courier','normal'); pdf.setFontSize(8.2);
      pdf.text(pdfSafe(c.no), COL.no + 1.5, y + BARIS - 2);
      pdf.text('Lv' + c.l,   COL.lv + 1.5, y + BARIS - 2);
      pdf.setFont('helvetica','bold'); pdf.setFontSize(9); pdf.setTextColor(20);
      pdf.text(String(q), R - 1.5, y + BARIS - 2, {align:'right'});
      y += BARIS; garis(y);
    });

    /* subtotal per warna */
    pdf.setFont('helvetica','bold'); pdf.setFontSize(8.6); pdf.setTextColor(60);
    pdf.text(pdfSafe(t('dlSub')), COL.lv - 22, y + BARIS - 2, {align:'right'});
    pdf.text(String(col[warna]), R - 1.5, y + BARIS - 2, {align:'right'});
    y += BARIS + 3;
  });

  /* total keseluruhan — kalau tidak muat, halaman baru tanpa kepala kolom
     supaya tidak tampil sebagai tabel kosong berisi satu baris */
  if(y + BARIS + 2 > BATAS_BAWAH){
    halamanBaru(false);
    pdf.setFont('helvetica','bold'); pdf.setFontSize(9); pdf.setTextColor(90);
    pdf.text(pdfSafe(store.active), M, y);
    y += 5; garis(y, 0.3); y += 3;
  }
  pdf.setFillColor(232,232,232);
  pdf.rect(M, y, R-M, BARIS + 1, 'F');
  pdf.setFont('helvetica','bold'); pdf.setFontSize(10); pdf.setTextColor(20);
  pdf.text(pdfSafe(t('tblTotal')), COL.lv - 22, y + BARIS - 1.4, {align:'right'});
  pdf.text(`${total}`, R - 1.5, y + BARIS - 1.4, {align:'right'});
  y += BARIS + 1;
  garis(y, 0.4);

  /* Kaki halaman sengaja dibiarkan kosong (v6.0). Nomor halaman hanya ditulis
     kalau lembarnya lebih dari satu, supaya urutannya tidak tertukar saat dicetak. */
  const jml = pdf.getNumberOfPages();
  if(jml > 1){
    for(let p=1; p<=jml; p++){
      pdf.setPage(p);
      pdf.setFont('helvetica','normal'); pdf.setFontSize(6.6); pdf.setTextColor(140);
      pdf.text(`${t('dlPage')} ${p}/${jml}`, R, PH - 7, {align:'right'});
    }
  }

  const nama = (store.active.replace(/[^\w\- ]+/g,'').trim() || 'deck');
  pdf.save(`decklist-${nama}.pdf`);
  btn.disabled = false;
  btn.textContent = `✓ PDF · ${jml} ${t('dlPage')}`;
  setTimeout(()=>btn.textContent = t('dlBtn'), 2600);
}
/* =============== v6.75 — DECKLIST PDF "FULL IMAGE" ===============
   Format kedua dari tombol Decklist PDF (permintaan pemilik, mengikuti contoh
   lembar decklist bergambar): A4 portrait, tema TERANG (hemat tinta), berisi
     - panel kop: nama deck + titik warna, kurva Level, Cards / Counter / Avg Lv,
       logo MHR Deck Lab, QR code yang membuka deck ini di Deck Builder;
     - grid gambar kartu (kartu sama digabung, lencana "3x" di pojok kanan atas),
       diurut Level naik → warna → nomor, bingkai tipis sesuai warna kartu.
   Kolom grid 6 (kartu paling besar); kalau jumlah kartu unik tak muat di satu
   halaman dipakai 7 lalu 8 kolom, dan kalau masih tak muat lanjut ke halaman 2.
   Gambar memakai loadCardImgAny() (ikut varian art & bahasa pilihan pemain),
   diperkecil lewat canvas ke JPEG ±340 px supaya PDF tetap ringan (±1 MB).
   Kartu yang gambarnya gagal dimuat digantikan kotak abu-abu berisi nomor kartu. */
function pxEnsureQR(){
  if(typeof window.qrcode === 'function') return Promise.resolve(true);
  return new Promise(res=>{
    const sc = document.createElement('script');
    sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    sc.onload  = ()=>res(typeof window.qrcode === 'function');
    sc.onerror = ()=>res(false);
    document.head.appendChild(sc);
  });
}
/* gambar → JPEG data-URL berlebar maksimal `lebar` px (background putih) */
function pdfKecilkanGambar(im, lebar){
  const k = Math.min(1, lebar / im.naturalWidth);
  const cv = document.createElement('canvas');
  cv.width  = Math.round(im.naturalWidth  * k);
  cv.height = Math.round(im.naturalHeight * k);
  const cx = cv.getContext('2d');
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
  cx.drawImage(im, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', 0.86);
}
/* v6.76 — QR deck dipakai di dua lembar (Full image dan Text list), jadi digambar
   lewat satu fungsi. Kotak vektor (tajam saat dicetak) + zona tenang putih 1,2 mm.
   Mengembalikan true kalau QR berhasil digambar. */
function pdfGambarQR(pdf, x, y, ukuran){
  try {
    const qr = window.qrcode(0, 'M');
    qr.addData(pdfLinkDeck()); qr.make();
    const n = qr.getModuleCount(), cell = ukuran / n;
    pdf.setFillColor(255,255,255);
    pdf.rect(x - 1.2, y - 1.2, ukuran + 2.4, ukuran + 2.4, 'F');
    pdf.setFillColor(0,0,0);
    for(let r=0;r<n;r++) for(let c=0;c<n;c++){
      if(qr.isDark(r,c)) pdf.rect(x + c*cell, y + r*cell, cell + 0.03, cell + 0.03, 'F');
    }
    return true;
  } catch(e){ console.warn('[MHR Deck Lab] QR gagal dibuat:', e); return false; }
}
/* Ukuran QR di kertas: modul (kotak kecil) minimal 0,4 mm supaya tetap terbaca
   kamera HP walau dicetak printer laser. Deck umum (±20 kartu unik) cukup `dasar`
   mm; deck dengan banyak kartu unik / nama panjang membuat QR lebih padat sehingga
   ukurannya dinaikkan sampai `maks` mm. */
function pdfUkuranQR(dasar, maks){
  try {
    const qr = window.qrcode(0, 'M');
    qr.addData(pdfLinkDeck()); qr.make();
    return Math.min(maks, Math.max(dasar, qr.getModuleCount() * 0.4));
  } catch(e){ return dasar; }
}
/* link kanonis supaya QR di kertas tetap benar walau dibuat dari alamat lain
   (mis. pratinjau). Sama dengan isi "Salin link deck": '#d=<kode deck>'. */
function pdfLinkDeck(){
  const host = /^https?:$/.test(location.protocol) && /(^|\.)mhrdecklab\.com$/.test(location.hostname)
    ? location.origin + '/' : 'https://mhrdecklab.com/';
  return host + '#d=' + deckCodeOf(store.active, state.deck);
}

async function buatDecklistGambarPDF(){
  window.MHRUsage && window.MHRUsage.mark('bld_export');   // v7.25
  const btn = $('#btnDlPdf');
  const entries = Object.entries(state.deck).map(([no,q])=>({c:DB.find(d=>d.no===no), q}))
    .filter(x=>x.c);
  if(!entries.length){ alert(t('mDeckEmpty')); return; }

  btn.disabled = true; btn.textContent = t('dlBusy');
  if(!await pxEnsureJsPDF()){
    btn.disabled = false; btn.textContent = t('dlBtn');
    alert(t('dlNoLib')); return;
  }
  const adaQR = await pxEnsureQR();        /* gagal = lembar tetap jadi, tanpa QR */
  const logo  = await pdfMuatLogo();

  /* urutan seperti contoh: Level naik, lalu warna, lalu nomor kartu */
  entries.sort((a,b)=>a.c.l-b.c.l || CORDER[a.c.c]-CORDER[b.c.c] || a.c.no.localeCompare(b.c.no));

  /* gambar kartu (berurutan supaya tombol bisa menampilkan progres) */
  const gambar = {};
  for(let i=0;i<entries.length;i++){
    const no = entries[i].c.no;
    btn.textContent = `${t('hdLoading')} ${i+1}/${entries.length}`;
    const im = await loadCardImgAny(no);
    gambar[no] = im ? pdfKecilkanGambar(im, 340) : null;
  }

  const total  = entries.reduce((a,x)=>a+x.q, 0);
  const lvSum  = entries.reduce((a,x)=>a + x.c.l*x.q, 0);
  const nCtr   = entries.reduce((a,x)=>a + (counterInfo(x.c) ? x.q : 0), 0);
  const warna  = {};
  entries.forEach(({c,q})=>warna[c.c] = (warna[c.c]||0) + q);
  const lvMax  = Math.max(6, ...entries.map(x=>x.c.l));
  const perLv  = Array.from({length:lvMax}, ()=>0);
  entries.forEach(({c,q})=>perLv[c.l-1] += q);

  const {jsPDF} = window.jspdf;
  const pdf = new jsPDF({unit:'mm', format:'a4', orientation:'portrait', compress:true});
  const PW = 210, PH = 297, M = 10, CW = PW - 2*M;           /* area isi 190 mm */
  const TEKS = [31,41,55], ABU = [107,114,128];

  /* ---------- panel kop ---------- */
  const QR = adaQR ? pdfUkuranQR(25.5, 34) : 25.5;
  const PH_KOP = Math.max(34, QR + 8.5);
  pdf.setFillColor(245,246,248); pdf.setDrawColor(213,217,224); pdf.setLineWidth(0.3);
  pdf.roundedRect(M, M, CW, PH_KOP, 2.5, 2.5, 'FD');

  /* QR kanan */
  const qx = M + CW - 4 - QR, qy = M + (PH_KOP - QR)/2;
  if(adaQR) pdfGambarQR(pdf, qx, qy, QR);
  /* logo + keterangan di kiri QR, rata kanan */
  const kananTeks = adaQR ? qx - 3.2 : M + CW - 4;
  let kiriBlok = kananTeks;
  if(logo){
    const LH = 11, K = LH / logo.ih, LW = logo.iw * K;
    pdf.addImage(logo.data, 'PNG', kananTeks - LW - logo.pad*K, M + 4 - logo.pad*K, logo.w*K, logo.h*K);
    kiriBlok = kananTeks - LW;
  } else {
    pdf.setFont('helvetica','bold'); pdf.setFontSize(13); pdf.setTextColor(...TEKS);
    pdf.text('MHR DECK LAB', kananTeks, M + 11, {align:'right'});
    kiriBlok = kananTeks - pdf.getTextWidth('MHR DECK LAB');
  }
  pdf.setFont('helvetica','normal'); pdf.setFontSize(6.6); pdf.setTextColor(...ABU);
  pdf.text(pdfSafe(t('dlImgSub')), kananTeks, M + 19, {align:'right'});
  if(adaQR){
    const baris = pdf.splitTextToSize(pdfSafe(t('dlImgScan')), 46);
    baris.slice(0,2).forEach((ln,i)=>pdf.text(ln, kananTeks, M + 24 + i*3.1, {align:'right'}));
  } else {
    pdf.text('mhrdecklab.com', kananTeks, M + 24, {align:'right'});
  }

  /* nama deck + titik warna (kiri atas) */
  const kiri = M + 5, lebarKiri = Math.max(40, kiriBlok - 6 - kiri);
  const urutW = Object.keys(warna).sort((a,b)=>warna[b]-warna[a] || CORDER[a]-CORDER[b]);
  const lebarDots = urutW.length * 4.6;
  let nama = pdfSafe(store.active) || 'Deck';
  let fs = 17;
  pdf.setFont('helvetica','bold'); pdf.setFontSize(fs);
  while(pdf.getTextWidth(nama) > lebarKiri - lebarDots && fs > 11){ fs -= 1; pdf.setFontSize(fs); }
  while(pdf.getTextWidth(nama) > lebarKiri - lebarDots && nama.length > 4){ nama = nama.slice(0,-2) + '.'; }
  pdf.setTextColor(...TEKS);
  pdf.text(nama, kiri, M + 11);
  const dx = kiri + pdf.getTextWidth(nama) + 3.2;
  urutW.forEach((w,i)=>{
    pdf.setFillColor(HEXC[w] || '#888888');
    pdf.circle(dx + i*4.6 + 1.5, M + 9.5, 1.5, 'F');
  });

  /* kurva Level (kiri bawah) */
  const bx0 = kiri, by = M + 29.5, BW = 5, BG = 1.7, BH = 9.5;
  const maks = Math.max(1, ...perLv);
  perLv.forEach((n,i)=>{
    const x = bx0 + i*(BW + BG), h = Math.max(0.6, BH * n / maks);
    pdf.setFillColor(n ? 75 : 209, n ? 85 : 213, n ? 99 : 219);
    pdf.rect(x, by - 4.2 - h, BW, h, 'F');
    pdf.setFont('helvetica','normal'); pdf.setFontSize(6); pdf.setTextColor(...ABU);
    pdf.text(String(i+1), x + BW/2, by - 1, {align:'center'});
    if(n){ pdf.setFont('helvetica','bold'); pdf.setFontSize(5.6); pdf.setTextColor(...TEKS);
           pdf.text(String(n), x + BW/2, by - 4.2 - h - 0.7, {align:'center'}); }
  });
  /* statistik */
  const sx0 = bx0 + lvMax*(BW + BG) + 5;
  const stat = [[String(total), t('dlImgCards')], [String(nCtr), t('dlImgCounter')],
                [(lvSum/total).toFixed(1), t('dlImgAvgLv')]];
  stat.forEach(([angka,label],i)=>{
    const x = sx0 + i*19;
    pdf.setFont('helvetica','bold'); pdf.setFontSize(15); pdf.setTextColor(...TEKS);
    pdf.text(angka, x, by - 8);
    pdf.setFont('helvetica','normal'); pdf.setFontSize(6.2); pdf.setTextColor(...ABU);
    pdf.text(pdfSafe(label).toUpperCase(), x, by - 4.4);
  });

  /* ---------- grid kartu ---------- */
  const GAP = 3, KAKI = 13, AMAN = 1;
  const y0 = M + PH_KOP + 6;
  const tinggiAda1 = PH - KAKI - y0;
  const n = entries.length;
  const ukur = cols=>{ const w = (CW - (cols-1)*GAP)/cols; return {cols, w, h: w*88/63}; };
  let g = ukur(8);
  for(const cols of [6,7,8]){
    const u = ukur(cols), rows = Math.ceil(n/cols);
    if(rows*u.h + (rows-1)*GAP <= tinggiAda1 - AMAN){ g = u; break; }
  }
  const barisHal1 = Math.max(1, Math.floor((tinggiAda1 + GAP) / (g.h + GAP)));
  const barisHalN = Math.max(1, Math.floor((PH - KAKI - M + GAP) / (g.h + GAP)));

  const kaki = ()=>{
    pdf.setFont('helvetica','normal'); pdf.setFontSize(6.4); pdf.setTextColor(150);
    pdf.text(pdfSafe(t('dlImgFoot')), M, PH - 7);
    pdf.text('mhrdecklab.com', PW - M, PH - 7, {align:'right'});
  };
  kaki();

  const gambarKartu = (x, y, w, h, c, q)=>{
    const R = Math.max(1.2, w * 0.055);
    const dat = gambar[c.no];
    if(dat){
      let terpotong = false;
      try {
        pdf.saveGraphicsState();
        pdf.roundedRect(x, y, w, h, R, R, null);
        pdf.clip(); pdf.discardPath();
        pdf.addImage(dat, 'JPEG', x, y, w, h);
        pdf.restoreGraphicsState();
        terpotong = true;
      } catch(e){ try{ pdf.restoreGraphicsState(); }catch(_){} }
      if(!terpotong) pdf.addImage(dat, 'JPEG', x, y, w, h);
    } else {
      pdf.setFillColor(229,231,235); pdf.roundedRect(x, y, w, h, R, R, 'F');
      pdf.setFont('helvetica','bold'); pdf.setFontSize(6.5); pdf.setTextColor(...ABU);
      pdf.text(pdfSafe(c.no), x + w/2, y + h/2, {align:'center'});
    }
    /* bingkai sesuai warna kartu (menutup sudut putih pada gambar tertentu) */
    pdf.setDrawColor(HEXC[c.c] || '#888888'); pdf.setLineWidth(Math.max(0.5, w*0.022));
    pdf.roundedRect(x, y, w, h, R, R, 'S');
    /* lencana jumlah salinan */
    const bw = w * 0.34, bh = w * 0.19;
    pdf.setFillColor(17,24,39);
    pdf.roundedRect(x + w - bw - w*0.04, y + w*0.05, bw, bh, bh*0.3, bh*0.3, 'F');
    pdf.setFont('helvetica','bold'); pdf.setFontSize(Math.max(6.5, w * 0.30)); pdf.setTextColor(255,255,255);
    pdf.text(q + 'x', x + w - w*0.04 - bw/2, y + w*0.05 + bh*0.72, {align:'center'});
  };

  let idx = 0, halaman = 1;
  while(idx < n){
    const maxBaris = halaman === 1 ? barisHal1 : barisHalN;
    const yMulai   = halaman === 1 ? y0 : M;
    for(let r=0; r<maxBaris && idx<n; r++){
      for(let k=0; k<g.cols && idx<n; k++, idx++){
        gambarKartu(M + k*(g.w + GAP), yMulai + r*(g.h + GAP), g.w, g.h, entries[idx].c, entries[idx].q);
      }
    }
    if(idx < n){ pdf.addPage(); halaman++; kaki(); }
  }
  if(halaman > 1){
    for(let p=1; p<=halaman; p++){
      pdf.setPage(p); pdf.setFont('helvetica','normal'); pdf.setFontSize(6.6); pdf.setTextColor(140);
      pdf.text(`${t('dlPage')} ${p}/${halaman}`, PW/2, PH - 7, {align:'center'});
    }
  }

  const berkas = (store.active.replace(/[^\w\- ]+/g,'').trim() || 'deck');
  pdf.save(`decklist-${berkas}-image.pdf`);
  btn.disabled = false;
  btn.textContent = `✓ PDF · ${halaman} ${t('dlPage')}`;
  setTimeout(()=>btn.textContent = t('dlBtn'), 2600);
}

/* ---- menu pilihan format di tombol Decklist PDF ---- */
(function(){
  const tombol = $('#btnDlPdf');
  const menu = document.createElement('div');
  menu.id = 'dlMenu'; menu.className = 'dlmenu'; menu.hidden = true;
  menu.setAttribute('role','menu');
  document.body.appendChild(menu);

  const jalankan = fn=>{
    tutup();
    fn().catch(err=>{
      console.error('[MHR Deck Lab] gagal membuat decklist PDF:', err);
      tombol.disabled = false;
      tombol.textContent = t('dlBtn');
      alert(t('dlNoLib'));
    });
  };
  function isiMenu(){
    menu.innerHTML =
      `<button type="button" role="menuitem" data-f="text">${t('dlMenuText')}<small>${t('dlMenuTextD')}</small></button>` +
      `<button type="button" role="menuitem" data-f="img">${t('dlMenuImg')}<small>${t('dlMenuImgD')}</small></button>`;
  }
  function posisi(){
    const r = tombol.getBoundingClientRect();
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    let x = Math.min(Math.max(8, r.left), window.innerWidth - mw - 8);
    let y = r.bottom + 6;
    if(y + mh > window.innerHeight - 8) y = Math.max(8, r.top - mh - 6);
    menu.style.left = x + 'px'; menu.style.top = y + 'px';
  }
  let bukaPada = 0;
  function buka(){
    isiMenu(); menu.hidden = false; posisi(); bukaPada = Date.now();
    tombol.setAttribute('aria-expanded','true');
    const pertama = menu.querySelector('button'); if(pertama) pertama.focus();
  }
  function tutup(balikFokus){
    if(menu.hidden) return;
    menu.hidden = true; tombol.setAttribute('aria-expanded','false');
    if(balikFokus) tombol.focus();
  }
  tombol.addEventListener('click', e=>{
    e.stopPropagation();
    if(tombol.disabled) return;
    menu.hidden ? buka() : tutup(true);
  });
  menu.addEventListener('click', e=>{
    const b = e.target.closest('button[data-f]'); if(!b) return;
    jalankan(b.dataset.f === 'img' ? buatDecklistGambarPDF : buatDecklistPDF);
  });
  menu.addEventListener('keydown', e=>{
    const items = [...menu.querySelectorAll('button')], i = items.indexOf(document.activeElement);
    if(e.key === 'ArrowDown'){ e.preventDefault(); items[(i+1) % items.length].focus(); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); items[(i-1+items.length) % items.length].focus(); }
    else if(e.key === 'Escape'){ e.preventDefault(); tutup(true); }
    else if(e.key === 'Tab'){ tutup(); }
  });
  document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target)) tutup(); });
  window.addEventListener('resize', ()=>tutup());
  /* abaikan scroll yang terjadi sesaat setelah menu dibuka (mis. browser menggulung tombol ke tampilan) */
  window.addEventListener('scroll', ()=>{ if(Date.now() - bukaPada > 300) tutup(); }, true);
})();

$('#deckGrip').addEventListener('click', ()=>$('#deckPanel').classList.toggle('open'));

$('#deckSelect').addEventListener('change', e=>{
  store.decks[store.active] = state.deck;   // simpan deck aktif dulu
  store.active = e.target.value;
  state.deck = store.decks[store.active] || {};
  renderAll();
});
$('#btnNewDeck').addEventListener('click', ()=>{
  let nama = prompt(t('mNewName'), `Deck ${Object.keys(store.decks).length+1}`);
  if(nama===null) return;
  nama = nama.trim() || `Deck ${Object.keys(store.decks).length+1}`;
  if(store.decks[nama]){ alert(t('mNameUsed')); return; }
  store.decks[store.active] = state.deck;
  store.decks[nama] = {};
  store.active = nama;
  state.deck = store.decks[nama];
  renderDeckSelect(); renderAll();
});
/* v6.18: Duplikat deck — salinan persis deck aktif dengan nama baru, supaya
   pengguna bisa coba variasi (mis. ganti beberapa kartu) tanpa merusak deck
   asli yang sudah teruji di meja. */
$('#btnDupDeck').addEventListener('click', ()=>{
  if(!deckCount()){ alert(t('mDeckEmptyAdd')); return; }
  store.decks[store.active] = state.deck;
  const asli = store.active;
  let i = 2, nama = `${asli} ${t('dupSuffix')}`;
  while(store.decks[nama]) nama = `${asli} ${t('dupSuffix')} ${i++}`;
  store.decks[nama] = {...state.deck};
  store.deckArt = store.deckArt || {}; store.deckArt[nama] = {...(store.deckArt[asli] || {})};   // v7.58
  store.active = nama;
  state.deck = store.decks[nama];
  renderDeckSelect(); renderAll();
});
$('#btnDelDeck').addEventListener('click', ()=>{
  if(Object.keys(store.decks).length<=1){ alert(t('mMinOne')); return; }
  const ikutAkun = window.MHRCloudSync && window.MHRCloudSync.isLinked(store.active);
  if(!confirm(`${t('mDelConfirm')} "${store.active}"?${ikutAkun ? '\n\n' + t('mDelConfirmCloud') : ''}`)) return;
  if(window.MHRCloudSync) window.MHRCloudSync.onDelete(store.active);   // v6.95 — ikut dihapus di akun
  delete store.decks[store.active];
  if(store.deckArt) delete store.deckArt[store.active];   // v7.58
  store.active = Object.keys(store.decks)[0];
  state.deck = store.decks[store.active];
  renderDeckSelect(); renderAll();
});

$('#btnRenDeck').addEventListener('click', ()=>{
  let nama = prompt(t('mRenName'), store.active);
  if(nama===null) return;
  nama = nama.trim();
  if(!nama || nama===store.active) return;
  if(store.decks[nama]){ alert(t('mNameUsed')); return; }
  store.decks[nama] = state.deck;
  delete store.decks[store.active];
  if(store.deckArt && store.deckArt[store.active]){ store.deckArt[nama] = store.deckArt[store.active]; delete store.deckArt[store.active]; }   // v7.58
  if(window.MHRCloudSync) window.MHRCloudSync.onRename(store.active, nama);   // v6.95 — baris akun yang sama ikut di-rename
  store.active = nama;
  renderDeckSelect(); renderAll();
});

/* --- pengalih tampilan daftar / grid --- */
$('#viewTog').addEventListener('click', e=>{
  const b = e.target.closest('[data-view]'); if(!b) return;
  state.view = b.dataset.view;
  [...$('#viewTog').children].forEach(x=>x.setAttribute('aria-pressed', x===b));
  renderCards();
  if(store){ store.view = state.view; persist(); }
});

/* --- sub-tab halaman Panduan: Site Guide vs Official Rules (v6.67) --- */
$('#pdTabs').addEventListener('click', e=>{
  const b = e.target.closest('[data-pdtab]'); if(!b) return;
  if(state.pdTab === b.dataset.pdtab) return;
  state.pdTab = b.dataset.pdtab;
  renderPanduan();
  history.replaceState(null,'',pdHash());   /* v7.24 — #panduan / #faq / #errata / #rules */
  $('#panduanWrap').scrollIntoView({block:'start'});
});
/* v7.24 — klik di Rules FAQ / Errata (Copy link, chip & gambar kartu, lompat seksi) */
$('#panduanWrap').addEventListener('click', e=>{
  if(window.MHRRules && (state.pdTab === 'faq' || state.pdTab === 'errata')) window.MHRRules.onClick(e, $('#panduanWrap'));
});

/* --- popup gambar kartu --- */
let lbNo = null;
/* v6.18: kartu terkait di popup — nama karakter sama (varian/edisi lain) dulu,
   baru diisi kartu bertrait sama diurutkan dari yang paling banyak trait
   cocoknya, supaya eksplorasi sinergi antar 208 kartu lebih mengalir. */
function relatedCards(c, limit){
  limit = limit || 10;
  const namaSama = DB.filter(d=>d.no!==c.no && d.nm===c.nm && cardVisible(d))
    .sort((a,b)=>a.no.localeCompare(b.no));
  const myTraits = new Set(traitsOf(c));
  const traitSama = myTraits.size ? DB
    .filter(d=>d.no!==c.no && d.nm!==c.nm && cardVisible(d))
    .map(d=>({d, skor: traitsOf(d).filter(x=>myTraits.has(x)).length}))
    .filter(x=>x.skor>0)
    .sort((a,b)=>b.skor-a.skor || a.d.no.localeCompare(b.d.no))
    .map(x=>x.d) : [];
  return [...namaSama, ...traitSama].slice(0, limit);
}
function relatedHTML(c){
  const rel = relatedCards(c);
  if(!rel.length) return '';
  return `<div class="lb-related">
    <div class="t">${t('lbRelated')}</div>
    <div class="row">${rel.map(d=>`
      <button class="rc" data-zoom="${d.no}" title="${cardName(d)}">
        <img src="${artThumb(d.no)}" alt="" data-ext="0" loading="lazy" decoding="async"
          onerror="dvImgFallback(this,'${d.no}')">
        <span>${cardName(d)}</span>
      </button>`).join('')}</div>
  </div>`;
}
function openLightbox(no){
  const c = DB.find(d=>d.no===no); if(!c) return;
  lbNo = no;
  const q = state.deck[no]||0;
  const aktif = artOf(no);
  const li = cardLangInfo(c);
  $('#lbInner').innerHTML = `
    <div>
      <img class="lb-img" alt="${cardName(c)}" data-ext="0" decoding="async" src="${artFile(c.no)}"
        onerror="lbImgFallback(this,'${c.no}')">
      <div class="lb-ph" style="--lbc:${CMAP[c.c]};display:none">
        <div class="g-lv">${c.l}</div>
        <div class="g-nm">${cardName(c)}</div>
        <div class="g-bt">${c.no} · R-${c.r} / ${c.p}</div>
      </div>
    </div>
    <div class="lb-info">
      <h3>${cardName(c)}</h3>
      <div class="no">${c.no} · ${c.s} · ${c.ra.map(r=>rarLabel(r,c)).join(' / ')} ${errataBadgeHTML(c)} ${counterBadgeHTML(c)} ${cardLangBadgeHTML(c)}</div>
      <div class="lb-stats">
        <div>${t('levelLbl')} <b>${c.l}</b></div>
        <div>${t('cAttack')} <b>${c.r}</b></div>
        <div>${t('cFight')} <b>${c.p}</b></div>
        <div>${t('cColor')} <b>${t(c.c)}</b></div>
      </div>
      <div style="font-size:12px;color:var(--muted);font-style:italic;margin-bottom:10px">${c.f}</div>
      <div class="lb-eff">${cardEff(c)}</div>
      ${lbLearnHTML(c)}
      ${isFanEn(c) && c.ido ? (li.shown === 'en' ? `<div class="lb-fan-note" style="font-size:11px;color:var(--merah);margin:6px 0 0">${t('langFan2IdoNote')}</div>` : '')
        : isFanEn(c) ? `<div class="lb-fan-note" style="font-size:11px;color:var(--merah);margin:6px 0 0">${t('langFan2Note')}</div>`
        : li.fanId ? `<div class="lb-fan-note" style="font-size:11px;color:var(--merah);margin:6px 0 0">${t('langFanNote')}</div>`
        : (isFanEnOnly(c) && li.shown === 'en') ? `<div class="lb-fan-note" style="font-size:11px;color:var(--merah);margin:6px 0 0">${t('langEnFanNote')}</div>` : ''}
      ${c.np ? `<div class="lb-fan-note" style="font-size:11px;color:var(--merah);margin:4px 0 0">${t('npNote')}</div>` : ''}
      ${setBelumRilis(c.s) ? `<div class="lb-fan-note" style="font-size:11px;color:var(--muted);margin:4px 0 0">${t('preRelNote').replace('{d}', tglRilis(setBelumRilis(c.s)))}</div>` : ''}
      ${relatedHTML(c)}
      ${c.ra.length>1?`
      <div class="lb-var">
        <div class="t">${t('cArtwork')}</div>
        <div class="chips">${c.ra.map(r=>
          `<button data-var="${r}" aria-pressed="${r===aktif}" title="${rarTitle(r,c)}">${rarLabel(r,c)}${r===c.ra[0]?' · '+t('cMain'):''}</button>`).join('')}</div>
        <div class="msg" id="lbVarMsg"></div>
      </div>`:''}
      <div id="lbTny"></div>
      <button class="lb-add" id="lbAdd">${t('cAddDeck')}${q?` (${t('cNow')} ×${q})`:''}</button>
    </div>`;
  $('#lightbox').hidden = false;
  $('#lightbox').scrollTop = 0;   /* v7.04 — mulai dari atas setiap buka / pindah kartu */
  document.body.style.overflow = 'hidden';
  if(typeof fillLbTny === 'function') fillLbTny(no);   // v6.96 — statistik turnamen kartu ini
}
function lbImgFallback(img,no){
  const exts=['jpg','png','webp'];
  if(!img.dataset.dirFallback){
    img.dataset.dirFallback = '1';
    const alt = altArtFile(no);
    if(alt){ img.dataset.ext = '0'; img.src = alt; return; }
  }
  let i=parseInt(img.dataset.ext)+1;
  if(i<exts.length){ img.dataset.ext=i; img.src=`${artDir(DB.find(d=>d.no===no))}${no}.${exts[i]}`; }
  else { img.onerror=null; img.classList.add('failed');
         const ph=img.nextElementSibling; if(ph) ph.style.display='flex'; }
}
/* Coba muat berkas varian dulu. Kalau berkasnya belum ada, pilihan tidak
   diterapkan dan tombolnya ditandai — supaya gambar rusak tidak menyebar
   ke tampilan deck maupun hasil unduhan. */
function pilihVarian(no, rar, tombol){
  const c = DB.find(d=>d.no===no); if(!c) return;
  const msg = $('#lbVarMsg');
  const berkas = artFile(no, rar);
  if(msg) msg.textContent = t('cChecking');
  const probe = new Image();
  probe.onload = ()=>{
    store.art = store.art || {};
    if(rar === c.ra[0]) delete store.art[no]; else store.art[no] = rar;
    persist();
    const img = $('#lbInner').querySelector('.lb-img');
    if(img){ img.dataset.ext = '0'; img.style.display = 'block'; img.src = berkas; }
    const ph = $('#lbInner').querySelector('.lb-ph'); if(ph) ph.style.display = 'none';
    $('#lbInner').querySelectorAll('[data-var]').forEach(b=>
      b.setAttribute('aria-pressed', String(b.dataset.var === rar)));
    if(msg) msg.textContent = rar === c.ra[0]
      ? t('cUseMain')
      : `${t('artVersion')} ${rarLabel(rar,c)} ${t('artUsed')}`;
    renderCards();
  };
  probe.onerror = ()=>{
    if(tombol) tombol.classList.add('na');
    if(msg) msg.textContent = `${t('artVersion')} ${rarLabel(rar,c)} ${t('artMissing')} (${berkas.split('/').pop()}).`;
  };
  probe.src = berkas;
}

/* v8.08 — kata kunci bab 305 di kartu ini → Glossary Start Here (#learn/glossary/<id>), plus cara membaca kartu */
function lbLearnHTML(c){
  try{
    if(!window.MHRLearn || !window.MHRLearn.cardKeywords) return '';
    const ci = typeof counterInfo === 'function' ? counterInfo(c) : null;
    const kw = window.MHRLearn.cardKeywords(c.e_en || '', ci && ci.type);
    return `<div class="lb-learn">${kw.length ? `<span>Keywords:</span> ${kw.map(k=>`<a href="#learn/glossary/${k.id}">${k.t}</a>`).join(' · ')} · ` : ''}<a href="#learn/deck-and-cards">How to read a card</a></div>`;
  }catch(e){ return ''; }
}
function closeLightbox(){
  $('#lightbox').hidden = true; lbNo = null; lbRp = null;
  // layar "Lihat deck" bisa saja masih terbuka di belakang popup
  const adaOverlay = ($('#deckView') && !$('#deckView').hidden) ||
                     ($('#simView')  && !$('#simView').hidden) ||
                     ($('#mxModal')  && !$('#mxModal').hidden);   // v6.96 — modal bandingkan/kartu kurang
  document.body.style.overflow = adaOverlay ? 'hidden' : '';
}
$('#lbClose').addEventListener('click', closeLightbox);
$('#lightbox').addEventListener('click', e=>{
  if(e.target.closest('.lb-learn a')){ closeLightbox(); return; }   /* v8.08 — tautan Start Here: tutup popup, hash berpindah seperti biasa */
  const rz = e.target.closest('.lb-related [data-zoom]');
  if(rz){ openLightbox(rz.dataset.zoom); return; }
  const rv = e.target.closest('[data-rpvar]');              /* v6.86 — varian Rush Point */
  if(rv && lbRp){ openRpLightbox(lbRp, rv.dataset.rpvar); return; }
  const bv = e.target.closest('[data-var]');
  if(bv){
    if(bv.classList.contains('na')) return;
    pilihVarian(lbNo, bv.dataset.var, bv);
    return;
  }
  if(e.target.id === 'lightbox') closeLightbox();          // klik latar untuk menutup
  if(e.target.id === 'lbAdd' && lbNo){
    addCard(lbNo);
    const q = state.deck[lbNo]||0;
    e.target.textContent = q ? `${t('cAddDeck')} (${t('cNow')} ×${q})` : t('cAddDeck');
  }
});
/* navigasi ◀ ▶ di popup kartu: pindah ke kartu tetangga dalam daftar yang
   SEDANG tampil (menghormati filter aktif), muter balik di ujung daftar. */
function lbNeighbor(arah){
  if(lbRp){                                     /* v6.86 — popup Rush Point */
    const ra = rpFiltered();
    const ix = ra.findIndex(r=>r.no===lbRp);
    if(ix !== -1 && ra.length) openRpLightbox(ra[(ix + arah + ra.length) % ra.length].no);
    return;
  }
  if(!lbNo) return;
  const arr = filtered();
  if(!arr.length) return;
  const idx = arr.findIndex(c=>c.no===lbNo);
  if(idx===-1) return;
  const tuju = (idx + arah + arr.length) % arr.length;
  openLightbox(arr[tuju].no);
}
$('#lbPrev').addEventListener('click', e=>{ e.stopPropagation(); lbNeighbor(-1); });
$('#lbNext').addEventListener('click', e=>{ e.stopPropagation(); lbNeighbor(1); });
document.addEventListener('keydown', e=>{
  if(e.key === 'Escape'){
    if(!$('#lightbox').hidden) closeLightbox();
    else if(!$('#proxyView').hidden) closeProxy();
    else if(!$('#simView').hidden){ $('#simView').hidden = true; document.body.style.overflow=''; }
    else if(!$('#deckView').hidden){ $('#deckView').hidden = true; dvDeck=null; dvNama=''; document.body.style.overflow=''; }
  }
  else if(!$('#lightbox').hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')){
    lbNeighbor(e.key === 'ArrowLeft' ? -1 : 1);
  }
});

/* --- tampilan deck untuk dibagikan --- */
/* Deck yang sedang DITAMPILKAN di layar "Lihat deck".
   Sengaja dipisah dari state.deck (deck yang sedang disusun) supaya
   pratinjau deck komunitas atau deck dari link TIDAK menimpa deck pengguna. */
let dvDeck = null, dvNama = '';

function openDeckView(deckLain, judulLain){
  // Pengaman: hanya terima objek data deck biasa. Kalau fungsi ini terpasang
  // langsung sebagai penangan klik, argumen pertama berisi objek Event —
  // itu harus diabaikan, bukan dianggap deck kosong.
  const sah = deckLain && typeof deckLain === 'object' &&
              !(typeof Event !== 'undefined' && deckLain instanceof Event) &&
              Object.getPrototypeOf(deckLain) === Object.prototype;
  const sumber = sah ? deckLain : state.deck;
  dvDeck = sumber;
  dvNama = (sah && judulLain) ? judulLain : store.active;
  const entries = Object.entries(sumber).map(([no,q])=>({c:DB.find(d=>d.no===no),q}))
    .filter(x=>x.c);
  if(!entries.length){ alert(t('mDeckEmpty')); return; }
  entries.sort((a,b)=>CORDER[a.c.c]-CORDER[b.c.c] || a.c.l-b.c.l || a.c.no.localeCompare(b.c.no));
  const col=zeroCol();
  entries.forEach(({c,q})=>col[c.c]+=q);
  const totalTampil = entries.reduce((a,x)=>a+x.q,0);
  $('#dvTitle').textContent = dvNama;
  $('#dvMeta').textContent = `${totalTampil} ${t('cards')} · ` +
    Object.entries(col).filter(([,n])=>n>0).map(([c,n])=>`${t(c)} ${n}`).join(' · ');
  $('#dvGrid').innerHTML = entries.map(({c,q})=>{
    const ph = `<div class="dv-ph" style="--dvc:${CMAP[c.c]}">
        <div class="dv-lv">${c.l}</div>
        <div class="dv-nm">${cardName(c)}</div>
        <div class="dv-bt">${c.no} · R-${c.r} / ${c.p}</div>
      </div>`;
    const img = `<img src="${artFile(c.no)}" alt="" data-ext="0" decoding="async" style="opacity:0"
           onerror="dvImgFallback(this,'${c.no}')"
           onload="this.style.opacity='1'">`;
    return `<div class="dv-card" data-zoom="${c.no}">${img}${ph}<div class="dv-qty">${q}</div></div>`;
  }).join('');
  $('#deckView').hidden = false;
  document.body.style.overflow = 'hidden';
}
/* Cadangan gambar di layar "Lihat deck": varian pilihan → versi utama bahasa
   aktif → versi Indonesia → png/webp. Fungsi ini sempat hilang saat refactor,
   sehingga setiap gambar yang gagal dimuat memicu error di Console dan rantai
   cadangannya tidak pernah jalan. */
function dvImgFallback(img,no){
  const rantai = pxRantaiGambar(no);
  const i = (parseInt(img.dataset.ext)||0) + 1;
  if(i < rantai.length){ img.dataset.ext = i; img.src = rantai[i]; return; }
  img.onerror = null;                 // placeholder berwarna tetap tampil
}
$('#btnDeckView').addEventListener('click', ()=>openDeckView());
$('#dvGrid').addEventListener('click', e=>{
  const z = e.target.closest('[data-zoom]');
  if(z) openLightbox(z.dataset.zoom);
});

$('#btnDvClose').addEventListener('click', ()=>{
  $('#deckView').hidden = true;
  dvDeck = null; dvNama = '';
  document.body.style.overflow = '';
});

/* --- ekspor HD: menggambar langsung ke canvas pada resolusi asli gambar --- */
function loadImg(src){
  return new Promise(res=>{
    const im = new Image();
    im.onload = ()=>res(im);
    im.onerror = ()=>res(null);
    im.src = src;
  });
}
async function loadCardImgAny(no){
  const dasar = artFile(no).replace(/\.jpg$/,'');       // sudah termasuk varian pilihan
  for(const ext of ['jpg','png','webp']){
    const im = await loadImg(`${dasar}.${ext}`);
    if(im) return im;
  }
  // kalau berkas varian tidak ada, pakai versi utama
  for(const ext of ['jpg','png','webp']){
    const im = await loadImg(`images/${no}.${ext}`);
    if(im) return im;
  }
  return null;
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
}

// (HEXC didefinisikan sekali dekat COLORS di atas, lihat HEXC_ALL.)

$('#btnDvHd').addEventListener('click', async ()=>{
  window.MHRUsage && window.MHRUsage.mark('bld_export');   // v7.25
  const btn = $('#btnDvHd');
  const sumber = dvDeck || state.deck;
  const entries = Object.entries(sumber).map(([no,q])=>({c:DB.find(d=>d.no===no),q}))
    .filter(x=>x.c);
  if(!entries.length){ alert(t('mDeckEmpty')); return; }
  entries.sort((a,b)=>CORDER[a.c.c]-CORDER[b.c.c] || a.c.l-b.c.l || a.c.no.localeCompare(b.c.no));
  btn.disabled = true; btn.textContent = t('hdLoading');

  // muat semua gambar pada resolusi asli
  const imgs = {};
  for(let i=0;i<entries.length;i++){
    const no = entries[i].c.no;
    if(!(no in imgs)) imgs[no] = await loadCardImgAny(no);
    btn.textContent = `${t('hdLoading')} ${i+1}/${entries.length}`;
  }

  // ukuran kartu = resolusi gambar terbesar yang ditemukan, dikali skala pilihan
  let NW = 450, NH = 620;
  for(const no in imgs){
    if(imgs[no]){ NW = Math.max(NW, imgs[no].naturalWidth);
                  NH = Math.round(NW * imgs[no].naturalHeight / imgs[no].naturalWidth); break; }
  }
  // batas aman area kanvas: Safari iOS jauh lebih ketat daripada desktop
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
                (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const BUDGET = isIOS ? 16.0e6 : 40.0e6;

  const nCard = entries.length;
  const colsFor = nCard <= 4 ? nCard : (nCard <= 9 ? 3 : (nCard <= 24 ? 5 : 6));
  const rowsFor = Math.ceil(nCard/colsFor);
  // luas kanvas pada skala 1 (termasuk padding, header, footer)
  const areaAt1 = (()=>{
    const g=Math.round(NW*0.05), p=Math.round(NW*0.09), hd=Math.round(NW*0.44), ft=Math.round(NW*0.20);
    return (p*2 + colsFor*NW + (colsFor-1)*g) * (p + hd + rowsFor*NH + (rowsFor-1)*g + ft);
  })();
  const maxScale = Math.sqrt(BUDGET/areaAt1);

  const pick = $('#hdScale').value;
  let SC, clamped = false;
  if(pick === 'auto'){
    SC = [3,2,1.5,1].find(v=>v <= maxScale) || Math.max(0.5, Math.floor(maxScale*20)/20);
  } else {
    SC = parseFloat(pick) || 1;
    if(SC > maxScale){ SC = Math.max(0.5, Math.floor(maxScale*20)/20); clamped = true; }
  }
  let CW = Math.round(NW * SC), CH = Math.round(NH * SC);

  const n = entries.length;
  const cols = n <= 4 ? n : (n <= 9 ? 3 : (n <= 24 ? 5 : 6));
  const rows = Math.ceil(n/cols);
  const GAP = Math.round(CW*0.05), PAD = Math.round(CW*0.09);
  const HEAD = Math.round(CW*0.44), FOOT = Math.round(CW*0.20);

  const W = PAD*2 + cols*CW + (cols-1)*GAP;
  const H = PAD + HEAD + rows*CH + (rows-1)*GAP + FOOT;

  if(clamped){
    alert(`${t('hdClamped')} (${SC}×)` + (isIOS ? ' ' + t('hdClampIOS') : '') +
          `\n\n${t('hdClampTip')}`);
  }

  btn.textContent = t('hdBuilding');
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingQuality = 'high';

  // latar
  ctx.fillStyle = '#12161B'; ctx.fillRect(0,0,W,H);

  // judul
  const col = zeroCol();
  entries.forEach(({c,q})=>col[c.c]+=q);
  const totalHD = entries.reduce((a,x)=>a+x.q,0);
  const meta = `${totalHD} ${t('cards')}  ·  ` +
    Object.entries(col).filter(([,v])=>v>0).map(([k,v])=>`${t(k)} ${v}`).join('  ·  ');

  ctx.fillStyle = '#EDE7DA';
  ctx.font = `900 ${Math.round(CW*0.20)}px Arial, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.fillText((dvNama || store.active).toUpperCase(), PAD, PAD*0.7);
  ctx.fillStyle = '#8B96A5';
  ctx.font = `${Math.round(CW*0.075)}px "Courier New", monospace`;
  ctx.fillText(meta, PAD, PAD*0.7 + Math.round(CW*0.24));

  // kartu
  for(let i=0;i<n;i++){
    const {c,q} = entries[i];
    const cx = i % cols, cy = Math.floor(i/cols);
    const x = PAD + cx*(CW+GAP), y = PAD + HEAD + cy*(CH+GAP);
    const im = imgs[c.no];

    if(im){
      ctx.save(); roundRect(ctx,x,y,CW,CH,CW*0.045); ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, x, y, CW, CH);
      ctx.restore();
    } else {
      // placeholder teks bila gambar tidak ada
      ctx.save();
      roundRect(ctx,x,y,CW,CH,CW*0.045);
      ctx.fillStyle = '#1B222A'; ctx.fill();
      ctx.lineWidth = CW*0.016; ctx.strokeStyle = HEXC[c.c]; ctx.stroke();
      ctx.clip();
      ctx.fillStyle = HEXC[c.c];
      ctx.beginPath(); ctx.arc(x+CW*0.15, y+CW*0.15, CW*0.085, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.font = `900 ${Math.round(CW*0.10)}px Arial, sans-serif`;
      ctx.fillText(String(c.l), x+CW*0.15, y+CW*0.155);
      ctx.textAlign='left'; ctx.textBaseline='top';
      ctx.fillStyle = '#EDE7DA'; ctx.font = `bold ${Math.round(CW*0.062)}px Arial, sans-serif`;
      const words = cardName(c).split(' '); let line='', ly = y+CW*0.30;
      for(const w of words){
        const t = line ? line+' '+w : w;
        if(ctx.measureText(t).width > CW*0.82){ ctx.fillText(line, x+CW*0.09, ly); ly += CW*0.075; line = w; }
        else line = t;
      }
      ctx.fillText(line, x+CW*0.09, ly);
      ctx.fillStyle = '#8B96A5'; ctx.font = `${Math.round(CW*0.05)}px "Courier New", monospace`;
      ctx.fillText(`${c.no} · R-${c.r} / ${c.p}`, x+CW*0.09, y+CH-CW*0.13);
      ctx.restore();
    }

    // badge jumlah
    const bs = CW*0.20, bx = x+CW-bs*0.62, by = y+CH-bs*0.62;
    ctx.save();
    roundRect(ctx, bx, by, bs, bs, bs*0.28);
    ctx.fillStyle = '#101418'; ctx.fill();
    roundRect(ctx, bx+bs*0.09, by+bs*0.09, bs*0.82, bs*0.82, bs*0.22);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = '#101418'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(bs*0.52)}px Arial, sans-serif`;
    ctx.fillText(String(q), bx+bs*0.5, by+bs*0.52);
    ctx.restore();
  }

  // footer
  ctx.fillStyle = '#8B96A5'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.font = `${Math.round(CW*0.058)}px "Courier New", monospace`;
  ctx.fillText(`${t('tblMade')}  ·  TikTok @deteprtm`, W-PAD, H-PAD*0.55);

  // simpan sebagai JPEG mutu tinggi (ukuran file jauh lebih kecil, ketajaman setara)
  const nama = ((dvNama || store.active).replace(/[^\w\- ]+/g,'').trim() || 'deck');
  cv.toBlob(b=>{
    if(!b){ alert(t('hdFail')); btn.disabled=false; btn.textContent='⬇ Download HD'; return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = `${nama}-HD.jpg`;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
    btn.disabled = false;
    btn.textContent = `✓ ${cv.width}×${cv.height} · ${(b.size/1024/1024).toFixed(1)} MB`;
    setTimeout(()=>btn.textContent = '⬇ Download HD', 4000);
  }, 'image/jpeg', 0.97);
});

/* v7.80 — html2canvas dimuat hanya saat dibutuhkan (pola sama dengan pxEnsureJsPDF) */
function ensureHtml2canvas(){
  if(typeof window.html2canvas === 'function') return Promise.resolve(true);
  if(ensureHtml2canvas.p) return ensureHtml2canvas.p;
  ensureHtml2canvas.p = new Promise(res=>{
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s.onload  = ()=>res(typeof window.html2canvas === 'function');
    s.onerror = ()=>{ ensureHtml2canvas.p = null; res(false); };
    document.head.appendChild(s);
  });
  return ensureHtml2canvas.p;
}
$('#btnDvPng').addEventListener('click', async ()=>{
  window.MHRUsage && window.MHRUsage.mark('bld_export');   // v7.25
  $('#btnDvPng').textContent = 'Processing…';
  if(!(await ensureHtml2canvas())){
    $('#btnDvPng').textContent = '⬇ Download PNG';
    alert(t('mNoImgLib')); return;
  }
  try{
    const cv = await html2canvas($('#dviewSheet'), {backgroundColor:'#12161B', scale:2, useCORS:true});
    const a = document.createElement('a');
    a.download = ((dvNama || store.active).replace(/[^\w\- ]+/g,'').trim()||'deck') + '.png';
    a.href = cv.toDataURL('image/png');
    a.click();
  }catch(e){ alert(t('mPngFail')); }
  $('#btnDvPng').textContent = '⬇ Download PNG';
});





/* ==================== DUKUNGAN SUKARELA ====================
   Metode & nomor pembayaran diatur di data.js (window.DUKUNG.metode) —
   berkas yang Anda kelola sendiri — supaya pembaruan index.html tidak
   pernah menimpanya. Kalau window.DUKUNG kosong atau `metode` tidak diisi,
   tombol & halaman Dukung tidak ditampilkan sama sekali.

   Sejak v6.30, tombol header/footer bukan lagi link eksternal (dulu ke
   Saweria) — keduanya sudah berupa <a href="#dukung"> statis di HTML yang
   membuka halaman "Dukung Kami" di dalam app sendiri (lihat #dukungPage
   & renderDukungPage()), jadi fungsi ini murni menampakkan/menyembunyikan
   ruang yang sudah dipesan dan menyesuaikan teksnya ke bahasa aktif — tidak
   ada lagi href yang perlu diisi lewat JS.

   Contoh isi di data.js:
     window.DUKUNG = { nama:'...', metode:[{jenis:'gopay',label:'GoPay',nomor:'...'}], emailSaran:'...' };
*/
/* v6.17 — fix CLS: #btnDukung TIDAK lagi dipakai atribut `hidden` (ruang 0px)
   untuk kasus "dikonfigurasi" (kasus normal/hampir selalu terjadi). HTML awalnya
   sudah menaruh tombol ini dengan teks "☕ Dukung" dan visibility:hidden — artinya
   ruangnya sudah dipesan sejak render pertama. Di sini kita cuma menampakkannya
   (visibility:visible) dan mengoreksi teksnya kalau perlu, jadi tombol bahasa
   & link TikTok di sebelahnya TIDAK ikut bergeser saat JS ini jalan. Jalur
   "tidak dikonfigurasi" (jarang, cuma saat pemilik sengaja mematikan di data.js)
   tetap pakai `hidden` biasa — kasus itu tidak butuh presisi CLS yang sama. */
function renderDukung(){
  const cfg = (typeof window !== 'undefined' && window.DUKUNG) || null;
  const sah = cfg && Array.isArray(cfg.metode) && cfg.metode.length > 0;
  const tombol = $('#btnDukung'), kaki = $('#footDukung');
  if(!sah){
    if(tombol){ tombol.hidden = true; tombol.style.visibility = ''; }
    if(kaki){ kaki.hidden = true; kaki.style.visibility = ''; }
    return;
  }
  if(tombol){
    tombol.hidden = false;
    tombol.style.visibility = 'visible';
    tombol.textContent = `☕ ${t('support')}`;
    tombol.title = t('support');
  }
  if(kaki){
    // Kalimat bisa diatur dari data.js (cfg.teks). Boleh berupa teks biasa,
    // atau objek {id, en} agar mengikuti bahasa aktif. Kalau tidak diisi,
    // dipakai kalimat bawaan dari kamus. Kalimat yang sama juga dipakai
    // sebagai subjudul halaman Dukung sendiri, lihat renderDukungPage().
    let kalimat = t('supportNote');
    if(cfg.teks){
      if(typeof cfg.teks === 'string') kalimat = cfg.teks;
      else if(typeof cfg.teks === 'object')
        kalimat = cfg.teks.en || cfg.teks.id || kalimat;
    }
    kaki.hidden = false;
    kaki.style.visibility = 'visible';
    kaki.innerHTML = `${kalimat} ` +
      `<a class="foot-dukung" href="#dukung">☕ ${t('support')}</a>`;
  }
}

/* ==================== HALAMAN DUKUNG KAMI ====================
   Halaman internal (bukan redirect eksternal) yang menampilkan tiap metode
   di window.DUKUNG.metode sebagai kartu dengan tombol salin nomor, plus CTA
   email untuk saran/komentar (window.DUKUNG.emailSaran). Ikon per metode
   dipetakan lewat DUKUNG_ICON di bawah — jenis yang tidak dikenal otomatis
   jatuh ke ikon generik 💳, jadi menambah metode baru di data.js (mis. OVO,
   DANA) tidak butuh perubahan di sini. */
const DUKUNG_ICON = { gopay:'📱', ovo:'📱', dana:'📱', shopeepay:'🛍️',
  mandiri:'🏦', bca:'🏦', bni:'🏦', bri:'🏦', kofi:'☕', saweria:'🧡' };
function mailtoDukung(cfg){
  const email = (cfg && cfg.emailSaran) || '';
  if(!email) return '';
  const subjek = encodeURIComponent(t('dkCtaSubjek'));
  const badan = encodeURIComponent(t('dkCtaBadan'));
  return `mailto:${email}?subject=${subjek}&body=${badan}`;
}
function renderDukungPage(){
  const wrap = $('#dukungWrap');
  if(!wrap) return;
  const cfg = (typeof window !== 'undefined' && window.DUKUNG) || null;
  const metode = (cfg && Array.isArray(cfg.metode)) ? cfg.metode : [];
  if(!metode.length){
    wrap.innerHTML = `<h2 class="dk-title">${t('dkTitle')}</h2><p class="dk-lead">${t('dkKosong')}</p>`;
    return;
  }
  let kalimat = t('supportNote');
  if(cfg.teks){
    if(typeof cfg.teks === 'string') kalimat = cfg.teks;
    else if(typeof cfg.teks === 'object')
      kalimat = cfg.teks.en || cfg.teks.id || kalimat;
  }
  const nama = cfg.nama ? escHtml(cfg.nama) : '';
  const linkMail = mailtoDukung(cfg);
  wrap.innerHTML = `
    <h2 class="dk-title">${t('dkTitle')}</h2>
    <p class="dk-lead">${kalimat}</p>
    ${nama ? `<p class="dk-nama">${t('dkAtasNama')} <b>${nama}</b></p>` : ''}
    <div class="dk-list">
      ${metode.map((m,i)=>`
        <div class="dk-item">
          <div class="dk-icon">${DUKUNG_ICON[m.jenis] || '💳'}</div>
          <div class="dk-info">
            <span class="dklb">${escHtml(m.label || m.jenis || '')}</span>
            ${m.url ? '' : `<span class="no">${escHtml(m.nomor || '')}</span>`}
          </div>
          ${m.url
            ? `<a class="dk-copy dk-link" href="${escHtml(m.url)}" target="_blank" rel="noopener">${t('dkOpenBtn')}</a>`
            : `<button class="dk-copy" type="button" data-idx="${i}">${t('dkCopyBtn')}</button>`}
        </div>`).join('')}
    </div>
    ${linkMail ? `<div class="dk-cta"><a href="${linkMail}">✉ ${t('dkCta')}</a></div>` : ''}`;
  wrap.querySelectorAll('.dk-copy:not(.dk-link)').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const m = metode[btn.dataset.idx];
      const teks = m && m.nomor;
      if(!teks) return;
      navigator.clipboard.writeText(teks)
        .then(()=>{ btn.textContent = t('copied'); })
        .catch(()=>{ try{ document.execCommand('copy'); btn.textContent = t('copied'); }catch(e){} });
      setTimeout(()=>btn.textContent = t('dkCopyBtn'), 1800);
    });
  });
}

function tanggalRingkas(iso){
  const d = new Date(iso);
  if(isNaN(d)) return '-';
  const bulanID = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const b = bulanID[d.getMonth()];
  const jam = String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
  return `${d.getDate()} ${b} ${d.getFullYear()}, ${jam}`;
}
/* v6.47 — format tanggal-bulan-tahun numerik dua digit ("18-09-2026"),
   dipakai buat tanggal publish deck di galeri "Dari Pengguna" (permintaan
   pemilik). Sengaja fungsi TERPISAH dari tanggalRingkas() di atas (format
   "18 Sep 2026, 14.05") — beda kebutuhan: ini buat badge kecil yang cuma
   perlu tanggalnya saja, bukan jam. */
function tanggalDMY(iso){
  const d = new Date(iso);
  if(isNaN(d)) return '-';
  const dd = String(d.getDate()).padStart(2,'0');
  const mm = String(d.getMonth()+1).padStart(2,'0');
  return `${dd}-${mm}-${d.getFullYear()}`;
}

/* ==================== BAGIKAN DECK SEBAGAI LINK ==================== */
/* Format: #d=1.<nama-base64url>.<kode kartu>
   Kode kartu: 1 huruf seri + 3 digit nomor + jumlah (basis36, 1 karakter).
   Angka "1" di depan adalah versi format — jangan diubah artinya; kalau nanti
   formatnya berganti, naikkan jadi 2 dan tetap dukung pembacaan versi 1. */
/* v7.02 — + SD05 'J', SD06 'K', PB02 'L'. 24 Nov 2026: + BP02 'M', CB01 'N'. v8.26: + TB02 'O', TB03 'P'. v8.39: + EB02 'Q', PB03 'R'. Huruf lama JANGAN diubah (link deck lama). */
const SER2L = {BP01:'A', PB01:'B', EB01:'C', TB01:'D', SD01:'E', SD02:'F', SD03:'G', SD04:'H', SP01:'I', SD05:'J', SD06:'K', PB02:'L', BP02:'M', CB01:'N', TB02:'O', TB03:'P', EB02:'Q', PB03:'R'};
const L2SER = Object.fromEntries(Object.entries(SER2L).map(([k,v])=>[v,k]));

function b64urlEncode(str){
  return btoa(unescape(encodeURIComponent(str)))
    .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function b64urlDecode(str){
  str = str.replace(/-/g,'+').replace(/_/g,'/');
  while(str.length % 4) str += '=';
  try { return decodeURIComponent(escape(atob(str))); } catch(e){ return ''; }
}

/* v7.58 — versi kartu (rarity/artwork) ikut tersimpan di kode deck (permintaan pemain lewat pemilik, 24 Nov 2026):
   segmen ke-4 opsional, mis. "1.<nama>.<kartu>.I027MR-I021HR_616" (huruf seri + 3 digit + kode rarity dari `ra`).
   Pembaca lama (versi situs/Battle Sim sebelumnya, impor teks) mengabaikan segmen ini, jadi kode lama & baru saling terbaca.
   Versi utama (ra[0]) tidak ditulis. encodeDeck(deck, nama) TANPA argumen ke-3 = tanpa segmen versi (dipakai pembanding
   isi deck di sinkron akun); deckCodeOf(nama, deck) = kode lengkap dengan versi kartu deck itu. */
function artSegment(deck, art){
  const parts = [];
  Object.keys(art || {}).sort().forEach(no=>{
    const c = DB.find(d=>d.no===no), r = art[no], m = no.match(/^([A-Z0-9]+)-(\d{3})$/), L = m && SER2L[m[1]];
    if(L && c && deck[no] > 0 && c.ra.indexOf(r) > 0) parts.push(L + m[2] + r);
  });
  return parts.join('-');
}
function parseArtSegment(seg, deck){
  const out = {};
  String(seg || '').split('-').forEach(e=>{
    const m = /^([A-Z])(\d{3})([A-Z]{1,4}(?:_[A-Z0-9]+)?)$/.exec(e); if(!m) return;
    const ser = L2SER[m[1]], no = ser ? `${ser}-${m[2]}` : null, c = no && DB.find(d=>d.no===no);
    if(c && deck[no] > 0 && c.ra.indexOf(m[3]) > 0) out[no] = m[3];
  });
  return out;
}
/* Versi efektif kartu `no` di deck `nama`: pilihan deck itu, lalu pilihan umum (store.art), lalu versi utama. */
function deckRar(nama, no){
  const c = DB.find(d=>d.no===no); if(!c) return null;
  const own = ((store.deckArt||{})[nama]||{})[no];
  if(own && c.ra.includes(own)) return own;
  const g = (store.art||{})[no];
  return (g && c.ra.includes(g)) ? g : c.ra[0];
}
function deckArtMap(nama, deck){
  const out = {};
  Object.keys(deck || {}).forEach(no=>{ const c = DB.find(d=>d.no===no), r = deckRar(nama, no); if(c && r && r !== c.ra[0]) out[no] = r; });
  return out;
}
function deckCodeOf(nama, deck){ deck = deck || store.decks[nama] || {}; return encodeDeck(deck, nama, deckArtMap(nama, deck)); }
/* Versi dari kode deck yang dibuka/diunduh → disimpan eksplisit untuk SEMUA kartu deck itu (yang tidak disebut = versi utama). */
function adoptDeckArt(nama, deck, art){
  store.deckArt = store.deckArt || {};
  const m = {};
  Object.keys(deck || {}).forEach(no=>{ const c = DB.find(d=>d.no===no); if(c) m[no] = (art && art[no]) || c.ra[0]; });
  store.deckArt[nama] = m;
}
function encodeDeck(deck, nama, art){
  const parts = [];
  for(const [no,q] of Object.entries(deck)){
    const m = no.match(/^([A-Z0-9]+)-(\d{3})$/);
    if(!m) continue;
    const L = SER2L[m[1]];
    if(!L) continue;
    parts.push(L + m[2] + Math.min(q,35).toString(36));
  }
  const a = art ? artSegment(deck, art) : '';
  return `1.${b64urlEncode(nama||'Deck')}.${parts.join('')}${a ? '.' + a : ''}`;
}

function decodeDeck(code){
  const seg = code.split('.');
  if(seg[0] !== '1') return null;                    // versi tak dikenal
  const nama = b64urlDecode(seg[1]||'') || 'Shared deck';
  const body = seg[2] || '';
  const deck = {}; let unknown = 0;
  for(let i=0; i+5<=body.length; i+=5){
    const L = body[i], num = body.slice(i+1,i+4), q = parseInt(body[i+4],36);
    const ser = L2SER[L];
    const no = ser ? `${ser}-${num}` : null;
    if(no && DB.some(c=>c.no===no) && q>0) deck[no] = q;
    else unknown++;
  }
  return {nama, deck, unknown, art: parseArtSegment(seg[3], deck)};
}

/* ==================== IMPOR DECK DARI TEKS ====================
   Menerima tempelan bebas: hasil "Salin tabel", link/kode deck yang
   dibagikan (lewat decodeDeck di atas), atau sekadar daftar kode kartu yang
   diketik manual (mis. "3x BP01-004", "BP01-004 x3", atau daftar polos).
   Sengaja TIDAK mengandalkan format kolom tabelDeck() apa adanya — teks yang
   sudah lewat aplikasi chat (WhatsApp dst.) sering kehilangan spasi ganda,
   jadi parsing bebasnya mencari pola kode kartu + angka jumlah di sekitarnya
   di mana pun posisinya, bukan mem-parse kolom per posisi karakter. */
function cariKodeDeckDibagikan(teks){
  const mHash = teks.match(/#d=([^\s&"'<>]+)/);
  if(mHash) return decodeURIComponent(mHash[1]);
  const mBare = teks.match(/\b1\.[A-Za-z0-9_-]{2,}\.[A-Za-z0-9]{4,}(?:\.[A-Za-z0-9_-]+)?/);   // v7.58 + segmen versi
  if(mBare) return mBare[0];
  return null;
}
function parseDeckText(teks){
  const kodeLink = cariKodeDeckDibagikan(teks);
  if(kodeLink){
    const res = decodeDeck(kodeLink);
    if(res && Object.keys(res.deck).length){
      return {deck: res.deck, nama: res.nama, dikenali: Object.values(res.deck).reduce((a,b)=>a+b,0),
        takDikenal: res.unknown, lewatLink: true};
    }
  }
  const deck = {}; let takDikenal = 0;
  const noRe = /\b([A-Z]{2}\d{2}-\d{3})\b/gi;
  let m;
  while((m = noRe.exec(teks))){
    const no = m[1].toUpperCase();
    if(!DB.some(d=>d.no===no)){ takDikenal++; continue; }
    const sebelum = teks.slice(Math.max(0, m.index-12), m.index);
    const sesudah = teks.slice(noRe.lastIndex, noRe.lastIndex+8);
    const mSebelum = sebelum.match(/(\d{1,2})\s*[x×]\s*$/i);
    const mSesudah = !mSebelum && sesudah.match(/^\s*[x×]\s*(\d{1,2})/i);
    if(mSebelum) deck[no] = Math.max(1, Math.min(99, parseInt(mSebelum[1],10)));
    else if(mSesudah) deck[no] = Math.max(1, Math.min(99, parseInt(mSesudah[1],10)));
    else deck[no] = Math.min(99, (deck[no]||0) + 1);
  }
  return {deck, nama:null, dikenali: Object.values(deck).reduce((a,b)=>a+b,0), takDikenal, lewatLink:false};
}

function deckShareURL(){
  const base = location.origin + location.pathname;
  return base + '#d=' + deckCodeOf(store.active, state.deck);
}

/* v7.32 — link deck baru https://mhrdecklab.com/d/<kode>[?i=<id>] supaya WhatsApp menampilkan
   nama deck + gambar pratinjau deck (share-preview.js + Cloudflare Worker). Akun login: gambar
   pratinjau diunggah dulu (maks. ±7 detik). Guest: judul & deskripsi deck, gambar umum.
   Kalau Worker belum terpasang, isinya tetap #d=<kode> seperti dulu. Clipboard memakai
   ClipboardItem berisi Promise supaya Safari tetap mengizinkan salin setelah proses async. */
$('#btnLink').addEventListener('click', async ()=>{
  if(!deckCount()){ alert(t('mDeckEmpty')); return; }
  window.MHRUsage && window.MHRUsage.mark('bld_share');   // v7.25
  const btn = $('#btnLink');
  if(btn.dataset.busy) return;
  const SP = window.MHRSharePreview;
  const urlP = SP ? SP.deckUrl({...state.deck}, store.active).catch(()=>deckShareURL()) : Promise.resolve(deckShareURL());
  btn.dataset.busy = '1';
  if(SP && SP.enabled) btn.textContent = '⏳ Preparing link…';
  let url = '';
  try{
    if(SP && SP.enabled && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write){
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': urlP.then(u=>{ url = u; return new Blob([u], {type:'text/plain'}); }) })]);
    } else {
      url = await urlP;
      await navigator.clipboard.writeText(url);
    }
    btn.textContent = t('linkCopied');
  }catch(e){
    url = url || await urlP;
    const box = $('#exportBox');
    box.value = url; box.classList.add('show'); box.select();
    try{ document.execCommand('copy'); btn.textContent = t('linkCopied'); }
    catch(e2){ btn.textContent = t('copyManual'); }
  }
  delete btn.dataset.busy;
  setTimeout(()=>btn.textContent = t('copyLink'), 2200);
});

/* --- baca link yang dibuka --- */
function handleSharedLink(){
  const h = location.hash;
  if(!h.startsWith('#d=')) return;
  const res = decodeDeck(decodeURIComponent(h.slice(3)));
  history.replaceState(null,'',location.pathname);   // bersihkan agar tidak terbaca ulang
  if(!res || !Object.keys(res.deck).length){
    alert(t('mBadLink'));
    return;
  }
  const jml = Object.values(res.deck).reduce((a,b)=>a+b,0);
  const box = document.createElement('div');
  box.className = 'share-note';
  box.innerHTML = `${t('shShared')} <b>${res.nama.replace(/</g,'&lt;')}</b> — ${jml} ${t('cards')}` +
    (res.unknown ? ` <span style="color:var(--merah)">(${res.unknown} ${t('shUnknown')})</span>` : '') +
    `<div class="row">
       <button class="btn2" id="shSave" style="border-color:var(--accent);color:var(--accent);font-weight:700">${t('shSave')}</button>
       <button class="btn2" id="shView">${t('shView')}</button>
       <button class="btn2" id="shNo" style="flex:none;padding:9px 12px">✕</button>
     </div>`;
  setPage('build', true);
  const panel = $('#deckPanel');
  panel.insertBefore(box, panel.querySelector('.deckmgr'));

  const openAs = (simpan)=>{
    let nama = res.nama;
    if(simpan){
      let i = 2; while(store.decks[nama]) nama = `${res.nama} (${i++})`;
      store.decks[store.active] = state.deck;      // amankan deck yang sedang dibuka
      store.decks[nama] = {...res.deck};
      adoptDeckArt(nama, res.deck, res.art);       // v7.58 — versi kartu dari link
      store.active = nama;
      state.deck = store.decks[nama];
      renderDeckSelect(); renderAll();
    } else {
      // pratinjau murni: deck yang sedang disusun tetap utuh
      openDeckView({...res.deck}, res.nama);
    }
    box.remove();
  };
  $('#shSave').addEventListener('click', ()=>openAs(true));
  $('#shView').addEventListener('click', ()=>openAs(false));
  $('#shNo').addEventListener('click', ()=>box.remove());
}

/* --- baca link kartu satuan (dibuat oleh tombol share di tiap kartu) ---
   Format: #c=<NOMOR-KARTU>, mis. #c=SP01-002 — juga dipakai sebagai tujuan
   redirect dari halaman statis per-kartu di cards/<no>.html (lihat
   tools/generate_card_pages.py), yang menyediakan preview og:image/og:title
   khusus per kartu untuk WhatsApp dkk. sebelum melempar balik kemari. */
function handleCardLink(){
  const h = location.hash;
  if(!h.startsWith('#c=')) return;
  const no = decodeURIComponent(h.slice(3)).toUpperCase();
  history.replaceState(null,'',location.pathname);   // bersihkan agar tidak terbaca ulang
  if(!DB.some(d=>d.no===no)){
    /* v6.86 — #c=<nomor Rush Point> membuka halaman Kartu mode Rush Point */
    if(!RP.some(r=>r.no===no)) return;               // nomor tidak dikenal -> diam saja
    state.ctype = 'rp'; syncTypeTog();
    setPage('cards', true);
    openRpLightbox(no);
    return;
  }
  setPage('cards', true);
  openLightbox(no);
}


/* ==================== DATA DARI data.js ====================
   Daftar deck komunitas dan jadwal LGS TIDAK lagi ditulis di berkas ini,
   melainkan di data.js — supaya isinya tidak hilang saat index.html
   diperbarui. Kalau data.js gagal dimuat, aplikasi tetap berjalan dengan
   daftar kosong, bukan error. */
const DECK_KOMUNITAS = (typeof window !== 'undefined' && Array.isArray(window.DECK_KOMUNITAS))
  ? window.DECK_KOMUNITAS : [];
const LGS = (typeof window !== 'undefined' && Array.isArray(window.LGS))
  ? window.LGS : [];
const LGS_UPDATE = (typeof window !== 'undefined' && window.LGS_UPDATE) || '-';

/* Mode admin (lama): aktif hanya bila alamat memuat ?admin=1 — MASIH dipakai
   untuk panel Deck Komunitas (pembuat kode deck komunitas, tab Community
   Deck) apa adanya, TIDAK diubah oleh v6.31. */
const isAdmin = new URLSearchParams(location.search).get('admin') === '1';

/* v6.31 — admin akun (BARU, terpisah dari isAdmin di atas): true kalau
   akun yang sedang login ada di tabel admin_users (Supabase). Diperbarui
   secara async lewat cek isAdmin() di auth.js, dipanggil dari refreshAccountUI()
   setiap kali status login berubah (lihat blok AUTH UI di akhir file).
   Dipakai untuk moderasi galeri komunitas (hapus deck/komentar orang lain).
   TIDAK lagi dipakai untuk panel cetak proxy sejak v6.39, lihat isLoggedIn
   di bawah — permintaan pemilik: fitur cetak proxy dibuka untuk semua akun
   yang sudah login, bukan admin saja lagi. */
let isAccountAdmin = false;

/* v6.39 — status login (BARU, terpisah dari isAccountAdmin di atas): true
   kalau ADA akun yang sedang login, admin atau bukan. Diperbarui bareng
   isAccountAdmin di refreshAccountUI() tiap kali sesi berubah. Dipakai buat
   panel cetak proxy (renderProxyBox/openProxy) — permintaan pemilik: fitur
   ini dibuka untuk semua anggota yang sudah login & punya akun, BUKAN lagi
   admin-only (v6.31–v6.38). Ini membalik keputusan bisnis lama yang tadinya
   didokumentasikan sebagai "admin-only untuk waktu tidak ditentukan" — lihat
   project doc login-deck-sharing-card-tracker-plan.md § v6.39. */
let isLoggedIn = false;

const HARI = {1:'Monday',2:'Tuesday',3:'Wednesday',4:'Thursday',5:'Friday',6:'Saturday',7:'Sunday'};
const PIN = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.34-1.4c1.44.78 3.06 1.2 4.7 1.2 5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2zm5.72 13.9c-.24.68-1.4 1.3-1.94 1.34-.54.04-1.04.24-3.52-.96s-3.94-3.84-4.06-4.02c-.12-.18-.86-1.2-.82-2.26.04-1.06.6-1.56.82-1.8.22-.24.46-.28.62-.28h.44c.14 0 .34-.06.52.4.18.46.62 1.6.68 1.72.06.12.1.26.02.42-.08.16-.16.26-.32.42-.16.16-.24.24-.34.4-.1.16-.22.34-.1.56.12.22.54.9 1.16 1.46.8.72 1.46.94 1.68 1.04.22.1.36.08.5-.06.14-.14.6-.66.76-.9.16-.24.32-.2.52-.12.2.08 1.3.62 1.52.74.22.12.36.18.42.28.06.1.06.58-.18 1.26z"/></svg>';
const IG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>';

function hariIni(){
  const d = new Date().getDay();      // 0 = Minggu
  return d === 0 ? 7 : d;
}

/* Kota mana saja yang ada di data, urut kemunculan. Toko tanpa field kota
   dikelompokkan sebagai '(tanpa kota)' agar tetap tampil. */
function kotaLGS(){
  return [...new Set(LGS.map(t=>t.kota).filter(Boolean))];
}
/* Pengelompokan kota jadi wilayah untuk <optgroup> di dropdown filter LGS.
   Sengaja biner (Jabodetabek / Luar Jabodetabek) alih-alih per provinsi —
   kota baru yang belum dikenal otomatis masuk "Luar Jabodetabek" tanpa perlu
   diperbarui di sini dulu. Kalau nanti kelompoknya ingin lebih rinci
   (mis. per pulau), cukup ubah fungsi ini — data.js tidak perlu disentuh. */
function wilayahKota(k){
  return /^(Jakarta|Bekasi|Depok|Tangerang|Bogor)\b/i.test(k) ? 'Jabodetabek' : 'Outside Jabodetabek';
}
/* Sisipkan zona waktu tepat setelah jam pertama: "19.30 - Selesai" + WIB
   menjadi "19.30 WIB - Selesai". Teks tanpa jam (mis. "On Demand") dibiarkan. */
function jamTz(w, tz){
  if(!tz) return w;
  return /\d{1,2}[.:]\d{2}/.test(w) ? w.replace(/(\d{1,2}[.:]\d{2})/, `$1 ${tz}`) : w;
}
/* v7.43 — Hero Base dirombak (permintaan pemilik 17 Nov 2026: 37 toko, halaman ±10.000 px di HP).
   Satu tampilan aktif: "By day" (strip hari + sesi hari itu, dikelompokkan per waktu) atau "By store"
   (kartu toko + pencarian). Filter kota = chip multi-pilih; favorit ★ disimpan di perangkat.
   Pilihan tampilan / kota / favorit diingat di localStorage (mhr_lgs_ui). */
const LGS_UI = (()=>{
  const d = { view:'day', kota:[], fav:[], favOnly:false };
  try{ const v = JSON.parse(localStorage.getItem('mhr_lgs_ui') || '{}');
    if(v.view === 'store') d.view = 'store';
    if(Array.isArray(v.kota)) d.kota = v.kota.filter(x=>typeof x === 'string');
    if(Array.isArray(v.fav)) d.fav = v.fav.filter(x=>typeof x === 'string');
    d.favOnly = !!v.favOnly;
  }catch(e){}
  return d;
})();
function lgsSimpan(){ try{ localStorage.setItem('mhr_lgs_ui', JSON.stringify(LGS_UI)); }catch(e){} }
let lgsDay = 0;                 // hari yang dipilih di strip (0 = belum dipilih → hari ini)
let lgsQ = '';                  // kata cari (tampilan By store)
const lgsOpen = new Set();      // kartu yang sedang terbuka (kunci: 'd'|'s' + indeks toko)

/* Jam mulai / selesai dalam menit dari teks jadwal ("19:00 - Close", "19.30 - 22.00", "On Demand" → null). */
function lgsMenit(w, ke){
  const m = String(w || '').match(/\d{1,2}[.:]\d{2}/g);
  if(!m || m.length <= ke) return null;
  const p = m[ke].split(/[.:]/); return +p[0] * 60 + +p[1];
}
/* Hari + menit SEKARANG menurut zona waktu toko (bukan zona perangkat). */
function lgsKini(tz){
  const d = new Date(Date.now() + (({WIB:7, WITA:8, WIT:9})[tz] || 7) * 3600e3), g = d.getUTCDay();
  return { h: g === 0 ? 7 : g, m: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
/* Label status sesi: hanya untuk sesi yang jatuh hari ini (menurut zona toko). */
function lgsStatus(j, tz){
  const s = lgsMenit(j.w, 0); if(s == null) return null;
  const k = lgsKini(tz); if(k.h !== j.h) return null;
  if(k.m < s){
    const d = s - k.m; if(d > 360) return null;
    const hh = Math.floor(d / 60), mm = d % 60;
    return { c:'soon', t:'Starts in ' + (hh ? hh + 'h' : '') + (hh && mm ? ' ' : '') + (mm ? mm + 'm' : '') };
  }
  const e = lgsMenit(j.w, 1);
  if(e != null && e > s && k.m > e) return { c:'past', t:'Ended' };
  return { c:'live', t:'Live now' };
}

function renderLgs(){
  const hi = hariIni();
  if(!lgsDay) lgsDay = hi;
  const semuaKota = kotaLGS();
  LGS_UI.kota = LGS_UI.kota.filter(k=>semuaKota.includes(k));
  const favSet = new Set(LGS_UI.fav);
  const fav = t => favSet.has(t.nm);
  const lolos = t => (!LGS_UI.kota.length || LGS_UI.kota.includes(t.kota)) && (!LGS_UI.favOnly || fav(t));
  const daftar = LGS.filter(lolos);
  const catatan = n => n ? `<span class="lgs-ntag">${n}</span>` : '';

  $('#navLgs').textContent = LGS.length;

  // ---- bar: tab tampilan, strip hari / pencarian, chip kota ----
  document.querySelectorAll('#lgsBar [data-lgs-view]').forEach(b=>
    b.setAttribute('aria-pressed', String(b.dataset.lgsView === LGS_UI.view)));
  const strip = $('#lgsStrip'), cari = $('#lgsSearch'), chips = $('#lgsChips');
  strip.hidden = LGS_UI.view !== 'day';
  strip.style.display = LGS_UI.view === 'day' ? '' : 'none';
  cari.hidden = LGS_UI.view !== 'store';
  cari.style.display = LGS_UI.view === 'store' ? '' : 'none';
  strip.innerHTML = [1,2,3,4,5,6,7].map(h=>{
    const n = daftar.filter(t=>t.jd.some(j=>j.h === h)).length;
    return `<button type="button" class="lgs-d${h===hi?' now':''}" data-lgs-day="${h}" aria-pressed="${h===lgsDay}" ` +
      `aria-label="${HARI[h]}${h===hi?' (today)':''}, ${n} session${n===1?'':'s'}"><b>${HARI[h].slice(0,3)}</b><i>${n}</i></button>`;
  }).join('');
  const geser = chips.scrollLeft;
  chips.innerHTML =
    `<button type="button" class="lgs-chip fav" data-lgs-favonly aria-pressed="${LGS_UI.favOnly}">★ Favorites${favSet.size?` <small>${LGS.filter(fav).length}</small>`:''}</button>` +
    (semuaKota.length > 1
      ? `<button type="button" class="lgs-chip" data-lgs-kota="" aria-pressed="${!LGS_UI.kota.length}">All cities <small>${LGS.length}</small></button>` +
        semuaKota.map((k,i)=>`<button type="button" class="lgs-chip" data-lgs-kota="${i}" aria-pressed="${LGS_UI.kota.includes(k)}">${k} <small>${LGS.filter(t=>t.kota===k).length}</small></button>`).join('')
      : '');
  chips.scrollLeft = geser;

  // ---- isi kartu (dipakai dua tampilan) ----
  const bintang = (t,i) => `<button type="button" class="lgs-star" data-lgs-fav="${i}" aria-pressed="${fav(t)}" ` +
    `aria-label="${fav(t)?'Remove from':'Add to'} favorites" title="${fav(t)?'Remove from':'Add to'} favorites">${fav(t)?'★':'☆'}</button>`;
  const badan = (t, sorot) => `<div class="lgs-cbody">` +
    t.jd.slice().sort((a,b)=>a.h-b.h).map(j=>
      `<div class="lgs-row${j.h===sorot?' t':''}"><span>${HARI[j.h]}${j.n?' '+catatan(j.n):''}</span><span class="jam">${jamTz(j.w, t.tz)}</span></div>`).join('') +
    `<div class="lgs-acts">` +
      `<a class="lgs-map" href="${t.map}" target="_blank" rel="noopener">${PIN} Location</a>` +
      (t.hp?`<a class="lgs-map" href="https://wa.me/${t.hp}" target="_blank" rel="noopener">${WA} Chat store</a>`:'') +
      (t.wa?`<a class="lgs-map" href="${t.wa}" target="_blank" rel="noopener">${WA} WA Group</a>`:'') +
      (t.ig
        ? `<a class="lgs-map" href="https://www.instagram.com/${t.ig}/" target="_blank" rel="noopener" title="@${t.ig} on Instagram">${IG} Instagram</a>`
        : `<a class="lgs-map" href="https://www.google.com/search?q=${encodeURIComponent(t.nm + ' ' + (t.kota || '') + ' instagram')}" target="_blank" rel="noopener" title="Search for ${t.nm.replace(/"/g,'&quot;')} on Instagram">${IG} Instagram</a>`) +
    `</div></div>`;
  const kartu = (t, kunci, kepala, sorot, kelas) => {
    const buka = lgsOpen.has(kunci);
    return `<div class="lgs-card${buka?' open':''}${kelas||''}" data-lgs-k="${kunci}" data-lgs-id="${t._id == null ? '' : t._id}">` +
      `<div class="lgs-chead" role="button" tabindex="0" aria-expanded="${buka}">${kepala}<span class="lgs-chev" aria-hidden="true">▾</span></div>` +
      badan(t, sorot) + `</div>`;
  };

  let h = '';
  if(LGS_UI.view === 'day'){
    const baris = [];
    daftar.forEach(t=>t.jd.forEach(j=>{ if(j.h === lgsDay) baris.push({ t, j, i:LGS.indexOf(t), m:lgsMenit(j.w, 0) }); }));
    baris.sort((a,b)=>(fav(b.t) - fav(a.t)) || ((a.m == null ? 9999 : a.m) - (b.m == null ? 9999 : b.m)));
    h += `<div class="lgs-grp top"><span>${HARI[lgsDay]}${lgsDay===hi?' · today':''}</span><span>${baris.length} session${baris.length===1?'':'s'}</span></div>`;
    [['Morning', x=>x.m != null && x.m < 720], ['Afternoon', x=>x.m != null && x.m >= 720 && x.m < 1080],
     ['Evening', x=>x.m != null && x.m >= 1080], ['Other times', x=>x.m == null]].forEach(([nama, uji])=>{
      const rs = baris.filter(uji); if(!rs.length) return;
      h += `<div class="lgs-grp"><span>${nama}</span></div><div class="lgs-grid">` + rs.map(({t,j,i})=>{
        const st = lgsStatus(j, t.tz), mulai = (String(j.w).match(/\d{1,2}[.:]\d{2}/) || ['—'])[0];
        return kartu(t, 'd'+i,
          `<span class="lgs-time">${mulai}</span><div class="lgs-nm"><b>${t.nm}</b><span>${[t.kota, t.tz].filter(Boolean).join(' · ')}${j.n?' · '+j.n:''}</span></div>` +
          (st ? `<span class="lgs-pill ${st.c}">${st.c==='live'?'● ':''}${st.t}</span>` : '') + bintang(t,i),
          lgsDay, st && st.c === 'past' ? ' past' : '');
      }).join('') + `</div>`;
    });
    if(!baris.length) h += `<div class="lgs-empty">No sessions on ${HARI[lgsDay]}${LGS_UI.favOnly?' at your favorite stores':''}${LGS_UI.kota.length?' in '+LGS_UI.kota.join(', '):''}.<br>Try another day${LGS_UI.kota.length||LGS_UI.favOnly?' or clear the filters':''}.</div>`;
  } else {
    const q = lgsQ;
    const toko = daftar.filter(t=>!q || (t.nm + ' ' + (t.kota || '')).toLowerCase().includes(q))
      .map(t=>({ t, i:LGS.indexOf(t) })).sort((a,b)=>fav(b.t) - fav(a.t));
    h += `<div class="lgs-grp top"><span>Local Game Shops</span><span>${toko.length}</span></div><div class="lgs-grid">` +
      toko.map(({t,i})=>kartu(t, 's'+i,
        `<div class="lgs-nm"><b>${t.nm}</b><span>${t.kota || ''}</span><div class="lgs-dots" aria-label="Play days: ${t.jd.slice().sort((a,b)=>a.h-b.h).map(j=>HARI[j.h]).join(', ')}">` +
          [1,2,3,4,5,6,7].map(d=>`<u class="${t.jd.some(j=>j.h===d)?'y':''}${d===hi?' t':''}" aria-hidden="true">${HARI[d][0]}</u>`).join('') +
        `</div></div>` + bintang(t,i), hi, '')).join('') + `</div>`;
    if(!toko.length) h += `<div class="lgs-empty">${LGS_UI.favOnly && !favSet.size ? 'No favorite stores yet. Tap ☆ on a store to add it.' : 'No store matches.'}</div>`;
  }
  $('#lgsList').innerHTML = h;

  $('#lgsNote').innerHTML =
    `<b style="color:var(--paper)">Confirm before you go.</b> Schedules and play times can change, ` +
    `and some sessions run on demand — depending on how many players show up. Please contact ` +
    `each store directly to confirm the session is happening, ask about the format and entry fee, ` +
    `or ask anything else before heading out.<br><br>` +
    `<b style="color:var(--paper)">Join the store's WhatsApp group.</b> Most LGS have their own ` +
    `community WhatsApp group — that's usually where the latest schedule, time changes, and session ` +
    `announcements get posted first. The easiest way in: ask for the group link when you contact the ` +
    `store or when you show up to play, or check that store's social media accounts.<br><br>` +
    `<b style="color:var(--paper)">Mind the time zone.</b> The times shown use the time zone ` +
    `of the city where the store is located (WIB, WITA, or WIT), not your device's time zone. Each ` +
    `zone differs by an hour — WITA is 1 hour ahead of WIB, WIT is 2 hours ahead.<br><br>` +
    `The schedule on this page was last updated ${window.LGS_UPDATE || LGS_UPDATE}. Know another LGS that runs a weekly ` +
    `Weekly Rush event, or has a contact number and group link that could be listed here? Let us know via TikTok ` +
    `<a href="https://www.tiktok.com/@deteprtm" target="_blank" rel="noopener">@deteprtm</a>.`;
}

/* Semua interaksi Hero Base lewat satu pendengar di #lgsPage (tombol ✎ Edit admin ditangani lgs-admin.js). */
$('#lgsPage').addEventListener('click', e=>{
  const t = e.target; let b;
  if(t.closest('.lgs-acts') || t.closest('#lgsAdminBar')) return;
  if((b = t.closest('[data-lgs-view]'))){ LGS_UI.view = b.dataset.lgsView === 'store' ? 'store' : 'day'; }
  else if((b = t.closest('[data-lgs-day]'))){ lgsDay = +b.dataset.lgsDay || hariIni(); }
  else if((b = t.closest('[data-lgs-favonly]'))){ LGS_UI.favOnly = !LGS_UI.favOnly; }
  else if((b = t.closest('[data-lgs-kota]'))){
    const k = b.dataset.lgsKota === '' ? '' : kotaLGS()[+b.dataset.lgsKota];
    if(!k) LGS_UI.kota = [];
    else if(LGS_UI.kota.includes(k)) LGS_UI.kota = LGS_UI.kota.filter(x=>x !== k);
    else LGS_UI.kota.push(k);
  }
  else if((b = t.closest('[data-lgs-fav]'))){
    const s = LGS[+b.dataset.lgsFav]; if(!s) return;
    if(LGS_UI.fav.includes(s.nm)) LGS_UI.fav = LGS_UI.fav.filter(x=>x !== s.nm); else LGS_UI.fav.push(s.nm);
  }
  else if((b = t.closest('.lgs-chead'))){
    const k = b.parentNode.dataset.lgsK;
    if(lgsOpen.has(k)) lgsOpen.delete(k); else lgsOpen.add(k);
    b.parentNode.classList.toggle('open', lgsOpen.has(k));
    b.setAttribute('aria-expanded', String(lgsOpen.has(k)));
    return;
  }
  else return;
  lgsSimpan(); renderLgs();
});
$('#lgsPage').addEventListener('keydown', e=>{
  if((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('lgs-chead')){ e.preventDefault(); e.target.click(); }
});
$('#lgsQ').addEventListener('input', e=>{ lgsQ = e.target.value.trim().toLowerCase(); renderLgs(); });
/* Geser kiri / kanan di daftar (HP) = pindah hari. */
(()=>{
  let x0 = 0, y0 = 0;
  const el = $('#lgsList');
  el.addEventListener('touchstart', e=>{ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  el.addEventListener('touchend', e=>{
    if(LGS_UI.view !== 'day') return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if(Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)){ lgsDay = dx < 0 ? lgsDay % 7 + 1 : (lgsDay + 5) % 7 + 1; renderLgs(); }
  }, {passive:true});
})();

/* ==================== HALAMAN PANDUAN ====================
   Isi disimpan sebagai satu blok HTML siap-pakai (bukan lewat kamus T satu-
   satu per kalimat) karena isinya prosa panjang — pola yang sama dipakai
   DUKUNG.teks di data.js.
   v6.59 — DITULIS ULANG TOTAL mengikuti Comprehensive Rules Ver. 1.03 RESMI
   dari Jason (penerbit MHR, dikonfirmasi pemilik 24 September 2026). Sumber
   lama (poster CARDFUN + terjemahan tidak resmi) tidak dipakai lagi sebagai
   acuan. Nomor pasal ditampilkan lewat <span class="pd-ref">. Nama kemampuan
   mengikuti teks kartu kalau berbeda dari rulebook (AIR STRIKE vs AIR-ATTACK).
   v6.66 — Diterjemahkan penuh ke Bahasa Inggris, konsisten dengan seluruh UI
   situs yang kini satu bahasa saja (lihat instruksi pemilik). GUIDE bukan lagi
   objek {id, en} — cuma satu string, karena tidak ada lagi toggle bahasa.
   Nomor pasal & nama kemampuan (AIR STRIKE, RETREAT, dst.) TIDAK diterjemahkan
   karena itu sudah istilah resmi berbahasa Inggris di rulebook & kartu asli. */
const GUIDE = `
<h2 class="pd-title">How to Play Marvel Hero Rush</h2>
<p class="pd-lead">For new players who aren't yet familiar with the Marvel Hero Rush TCG rules.
  Based on the <b>official Comprehensive Rules Ver. 1.03</b> from Jason (the Marvel Hero Rush
  publisher, updated 12 August 2026), updated with the rules added in <b>CR 1.04 and 1.05</b>. Small
  numbers like <span class="pd-ref">301.19</span> are the section numbers in the rulebook, so you can
  check them directly. New to the game? Start with the step-by-step lessons in
  <a href="#learn">Start Here: How to Play</a>.</p>
<div class="pd-box new"><span class="pd-new">NEW 1.04/1.05</span>Rules marked like this were added in CR 1.04 or 1.05. CR 1.05 is
  released in China; CR 1.03 is still the reference for Indonesian events. Keyword names follow the
  official English card text (QUICK ATTACK, ONSLAUGHT, AIR STRIKE).</div>

<nav class="pd-toc">
  <a href="#pd-cepat">Quick Start</a>
  <a href="#pd-menang">How to Win</a>
  <a href="#pd-siap">Setup</a>
  <a href="#pd-kartu">Card Anatomy</a>
  <a href="#pd-rarity">Rarity</a>
  <a href="#pd-area">Play Areas</a>
  <a href="#pd-jarak">Attack Range</a>
  <a href="#pd-giliran">Turn Structure</a>
  <a href="#pd-aksi">Action Phase</a>
  <a href="#pd-battle">Battle Phase</a>
  <a href="#pd-akhir">Counter &amp; End Phase</a>
  <a href="#pd-efek">Effect Types</a>
  <a href="#pd-kemampuan">Key Abilities</a>
  <a href="#pd-istilah">Core Rules &amp; Terms</a>
  <a href="#pd-deck">Deck Rules</a>
  <a href="#pd-turnamen">Match &amp; Tournament Rules</a>
</nav>

<div class="pd-sec" id="pd-cepat">
  <h3>Quick Start: Learn to Play in 2 minutes</h3>
  <p>The 8 <a href="#learn">Start Here</a> lessons in one screen. Each card links to the full lesson,
    with pictures, examples and a short quiz.</p>
  <div class="pd-grid2 pd-quick">
    <div class="pd-term"><span class="k">0 · How to win</span><p>A 1-on-1 Marvel card game. Win with
      <b>9 Rush Points</b> on your Timeline, when your opponent's Deck has <b>0 cards</b>, or by a card
      effect. You score 1 Rush Point each time you successfully attack a <b>Weakness</b> (an empty
      BATTLE spot). <a href="#learn/what-is-mhr">Lesson 0 →</a></p></div>
    <div class="pd-term"><span class="k">1 · Deck &amp; cards</span><p>Exactly <b>50 Characters</b>,
      at most <b>2 colours</b>, at most <b>3 per full name</b> (titles count), plus <b>9 Rush Points</b>
      in a separate pile. Every card shows colour, Lv, name, trait, effects, R and Attack Power;
      rarity never changes play. <a href="#learn/deck-and-cards">Lesson 1 →</a></p></div>
    <div class="pd-term"><span class="k">2 · The board</span><p>FIELD = <b>BATTLE</b> (FRONT, 2 WINGs,
      BACK; 1 Character each, only these attack) + <b>BASE</b> (max 6 cards, Characters and face-down
      cards). Off the FIELD: Deck, Rush Point Deck, Timeline, RETREAT, VOID and HAND.
      <a href="#learn/the-board">Lesson 2 →</a></p></div>
    <div class="pd-term"><span class="k">3 · Starting the game</span><p>Shuffle, agree on the first
      player, draw <b>6</b>, mulligan once (any cards to the bottom, redraw, shuffle). First player's
      first turn: only <b>1 CALL</b> and <b>no Battle Phase</b>, but they still draw 2 and may do Base
      Deployment. <a href="#learn/starting-the-game">Lesson 3 →</a></p></div>
    <div class="pd-term"><span class="k">4 · One turn</span><p>Start → Draw <b>2</b> → Action (Base
      Deployment 1×, CALL up to <b>3×</b>, BATTLE-BASE MOVE, ACTI) → Battle → Counter → End (hand down
      to 9). Lv4+ costs Retreating cards from your FIELD whose Lv adds up <b>exactly</b>; face-down = Lv1.
      <a href="#learn/a-turn">Lesson 4 →</a></p></div>
    <div class="pd-term"><span class="k">5 · Battle</span><p>Attack FRONT → WINGs → BACK, 1 attack
      each, target within R. Counter Step: <b>defender acts first</b>, one COUNTER CALL per player for
      the whole Battle Phase. Higher Attack Power wins; <b>equal = BOTH LOSE</b>; a hit on a Weakness
      scores. <a href="#learn/battle">Lesson 5 →</a></p></div>
    <div class="pd-term"><span class="k">6 · Effects &amp; keywords</span><p><b>TRIG</b> (when
      something happens; mandatory unless it says "may"), <b>AUTO</b> (always on), <b>ACTI</b> (your
      Action Phase), <b>COUNTER ACTI</b> (also in Counter Step/Phase). Keywords: COUNTER, BLOCK, DOUBLE
      ATTACK, ASSAULT, AIR STRIKE, UNIQUE, QUICK ATTACK, ONSLAUGHT.
      <a href="#learn/effects-and-keywords">Lesson 6 →</a></p></div>
    <div class="pd-term"><span class="k">7 · Your first deck</span><p>Start from a one-colour starter
      deck, build a legal deck in the <a href="#build">Deck Builder</a>, practise in
      <a href="#sim">Battle Sim</a> (free account) and play at a <a href="#lgs">Weekly Rush</a>.
      <a href="#learn/your-first-deck">Lesson 7 →</a></p></div>
  </div>
  <p class="pd-quick-more">Test yourself: <a href="#learn/quiz">10-question quiz</a> ·
    Look up a word: <a href="#learn/glossary">Glossary</a> · The details are below on this page.</p>
</div>

<div class="pd-sec" id="pd-menang">
  <h3>How to Win <span class="pd-ref">103</span></h3>
  <p>Marvel Hero Rush is a 1-on-1 card game between Marvel characters. You win as soon as one of
    these three conditions is met — the game ends immediately:</p>
  <div class="pd-box win">
    <b>1. You have 9 Rush Points on your Timeline.</b> You gain 1 Rush Point every time your
    character successfully attacks the opponent's <b>Weakness</b> (an empty opponent BATTLE
    position).<br><br>
    <b>2. The opponent's Deck has 0 cards.</b> Whatever the cause — the last card was drawn, or the
    deck was emptied by a card effect — the opponent loses immediately.<br><br>
    <b>3. A card's effect declares you the winner.</b>
  </div>
</div>

<div class="pd-sec" id="pd-siap">
  <h3>Setup <span class="pd-ref">101 · 303.1</span></h3>
  <ul>
    <li><b>Deck — exactly 50 Characters.</b> Maximum 2 colours, maximum 3 cards with the same
      Character name (see <a href="#pd-deck">Deck Rules</a>).</li>
    <li><b>Rush Point Deck — 9 Rush Points</b>, separate from the Deck, with no build restrictions.
      Rush Points don't count toward the 50-card Deck.</li>
    <li><b>Card tokens</b> — if your deck uses tokens, have them ready before playing. Tokens aren't
      part of the Deck's contents <span class="pd-ref">301.5</span>.</li>
  </ul>
  <p><b>Game start sequence:</b></p>
  <ol>
    <li>Each player shuffles their 50-card Deck and places it face-down in the Deck area.</li>
    <li>Each player places their Rush Point Deck (9 cards) face-down in the Rush Point Deck area.</li>
    <li>Decide the first and second player by whatever method both players agree on.</li>
    <li>Each player draws <b>6 cards</b> from the top of their Deck as their opening hand.</li>
    <li><b>Mulligan</b> — the first player decides first, then the second player. Choose <b>any</b>
      cards you want to swap out (some, all, or none), place them face-down on the <b>bottom</b> of
      your Deck, draw the same number of new cards from the top, then shuffle your Deck. Each player
      only gets one mulligan decision.</li>
    <li>The game begins with the first player's turn.</li>
  </ol>
  <div class="pd-box warn"><b>First player's first turn:</b> Action CALL is limited to
    <b>1 time</b> (instead of 3) <span class="pd-ref">303.2.a.3.1.2.3</span>, and the
    <b>entire Battle Phase is skipped</b> <span class="pd-ref">303.2.a.4.1</span>. Still allowed as
    normal: the Draw Phase (draw 2) <span class="pd-ref">303.2.a.2.1</span> and Base Deployment (set
    1 card face-down in your BASE, then draw 1 card) <span class="pd-ref">303.2.a.3.1.1</span>.</div>
</div>

<div class="pd-sec" id="pd-kartu">
  <h3>Card Anatomy <span class="pd-ref">201</span></h3>
  <p>Information printed on the front of a Character card:</p>
  <ul>
    <li><b>COLOUR</b> — the gem icon in the top-left corner. There are 6 colours: Red, Yellow, Blue,
      Green, Orange (first released in SD05) and Purple (first released in SD06). Also shown as the
      <b>colour indicator</b> (a six-colour strip) in the bottom-left corner.</li>
    <li><b>LEVEL (Lv)</b> — Lv1 through Lv6, in the top-left corner. Determines the CALL cost.</li>
    <li><b>Character name</b> — in the middle of the card. The entire name text counts, including
      bracketed epithets like <i>[Antimatter]</i>. This name is the sole basis for telling cards
      apart.</li>
    <li><b>SEASON</b> — the letter S plus a number below the name on the left. Increases with each
      new product release and ties into in-game events.</li>
    <li><b>Trait</b> — italic text below the name on the right (e.g. <i>Human/Avengers</i>).</li>
    <li><b>Effect</b> — below the name: effect type, location &amp; condition, then the effect text.
      See <a href="#pd-efek">Effect Types</a>.</li>
    <li><b>RANGE (R)</b> — "R-number" in the bottom right: attack range. See
      <a href="#pd-jarak">Attack Range</a>.</li>
    <li><b>ATTACK POWER</b> — the number to the right of R. The higher value wins a fight.</li>
    <li><b>Card number</b> — top right, in the format <i>product-number</i> (e.g. BP01-001).</li>
    <li><b>RARITY</b> — the letter next to the card number. See <a href="#pd-rarity">Rarity</a>.</li>
  </ul>
  <p>Codes that appear in a card's effect text:</p>
  <div class="pd-tags">
    <span>[TRIG]</span><span>[AUTO]</span><span>[ACTI]</span><span>[COUNTER-ACTI]</span>
    <span>[COUNTER]</span><span>[BLOCK]</span><span>[DOUBLE ATTACK]</span><span>[ASSAULT]</span>
    <span>[AIR STRIKE]</span><span>[UNIQUE]</span><span>[QUICK ATTACK]</span><span>[ONSLAUGHT]</span>
  </div>
</div>

<div class="pd-sec" id="pd-rarity">
  <h3>Rarity <span class="pd-ref">201.14 · 202.6</span></h3>
  <p>Rarity is only about scarcity &amp; print version — <b>it doesn't affect the rules of play</b>.
    Cards with the same name but different rarities still count as a single name.</p>
  <table class="pd-table">
    <tr><th>Code</th><th>Meaning</th></tr>
    <tr><td>R</td><td>Rare</td></tr>
    <tr><td>SR</td><td>Super Rare</td></tr>
    <tr><td>GR</td><td>Grand Rare</td></tr>
    <tr><td>UR</td><td>Ultimate Rare</td></tr>
    <tr><td>MR</td><td>Alternate Art tier 1</td></tr>
    <tr><td>SEC</td><td>Alternate Art tier 2</td></tr>
    <tr><td>HR</td><td>Alternate Art tier 3</td></tr>
    <tr><td>LR</td><td>Legendary Alternate Art</td></tr>
    <tr><td>PR</td><td>Promotional Rare</td></tr>
    <tr><td>ER</td><td>Event Rare</td></tr>
    <tr><td>TR</td><td>Treasure Rare</td></tr>
  </table>
  <p>Rush Points have their own rarities: <b>C</b> (Common), plus MR, SEC, HR, LR, PR, ER, and TR.</p>
</div>

<div class="pd-sec" id="pd-area">
  <h3>Play Areas <span class="pd-ref">102 · 302</span></h3>
  <p>Each player's <b>FIELD</b> consists of <b>BATTLE</b> and <b>BASE</b>. BATTLE has 4 positions,
    each holding at most 1 Character:</p>
  <div data-pdmat><!-- v8.15 — diganti board pelajaran 2 (MHRLearn.mat) di renderPanduan; ini cadangan bila learn-ui.js gagal dimuat -->
  <div class="pd-field">
    <div class="pd-slot front">FRONT</div>
    <div class="pd-slot wl">WING</div>
    <div class="pd-slot wr">WING</div>
    <div class="pd-slot back">BACK</div>
  </div>
  <div class="pd-base">+ <b>BASE</b> — holds Characters and Face-Down Cards, <b>maximum 6 cards</b>
    combined. Characters can only attack from BATTLE.</div>
  </div>
  <p>An empty BATTLE position is called a <b>Weakness</b>. Areas outside the FIELD
    (<b>Off-field</b>):</p>
  <div class="pd-grid2">
    <div class="pd-term"><span class="k">Deck</span><p>Face-down in a single pile. Its contents can't
      be looked at by anyone and its order can't be changed, unless a rule or effect says otherwise.
      Anyone's Deck card count can be checked at any time.</p></div>
    <div class="pd-term"><span class="k">Rush Point Deck</span><p>9 face-down Rush Points. Same rules
      as the Deck: contents can't be looked at, but the count can be checked.</p></div>
    <div class="pd-term"><span class="k">Timeline</span><p>Where the Rush Points you've earned go.
      Unlimited. 9 Rush Points here = you win.</p></div>
    <div class="pd-term"><span class="k">RETREAT</span><p>Where Retreated or discarded cards go.
      Face-up, unlimited, any order, viewable by both players at any time.</p></div>
    <div class="pd-term"><span class="k">VOID</span><p>Where <b>Pruned</b> cards go. Face-up,
      unlimited, any order, viewable by both players at any time.</p></div>
    <div class="pd-term"><span class="k">HAND</span><p>Cards in hand. Face-down — only the owner can
      look at them, but the opponent can check the count. Unlimited during your turn; the 9-card
      limit is only checked in the End Phase.</p></div>
  </div>
</div>

<div class="pd-sec" id="pd-jarak">
  <h3>Attack Range (R) <span class="pd-ref">303.2.a.4.3.1.1</span></h3>
  <p>Each step between positions counts as <b>1</b>, running in order from your BACK to the
    opponent's BACK:</p>
  <div class="pd-line">
    <span>Your BACK</span><i>1</i><span>Your WING</span><i>1</i><span>Your FRONT</span><i>1</i>
    <span class="op">Opponent's FRONT</span><i>1</i><span class="op">Opponent's WING</span><i>1</i><span class="op">Opponent's BACK</span>
  </div>
  <p>A Character can attack a target (an opponent Character in BATTLE, or a Weakness) whose distance
    is <b>equal to or less than its R</b>. Minimum R needed:</p>
  <table class="pd-table">
    <tr><th>Attacking from</th><th>to opponent FRONT</th><th>to opponent WING</th><th>to opponent BACK</th></tr>
    <tr><td>FRONT</td><td>R1</td><td>R2</td><td>R3</td></tr>
    <tr><td>WING</td><td>R2</td><td>R3</td><td>R4</td></tr>
    <tr><td>BACK</td><td>R3</td><td>R4</td><td>R5</td></tr>
  </table>
  <p>A Character with <b>R 0</b>, or one with no legal target within its R range, can't attack
    <span class="pd-ref">303.2.a.4.6</span>. Characters in BASE can never be attacked.</p>
</div>

<div class="pd-sec" id="pd-giliran">
  <h3>Turn Structure <span class="pd-ref">303.2</span></h3>
  <p>Each turn consists of <b>6 phases</b>, in order:</p>
  <div class="pd-flow">
    <span><b>1</b>Start of Turn</span><span><b>2</b>Draw Phase</span><span><b>3</b>Action Phase</span>
    <span><b>4</b>Battle Phase</span><span><b>5</b>Counter Phase</span><span><b>6</b>End Phase</span>
  </div>
  <ul>
    <li><b>Start of Turn</b> — effects that trigger "at the start of the turn" resolve.</li>
    <li><b>Draw Phase</b> — the player whose turn it is (the Turn Player) draws <b>2 cards</b>.</li>
    <li><b>Action Phase</b>, <b>Battle Phase</b>, <b>Counter Phase</b> &amp; <b>End Phase</b> —
      explained in the sections below.</li>
  </ul>
</div>

<div class="pd-sec" id="pd-aksi">
  <h3>Action Phase <span class="pd-ref">303.2.a.3</span></h3>
  <p>The Turn Player may take the following actions in any order, then declare the Action Phase
    finished:</p>
  <ul>
    <li><b>Base Deployment</b> (max <b>1×</b> per turn) — place 1 card from HAND face-down onto
      BASE, then draw 1 card.</li>
    <li><b>Action CALL</b> (max <b>3×</b> per turn; <b>1×</b> on the first player's first turn) —
      CALL 1 Character from HAND onto your FIELD, into an empty BATTLE position or into your BASE:
      <ul>
        <li><b>Lv3 or lower</b> → PLACE directly onto the FIELD.</li>
        <li><b>Lv4 or higher</b> → first RETREAT 1 or more Characters on <b>your FIELD (BATTLE or
          BASE)</b> whose combined Lv is <b>exactly equal</b> to the Lv of the Character being
          CALLed, then PLACE it onto the FIELD <span class="pd-ref">301.19</span>. A Face-Down Card
          on BASE can also be RETREATed to pay this cost — each counts as <b>Lv1</b>
          <span class="pd-ref">301.21.g</span>.</li>
        <li><b>Free spot:</b> if a Character you RETREAT as the cost was in BATTLE, its position is
          free again, so the new Character may be PLACEd right there <span class="pd-ref">301.43</span>.
          This also works for a COUNTER CALL.</li>
      </ul>
    </li>
    <li><b>BATTLE-BASE MOVE</b> — move 1 of your Characters between BATTLE and BASE. Each Character
      gets 1 chance per turn. A Character that entered the FIELD this turn <b>can't yet</b> make a
      BATTLE-BASE MOVE — except a Character just revealed from a Face-Down Card
      <span class="pd-ref">301.22.b</span>.</li>
    <li><b>Activating an effect</b> — activate an [ACTI] or [COUNTER-ACTI] on one of your cards.</li>
  </ul>
</div>

<div class="pd-sec" id="pd-battle">
  <h3>Battle Phase <span class="pd-ref">303.2.a.4</span></h3>
  <p>The first player skips this phase on their first turn. On every other turn, the order is:</p>
  <ol>
    <li><b>Rearrange positions (once)</b> — the Turn Player may, <b>once</b>, rearrange the up-to-4
      Characters in their BATTLE. This rearrangement doesn't count as a movement.</li>
    <li><b>Attack in order</b>: <b>FRONT → WING → BACK</b>. If both WINGs are occupied, you choose
      which WING goes first.</li>
  </ol>
  <ul>
    <li>Each Character gets <b>1 attack opportunity</b> per turn ([DOUBLE ATTACK] grants a second
      one). You may choose not to attack, but the opportunity is lost for this turn.</li>
    <li><b>DOUBLE ATTACK timing</b> (confirmed ruling): the second attack doesn't have to follow the
      first right away. Another Character in the same group may attack in between (e.g. WING 1, then
      WING 2, then WING 1 again), but once attacks move on to the next group (FRONT → WING → BACK) the
      unused second attack is lost.</li>
    <li>Once an attack is declared, it's locked in and must be resolved to completion.</li>
  </ul>
  <h4>Each attack goes through 3 steps:</h4>
  <ol>
    <li><b>Select Target Step</b> — choose 1 opponent Character in BATTLE, or 1 Weakness, within R
      range. If an effect makes the target illegal, choose a new target. If the attacker leaves the
      FIELD, can no longer attack, or has no legal target left, the battle ends.</li>
    <li><b>Counter Step</b> — alternating, <b>opponent first</b>, each player picks 1 of 3 options:
      COUNTER CALL a Character with [COUNTER], activate a [COUNTER-ACTI], or do nothing. This step
      ends once both players pass in a row. If the target becomes illegal, return to the Select
      Target Step; the new target may be the Character that was just COUNTER CALLed (confirmed ruling).
      <b>R becomes 0 or no legal target left?</b> Finish resolving the effects; if the attacker still has
      no legal target within its R, or can no longer attack, the <b>battle ends</b>: no Confirmation
      Step, no Retreat, no Rush Point. An attacker with R 0 can never attack, so for it the battle
      always ends <span class="pd-ref">303.2.a.4.3.2.5 · 303.2.a.4.3.2.7 · 303.2.a.4.6</span>.
      <div class="pd-box"><b>COUNTER CALL limit:</b> each player may COUNTER CALL at most <b>once per
        turn across all Counter Steps of the Battle Phase combined</b> (not once per attack)
        <span class="pd-ref">303.2.a.4.3.2.3.1.1</span>. The Counter Phase has its own separate limit of
        1 <span class="pd-ref">303.2.a.5</span>.</div></li>
    <li><b>Confirmation Step</b> — the outcome is determined:
      <ul>
        <li><b>Character vs Character</b>: the higher Attack Power <b>Wins the Fight</b>; the loser
          (<b>Loses the Fight</b>) is RETREATed. If equal: <b>BOTH LOSE</b>, both are RETREATed.</li>
        <li><b>Character vs Weakness</b>: the attack succeeds — the Turn Player moves the top card of
          their Rush Point Deck onto their Timeline.</li>
      </ul>
    </li>
  </ol>
  <div class="pd-box new"><span class="pd-new">NEW 1.04/1.05</span>If, during the Select Target Step or the Counter Step, an effect
    makes the attacking Character <b>leave BATTLE</b> (for example it moves to BASE) or <b>change its
    card type</b>, finish resolving the effects, then the battle ends
    <span class="pd-ref">303.2.a.4.3.1.7–8 · 303.2.a.4.3.2.8–9</span>.</div>
</div>

<div class="pd-sec" id="pd-akhir">
  <h3>Counter Phase &amp; End Phase <span class="pd-ref">303.2.a.5–6</span></h3>
  <ul>
    <li><b>Counter Phase</b> — alternating, <b>opponent first</b>, each player picks 1 of 3 options:
      COUNTER CALL a Character with [COUNTER] (max 1× per turn per player in this phase, separate from
      the Battle Phase limit), activate a
      [COUNTER-ACTI], or do nothing. This ends once both players pass in a row.</li>
    <li><b>End Phase</b>, in order:
      <ol>
        <li>Effects that trigger "at the end of the turn" resolve. Any end-of-turn effect that
          appears afterward has already passed and doesn't trigger.</li>
        <li>Effects lasting "for this turn" end.</li>
        <li>If the Turn Player has more than 9 cards in HAND, they discard down to 9.</li>
      </ol>
    </li>
  </ul>
</div>

<div class="pd-sec" id="pd-efek">
  <h3>Effect Types <span class="pd-ref">201.10 · 304</span></h3>
  <p>Effect format on a card: <b>effect type</b> → <b>location / condition</b> (white text on a black
    background, separated by a slash) → <b>effect text</b>.</p>
  <div class="pd-grid2">
    <div class="pd-term"><span class="k">[TRIG] Trigger Effect</span><p>Red background. Triggers when
      its condition is met while the card is in its effect's location. If the text uses the word
      "may", the effect is optional; otherwise it's <b>mandatory</b> (MANDATORY EFFECT).</p></div>
    <div class="pd-term"><span class="k">[AUTO] Auto Effect</span><p>Green background. Applies
      continuously while the card is in its effect's location.</p></div>
    <div class="pd-term"><span class="k">[ACTI] Activated Effect</span><p>Blue background. Activated
      by the card's controller during their own Action Phase <span class="pd-ref">201.10.f.2</span>. Can only be activated if the text has a part
      that can actually be carried out.</p></div>
    <div class="pd-term"><span class="k">[COUNTER-ACTI]</span><p>An Activated Effect that may also be
      activated during anyone's Counter Phase and during the Counter Step of a battle — in addition
      to your own Action Phase.</p></div>
    <div class="pd-term"><span class="k">Ability</span><p>A short keyword (white text on a black
      background, above and to the left of the effect text) that stands in for a full effect — see
      <a href="#pd-kemampuan">Key Abilities</a>.</p></div>
  </div>
  <p><b>Resolving effects:</b> effects resolve <b>immediately</b> and <b>as fully as possible</b>. If
    several effects trigger at the same time, the next one waits for the current one to finish
    resolving. A player who triggers multiple effects chooses their own order; if both players
    trigger effects at the same time, <b>the Turn Player orders theirs first</b>, then the opponent.
    A Trigger Effect from HAND doesn't need to be announced, but still has to be placed in the
    resolution order <span class="pd-ref">304.1</span>.</p>
  <div class="pd-box new"><span class="pd-new">NEW 1.04/1.05</span><b>Effect rules added in CR 1.04/1.05:</b>
    <ul>
      <li>When a Trigger Effect in your HAND resolves, or you activate an Activated Effect from your
        HAND, you must <b>reveal</b> that card <span class="pd-ref">304.1.g.4 · 304.2.d</span>.</li>
      <li>If an effect has to place a card onto the FIELD but in the end can't, the effect can't be
        resolved or activated <span class="pd-ref">304.1.m · 304.2.e</span>.</li>
      <li>Once an effect starts resolving, carry it out as fully as possible
        <span class="pd-ref">304.2.f</span>.</li>
      <li><b>Loops:</b> if effects keep triggering or applying to each other in a loop, after 3 loops
        those Trigger Effects can't trigger and those Auto Effects stop applying for the rest of the
        turn. If repeating the same action changes nothing, you can't keep repeating it
        <span class="pd-ref">304.1.n · 304.3 · 304.4</span>.</li>
    </ul></div>
</div>

<div class="pd-sec" id="pd-kemampuan">
  <h3>Key Abilities <span class="pd-ref">305</span></h3>
  <div class="pd-grid2">
    <div class="pd-term"><span class="k">COUNTER</span><p>[AUTO] (HAND): this card may be CALLed via
      a <b>COUNTER CALL</b> — during the Counter Step of a battle or during a Counter Phase. The
      normal CALL cost still applies (Lv4+ pays with a RETREAT).</p></div>
    <div class="pd-term"><span class="k">BLOCK</span><p>[COUNTER-ACTI] (BATTLE / 1× per turn): if
      this card can be chosen as a target by an attacking opponent Character, redirect that attack's
      target to this card instead. The Counter Step then continues in turn until both players pass
      in a row (confirmed ruling).</p></div>
    <div class="pd-term"><span class="k">DOUBLE ATTACK</span><p>[AUTO] (BATTLE): this card gets a
      second attack opportunity.</p></div>
    <div class="pd-term"><span class="k">ASSAULT</span><p>[AUTO] (BATTLE): if this card Wins the
      Fight while attacking, that attack also counts as successfully attacking a Weakness (earning a
      Rush Point).</p></div>
    <div class="pd-term"><span class="k">AIR STRIKE</span><p>[AUTO] (BATTLE): may attack an opponent
      BATTLE position that holds a Character as if it were a Weakness. <i>Written as "AIR-ATTACK" in
      the rulebook; printed as AIR STRIKE on cards.</i></p></div>
    <div class="pd-term"><span class="k">UNIQUE</span><p>[AUTO] (FIELD): no other card with the same
      name may be on your FIELD. This effect can't be removed. A Face-Down Card that would be
      revealed but is blocked by UNIQUE isn't revealed — it's only shown.</p></div>
    <div class="pd-term"><span class="k">QUICK ATTACK</span><p><span class="pd-new">NEW 1.04/1.05</span>[AUTO] (BATTLE): during your
      turn, this card isn't RETREATed by a BOTH LOSE result <span class="pd-ref">305.7</span>.
      First seen on SD05-003.</p></div>
    <div class="pd-term"><span class="k">ONSLAUGHT</span><p><span class="pd-new">NEW 1.04/1.05</span>[AUTO] (BATTLE): if this card
      successfully attacks a Weakness, you place 1 more Rush Point onto your Timeline
      <span class="pd-ref">305.8</span>. This includes an AIR STRIKE attack on a position holding a
      Character (treated as a Weakness) and a fight won with ASSAULT: a card with both ASSAULT and
      ONSLAUGHT that Wins the Fight earns 2 Rush Points (confirmed rulings). First seen on SD06-001.</p></div>
  </div>
  <p style="color:var(--muted);font-size:11px">QUICK ATTACK and ONSLAUGHT are official keywords since the release of SD05 and SD06, using the
    names printed on the official English cards. Early English translations of the rules called them QUICK STRIKE and
    RAMPAGE.</p>
</div>

<div class="pd-sec" id="pd-istilah">
  <h3>Core Rules &amp; Terms <span class="pd-ref">301</span></h3>
  <div class="pd-box"><b>Rule priority:</b> a "can't" effect text &gt; a "can" effect text &gt; a
    "can't" rule &gt; a "can" rule <span class="pd-ref">301.1</span>.</div>
  <div class="pd-grid2">
    <div class="pd-term"><span class="k">PLACE / SET</span><p>PLACE = putting a card face-up into a
      given area. SET = putting a card face-down.</p></div>
    <div class="pd-term"><span class="k">Face-Down Card</span><p>A Character placed face-down on
      BASE. It loses its effects, counts as a face-down card, and only its owner may look at it.
      Counts as Lv1 when RETREATed to pay for a Lv4+ CALL.</p></div>
    <div class="pd-term"><span class="k">RETREAT</span><p>Moving a card from the FIELD to RETREAT. A
      Character whose Attack Power is reduced by an effect to <b>0</b> is immediately RETREATed —
      this result is locked in.</p></div>
    <div class="pd-term"><span class="k">Discard</span><p>Sending a card from HAND (or from the Deck
      via an effect) to RETREAT.</p></div>
    <div class="pd-term"><span class="k">Prune</span><p>Moving a card to VOID.</p></div>
    <div class="pd-term"><span class="k">Weakness</span><p>An empty BATTLE position. Successfully
      attacking it = 1 Rush Point.</p></div>
    <div class="pd-term"><span class="k">Minimum values</span><p>Attack Power, Lv, and R have a
      minimum of 0 and no upper limit. A reduction that would go past 0 is still recorded as
      such.</p></div>
    <div class="pd-term"><span class="k">Injured</span><p>A Character whose current Attack Power is
      lower than its original value, but not 0.</p></div>
    <div class="pd-term"><span class="k">Owner / Controller</span><p>Owner = the player whose deck
      the card originally belongs to. Controller = whoever controls the FIELD area the card is
      currently in.</p></div>
    <div class="pd-term"><span class="k">Your side / Opponent's side</span><p>For a card on the FIELD
      this refers to its controller; for a card off the FIELD it refers to its owner.</p></div>
    <div class="pd-term"><span class="k">Swap</span><p>Exchanging the positions of 2 cards — each
      one's status and Attached Cards move with it.</p></div>
    <div class="pd-term"><span class="k">Attached Card</span><p>A Character stacked underneath
      another Character. It goes wherever its host card goes, doesn't count toward area limits, and
      its order can't be changed. <b>Detach</b> = separating it back into its own Character. <span class="pd-new">NEW 1.04/1.05</span>An
      Attached Card still counts as a "card" for effects that say [Card] or [Cards]
      <span class="pd-ref">301.25.o</span>.</p></div>
    <div class="pd-term"><span class="k">BATTLE MOVE</span><p>Moving between your own BATTLE
      positions (usually via an effect). Not the same as a BATTLE-BASE MOVE.</p></div>
    <div class="pd-term"><span class="k">Leave the FIELD</span><p>A card that leaves the FIELD
      returns to its original state and is treated as a new card — all changes are lost.</p></div>
    <div class="pd-term"><span class="k">Look At / Reveal</span><p>Look At = looking at it yourself
      without showing the opponent. Reveal = shown to both players; the card stays where it is.</p></div>
    <div class="pd-term"><span class="k">Up to X / Any Number / All</span><p>You may choose anywhere
      from 0 up to the limit. Choosing 0 (or an "All" whose maximum is 0) means the effect is treated
      as not having been carried out.</p></div>
    <div class="pd-term"><span class="k">After doing so</span><p>The part after "After doing so" only
      resolves if everything before it was carried out in full.</p></div>
    <div class="pd-term"><span class="k">Immunity</span><p>The card can't be targeted by card
      effects.</p></div>
    <div class="pd-term"><span class="k">GAINED / Lose</span><p>Gaining or losing Lv/R/Attack Power
      ±, an Ability, an effect, or a trait. <span class="pd-new">NEW 1.04/1.05</span>Something that has been lost <b>can't be gained
      again afterward</b> while it stays lost, and if GAINED and Lose apply at the same time, the card
      can't gain it <span class="pd-ref">301.32 · 301.33</span>. A card that loses its effects
      can't gain new effects afterward.</p></div>
    <div class="pd-term"><span class="k">Name / Trait contains</span><p>The searched-for text must
      appear whole and unbroken within the card's name or trait.</p></div>
  </div>
</div>

<div class="pd-sec" id="pd-deck">
  <h3>Deck-Building Rules <span class="pd-ref">101 · 201.7</span></h3>
  <p>Automatically validated by this site's Deck Builder:</p>
  <ul>
    <li>The Deck must be <b>exactly 50 Characters</b>.</li>
    <li>Maximum <b>2 different colours</b>.</li>
    <li>Maximum <b>3 cards per Character name</b>. Cards with the same name still count as one name
      even if the card number, rarity, or <b>print language</b> differs.</li>
    <li>The name is the <b>full</b> name, title included <span class="pd-ref">201.7.b</span>:
      「Hero File」Hulk and 「Tough Guardian」Hulk are different names, so you may play 3 of each.</li>
  </ul>
  <p>Build your deck on the <b>Deck Builder</b> page — Deck Lab will flag any rule violation before
    you share it.</p>
</div>

<div class="pd-sec" id="pd-turnamen">
  <h3>Match &amp; Tournament Rules</h3>
  <p>This covers match <b>logistics</b>, not the core game rules above — some of it hasn't been
    officially set by MHR yet, so it comes down to player agreement or each local LGS/tournament's
    own rules:</p>
  <ul>
    <li><b>Deciding who goes first</b> — the rulebook only requires a method
      <b>both players agree on</b> <span class="pd-ref">303.1.c</span>; the common choices are a
      <b>coin toss</b> or a <b>dice roll</b>.</li>
    <li><b>Match time limit</b> — there's no official time rule from MHR yet. If an LGS or
      tournament sets its own time limit, the order for deciding a winner once time runs out (and no
      one has won outright):
      <ol>
        <li>Whoever has <b>more Rush Points</b> on their TIMELINE wins.</li>
        <li>If tied, whoever has <b>more cards remaining in their Main Deck</b> wins.</li>
        <li>If still tied, it's decided by a coin toss or dice roll.</li>
      </ol>
    </li>
    <li><b>Match format</b> — currently <b>Best of 1</b> (a single game decides it), for both casual
      LGS play and official tournaments. This may change for specific rounds of future official
      tournaments (e.g. group stage vs. Top 32/16/8/4), but nothing is confirmed yet.</li>
  </ul>
  <div class="pd-box warn">This section may change once MHR officially publishes written tournament
    rules — when in doubt, confirm directly with the organizer/TO of the event you're attending.</div>

<p style="color:var(--muted);font-size:11px;margin-top:8px">Source: the official <b>Marvel Hero Rush
  Comprehensive Rules Ver. 1.03</b> from Jason (updated 12 August 2026), plus the rules added in CR
  1.04/1.05 (marked NEW). Ability names follow the official English card text where it differs
  (AIR STRIKE, QUICK ATTACK, ONSLAUGHT). The Match &amp; Tournament Rules section is based on current
  community/LGS convention.</p>
`;

/* v6.67 — Comprehensive Rules 1.03 official rulebook (full text from Jason, English
   translation with source rule numbers), added as a second sub-tab on the Panduan
   page ("Site Guide" vs "Official Rules") so players can read the primary source
   directly instead of only the rewritten summary above. Converted from the .docx
   Jason shared (Marvel_Hero_Rush_Comprehensive_Rules_V1.03_English_Updated_Terminology),
   preserving every rule number via <span class="pd-ref">. */
const OFFICIAL_RULES = `
<h2 class="pd-title" style="margin-top:0">MARVEL HERO RUSH Trading Card Game</h2>
<p class="pd-lead"><b>Comprehensive Rules 1.03</b> — official rulebook from Jason (Marvel Hero Rush publisher), English translation, rule numbers preserved from the source document. Updated 12 August 2026.</p>
<p>Updated: 2026-08-12</p>
<p>© 2026 MARVEL ©JASON</p>
<p>English translation of the Chinese Comprehensive Rules 1.03. Rule numbers are preserved from the source document.</p>
<nav class="pd-toc">
  <a href="#or-h1-1" style="font-weight:700">0. Preface</a>
  <a href="#or-h1-2" style="font-weight:700">1. Game Basics</a>
  <a href="#or-h2-1">101. Deck Construction Rules</a>
  <a href="#or-h2-2">102. Game Areas</a>
  <a href="#or-h2-3">103. Ways to Win</a>
  <a href="#or-h1-3" style="font-weight:700">2. Card Types</a>
  <a href="#or-h2-4">201. Characters</a>
  <a href="#or-h2-5">202. Rush Points</a>
  <a href="#or-h1-4" style="font-weight:700">3. Advanced Game Rules</a>
  <a href="#or-h2-6">301. Core Rules</a>
  <a href="#or-h2-7">302. Area Rules</a>
  <a href="#or-h2-8">303. Starting the Game</a>
  <a href="#or-h2-9">304. Advanced Effect Rules</a>
  <a href="#or-h2-10">305. Ability List</a>
  <a href="#or-h1-5" style="font-weight:700">Revision Log</a>
  <a href="#or-h2-11">1. 2026.06.16 - Version 1.00</a>
  <a href="#or-h2-12">2. 2026.06.24 - Version 1.01</a>
  <a href="#or-h2-13">3. 2026.07.23 - Version 1.02</a>
  <a href="#or-h2-14">4. 2026.08.12 - Version 1.03</a>
</nav>

<div class="pd-sec" id="or-h1-1">
<h3><span class="pd-ref">0.</span> Preface</h3>
<p><span class="pd-ref">001.</span> MARVEL HERO RUSH Trading Card Game is a trading card game developed based on the MARVEL IP, hereinafter referred to as the [Game].</p>
<p><span class="pd-ref">002.</span> The Game is set against a multiverse in which energy continues to run out of control. Incursion events cause timelines to become entangled and erode one another, placing countless universes on the brink of destruction. Players take on the role of Time Guardians. To protect their respective universes, they unite with forces from across the multiverse and fight together. Fate has brought everyone together at this moment - a dimensional war is about to begin!</p>
<p><span class="pd-ref">003.</span> The Comprehensive Rules provide detailed explanations of the rules of MARVEL HERO RUSH, allowing players to find the most complete answers available for the Game.</p>
</div>
<div class="pd-sec" id="or-h1-2">
<h3><span class="pd-ref">1.</span> Game Basics</h3>
<h4 id="or-h2-1"><span class="pd-ref">101.</span> Deck Construction Rules</h4>
<h4 class="or-sub"><span class="pd-ref">101.1.</span> Deck Construction</h4>
<p><span class="pd-ref">101.1.a.</span> Before playing the Game, each player must prepare a Deck.</p>
<p><span class="pd-ref">101.1.b.</span> A Deck is constructed with exactly 50 Characters. It cannot contain more or fewer than 50 cards.</p>
<p><span class="pd-ref">101.1.c.</span> The Characters used to construct a Deck may contain no more than 2 colors.</p>
<p><span class="pd-ref">101.1.d.</span> A Deck may contain no more than 3 cards with the same Character name.</p>
<h4 class="or-sub"><span class="pd-ref">101.2.</span> Rush Point Deck Construction</h4>
<p><span class="pd-ref">101.2.a.</span> Before playing the Game, each player must prepare a Rush Point Deck.</p>
<p><span class="pd-ref">101.2.b.</span> A Rush Point Deck consists of 9 Rush Points.</p>
<p><span class="pd-ref">101.2.c.</span> There are no special restrictions on which Rush Points may be used to construct a Rush Point Deck.</p>
<h4 id="or-h2-2"><span class="pd-ref">102.</span> Game Areas</h4>
<p><span class="pd-ref">102.1.</span> Game Areas are the areas involved in gameplay. Game Areas include the FIELD and Off-field areas.</p>
<p><span class="pd-ref">102.2.</span> The FIELD contains the BATTLE and BASE.</p>
<p><span class="pd-ref">102.3.</span> The BATTLE contains the FRONT, WING areas, and BACK.</p>
<p><span class="pd-ref">102.4.</span> Off-field areas include the Deck, Rush Point Deck, Timeline, RETREAT, VOID, and HAND.</p>
<p><span class="pd-ref">102.5.</span> Each player has their own BATTLE, BASE, Deck, Rush Point Deck, Timeline, RETREAT, VOID, and HAND.</p>
<h4 id="or-h2-3"><span class="pd-ref">103.</span> Ways to Win</h4>
<p><span class="pd-ref">103.1.</span> If a player fulfills any one of the following conditions, that player wins the game, the opposing player loses the game, and the game ends.</p>
<p><span class="pd-ref">103.1.a.</span> There are 9 Rush Points in that player&#x27;s Timeline.</p>
<p><span class="pd-ref">103.1.b.</span> The opposing player&#x27;s Deck contains 0 cards.</p>
<p><span class="pd-ref">103.1.c.</span> A card effect resolves and declares that player the winner of the game.</p>
</div>
<div class="pd-sec" id="or-h1-3">
<h3><span class="pd-ref">2.</span> Card Types</h3>
<h4 id="or-h2-4"><span class="pd-ref">201.</span> Characters</h4>
<p><span class="pd-ref">201.1.</span> Characters are one of the types of cards used by players to play the Game and are used for Deck construction.</p>
<p><span class="pd-ref">201.2.</span> Characters fall within the definitions of [Card] and [Cards].</p>
<p><span class="pd-ref">201.3.</span> The information on the front of a Character includes COLOR, LEVEL, NAME, SEASON, trait, Effect, RANGE, ATTACK POWER, card number, RARITY, color indicator, and copyright mark.</p>
<p><span class="pd-ref">201.4.</span> Even if a Character changes into another card type, it generally does not lose the front-face information listed above.</p>
<h4 class="or-sub"><span class="pd-ref">201.5.</span> COLOR</h4>
<p><span class="pd-ref">201.5.a.</span> A Character&#x27;s color is generally shown in the upper-left corner of its front face using a gem icon. The color of the gem is the Character&#x27;s color.</p>
<p><span class="pd-ref">201.5.b.</span> There are 6 Character colors in total: red, yellow, blue, green, orange, and purple.</p>
<p><span class="pd-ref">201.5.c.</span> Character color is related to Deck construction. (See 101.1.c. for details.)</p>
<p><span class="pd-ref">201.5.d.</span> Character color is generally used as a reference by card effects.</p>
<h4 class="or-sub"><span class="pd-ref">201.6.</span> LEVEL</h4>
<p><span class="pd-ref">201.6.a.</span> A Character&#x27;s level is generally shown in the upper-left corner of its front face using the word LEVEL and a number. The number is the Character&#x27;s level, hereinafter referred to as [Lv].</p>
<p><span class="pd-ref">201.6.b.</span> There are 6 Character levels in total: Lv1, Lv2, Lv3, Lv4, Lv5, and Lv6.</p>
<p><span class="pd-ref">201.6.c.</span> Character level is related to CALL. (See 301.19. for details.)</p>
<p><span class="pd-ref">201.6.e.</span> Character level is generally used as a reference by card effects.</p>
<h4 class="or-sub"><span class="pd-ref">201.7.</span> NAME</h4>
<p><span class="pd-ref">201.7.a.</span> A Character&#x27;s name is generally located around the center of its front face.</p>
<p><span class="pd-ref">201.7.b.</span> A Character&#x27;s name includes all text in the name, including punctuation, titles, and personal names.</p>
<p><span class="pd-ref">201.7.c.</span> A Character&#x27;s name is the sole basis for distinguishing different cards. Cards with the same Character name are treated as the same card.</p>
<p><span class="pd-ref">201.7.d.</span> Cards whose Character names are printed in different languages but represent the same content are also treated as having the same Character name.</p>
<p><span class="pd-ref">201.7.e.</span> Due to product characteristics, cards with the same Character name may sometimes have different card numbers and rarities.</p>
<p><span class="pd-ref">201.7.f.</span> Character names are related to Deck construction. (See 101.1.d. for details.)</p>
<p><span class="pd-ref">201.7.g.</span> Character names are generally used as references by card effects.</p>
<h4 class="or-sub"><span class="pd-ref">201.8.</span> SEASON</h4>
<p><span class="pd-ref">201.8.a.</span> A Character&#x27;s environment is generally shown below and to the left of its name using an S and a number. The number is the Character&#x27;s environment.</p>
<p><span class="pd-ref">201.8.b.</span> Character environments are updated along with products and may periodically increase in numerical order.</p>
<p><span class="pd-ref">201.8.c.</span> Character environments are related to Game events.</p>
<h4 class="or-sub"><span class="pd-ref">201.9.</span> Trait</h4>
<p><span class="pd-ref">201.9.a.</span> A Character&#x27;s trait is generally shown below and to the right of its name in italic text. The italic text is the Character&#x27;s trait.</p>
<p><span class="pd-ref">201.9.b.</span> Character traits are generally used as references by card effects.</p>
<h4 class="or-sub"><span class="pd-ref">201.10.</span> Effects</h4>
<p><span class="pd-ref">201.10.a.</span> A Character&#x27;s effects are generally located directly below its name.</p>
<p><span class="pd-ref">201.10.b.</span> Character Effects include Effect Type, Effect Text, and Ability.</p>
<p><span class="pd-ref">201.10.c.</span> Effect Types include Trigger Effect (Trig Effect), Auto Effect (Auto Effect), and Activated Effect (Acti Effect).</p>
<h4 class="or-sub"><span class="pd-ref">201.10.d.</span> Trigger Effect (Trig Effect)</h4>
<p><span class="pd-ref">201.10.d.1.</span> Trigger Effects are generally marked with white text on a red background. The Effect Location and Condition that follow are generally marked with white text on a black background and separated by a slash; the Effect Text follows immediately afterward.</p>
<p><span class="pd-ref">201.10.d.2.</span> A Trigger Effect is an Effect that triggers when its Condition is met while the card is in the corresponding Effect Location. There may sometimes be additional Conditions.</p>
<p><span class="pd-ref">201.10.d.3.</span> The Effect Text is the content that must be resolved.</p>
<h4 class="or-sub"><span class="pd-ref">201.10.e.</span> Auto Effect (Auto Effect)</h4>
<p><span class="pd-ref">201.10.e.1.</span> Auto Effects are generally marked with white text on a green background. The Effect Location and Condition that follow are generally marked with white text on a black background and separated by a slash; the Effect Text follows immediately afterward.</p>
<p><span class="pd-ref">201.10.e.2.</span> An Auto Effect is an Effect that continuously applies while the card is in the corresponding Effect Location. There may sometimes be additional Conditions.</p>
<p><span class="pd-ref">201.10.e.3.</span> The Effect Text is the content that must be resolved.</p>
<h4 class="or-sub"><span class="pd-ref">201.10.f.</span> Activated Effect (Acti Effect)</h4>
<p><span class="pd-ref">201.10.f.1.</span> Activated Effects are generally marked with white text on a blue background. The Effect Location and Condition that follow are generally marked with white text on a black background and separated by a slash; the Effect Text follows immediately afterward.</p>
<p><span class="pd-ref">201.10.f.2.</span> An Activated Effect is an Effect that the card&#x27;s controller may activate during their Action Phase while the card is in the corresponding Effect Location. There may sometimes be additional Conditions.</p>
<p><span class="pd-ref">201.10.f.3.</span> There is another type of Activated Effect in which the word COUNTER appears before Activated. If the card is in the corresponding Effect Location, its controller may activate that Effect during their own Action Phase, during either player&#x27;s Counter Phase, and during the Counter Step of the Battle Phase. There may sometimes be additional Conditions.</p>
<p><span class="pd-ref">201.10.f.4.</span> The Effect Text is the content that must be resolved.</p>
<h4 class="or-sub"><span class="pd-ref">201.10.g.</span> Ability</h4>
<p><span class="pd-ref">201.10.g.1.</span> Ability is generally located at the upper-left of the Effect Text.</p>
<p><span class="pd-ref">201.10.g.2.</span> An Ability is an Effect for which the Effect Type and Effect Text are omitted. It is generally marked with white text on a black background.</p>
<h4 class="or-sub"><span class="pd-ref">201.11.</span> RANGE</h4>
<p><span class="pd-ref">201.11.a.</span> A Character&#x27;s Attack Range is generally shown in the lower-right corner of its front face using R, a dash, and a number. The number is the Character&#x27;s Attack Range, hereinafter referred to as [R].</p>
<p><span class="pd-ref">201.11.b.</span> A Character&#x27;s Attack Range is generally related to that Character&#x27;s attacks. (See 303.2.a.4.3.1.1. for details.)</p>
<p><span class="pd-ref">201.11.c.</span> A Character&#x27;s Attack Range is generally used as a reference by card effects.</p>
<h4 class="or-sub"><span class="pd-ref">201.12.</span> ATTACK POWER</h4>
<p><span class="pd-ref">201.12.a.</span> A Character&#x27;s Attack Power is generally shown to the right of its Attack Range using a number. That number is the Character&#x27;s Attack Power.</p>
<p><span class="pd-ref">201.12.b.</span> A Character&#x27;s Attack Power is generally related to that Character&#x27;s battles. (See 303.2.a.4.3.3.1. for details.)</p>
<p><span class="pd-ref">201.12.c.</span> A Character&#x27;s Attack Power is generally used as a reference by card effects.</p>
<h4 class="or-sub"><span class="pd-ref">201.13.</span> Card Number</h4>
<p><span class="pd-ref">201.13.a.</span> A Character&#x27;s card number is generally located in the upper-right corner of its front face.</p>
<p><span class="pd-ref">201.13.b.</span> A Character&#x27;s card number identifies its source and number. The portion to the left of the dash indicates the Game product in which the card appears, and the portion to the right indicates its number within that product.</p>
<h4 class="or-sub"><span class="pd-ref">201.14.</span> RARITY</h4>
<p><span class="pd-ref">201.14.a.</span> A Character&#x27;s rarity is generally shown to the right of the card number using English letters. Those letters indicate the Character&#x27;s rarity.</p>
<p><span class="pd-ref">201.14.b.</span> Character rarities include R (Rare), SR (Super Rare), GR (Grand Rare), UR (Ultimate Rare), MR (Level 1 Alternate Art), SEC (Level 2 Alternate Art), HR (Level 3 Alternate Art), LR (Legendary Alternate Art), PR (Promotional Rare), ER (Event Rare), and TR (Treasure Rare).</p>
<h4 class="or-sub"><span class="pd-ref">201.15.</span> Color Indicator</h4>
<p><span class="pd-ref">201.15.a.</span> A Character&#x27;s color indicator is generally located in the lower-left corner of its front face and is shown as a six-color light indicator. The illuminated color is the Character&#x27;s color, and the illuminated position can also help identify the card&#x27;s color.</p>
<h4 class="or-sub"><span class="pd-ref">201.16.</span> Copyright Mark</h4>
<p><span class="pd-ref">201.16.a.</span> A Character&#x27;s copyright mark is generally located at the far right of the color indicator. It includes the copyright mark, MARVEL, and JASON for identification; both are copyright holders of the Game.</p>
<h4 id="or-h2-5"><span class="pd-ref">202.</span> Rush Points</h4>
<p><span class="pd-ref">202.1.</span> Rush Points are one of the types of cards used by players to play the Game. They are used to construct a Rush Point Deck and are not included when constructing the main Deck.</p>
<p><span class="pd-ref">202.2.</span> Rush Points fall within the definitions of [Card] and [Cards].</p>
<p><span class="pd-ref">202.3.</span> Rush Points are generally related to the ways to win. (See 103.1.a. for details.)</p>
<p><span class="pd-ref">202.4.</span> The information on the front of a Rush Point includes its card number and rarity.</p>
<h4 class="or-sub"><span class="pd-ref">202.5.</span> Card Number</h4>
<p><span class="pd-ref">202.5.a.</span> A Rush Point&#x27;s card number is generally located in the upper-right corner of its front face.</p>
<p><span class="pd-ref">202.5.b.</span> A Rush Point&#x27;s card number identifies its source and number. The portion to the left of the dash indicates the Game product in which the card appears, and the portion to the right indicates its number within that product.</p>
<h4 class="or-sub"><span class="pd-ref">202.6.</span> Rarity</h4>
<p><span class="pd-ref">202.6.a.</span> A Rush Point&#x27;s rarity is generally shown to the right of the card number using English letters. Those letters indicate the Rush Point&#x27;s rarity.</p>
<p><span class="pd-ref">202.6.b.</span> Rush Point rarities include C (Common), MR (Level 1 Alternate Art), SEC (Level 2 Alternate Art), HR (Level 3 Alternate Art), LR (Legendary Alternate Art), PR (Promotional Rare), ER (Event Rare), and TR (Treasure Rare).</p>
</div>
<div class="pd-sec" id="or-h1-4">
<h3><span class="pd-ref">3.</span> Advanced Game Rules</h3>
<h4 id="or-h2-6"><span class="pd-ref">301.</span> Core Rules</h4>
<h4 class="or-sub"><span class="pd-ref">301.1.</span> Priority</h4>
<p><span class="pd-ref">301.1.a.</span> Effect text [cannot] &gt; effect text [can] &gt; rules text [cannot] &gt; rules text [can].</p>
<h4 class="or-sub"><span class="pd-ref">301.2.</span> Multiple Cards</h4>
<p><span class="pd-ref">301.2.a.</span> When an action in the Game simultaneously involves multiple cards, process it as the same action performed multiple times, one card at a time.</p>
<p><span class="pd-ref">301.2.a.1.</span> If, while carrying out those actions, a restriction makes it impossible to continue performing the action, no further actions are performed.</p>
<p><span class="pd-ref">301.2.a.2.</span> If cards being flipped include both Characters and Face-Down Cards, first turn the former Characters face-down, then flip the latter Face-Down Cards face-up.</p>
<p><span class="pd-ref">301.2.b.</span> When an effect in the Game simultaneously involves multiple cards, process it as the same effect performed multiple times, one card at a time.</p>
<h4 class="or-sub"><span class="pd-ref">301.3.</span> Card Owner</h4>
<p><span class="pd-ref">301.3.a.</span> The owner of a card is the player who is playing the Game with the Deck constructed using that card. This also includes the Rush Points and card tokens prepared by that player.</p>
<p><span class="pd-ref">301.3.b.</span> If a card is returned to the HAND, return that card to its owner&#x27;s HAND.</p>
<p><span class="pd-ref">301.3.c.</span> If a card is returned to the Deck, return that card to its owner&#x27;s Deck.</p>
<p><span class="pd-ref">301.3.d.</span> If a card is shuffled back into the Deck, shuffle that card into its owner&#x27;s Deck.</p>
<p><span class="pd-ref">301.3.e.</span> If a card Retreats, place that card into its owner&#x27;s RETREAT.</p>
<p><span class="pd-ref">301.3.f.</span> If a card is Pruned, place that card into its owner&#x27;s VOID.</p>
<p><span class="pd-ref">301.3.g.</span> If a Rush Point is returned to the Deck, return that card to its owner&#x27;s Rush Point Deck.</p>
<p><span class="pd-ref">301.3.h.</span> If a Rush Point is shuffled back into the Deck, shuffle that card into its owner&#x27;s Rush Point Deck.</p>
<h4 class="or-sub"><span class="pd-ref">301.4.</span> Card Controller</h4>
<p><span class="pd-ref">301.4.a.</span> The controller of a card is the player to whom the FIELD area containing that card belongs.</p>
<h4 class="or-sub"><span class="pd-ref">301.5.</span> Card Tokens</h4>
<p><span class="pd-ref">301.5.a.</span> If your Deck uses card tokens, you must prepare them in advance.</p>
<p><span class="pd-ref">301.5.b.</span> Card tokens are not included when constructing a player&#x27;s Deck.</p>
<p><span class="pd-ref">301.5.c.</span> Card tokens are placed in an area where they do not interfere with the Game.</p>
<p><span class="pd-ref">301.5.d.</span> A player may look at the card tokens they prepared at any time, but may not look at card tokens prepared by the opponent.</p>
<p><span class="pd-ref">301.5.e.</span> Once a card token leaves the FIELD, return it to its original location.</p>
<p><span class="pd-ref">301.5.f.</span> Important information about a card token, such as its name and card type, is written on the token.</p>
<h4 class="or-sub"><span class="pd-ref">301.6.</span> Original</h4>
<p><span class="pd-ref">301.6.a.</span> [Original] refers to the information printed on the front of a card.</p>
<h4 class="or-sub"><span class="pd-ref">301.7.</span> This Card</h4>
<p><span class="pd-ref">301.7.a.</span> [This Card] refers to the card that has the effect and is also the source of that effect.</p>
<p><span class="pd-ref">301.7.b.</span> If a card effect applies to its own source (that is, [This Card] or the card that has that effect), that card effect does not designate a target.</p>
<h4 class="or-sub"><span class="pd-ref">301.8.</span> Minimum and Maximum Character Attack Power</h4>
<p><span class="pd-ref">301.8.a.</span> The minimum Attack Power of a Character is 0. There is no maximum.</p>
<p><span class="pd-ref">301.8.b.</span> If an effect reduces a Character&#x27;s Attack Power to the minimum value, any amount of reduction beyond that minimum still exists.</p>
<h4 class="or-sub"><span class="pd-ref">301.9.</span> Injured Characters</h4>
<p><span class="pd-ref">301.9.a.</span> A Character is injured when its current Attack Power on the FIELD is lower than its original Attack Power but is not 0.</p>
<h4 class="or-sub"><span class="pd-ref">301.10.</span> Minimum and Maximum Character Lv</h4>
<p><span class="pd-ref">301.10.a.</span> The minimum Lv of a Character is 0. There is no maximum.</p>
<p><span class="pd-ref">301.10.b.</span> If an effect reduces a Character&#x27;s Lv to the minimum value, any amount of reduction beyond that minimum still exists.</p>
<h4 class="or-sub"><span class="pd-ref">301.11.</span> Minimum and Maximum Character R</h4>
<p><span class="pd-ref">301.11.a.</span> The minimum R of a Character is 0. There is no maximum.</p>
<p><span class="pd-ref">301.11.b.</span> If an effect reduces a Character&#x27;s R to the minimum value, any amount of reduction beyond that minimum still exists.</p>
<h4 class="or-sub"><span class="pd-ref">301.12.</span> PLACE Card</h4>
<p><span class="pd-ref">301.12.a.</span> To PLACE a card means to put that card face-up into the specified area.</p>
<h4 class="or-sub"><span class="pd-ref">301.13.</span> SET Card</h4>
<p><span class="pd-ref">301.13.a.</span> To SET a card means to put that card face-down into the specified area.</p>
<h4 class="or-sub"><span class="pd-ref">301.14.</span> Turn a Card Face-down</h4>
<p><span class="pd-ref">301.14.a.</span> A BASE card is turned face-down when any of the following occurs. Turn that card so its back is facing up, refresh its state, and end all effects that were already applying to that card.</p>
<p><span class="pd-ref">301.14.a.1.</span> A Character resolves an effect that says [Turn a Character Face-down].</p>
<p><span class="pd-ref">301.14.a.2.</span> A Character resolves an effect that says [Flip a Card].</p>
<h4 class="or-sub"><span class="pd-ref">301.15.</span> Discard a Card</h4>
<p><span class="pd-ref">301.15.a.</span> A card is discarded and placed into the RETREAT when any of the following occurs.</p>
<p><span class="pd-ref">301.15.a.1.</span> A card in the HAND is resolved by the rule action [Discard from HAND].</p>
<p><span class="pd-ref">301.15.a.2.</span> A card in the HAND is resolved by the effect [Discard from HAND].</p>
<p><span class="pd-ref">301.15.a.3.</span> A card in the Deck is resolved by the effect [Discard a Card].</p>
<h4 class="or-sub"><span class="pd-ref">301.16.</span> Retreat Card</h4>
<p><span class="pd-ref">301.16.a.</span> A card on the FIELD is Retreated and placed into RETREAT when any of the following occurs.</p>
<p><span class="pd-ref">301.16.a.1.</span> A Character&#x27;s Attack Power is reduced to 0 by an effect.</p>
<p><span class="pd-ref">301.16.a.2.</span> A Character is resolved by the rule action [Retreat a Character].</p>
<p><span class="pd-ref">301.16.a.3.</span> A Character is resolved by the effect [Retreat a Character].</p>
<p><span class="pd-ref">301.16.a.4.</span> An Attached Card is resolved by the effect [Retreat a Card].</p>
<p><span class="pd-ref">301.16.a.5.</span> A Face-Down Card is resolved by the rule action [Retreat a Card].</p>
<p><span class="pd-ref">301.16.a.6.</span> A Face-Down Card is resolved by the effect [Retreat a Card].</p>
<p><span class="pd-ref">301.16.b.</span> Once a Character&#x27;s Attack Power becomes 0, the Retreat result is locked in and that Character must Retreat.</p>
<h4 class="or-sub"><span class="pd-ref">301.17.</span> Prune Card</h4>
<p><span class="pd-ref">301.17.a.</span> To Prune a Card means to place that card into VOID.</p>
<h4 class="or-sub"><span class="pd-ref">301.18.</span> Swap Card</h4>
<p><span class="pd-ref">301.18.a.</span> To Swap a Card means to exchange the positions of 2 cards with each other.</p>
<p><span class="pd-ref">301.18.b.</span> The cards being swapped exchange their respective current states.</p>
<p><span class="pd-ref">301.18.c.</span> The cards being swapped exchange their respective current Attached Cards.</p>
<p><span class="pd-ref">301.18.d.</span> If 2 cards on the FIELD are swapped with each other, both cards are treated as moving.</p>
<p><span class="pd-ref">301.18.e.</span> If 2 cards in different areas other than the HAND and Deck are swapped with each other, both cards are treated as being placed.</p>
<p><span class="pd-ref">301.18.f.</span> If 1 card in the HAND is swapped with a card in another area, the former is treated as being placed and the latter is treated as moving.</p>
<p><span class="pd-ref">301.18.g.</span> If 1 card in the Deck is swapped with a card in another area, the former is treated as being placed and the latter is treated as moving.</p>
<p><span class="pd-ref">301.18.h.</span> If swapping a card would cause that card to move, but an effect prevents that card from moving, the swap cannot be resolved.</p>
<h4 class="or-sub"><span class="pd-ref">301.19.</span> CALL</h4>
<p><span class="pd-ref">301.19.a.</span> CALL a Lv3 or lower Character: PLACE the Character being called from the HAND onto your FIELD.</p>
<p><span class="pd-ref">301.19.b.</span> CALL a Lv4 or higher Character: Retreat 1 or more Characters on your FIELD whose combined Lv equals the Lv of the Character being called, then PLACE that Character from your HAND onto your FIELD.</p>
<p><span class="pd-ref">301.19.c.</span> If card Effect Text includes [CALL], that [CALL] follows this rule.</p>
<p><span class="pd-ref">301.19.d.</span> If rules text includes [CALL], that [CALL] follows this rule.</p>
<p><span class="pd-ref">301.19.e.</span> CALL is generally related to Action CALL. (See 303.2.a.3.1.2. for details.)</p>
<p><span class="pd-ref">301.19.f.</span> CALL is generally related to COUNTER CALL. (See 303.2.a.4.3.2.3.1. and 303.2.a.5.2.1. for details.)</p>
<h4 class="or-sub"><span class="pd-ref">301.20.</span> Weakness</h4>
<p><span class="pd-ref">301.20.a.</span> An empty BATTLE area belonging to a player is called a [Weakness].</p>
<h4 class="or-sub"><span class="pd-ref">301.21.</span> Face-Down Cards</h4>
<p><span class="pd-ref">301.21.a.</span> A Character may be placed face-down in the BASE by an effect or rule, or it may be turned face-down. When this happens, the Character becomes a Face-Down Card.</p>
<p><span class="pd-ref">301.21.b.</span> Face-Down Cards fall within the definitions of [Card] and [Cards].</p>
<p><span class="pd-ref">301.21.c.</span> A Face-Down Card loses its effects.</p>
<p><span class="pd-ref">301.21.d.</span> A Face-Down Card is treated as being in a non-public area.</p>
<p><span class="pd-ref">301.21.e.</span> Information on the front of a Face-Down Card cannot be used as a reference.</p>
<p><span class="pd-ref">301.21.f.</span> Each player may only look at their own Face-Down Cards.</p>
<p><span class="pd-ref">301.21.g.</span> When a player CALLS a Lv4 or higher Character, that player may Retreat 1 or more Face-Down Cards to satisfy all or part of that Character&#x27;s CALL requirement. Each Face-Down Card is treated as 1 Lv1 card for this purpose.</p>
<p><span class="pd-ref">301.21.h.</span> If a Face-Down Card leaves the FIELD, it goes to the new area while still treated as a Face-Down Card with its effects lost, then changes back to the card type and state appropriate for the new area.</p>
<h4 class="or-sub"><span class="pd-ref">301.22.</span> Flip a Face-Down Card Face-up</h4>
<p><span class="pd-ref">301.22.a.</span> To flip a Face-Down Card face-up means that an effect turns the Face-Down Card face-up. It is no longer a Face-Down Card and becomes a Character again.</p>
<p><span class="pd-ref">301.22.b.</span> A Character that changes back from a Face-Down Card is not subject to the restriction [A Character placed onto the FIELD during the current turn cannot perform BATTLE-BASE MOVE].</p>
<p><span class="pd-ref">301.22.c.</span> A Face-Down Card in the BASE must be turned face-up when any of the following occurs.</p>
<p><span class="pd-ref">301.22.c.1.</span> The Face-Down Card resolves an effect that says [Flip a Face-Down Card Face-up].</p>
<p><span class="pd-ref">301.22.c.2.</span> The Face-Down Card resolves an effect that says [Flip a Card].</p>
<p><span class="pd-ref">301.22.d.</span> If a Face-Down Card that is about to be flipped face-up would be restricted by the [UNIQUE] Ability, that Face-Down Card cannot be flipped face-up and must instead be revealed.</p>
<h4 class="or-sub"><span class="pd-ref">301.23.</span> BATTLE MOVE</h4>
<p><span class="pd-ref">301.23.a.</span> BATTLE MOVE means movement between BATTLE areas belonging to the same player.</p>
<p><span class="pd-ref">301.23.b.</span> If a card moves between BATTLE areas belonging to the same player due to an Effect, that movement is also treated as BATTLE MOVE.</p>
<h4 class="or-sub"><span class="pd-ref">301.24.</span> BATTLE-BASE MOVE</h4>
<p><span class="pd-ref">301.24.a.</span> BATTLE-BASE MOVE means movement between a BATTLE area and the BASE belonging to the same player.</p>
<p><span class="pd-ref">301.24.b.</span> If a card moves between a BATTLE area and the BASE belonging to the same player due to an Effect, that movement is also treated as BATTLE-BASE MOVE.</p>
<h4 class="or-sub"><span class="pd-ref">301.25.</span> Attach Character</h4>
<p><span class="pd-ref">301.25.a.</span> A Character may be placed onto the FIELD or moved by an effect and stacked underneath another Character. The former Character then becomes an Attached Card.</p>
<p><span class="pd-ref">301.25.b.</span> An Attached Card cannot itself perform another Attach action to the card it is attached to.</p>
<p><span class="pd-ref">301.25.c.</span> An Attached Card follows the card it is attached to. The card it is attached to does not follow its Attached Card.</p>
<p><span class="pd-ref">301.25.d.</span> If a single Attached Card follows the card it is attached to back to the HAND, after the attached-to card returns to the HAND, the owner of the Attached Card returns that Attached Card to their HAND.</p>
<p><span class="pd-ref">301.25.e.</span> If a single Attached Card follows the card it is attached to back to the top of the Deck, after the attached-to card returns to the top of the Deck, the owner of the Attached Card returns that Attached Card to the top of their Deck.</p>
<p><span class="pd-ref">301.25.f.</span> If a single Attached Card follows the card it is attached to back to the bottom of the Deck, after the attached-to card returns to the bottom of the Deck, the owner of the Attached Card returns that Attached Card to the bottom of their Deck.</p>
<p><span class="pd-ref">301.25.g.</span> If multiple Attached Cards follow the card they are attached to back to the HAND, after the attached-to card returns to the HAND, the owner of those Attached Cards returns them to their HAND one at a time in the order in which they were attached. For smoother gameplay, these multiple actions are carried out together.</p>
<p><span class="pd-ref">301.25.h.</span> If multiple Attached Cards follow the card they are attached to back to the top of the Deck, after the attached-to card returns to the top of the Deck, the owner of those Attached Cards returns them to the top of their Deck one at a time in the order in which they were attached.</p>
<p><span class="pd-ref">301.25.i.</span> If multiple Attached Cards follow the card they are attached to back to the bottom of the Deck, after the attached-to card returns to the bottom of the Deck, the owner of those Attached Cards returns them to the bottom of their Deck one at a time in the order in which they were attached.</p>
<p><span class="pd-ref">301.25.j.</span> If multiple Attached Cards follow the card they are attached to when it is shuffled back into the Deck, after the attached-to card is shuffled back into the Deck, the owner of those Attached Cards shuffles them back into their Deck one at a time in the order in which they were attached. For smoother gameplay, these multiple actions are carried out together.</p>
<p><span class="pd-ref">301.25.k.</span> An Attached Card is considered to be in the same area as the card it is attached to, but it does not count toward that area&#x27;s card limit.</p>
<p><span class="pd-ref">301.25.l.</span> If the card to which an Attached Card is attached is no longer a Character, place its Attached Cards into the RETREAT.</p>
<p><span class="pd-ref">301.25.m.</span> Attached Cards must be stacked underneath a Character in the order in which they were attached. A later Attached Card is stacked below an earlier Attached Card.</p>
<p><span class="pd-ref">301.25.n.</span> A player cannot change the order of Attached Cards stacked underneath a Character.</p>
<h4 class="or-sub"><span class="pd-ref">301.26.</span> Detach Attached Card</h4>
<p><span class="pd-ref">301.26.a.</span> An Attached Card is detached when an effect causes it to stop being stacked underneath a Character and move to a specified area on the FIELD. The Attached Card then becomes a Character again.</p>
<p><span class="pd-ref">301.26.b.</span> detach is treated as movement.</p>
<h4 class="or-sub"><span class="pd-ref">301.27.</span> Look At</h4>
<p><span class="pd-ref">301.27.a.</span> To [Look At] means to confirm the front-face information of the target card without needing to show that information to the opponent.</p>
<h4 class="or-sub"><span class="pd-ref">301.28.</span> Reveal</h4>
<p><span class="pd-ref">301.28.a.</span> To [Reveal] means for both players to confirm the front-face information of the target card.</p>
<p><span class="pd-ref">301.28.b.</span> A card that has been revealed does not leave its current position.</p>
<h4 class="or-sub"><span class="pd-ref">301.29.</span> Random</h4>
<p><span class="pd-ref">301.29.a.</span> When the front-face information of a group of cards cannot be determined, the other player designates the required action for those cards.</p>
<h4 class="or-sub"><span class="pd-ref">301.30.</span> Shuffle</h4>
<p><span class="pd-ref">301.30.a.</span> Shuffle means to return the target card to the Deck, then shuffle the Deck.</p>
<h4 class="or-sub"><span class="pd-ref">301.31.</span> GAINED</h4>
<p><span class="pd-ref">301.31.a.</span> The term [GAINED] means to gain Lv±X, R±X, Attack Power ±X, an Ability, an Effect, a trait, and so on.</p>
<h4 class="or-sub"><span class="pd-ref">301.32.</span> Lose</h4>
<p><span class="pd-ref">301.32.a.</span> To [Lose] means to lose Lv±, R±, Attack Power ±, an Ability, an effect, a trait, and so on.</p>
<p><span class="pd-ref">301.32.a.1.</span> Losing Lv±, R±, or Attack Power ± means that the corresponding ± modification does not apply.</p>
<p><span class="pd-ref">301.32.b.</span> If [GAINED] and [Lose] apply to the same content of the same object, [Lose] takes precedence over [GAINED].</p>
<h4 class="or-sub"><span class="pd-ref">301.33.</span> Lose Effects</h4>
<p><span class="pd-ref">301.33.a.</span> To lose effects means to lose all effect types, effect text, and abilities. Any effects gained afterward are also lost.</p>
<h4 class="or-sub"><span class="pd-ref">301.34.</span> Up to X</h4>
<p><span class="pd-ref">301.34.a.</span> [Up to X] indicates an optional range for an effect, from 0 through X.</p>
<p><span class="pd-ref">301.34.b.</span> If a player chooses 0, the effect is treated as not having resolved.</p>
<h4 class="or-sub"><span class="pd-ref">301.35.</span> Any Number</h4>
<p><span class="pd-ref">301.35.a.</span> [Any Number] indicates an optional range for an effect, from 0 through the maximum possible value.</p>
<p><span class="pd-ref">301.35.b.</span> If a player chooses 0, the effect is treated as not having resolved.</p>
<h4 class="or-sub"><span class="pd-ref">301.36.</span> Name Contains [A]</h4>
<p><span class="pd-ref">301.36.a.</span> [Name contains A] means that [A] appears in the card&#x27;s name, and the text of [A] must be continuous.</p>
<h4 class="or-sub"><span class="pd-ref">301.37.</span> Trait Contains [A]</h4>
<p><span class="pd-ref">301.37.a.</span> [Trait contains A] means that [A] appears in the card&#x27;s trait, and the text of [A] must be continuous.</p>
<h4 class="or-sub"><span class="pd-ref">301.38.</span> After Doing So</h4>
<p><span class="pd-ref">301.38.a.</span> If effect text contains [After doing so], the text after [After doing so] can only be resolved if all text before [After doing so] has been successfully resolved in full.</p>
<h4 class="or-sub"><span class="pd-ref">301.39.</span> Immunity</h4>
<p><span class="pd-ref">301.39.a.</span> [Immunity] means the card cannot be targeted by card effects.</p>
<h4 class="or-sub"><span class="pd-ref">301.40.</span> Lv, R, and Attack Power ±</h4>
<p><span class="pd-ref">301.40.a.</span> Only effects that grant Lv±X, R±X, or Attack Power ±X can satisfy corresponding ± conditions in effect text.</p>
<h4 class="or-sub"><span class="pd-ref">301.41.</span> Changes to Lv, R, and Attack Power</h4>
<p><span class="pd-ref">301.41.a.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from a Trigger Effect or Activated Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by a Trigger Effect or Activated Effect, the former effect ends completely.</p>
<p><span class="pd-ref">301.41.b.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from a Trigger Effect or Activated Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by an Auto Effect, the former effect ends completely.</p>
<p><span class="pd-ref">301.41.c.</span> If a card is already being affected by a change to Lv, R, or Attack Power from a Trigger Effect or Activated Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by an Auto Effect, the former effect ends completely.</p>
<p><span class="pd-ref">301.41.d.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by another Auto Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<p><span class="pd-ref">301.41.e.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by a Trigger Effect or Activated Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<p><span class="pd-ref">301.41.f.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power then receives an increase or decrease from an Auto Effect, apply the latter increase or decrease using the result of the former effect as the base value.</p>
<p><span class="pd-ref">301.41.g.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by an Auto Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<p><span class="pd-ref">301.41.h.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power then receives an increase or decrease from a Trigger Effect or Activated Effect, apply the latter increase or decrease using the result of the former effect as the base value.</p>
<p><span class="pd-ref">301.41.i.</span> If a card is already being affected by a change to Lv, R, or Attack Power from a Trigger Effect or Activated Effect, and that card&#x27;s Lv, R, or Attack Power then receives an increase or decrease from an Auto Effect, apply the latter increase or decrease using the result of the former effect as the base value.</p>
<p><span class="pd-ref">301.41.j.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by a Trigger Effect or Activated Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<p><span class="pd-ref">301.41.k.</span> If a card is already being affected by a change to Lv, R, or Attack Power from a Trigger Effect or Activated Effect, and that card&#x27;s Lv, R, or Attack Power then receives an increase or decrease from a Trigger Effect or Activated Effect, apply the latter increase or decrease using the result of the former effect as the base value.</p>
<p><span class="pd-ref">301.41.l.</span> Swapping Lv values with each other is treated as a Lv change.</p>
<p><span class="pd-ref">301.41.m.</span> Swapping R values with each other is treated as an R change.</p>
<p><span class="pd-ref">301.41.n.</span> Swapping Attack Power values with each other is treated as a Attack Power change.</p>
<p><span class="pd-ref">301.42.</span> If an effect causes a card to leave the FIELD first and another card to be placed onto the FIELD afterward, and the earlier part of the effect successfully removes the area&#x27;s restriction, then the card placed onto the FIELD by the later part of the effect is not subject to that area&#x27;s restriction.</p>
<p><span class="pd-ref">301.43.</span> If a rule action causes a card to leave the FIELD first and another card to be placed onto the FIELD afterward, and the earlier part successfully removes the area&#x27;s restriction, then the card placed onto the FIELD by the later part is not subject to that area&#x27;s restriction.</p>
<p><span class="pd-ref">301.44.</span> If an effect swaps 2 cards with each other, and the completed swap complies with the area&#x27;s restrictions, the 2 swapped cards are not subject to the area&#x27;s restrictions during that swap.</p>
<h4 class="or-sub"><span class="pd-ref">301.45.</span> Leave the FIELD</h4>
<p><span class="pd-ref">301.45.a.</span> To leave the FIELD means for a card on the FIELD to leave the FIELD and no longer be on the FIELD, becoming located in an Off-field area instead.</p>
<p><span class="pd-ref">301.45.b.</span> When a card leaves the FIELD, all of its states are refreshed in the new area and it becomes a new card.</p>
<p><span class="pd-ref">301.45.c.</span> When a card is in an Off-field area, it returns to its original state.</p>
<p><span class="pd-ref">301.45.d.</span> If a card whose card type has changed leaves the FIELD, it goes to the new area while retaining its changed card type, then changes back to the card type and state appropriate for the area it entered.</p>
<h4 class="or-sub"><span class="pd-ref">301.46.</span> All</h4>
<p><span class="pd-ref">301.46.a.</span> [All] means the selection range of the effect is the maximum possible value.</p>
<p><span class="pd-ref">301.46.b.</span> If the maximum possible value of [All] is 0, the effect is treated as not having resolved.</p>
<h4 class="or-sub"><span class="pd-ref">301.47.</span> Your Side</h4>
<p><span class="pd-ref">301.47.a.</span> If the effect of a card on the FIELD contains [your side], [your side] refers to that card&#x27;s controller.</p>
<p><span class="pd-ref">301.47.a.1.</span> If the effect of a card on the FIELD contains [when a card on your side is placed onto the FIELD], [your side] must refer to the controller of that [card].</p>
<p><span class="pd-ref">301.47.b.</span> If the effect of a card in an Off-field area contains [your side], [your side] refers to that card&#x27;s owner.</p>
<p><span class="pd-ref">301.47.b.1.</span> If the effect of a card in an Off-field area contains [when a card on your side is placed onto the FIELD], [your side] must refer to the controller of that [card].</p>
<h4 class="or-sub"><span class="pd-ref">301.48.</span> Opponent&#x27;s Side</h4>
<p><span class="pd-ref">301.48.a.</span> If the effect of a card on the FIELD contains [opponent&#x27;s side], [opponent&#x27;s side] refers to the player opposing that card&#x27;s controller.</p>
<p><span class="pd-ref">301.48.a.1.</span> If the effect of a card on the FIELD contains [when a card on the opponent&#x27;s side is placed onto the FIELD], [opponent&#x27;s side] must refer to the controller of that [card].</p>
<p><span class="pd-ref">301.48.b.</span> If the effect of a card in an Off-field area contains [opponent&#x27;s side], [opponent&#x27;s side] refers to the player opposing that card&#x27;s owner.</p>
<p><span class="pd-ref">301.48.b.1.</span> If the effect of a card in an Off-field area contains [when a card on the opponent&#x27;s side is placed onto the FIELD], [opponent&#x27;s side] must refer to the controller of that [card].</p>
<h4 class="or-sub"><span class="pd-ref">301.49.</span> Attacking</h4>
<p><span class="pd-ref">301.49.a.</span> [Attacking] means that an attack is being performed and the Game is in the battle process until that battle ends.</p>
<h4 class="or-sub"><span class="pd-ref">301.50.</span> Has Attacked</h4>
<p><span class="pd-ref">301.50.a.</span> [Has Attacked] means that the Character has previously performed an attack.</p>
<h4 class="or-sub"><span class="pd-ref">301.51.</span> Has Been Attacked</h4>
<p><span class="pd-ref">301.51.a.</span> [Has Been Attacked] means that the Character has previously been selected as an Attack Target.</p>
<h4 class="or-sub"><span class="pd-ref">301.52.</span> In Battle</h4>
<p><span class="pd-ref">301.52.a.</span> [In Battle] means that a battle is occurring and the Game is in the battle process until that battle ends.</p>
<h4 class="or-sub"><span class="pd-ref">301.53.</span> Has Battled</h4>
<p><span class="pd-ref">301.53.a.</span> [Has Battled] means that a battle has previously occurred involving that Character.</p>
<h4 id="or-h2-7"><span class="pd-ref">302.</span> Area Rules</h4>
<h4 class="or-sub"><span class="pd-ref">302.1.</span> FIELD</h4>
<p><span class="pd-ref">302.1.a.</span> The FIELD is the collective term for the BATTLE and BASE.</p>
<p><span class="pd-ref">302.1.b.</span> The FIELD is a public area.</p>
<h4 class="or-sub"><span class="pd-ref">302.2.</span> BATTLE</h4>
<p><span class="pd-ref">302.2.a.</span> The BATTLE is the collective term for the FRONT, WING areas, and BACK.</p>
<p><span class="pd-ref">302.2.b.</span> A Character belonging to the Turn Player can only attack while it is in the BATTLE. The Turn Player may also choose not to attack with it.</p>
<h4 class="or-sub"><span class="pd-ref">302.3.</span> FRONT</h4>
<p><span class="pd-ref">302.3.a.</span> The FRONT is an area where a player places Characters. Its limit is 1 card.</p>
<h4 class="or-sub"><span class="pd-ref">302.4.</span> WING areas</h4>
<p><span class="pd-ref">302.4.a.</span> The WING areas are 2 areas where a player places Characters. Each WING has a limit of 1 card.</p>
<h4 class="or-sub"><span class="pd-ref">302.5.</span> BACK</h4>
<p><span class="pd-ref">302.5.a.</span> The BACK is an area where a player places Characters. Its limit is 1 card.</p>
<h4 class="or-sub"><span class="pd-ref">302.6.</span> BASE</h4>
<p><span class="pd-ref">302.6.a.</span> The BASE is an area where a player places Characters and Face-Down Cards. Its limit is 6 cards.</p>
<h4 class="or-sub"><span class="pd-ref">302.7.</span> Off-field</h4>
<p><span class="pd-ref">302.7.a.</span> Off-field is the collective term for the RETREAT, VOID, Timeline, Deck, Rush Point Deck, and HAND.</p>
<h4 class="or-sub"><span class="pd-ref">302.8.</span> RETREAT</h4>
<p><span class="pd-ref">302.8.a.</span> The RETREAT is an area where a player places cards that have Retreated or been discarded. It has no limit.</p>
<p><span class="pd-ref">302.8.b.</span> Cards in the RETREAT are face-up and the RETREAT is a public area.</p>
<p><span class="pd-ref">302.8.c.</span> Cards in the RETREAT may be arranged in any order.</p>
<p><span class="pd-ref">302.8.d.</span> A player may look at cards in either player&#x27;s RETREAT at any time.</p>
<h4 class="or-sub"><span class="pd-ref">302.9.</span> VOID</h4>
<p><span class="pd-ref">302.9.a.</span> The VOID is an area where a player places Pruned cards. It has no limit.</p>
<p><span class="pd-ref">302.9.b.</span> Cards in the VOID are face-up and the VOID is a public area.</p>
<p><span class="pd-ref">302.9.c.</span> Cards in the VOID may be arranged in any order.</p>
<p><span class="pd-ref">302.9.d.</span> A player may look at cards in either player&#x27;s VOID at any time.</p>
<h4 class="or-sub"><span class="pd-ref">302.10.</span> Timeline</h4>
<p><span class="pd-ref">302.10.a.</span> The Timeline is an area where a player places Rush Points. It has no limit.</p>
<h4 class="or-sub"><span class="pd-ref">302.11.</span> Deck</h4>
<p><span class="pd-ref">302.11.a.</span> The Deck is the area where a player places their Deck face-down.</p>
<p><span class="pd-ref">302.11.b.</span> Every card in the Deck must remain face-down in a single stack, and the order of cards in the Deck cannot be changed except as instructed by the rules or effects.</p>
<p><span class="pd-ref">302.11.c.</span> Players cannot look at either their own Deck or the opponent&#x27;s Deck.</p>
<p><span class="pd-ref">302.11.d.</span> A player may confirm the number of cards in either player&#x27;s Deck at any time.</p>
<h4 class="or-sub"><span class="pd-ref">302.12.</span> Rush Point Deck</h4>
<p><span class="pd-ref">302.12.a.</span> The Rush Point Deck is the area where a player places their Rush Point Deck face-down.</p>
<p><span class="pd-ref">302.12.b.</span> Every card in the Rush Point Deck must remain face-down in a single stack, and the order of cards in the Rush Point Deck cannot be changed except as instructed by the rules or effects.</p>
<p><span class="pd-ref">302.12.c.</span> Players cannot look at either their own Rush Point Deck or the opponent&#x27;s Rush Point Deck.</p>
<p><span class="pd-ref">302.12.d.</span> A player may confirm the number of cards in either player&#x27;s Rush Point Deck at any time.</p>
<h4 class="or-sub"><span class="pd-ref">302.13.</span> HAND</h4>
<p><span class="pd-ref">302.13.a.</span> The HAND is the area where a player keeps cards that have been added to their HAND but have not yet been used. It has no limit.</p>
<p><span class="pd-ref">302.13.b.</span> To draw X cards means to add the top X cards of that player&#x27;s Deck to their HAND.</p>
<p><span class="pd-ref">302.13.c.</span> The HAND is a non-public area.</p>
<p><span class="pd-ref">302.13.d.</span> A player may arrange the cards in their HAND in any manner.</p>
<p><span class="pd-ref">302.13.e.</span> Each player may only look at their own HAND.</p>
<p><span class="pd-ref">302.13.f.</span> A player may confirm the number of cards in either player&#x27;s HAND at any time.</p>
<h4 id="or-h2-8"><span class="pd-ref">303.</span> Starting the Game</h4>
<p><span class="pd-ref">303.1.</span> When a game begins, prepare for the Game in the following order.</p>
<p><span class="pd-ref">303.1.a.</span> Each player thoroughly shuffles their legally constructed 50-card Character Deck, then places it face-down in their Deck area.</p>
<p><span class="pd-ref">303.1.b.</span> Each player places their Rush Point Deck, consisting of 9 Rush Points, face-down in their Rush Point Deck area.</p>
<p><span class="pd-ref">303.1.c.</span> The first player and second player must be determined by a method agreed upon by both players.</p>
<p><span class="pd-ref">303.1.d.</span> Each player draws 6 cards from the top of their Deck as their starting HAND.</p>
<p><span class="pd-ref">303.1.e.</span> Each player decides whether to adjust their starting HAND, with the first player deciding first, followed by the second player. A player who adjusts their starting HAND places the cards they wish to adjust face-down on the bottom of their Deck, draws the same number of cards from the top of their Deck, then shuffles their Deck.</p>
<p><span class="pd-ref">303.1.f.</span> The Game begins, and the first player starts their turn.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.</span> Game Flow</h4>
<p><span class="pd-ref">303.2.a.</span> Starting with the first player, turns proceed in the following order. When one player&#x27;s turn is complete, the other player begins their turn.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.1.</span> Start of Turn</h4>
<p><span class="pd-ref">303.2.a.1.1.</span> Trigger effects that trigger at the start of the turn.</p>
<p><span class="pd-ref">303.2.a.1.2.</span> After all Effects have finished resolving, the Start of Turn Phase ends and the next phase begins.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.2.</span> Draw Phase</h4>
<p><span class="pd-ref">303.2.a.2.1.</span> The Turn Player draws 2 cards.</p>
<p><span class="pd-ref">303.2.a.2.2.</span> After all effects have finished resolving, the Draw Phase ends and the next phase begins.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.3.</span> Action Phase</h4>
<p><span class="pd-ref">303.2.a.3.1.</span> During this phase, the Turn Player may perform the following actions in any order.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.3.1.1.</span> Base Deployment</h4>
<p><span class="pd-ref">303.2.a.3.1.1.1.</span> For this action, the Turn Player places 1 card from their HAND face-down into their BASE. After doing so, they draw 1 card.</p>
<p><span class="pd-ref">303.2.a.3.1.1.2.</span> The Turn Player may perform this action at most once during this phase each turn.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.3.1.2.</span> Action CALL</h4>
<p><span class="pd-ref">303.2.a.3.1.2.1.</span> For this action, the Turn Player performs 1 CALL for a Character.</p>
<p><span class="pd-ref">303.2.a.3.1.2.2.</span> The Turn Player may perform this action at most 3 times during this phase each turn.</p>
<p><span class="pd-ref">303.2.a.3.1.2.3.</span> During the first player&#x27;s first turn, the first player may perform this action at most once during this phase.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.3.1.3.</span> BATTLE-BASE MOVE</h4>
<p><span class="pd-ref">303.2.a.3.1.3.1.</span> For this action, 1 Character on the Turn Player&#x27;s FIELD performs 1 BATTLE-BASE MOVE.</p>
<p><span class="pd-ref">303.2.a.3.1.3.2.</span> Each Character on the Turn Player&#x27;s FIELD has 1 opportunity to perform BATTLE-BASE MOVE each turn.</p>
<p><span class="pd-ref">303.2.a.3.1.3.3.</span> A Character placed onto the FIELD during the current turn cannot perform BATTLE-BASE MOVE.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.3.1.4.</span> Activated Effects</h4>
<p><span class="pd-ref">303.2.a.3.1.4.1.</span> For this action, the Turn Player activates an Activated Effect or COUNTER-Activated Effect of one of their cards.</p>
<p><span class="pd-ref">303.2.a.3.2.</span> The Turn Player may declare the end of the Action Phase, after which the next phase begins.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.4.</span> Battle Phase</h4>
<p><span class="pd-ref">303.2.a.4.1.</span> The first player skips this phase during their first turn.</p>
<p><span class="pd-ref">303.2.a.4.2.</span> During this phase, the Turn Player proceeds in the following order.</p>
<p><span class="pd-ref">303.2.a.4.2.1.</span> The Turn Player may, once, rearrange the BATTLE positions of up to 4 Characters in their BATTLE.</p>
<p><span class="pd-ref">303.2.a.4.2.1.1.</span> Rearranging is not treated as movement.</p>
<p><span class="pd-ref">303.2.a.4.2.2.</span> The Turn Player attacks with Characters in the order FRONT, WING areas, then BACK.</p>
<p><span class="pd-ref">303.2.a.4.3.</span> Each Character follows the battle process below in order.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.4.3.1.</span> Select Target Step</h4>
<p><span class="pd-ref">303.2.a.4.3.1.1.</span> In this step, a Character attacks by choosing 1 Character in the opponent&#x27;s BATTLE or an Weakness within its R (Attack Range) as the target, and a battle occurs.</p>
<p><span class="pd-ref">303.2.a.4.3.1.1.1.</span> The distance between the Turn Player&#x27;s BACK and their WING areas is 1.</p>
<p><span class="pd-ref">303.2.a.4.3.1.1.2.</span> The distance between the Turn Player&#x27;s WING areas and their FRONT is 1.</p>
<p><span class="pd-ref">303.2.a.4.3.1.1.3.</span> The distance between the Turn Player&#x27;s FRONT and the Opposing Player&#x27;s FRONT is 1.</p>
<p><span class="pd-ref">303.2.a.4.3.1.1.4.</span> The distance between the Opposing Player&#x27;s FRONT and their WING areas is 1.</p>
<p><span class="pd-ref">303.2.a.4.3.1.1.5.</span> The distance between the Opposing Player&#x27;s WING areas and their BACK is 1.</p>
<p><span class="pd-ref">303.2.a.4.3.1.2.</span> After all effects triggered during this step have finished resolving, this step ends and the next step begins.</p>
<p><span class="pd-ref">303.2.a.4.3.1.3.</span> If, due to effect resolution during this step, the attacking Character has no Attack Target within its R that complies with the attack rules, finish resolving all unresolved effects. If the Character still has no valid Attack Target within its R afterward, the battle ends. If a valid Attack Target within its R exists again, return to selecting an Attack Target.</p>
<p><span class="pd-ref">303.2.a.4.3.1.4.</span> If the attacking Character leaves the FIELD due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.1.5.</span> If the attacking Character becomes unable to attack due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.1.6.</span> If the original Attack Target becomes invalid under the attack rules during this step, finish resolving all unresolved effects, then return to selecting an Attack Target.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.4.3.2.</span> Counter Step</h4>
<p><span class="pd-ref">303.2.a.4.3.2.1.</span> During this step, players continuously alternate choosing 1 action at a time, beginning with the opponent choosing 1 action, followed by the Turn Player choosing 1 action.</p>
<p><span class="pd-ref">303.2.a.4.3.2.2.</span> If the original Attack Target becomes invalid under the attack rules during this step, finish resolving all unresolved effects, then return to the Select Target Step and select an Attack Target again.</p>
<p><span class="pd-ref">303.2.a.4.3.2.3.</span> The following 3 actions may be chosen during this step.</p>
<p><span class="pd-ref">303.2.a.4.3.2.3.1.</span> A player performs 1 COUNTER CALL for a Character with the [COUNTER] Ability.</p>
<p><span class="pd-ref">303.2.a.4.3.2.3.1.1.</span> During this phase, each player may perform this action at most once per turn.</p>
<p><span class="pd-ref">303.2.a.4.3.2.3.2.</span> A player activates a COUNTER-Activated Effect of one of their cards.</p>
<p><span class="pd-ref">303.2.a.4.3.2.3.3.</span> A player takes no action.</p>
<p><span class="pd-ref">303.2.a.4.3.2.4.</span> If both players consecutively choose to take no action, this step ends and the next step begins.</p>
<p><span class="pd-ref">303.2.a.4.3.2.5.</span> If, due to effect resolution during this step, the attacking Character has no Attack Target within its R that complies with the attack rules, finish resolving all unresolved effects. If the Character still has no valid Attack Target within its R afterward, the battle ends. If a valid Attack Target within its R exists again, return to the Select Target Step and select an Attack Target again.</p>
<p><span class="pd-ref">303.2.a.4.3.2.6.</span> If the attacking Character leaves the FIELD due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.2.7.</span> If the attacking Character becomes unable to attack due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.4.3.3.</span> Confirmation Step</h4>
<h4 class="or-sub"><span class="pd-ref">303.2.a.4.3.3.1.</span> Character vs. Character</h4>
<p><span class="pd-ref">303.2.a.4.3.3.1.1.</span> If the Turn Player&#x27;s Character has greater Attack Power than the Opposing Player&#x27;s Character, the Turn Player&#x27;s Character is determined to Win the Fight and the Opposing Player&#x27;s Character is determined to Lose the Fight. Retreat the Opposing Player&#x27;s Character.</p>
<p><span class="pd-ref">303.2.a.4.3.3.1.2.</span> If the Turn Player&#x27;s Character has less Attack Power than the Opposing Player&#x27;s Character, the Opposing Player&#x27;s Character is determined to Win the Fight and the Turn Player&#x27;s Character is determined to Lose the Fight. Retreat the Turn Player&#x27;s Character.</p>
<p><span class="pd-ref">303.2.a.4.3.3.1.3.</span> If the Turn Player&#x27;s Character has Attack Power equal to the Opposing Player&#x27;s Character, BOTH LOSE. Retreat both Characters.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.4.3.3.2.</span> Character vs. Weakness</h4>
<p><span class="pd-ref">303.2.a.4.3.3.2.1.</span> The Turn Player&#x27;s Character is determined to have successfully attacked a Weakness. PLACE the top card of that player&#x27;s Rush Point Deck into their Timeline.</p>
<p><span class="pd-ref">303.2.a.4.3.3.3.</span> After all effects triggered during this step have finished resolving, the battle ends.</p>
<p><span class="pd-ref">303.2.a.4.4.</span> Each Character on the Turn Player&#x27;s FIELD has 1 opportunity to attack each turn.</p>
<p><span class="pd-ref">303.2.a.4.5.</span> Once a player declares an attack with a Character, the battle process is locked in and must proceed.</p>
<p><span class="pd-ref">303.2.a.4.6.</span> If a Character&#x27;s R is 0, or there is no Attack Target within its R that complies with the attack rules, that Character cannot attack.</p>
<p><span class="pd-ref">303.2.a.4.7.</span> If the Turn Player chooses not to attack with a Character during this phase, that Character loses its original attack opportunity for the current turn.</p>
<p><span class="pd-ref">303.2.a.4.8.</span> When the Turn Player&#x27;s FRONT is reached in the attack order, or after the battle of a Character in the FRONT ends, if there is no Character in the FRONT, no Character there with an attack opportunity, or the Character there cannot attack, proceed to attacks from the WING areas.</p>
<p><span class="pd-ref">303.2.a.4.9.</span> When the Turn Player&#x27;s WING areas are reached in the attack order, or after the battle of a Character in a WING ends, if there is no Character in the WING areas, no Character there with an attack opportunity, or the Characters there cannot attack, proceed to attacks from the BACK.</p>
<p><span class="pd-ref">303.2.a.4.9.1.</span> If both WING areas each contain 1 Character, the Turn Player may choose the order in which those 2 Characters attack.</p>
<p><span class="pd-ref">303.2.a.4.10.</span> When the Turn Player&#x27;s BACK is reached in the attack order, or after the battle of a Character in the BACK ends, if there is no Character in the BACK, no Character there with an attack opportunity, or the Character there cannot attack, this phase ends and the next phase begins.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.5.</span> Counter Phase</h4>
<p><span class="pd-ref">303.2.a.5.1.</span> During this phase, players continuously alternate choosing 1 action at a time, beginning with the opponent choosing 1 action, followed by the Turn Player choosing 1 action.</p>
<p><span class="pd-ref">303.2.a.5.2.</span> The following 3 actions may be chosen during this phase.</p>
<p><span class="pd-ref">303.2.a.5.2.1.</span> A player performs 1 COUNTER CALL for a Character with the [COUNTER] Ability.</p>
<p><span class="pd-ref">303.2.a.5.2.1.1.</span> During this phase, each player may perform this action at most once per turn.</p>
<p><span class="pd-ref">303.2.a.5.2.2.</span> A player activates a COUNTER-Activated Effect of one of their cards.</p>
<p><span class="pd-ref">303.2.a.5.2.3.</span> A player takes no action.</p>
<p><span class="pd-ref">303.2.a.5.3.</span> If both players consecutively choose to take no action, this phase ends and the next phase begins.</p>
<h4 class="or-sub"><span class="pd-ref">303.2.a.6.</span> End Phase</h4>
<p><span class="pd-ref">303.2.a.6.1.</span> This phase proceeds in the following order.</p>
<p><span class="pd-ref">303.2.a.6.1.1.</span> Trigger effects that trigger at the end of the turn.</p>
<p><span class="pd-ref">303.2.a.6.1.1.1.</span> If, after effects that trigger at the end of the turn have finished resolving, a new effect that would trigger at the end of the turn is created, that effect cannot trigger because its timing has been missed.</p>
<p><span class="pd-ref">303.2.a.6.1.2.</span> Effects that apply for the current turn end.</p>
<p><span class="pd-ref">303.2.a.6.1.2.1.</span> If ending effects that apply for the current turn triggers a new effect that applies for the current turn, that effect resolves and then immediately ends.</p>
<p><span class="pd-ref">303.2.a.6.1.3.</span> If the Turn Player has more than 9 cards in their HAND, they discard cards until their HAND contains 9 cards.</p>
<p><span class="pd-ref">303.2.a.6.2.</span> Once all of the above matters in this phase have been completed, this phase ends, the turn is complete, and the other player begins their turn.</p>
<h4 id="or-h2-9"><span class="pd-ref">304.</span> Advanced Effect Rules</h4>
<h4 class="or-sub"><span class="pd-ref">304.1.</span> Trigger Effect (Trig Effect)</h4>
<p><span class="pd-ref">304.1.a.</span> The first sentence of a Trigger Effect&#x27;s effect text states the effect&#x27;s trigger timing. If the effect text immediately following it contains [may], the effect is an optional Trigger Effect and the player may choose whether or not to trigger it.</p>
<p><span class="pd-ref">304.1.b.</span> The first sentence of a Trigger Effect&#x27;s Effect Text states the Effect&#x27;s trigger timing. If the Effect Text immediately following it does not contain [may], the Effect is a MANDATORY EFFECT and the player must trigger it.</p>
<p><span class="pd-ref">304.1.c.</span> When an effect triggers, it resolves immediately.</p>
<p><span class="pd-ref">304.1.d.</span> Once an effect begins resolving, it must be resolved to the greatest extent possible.</p>
<p><span class="pd-ref">304.1.e.</span> If multiple effects trigger, the next effect cannot resolve until the current effect has finished resolving. Effects that have not yet resolved remain pending resolution.</p>
<p><span class="pd-ref">304.1.f.</span> If one player triggers multiple effects at the same timing, that player determines their resolution order.</p>
<p><span class="pd-ref">304.1.g.</span> If both players trigger multiple effects at the same timing, the Turn Player first determines the resolution order of their own effects, then the Opposing Player determines the resolution order of their own effects.</p>
<p><span class="pd-ref">304.1.g.1.</span> The Turn Player first declares triggered effects in their public areas, then the Opposing Player declares triggered effects in their public areas.</p>
<p><span class="pd-ref">304.1.g.2.</span> Neither player needs to declare the triggering of Trigger Effects in their HAND.</p>
<p><span class="pd-ref">304.1.g.3.</span> Each player must place any triggered Trigger Effects from their HAND into the resolution order.</p>
<p><span class="pd-ref">304.1.h.</span> If another effect triggers while an effect is resolving, finish resolving the current effect first, then resolve the derived Trigger Effect.</p>
<p><span class="pd-ref">304.1.i.</span> If one player triggers multiple effects during the resolution or processing of an effect or rule action, those effects are treated as having triggered at the same timing and are handled according to the same-timing rules.</p>
<p><span class="pd-ref">304.1.j.</span> Effects that trigger at a given timing and effects that are derived from rule processing at that same timing are treated as having triggered at the same timing and are handled according to the same-timing rules.</p>
<p><span class="pd-ref">304.1.k.</span> If, while triggered effects at the same timing are being resolved, the contents of a player&#x27;s HAND change and the changed HAND contains a Trigger Effect that also satisfies the conditions for that timing, that Trigger Effect in the HAND is also treated as having triggered at that timing.</p>
<h4 class="or-sub"><span class="pd-ref">304.2.</span> Activated Effect (Acti Effect)</h4>
<p><span class="pd-ref">304.2.a.</span> Once an Activated Effect is activated, it resolves immediately.</p>
<p><span class="pd-ref">304.2.b.</span> A player may only activate an Activated Effect if its effect text contains content that can be resolved.</p>
<p><span class="pd-ref">304.2.c.</span> If an Activated Effect&#x27;s effect text contains [After doing so], the player may only activate that effect if there is content before [After doing so] that can be resolved.</p>
<h4 id="or-h2-10"><span class="pd-ref">305.</span> Ability List</h4>
<h4 class="or-sub"><span class="pd-ref">305.1.</span> COUNTER</h4>
<p><span class="pd-ref">305.1.a.</span> The Effect of [COUNTER] is: Auto Effect (HAND): This card can be called using COUNTER CALL.</p>
<h4 class="or-sub"><span class="pd-ref">305.2.</span> BLOCK</h4>
<p><span class="pd-ref">305.2.a.</span> The Effect of [BLOCK] is: COUNTER-Activated Effect (BATTLE / Once per turn): If this card can be chosen as the Attack Target of an opponent&#x27;s attacking Character, change that Character&#x27;s Attack Target to this card.</p>
<h4 class="or-sub"><span class="pd-ref">305.3.</span> DOUBLE ATTACK</h4>
<p><span class="pd-ref">305.3.a.</span> The Effect of [DOUBLE ATTACK] is: Auto Effect (BATTLE): This card has a second attack opportunity.</p>
<h4 class="or-sub"><span class="pd-ref">305.4.</span> ASSAULT</h4>
<p><span class="pd-ref">305.4.a.</span> The Effect of [ASSAULT] is: Auto Effect (BATTLE): If this card Wins the Fight as a result of attacking, this card is determined to have successfully attacked a Weakness.</p>
<h4 class="or-sub"><span class="pd-ref">305.5.</span> AIR-ATTACK</h4>
<p><span class="pd-ref">305.5.a.</span> The Effect of [AIR-ATTACK] is: Auto Effect (BATTLE): Even if there is a Character in the opponent&#x27;s BATTLE, this card may attack the BATTLE area occupied by that Character as though it were a Weakness.</p>
<h4 class="or-sub"><span class="pd-ref">305.6.</span> UNIQUE</h4>
<p><span class="pd-ref">305.6.a.</span> The Effect of [UNIQUE] is: Auto Effect (FIELD): No other card with the same name as this card can exist on your FIELD. This Effect cannot be lost.</p>
</div>
<div class="pd-sec" id="or-h1-5">
<h3>Revision Log</h3>
<h4 id="or-h2-11"><span class="pd-ref">1.</span> 2026.06.16 - Version 1.00</h4>
<h4 id="or-h2-12"><span class="pd-ref">2.</span> 2026.06.24 - Version 1.01</h4>
<h4 class="or-sub">Deleted Entry</h4>
<p><span class="pd-ref">301.7.c.</span> If a card effect applies to its own source (that is, [This Card]), the state gained by [This Card] from that card effect follows [This Card]. [This Card] will not swap the state gained by [This Card] when it is swapped with another card. (See 301.17.b. for details.)</p>
<h4 class="or-sub">Revised Entries</h4>
<p><span class="pd-ref">301.7.b.</span> If a card effect applies to its own source (that is, [This Card]), that card effect does not designate a target.</p>
<p><span class="pd-ref">301.7.b.</span> If a card effect applies to its own source (that is, [This Card] or the card that has that effect), that card effect does not designate a target.</p>
<p><span class="pd-ref">303.2.a.4.8.</span> When the Turn Player&#x27;s FRONT is reached in the attack order, and until the battle of a Character in the FRONT ends, if there is no Character in the FRONT with an attack opportunity, proceed to attacks from the WING areas.</p>
<p><span class="pd-ref">303.2.a.4.8.</span> When the Turn Player&#x27;s FRONT is reached in the attack order, or after the battle of a Character in the FRONT ends, if there is no Character in the FRONT, no Character there with an attack opportunity, or the Character there cannot attack, proceed to attacks from the WING areas.</p>
<p><span class="pd-ref">303.2.a.4.9.</span> When the Turn Player&#x27;s WING areas are reached in the attack order, and until the battle of a Character in a WING ends, if there is no Character in the WING areas with an attack opportunity, proceed to attacks from the BACK.</p>
<p><span class="pd-ref">303.2.a.4.9.</span> When the Turn Player&#x27;s WING areas are reached in the attack order, or after the battle of a Character in a WING ends, if there is no Character in the WING areas, no Character there with an attack opportunity, or the Characters there cannot attack, proceed to attacks from the BACK.</p>
<p><span class="pd-ref">303.2.a.4.10.</span> When the Turn Player&#x27;s BACK is reached in the attack order, and until the battle of a Character in the BACK ends, if there is no Character in the BACK with an attack opportunity, this phase ends and the next phase begins.</p>
<p><span class="pd-ref">303.2.a.4.10.</span> When the Turn Player&#x27;s BACK is reached in the attack order, or after the battle of a Character in the BACK ends, if there is no Character in the BACK, no Character there with an attack opportunity, or the Character there cannot attack, this phase ends and the next phase begins.</p>
<p><span class="pd-ref">301.25.g.</span> If multiple Attached Cards follow the card they are attached to back to the HAND, after the attached-to card returns to the HAND, the owner of those Attached Cards returns them to their HAND one at a time in any order. For smoother gameplay, these multiple actions are carried out together.</p>
<p><span class="pd-ref">301.25.g.</span> If multiple Attached Cards follow the card they are attached to back to the HAND, after the attached-to card returns to the HAND, the owner of those Attached Cards returns them to their HAND one at a time in the order in which they were attached. For smoother gameplay, these multiple actions are carried out together.</p>
<p><span class="pd-ref">301.25.h.</span> If multiple Attached Cards follow the card they are attached to back to the top of the Deck, after the attached-to card returns to the top of the Deck, the owner of those Attached Cards returns them to the top of their Deck one at a time in any order.</p>
<p><span class="pd-ref">301.25.h.</span> If multiple Attached Cards follow the card they are attached to back to the top of the Deck, after the attached-to card returns to the top of the Deck, the owner of those Attached Cards returns them to the top of their Deck one at a time in the order in which they were attached.</p>
<p><span class="pd-ref">301.25.i.</span> If multiple Attached Cards follow the card they are attached to back to the bottom of the Deck, after the attached-to card returns to the bottom of the Deck, the owner of those Attached Cards returns them to the bottom of their Deck one at a time in any order.</p>
<p><span class="pd-ref">301.25.i.</span> If multiple Attached Cards follow the card they are attached to back to the bottom of the Deck, after the attached-to card returns to the bottom of the Deck, the owner of those Attached Cards returns them to the bottom of their Deck one at a time in the order in which they were attached.</p>
<p><span class="pd-ref">301.25.j.</span> If multiple Attached Cards follow the card they are attached to when it is shuffled back into the Deck, after the attached-to card is shuffled back into the Deck, the owner of those Attached Cards shuffles them back into their Deck one at a time in any order. For smoother gameplay, these multiple actions are carried out together.</p>
<p><span class="pd-ref">301.25.j.</span> If multiple Attached Cards follow the card they are attached to when it is shuffled back into the Deck, after the attached-to card is shuffled back into the Deck, the owner of those Attached Cards shuffles them back into their Deck one at a time in the order in which they were attached. For smoother gameplay, these multiple actions are carried out together.</p>
<h4 class="or-sub">Added Entries</h4>
<p><span class="pd-ref">301.25.m.</span> Attached Cards must be stacked underneath a Character in the order in which they were attached. A later Attached Card is stacked below an earlier Attached Card.</p>
<p><span class="pd-ref">301.25.n.</span> A player cannot change the order of Attached Cards stacked underneath a Character.</p>
<p><span class="pd-ref">303.2.a.4.3.1.4.</span> If the attacking Character leaves the FIELD due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.1.5.</span> If the attacking Character becomes unable to attack due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.2.6.</span> If the attacking Character leaves the FIELD due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.2.7.</span> If the attacking Character becomes unable to attack due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<h4 id="or-h2-13"><span class="pd-ref">3.</span> 2026.07.23 - Version 1.02</h4>
<h4 class="or-sub">Added Entries</h4>
<p><span class="pd-ref">301.14.a.2.</span> A Character resolves an effect that says [Flip a Card].</p>
<p><span class="pd-ref">301.22.c.</span> A Face-Down Card in the BASE must be turned face-up when any of the following occurs.</p>
<p><span class="pd-ref">301.22.c.1.</span> The Face-Down Card resolves an effect that says [Flip a Face-Down Card Face-up].</p>
<p><span class="pd-ref">301.22.c.2.</span> The Face-Down Card resolves an effect that says [Flip a Card].</p>
<p><span class="pd-ref">303.2.a.4.3.1.6.</span> If the original Attack Target becomes invalid under the attack rules during this step, finish resolving all unresolved effects, then return to selecting an Attack Target.</p>
<p><span class="pd-ref">303.2.a.6.1.1.1.</span> If, after effects that trigger at the end of the turn have finished resolving, a new effect that would trigger at the end of the turn is created, that effect cannot trigger because its timing has been missed.</p>
<p><span class="pd-ref">303.2.a.6.1.2.1.</span> If ending effects that apply for the current turn triggers a new effect that applies for the current turn, that effect resolves and then immediately ends.</p>
<h4 class="or-sub">Revised Entries</h4>
<p><span class="pd-ref">301.22.b.</span> A Character that changes back from a Face-Down Card does not have the state [placed onto the FIELD during the current turn].</p>
<p><span class="pd-ref">301.22.b.</span> A Character that changes back from a Face-Down Card is not subject to the restriction [A Character placed onto the FIELD during the current turn cannot perform BATTLE-BASE MOVE].</p>
<p><span class="pd-ref">303.2.a.4.3.1.3.</span> If the attacking Character&#x27;s R becomes 0 due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.1.3.</span> If, due to effect resolution during this step, the attacking Character has no Attack Target within its R that complies with the attack rules, finish resolving all unresolved effects. If the Character still has no valid Attack Target within its R afterward, the battle ends. If a valid Attack Target within its R exists again, return to selecting an Attack Target.</p>
<p><span class="pd-ref">303.2.a.4.3.2.5.</span> If the attacking Character&#x27;s R becomes 0 due to effect resolution during this step, finish resolving all unresolved effects, then end the battle.</p>
<p><span class="pd-ref">303.2.a.4.3.2.5.</span> If, due to effect resolution during this step, the attacking Character has no Attack Target within its R that complies with the attack rules, finish resolving all unresolved effects. If the Character still has no valid Attack Target within its R afterward, the battle ends. If a valid Attack Target within its R exists again, return to the Select Target Step and select an Attack Target again.</p>
<p><span class="pd-ref">301.41.d.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by another Auto Effect, the former effect ends completely.</p>
<p><span class="pd-ref">301.41.d.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by another Auto Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<p><span class="pd-ref">301.41.e.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by a Trigger Effect or Activated Effect, the former effect ends completely. However, because the former effect is a continuously applying Auto Effect change, the Auto Effect change ultimately becomes the final result.</p>
<p><span class="pd-ref">301.41.e.</span> If a card is already being affected by a change to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by a Trigger Effect or Activated Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<p><span class="pd-ref">301.41.g.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by an Auto Effect, use the result of the latter effect as the base value and apply the former increase or decrease to that value.</p>
<p><span class="pd-ref">301.41.g.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by an Auto Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<p><span class="pd-ref">301.41.j.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by a Trigger Effect or Activated Effect, use the result of the latter effect as the base value and apply the former increase or decrease to that value.</p>
<p><span class="pd-ref">301.41.j.</span> If a card is already being affected by an increase or decrease to Lv, R, or Attack Power from an Auto Effect, and that card&#x27;s Lv, R, or Attack Power is then changed by a Trigger Effect or Activated Effect, the former effect ends completely. If the latter change effect ends for a reason other than a new change effect, the former effect applies again.</p>
<h4 id="or-h2-14"><span class="pd-ref">4.</span> 2026.08.12 - Version 1.03</h4>
<h4 class="or-sub">Added Entries</h4>
<p><span class="pd-ref">301.2.a.1.</span> If, while carrying out those actions, a restriction makes it impossible to continue performing the action, no further actions are performed.</p>
<p><span class="pd-ref">301.2.a.2.</span> If cards being flipped include both Characters and Face-Down Cards, first turn the former Characters face-down, then flip the latter Face-Down Cards face-up.</p>
<p><span class="pd-ref">301.2.b.</span> When an effect in the Game simultaneously involves multiple cards, process it as the same effect performed multiple times, one card at a time.</p>
<p><span class="pd-ref">301.22.d.</span> If a Face-Down Card that is about to be flipped face-up would be restricted by the [UNIQUE] Ability, that Face-Down Card cannot be flipped face-up and must instead be revealed.</p>
<p><span class="pd-ref">301.46.</span> All</p>
<p><span class="pd-ref">301.46.a.</span> [All] means the selection range of the effect is the maximum possible value.</p>
<p><span class="pd-ref">301.46.b.</span> If the maximum possible value of [All] is 0, the effect is treated as not having resolved.</p>
<p><span class="pd-ref">301.47.</span> Your Side</p>
<p><span class="pd-ref">301.47.a.</span> If the effect of a card on the FIELD contains [your side], [your side] refers to that card&#x27;s controller.</p>
<p><span class="pd-ref">301.47.a.1.</span> If the effect of a card on the FIELD contains [when a card on your side is placed onto the FIELD], [your side] must refer to the controller of that [card].</p>
<p><span class="pd-ref">301.47.b.</span> If the effect of a card in an Off-field area contains [your side], [your side] refers to that card&#x27;s owner.</p>
<p><span class="pd-ref">301.47.b.1.</span> If the effect of a card in an Off-field area contains [when a card on your side is placed onto the FIELD], [your side] must refer to the controller of that [card].</p>
<p><span class="pd-ref">301.48.</span> Opponent&#x27;s Side</p>
<p><span class="pd-ref">301.48.a.</span> If the effect of a card on the FIELD contains [opponent&#x27;s side], [opponent&#x27;s side] refers to the player opposing that card&#x27;s controller.</p>
<p><span class="pd-ref">301.48.a.1.</span> If the effect of a card on the FIELD contains [when a card on the opponent&#x27;s side is placed onto the FIELD], [opponent&#x27;s side] must refer to the controller of that [card].</p>
<p><span class="pd-ref">301.48.b.</span> If the effect of a card in an Off-field area contains [opponent&#x27;s side], [opponent&#x27;s side] refers to the player opposing that card&#x27;s owner.</p>
<p><span class="pd-ref">301.48.b.1.</span> If the effect of a card in an Off-field area contains [when a card on the opponent&#x27;s side is placed onto the FIELD], [opponent&#x27;s side] must refer to the controller of that [card].</p>
<p><span class="pd-ref">301.49.</span> Attacking</p>
<p><span class="pd-ref">301.49.a.</span> [Attacking] means that an attack is being performed and the Game is in the battle process until that battle ends.</p>
<p><span class="pd-ref">301.50.</span> Has Attacked</p>
<p><span class="pd-ref">301.50.a.</span> [Has Attacked] means that the Character has previously performed an attack.</p>
<p><span class="pd-ref">301.51.</span> Has Been Attacked</p>
<p><span class="pd-ref">301.51.a.</span> [Has Been Attacked] means that the Character has previously been selected as an Attack Target.</p>
<p><span class="pd-ref">301.52.</span> In Battle</p>
<p><span class="pd-ref">301.52.a.</span> [In Battle] means that a battle is occurring and the Game is in the battle process until that battle ends.</p>
<p><span class="pd-ref">301.53.</span> Has Battled</p>
<p><span class="pd-ref">301.53.a.</span> [Has Battled] means that a battle has previously occurred involving that Character.</p>
<p><span class="pd-ref">304.1.g.1.</span> The Turn Player first declares triggered effects in their public areas, then the Opposing Player declares triggered effects in their public areas.</p>
<p><span class="pd-ref">304.1.g.2.</span> Neither player needs to declare the triggering of Trigger Effects in their HAND.</p>
<p><span class="pd-ref">304.1.g.3.</span> Each player must place any triggered Trigger Effects from their HAND into the resolution order.</p>
<h4 class="or-sub">Revised Entries</h4>
<p><span class="pd-ref">301.2.a.</span> When an action in the Game involves multiple cards, process it as the same action performed multiple times, one card at a time.</p>
<p><span class="pd-ref">301.2.a.</span> When an action in the Game simultaneously involves multiple cards, process it as the same action performed multiple times, one card at a time.</p>
<p><span class="pd-ref">303.2.a.4.6.</span> If a Character&#x27;s R (Attack Range) is 0, that Character cannot attack.</p>
<p><span class="pd-ref">303.2.a.4.6.</span> If a Character&#x27;s R is 0, or there is no Attack Target within its R that complies with the attack rules, that Character cannot attack.</p>
</div>
`;

/* v6.67 — dua sub-tab di halaman Panduan: "Site Guide" (ringkasan tulisan sendiri,
   GUIDE) dan "Official Rules" (teks penuh Comprehensive Rules 1.03 resmi dari Jason,
   OFFICIAL_RULES). state.pdTab tidak disimpan ke store — selalu kembali ke 'guide'
   tiap buka halaman, konsisten dengan tab lain yang bersifat sesi (mis. auth-tabs). */
/* v7.24 — sub-tab ke-3 & ke-4: 'faq' (Rules FAQ) dan 'errata' (Errata & Text Differences),
   isinya di rules-faq.js (window.MHRRules). Hash: #panduan · #faq[/F-xx] · #errata[/E-xx|TD-xx] · #rules */
const PD_HASH = {guide:'panduan', faq:'faq', errata:'errata', official:'rules'};
function pdHash(focus){
  if(state.pdTab === 'faq' && window.MHRRules && window.MHRRules.faqHash) return window.MHRRules.faqHash(focus);   /* v7.26 — #faq[/id][/F-xx] */
  return '#' + (PD_HASH[state.pdTab] || 'panduan') + (focus ? '/' + focus : '');
}
function renderPanduan(focus){
  const w = $('#panduanWrap');
  if(!w) return;
  if((state.pdTab === 'faq' || state.pdTab === 'errata') && !window.MHRRules) state.pdTab = 'guide';   // rules-faq.js gagal dimuat
  const tabs = $('#pdTabs');
  if(tabs){
    [...tabs.children].forEach(b=>{
      b.setAttribute('aria-pressed', b.dataset.pdtab === state.pdTab ? 'true' : 'false');
    });
  }
  if(state.pdTab === 'faq'){ window.MHRRules.renderFaq(w, focus); return; }
  if(state.pdTab === 'errata'){ window.MHRRules.renderErrata(w, focus); return; }
  w.innerHTML = (state.pdTab === 'official') ? OFFICIAL_RULES : GUIDE;
  /* v8.15 — Play Areas memakai board playmat yang sama dengan pelajaran 2 Start Here */
  const mat = w.querySelector('[data-pdmat]');
  if(mat && window.MHRLearn && window.MHRLearn.mat){
    try{ mat.innerHTML = window.MHRLearn.mat('Your side of the table. The gold dashed line is your <b>FIELD</b>: the red <b>BATTLE</b> panel plus the blue <b>BASE</b> panel. Everything else sits around it. The big numbers are the attack order: FRONT first, then the WINGs, then the BACK (see <a href="#pd-battle">Battle Phase</a>). Your opponent has the same layout, with their FRONT facing yours. Full lesson: <a href="#learn/the-board">The board</a>. <span class="ln-mat-hint">Swipe sideways to see the whole board.</span>'); }catch(e){}
  }
}

/* ==================== NAVIGASI HALAMAN ==================== */
const PAGES = ['beranda','berita','cards','set','build','meta','tourney','sim','event','lgs','panduan','dukung','dashboard','binder','tower','learn'];   /* v7.44: + tower (Control Tower); v8.04: + learn (Start Here) */
const TITLE_AWAL = document.title;
function setPage(p, dariHash){
  /* v6.62 — 'berita/<slug>' = satu artikel (lihat news-ui.js) */
  let sub = null;
  if(typeof p === 'string' && p.startsWith('berita/')){ sub = p.slice(7); p = 'berita'; }
  if(typeof p === 'string' && p.startsWith('set/')){ sub = p.slice(4).toUpperCase(); p = 'set'; }  /* v6.64 */
  if(typeof p === 'string' && p.startsWith('event/')){ sub = p.slice(6).toLowerCase(); p = 'event'; }  /* v6.98 */
  if(typeof p === 'string' && p.startsWith('binder/')){ sub = p.slice(7); p = 'binder'; }  /* v7.06 — kode link binder (huruf besar/kecil dipertahankan) */
  if(typeof p === 'string' && p.startsWith('sim/')){ sub = p.slice(4); p = 'sim'; }  /* v7.29 — link undangan Battle Sim #sim/room/KODE */
  if(typeof p === 'string' && p.startsWith('tower/')){ sub = p.slice(6); p = 'tower'; }  /* v7.44 — tab Control Tower #tower/usage dst. */
  if(typeof p === 'string' && p.startsWith('learn/')){ sub = p.slice(6).toLowerCase(); p = 'learn'; }  /* v8.04 — satu pelajaran Start Here */
  if(p !== 'learn' && window.MHRLearn) window.MHRLearn.leave();   /* v8.04 — kembalikan meta description situs */
  if(p !== 'sim') document.body.classList.remove('sim-full');
  if(p === 'binder' && !sub) p = 'dashboard';
  /* v7.24 — sub-halaman Guide: 'faq', 'faq/F-23', 'errata', 'errata/E-04', 'rules'; '#panduan' dari hash = Site Guide */
  let pdFocus = null;
  if(typeof p === 'string'){
    const m = p.match(/^(panduan|faq|errata|rules)(?:\/(.*))?$/);
    if(m){
      if(m[1] !== 'panduan') state.pdTab = (m[1] === 'rules') ? 'official' : m[1];
      else if(dariHash) state.pdTab = 'guide';
      if(m[1] === 'faq' && window.MHRRules && window.MHRRules.parseFaqSub){   /* v7.26 — #faq/id/F-23, #faq/en/F-23, #faq/F-23 */
        const r = window.MHRRules.parseFaqSub(m[2] || '');
        if(r.lang) window.MHRRules.setLang(r.lang);
        pdFocus = r.focus;
      } else if(m[2] && window.MHRRules && window.MHRRules.hasId(m[1], m[2].toUpperCase())) pdFocus = m[2].toUpperCase();
      p = 'panduan';
    }
  }
  if(!PAGES.includes(p)) p = 'cards';
  if(p !== 'berita') document.title = TITLE_AWAL;
  /* v6.46 — semua tab (termasuk LGS/Tournament Decks/User Decks) SELALU
     tampil untuk semua pengunjung sekarang (lihat applyText) — tidak ada lagi
     pengecualian berdasarkan bahasa.
     v6.66 — Panduan (rulebook) kini juga sudah diterjemahkan penuh ke Bahasa
     Inggris (lihat GUIDE di atas), konsisten dengan seluruh UI situs yang kini
     satu bahasa saja. */
  state.page = p;
  window.MHRUsage && window.MHRUsage.mark('page_' + p);   /* v7.25 — statistik pemakaian anonim */
  document.body.className = 'page-' + p;
  [...$('#navTabs').children].forEach(b=>
    b.setAttribute('aria-current', String(b.dataset.page === p)));
  { const ab = $('#navTabs [aria-current="true"]'); if(ab && ab.scrollIntoView) ab.scrollIntoView({block:'nearest', inline:'nearest'}); }
  if(p === 'beranda' && typeof renderBeranda === 'function') renderBeranda();
  if(p === 'set' && typeof renderSet === 'function') renderSet(sub);
  if(p === 'learn' && typeof window.renderLearn === 'function') window.renderLearn(sub);   /* v8.04 */
  if(p === 'berita' && typeof renderBerita === 'function') renderBerita(sub);
  if(p === 'meta') renderMeta();
  if(p === 'tourney') renderTourney();
  if(p === 'event' && typeof renderEvents === 'function') renderEvents(sub);   /* v6.98 */
  if(p === 'sim' && window.renderSimPage) window.renderSimPage(sub);           /* v7.29 */
  if(p === 'lgs') renderLgs();
  if(p === 'panduan') renderPanduan(pdFocus);
  if(p === 'dukung') renderDukungPage();
  if(p === 'dashboard') renderDashboardPage();
  if(p === 'tower' && window.renderTower) window.renderTower(sub);   /* v7.44 */
  /* v7.82 — tower.js hanya dimuat untuk super-admin; status sudah dicek dan bukan super-admin → ke Home */
  else if(p === 'tower' && window.MHRAdminRoles && window.MHRAdminRoles.checked && !window.MHRAdminRoles.isSuper) setTimeout(()=>{ if(state.page === 'tower') setPage('beranda'); }, 0);
  if(p === 'binder' && window.MHRBindersUI) window.MHRBindersUI.renderPage(sub);   /* v7.06 */
  if(p === 'cards' || p === 'build') renderCards();
  if(!dariHash) history.replaceState(null,'', p === 'panduan' ? pdHash(pdFocus) : '#'+p+(sub?'/'+sub:''));
  window.scrollTo({top:0});
  if(store){ store.page = p; persist(); }
}
/* v6.20 — fix INP #navTabs (laporan Cloudflare Agustus: 424 ms, lihat
   analitik-agustus-2026.md). Highlight tab (aria-current) dipindah SEGERA
   di sini, sebelum kerja berat setPage() (renderMeta/renderCards, dst)
   ditunda — jadi ada umpan balik visual instan sebelum halaman selesai
   digambar. Penundaannya sengaja pakai setTimeout(0), BUKAN lagi
   requestAnimationFrame: rAF jalan TEPAT sebelum browser mengecat, jadi
   kalau isi callback-nya berat, ia tetap menahan cat yang sama (INP-nya
   tidak banyak turun walau kelihatan "ditunda"). setTimeout(0) memberi
   browser kesempatan nyata mengecat highlight tab lebih dulu, baru
   render berat jalan di giliran berikutnya. setPage() masih mengoreksi
   aria-current lagi di dalamnya (murah, aman diulang) supaya perilakunya
   tetap identik untuk pemanggil lain (routing hash, tombol "muat" meta). */
$('#navTabs').addEventListener('click', e=>{
  const b = e.target.closest('[data-page]'); if(!b) return;
  if(b.hasAttribute('data-labmenu')){ labMenuClick(b); return; }   /* v7.17 — My Lab membuka sub-menu */
  if(b.hasAttribute('data-guidemenu')){ guideMenuClick(b); return; }   /* v7.24 — Guide membuka sub-menu */
  [...b.parentElement.children].forEach(x=>
    x.setAttribute('aria-current', String(x===b)));
  setTimeout(()=>setPage(b.dataset.page), 0);
});

/* ==================== v7.17 — LAB MENU ====================
   Permintaan pemilik 1 Nov 2026: pengguna tidak tahu Binders & Performance ada di dalam
   "My Dashboard". Tab nav diganti nama "My Lab" dan membuka sub-menu berisi 4 tab
   (My Decks / Card Collection / Binders / Performance); memilih salah satu = setDashTab()
   lalu setPage('dashboard'). Hash tetap #dashboard supaya tautan lama tetap jalan.
   - Desktop (hover): menu terbuka saat kursor di atas tab, tertutup saat kursor keluar.
   - Sentuh/keyboard: klik/Enter membuka & menutup; panah bawah/atas pindah item; Esc menutup.
   - HP: menu tampil di atas bar navigasi bawah (2×2). */
(function(){
  const menu = $('#labMenu'), btn = $('#navTabs [data-labmenu]');
  if(!menu || !btn) return;
  const canHover = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  let byHover = false, tOpen = 0, tClose = 0;
  function place(){
    if(innerWidth <= 920) return;            // posisi HP diatur CSS
    const r = btn.getBoundingClientRect(), w = menu.offsetWidth || 340;
    menu.style.top = Math.round(r.bottom + 6) + 'px';
    menu.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - w - 8))) + 'px';
  }
  function open(hover){
    clearTimeout(tClose); clearTimeout(tOpen);
    const cur = state.page === 'dashboard' ? dashTab : null;
    menu.querySelectorAll('[data-labtab]').forEach(x=>x.setAttribute('aria-current', String(x.dataset.labtab === cur)));
    const f = $('#labFoot'); if(f) f.hidden = !!isLoggedIn;
    if(window.closeGuideMenu) window.closeGuideMenu();   /* v7.24 — satu sub-menu terbuka sekaligus */
    menu.hidden = false; btn.setAttribute('aria-expanded','true'); byHover = !!hover; place();
  }
  function close(){ clearTimeout(tOpen); menu.hidden = true; btn.setAttribute('aria-expanded','false'); byHover = false; }
  window.closeLabMenu = close;
  window.labMenuClick = function(){
    if(menu.hidden) open(false);
    else if(byHover) byHover = false;        // dibuka lewat hover: klik "mengunci" menu tetap terbuka
    else close();
  };
  if(canHover){
    const enter = ()=>{ clearTimeout(tClose); if(menu.hidden) tOpen = setTimeout(()=>{ if(menu.hidden) open(true); }, 120); };
    const leave = ()=>{ clearTimeout(tOpen); if(byHover) tClose = setTimeout(close, 220); };
    btn.addEventListener('mouseenter', enter); btn.addEventListener('mouseleave', leave);
    menu.addEventListener('mouseenter', ()=>clearTimeout(tClose)); menu.addEventListener('mouseleave', leave);
  }
  menu.addEventListener('click', e=>{
    const it = e.target.closest('[data-labtab]');
    if(it){ close(); setDashTab(it.dataset.labtab); setPage('dashboard'); return; }
    if(e.target.closest('[data-labact="login"]')){
      close();
      if(window.MHRUI && window.MHRUI.openAuthModal) window.MHRUI.openAuthModal(); else { const a = $('#btnAccount'); if(a) a.click(); }
    }
  });
  btn.addEventListener('keydown', e=>{
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(menu.hidden) open(false);
      const its = [...menu.querySelectorAll('[data-labtab]')]; (e.key === 'ArrowDown' ? its[0] : its[its.length-1]).focus(); }
  });
  menu.addEventListener('keydown', e=>{
    const its = [...menu.querySelectorAll('[data-labtab]')], i = its.indexOf(document.activeElement);
    if(e.key === 'Escape'){ e.preventDefault(); close(); btn.focus(); }
    else if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault();
      its[(i + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length].focus(); }
  });
  document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close(); });
  document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && !menu.hidden) close(); });
  addEventListener('resize', ()=>{ if(!menu.hidden) place(); });
  addEventListener('scroll', ()=>{ if(!menu.hidden && innerWidth > 920) place(); }, {passive:true});
  $('#navTabs').addEventListener('scroll', ()=>{ if(!menu.hidden) close(); }, {passive:true});
})();

/* ==================== v7.24 — GUIDE MENU ====================
   Permintaan pemilik 2 Nov 2026: tab Guide jadi dropdown seperti My Lab, berisi Site Guide ·
   Rules FAQ · Errata & Text Differences · Official Rules 1.03. Perilaku sama dengan LAB MENU
   (hover di desktop, klik/keyboard, HP 2×2 di atas bar navigasi bawah). Memilih item =
   state.pdTab lalu setPage → hash #panduan / #faq / #errata / #rules. */
(function(){
  const menu = $('#guideMenu'), btn = $('#navTabs [data-guidemenu]');
  if(!menu || !btn) return;
  const canHover = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  let byHover = false, tOpen = 0, tClose = 0;
  const items = ()=>[...menu.querySelectorAll('[data-guidetab]')];
  function place(){
    if(innerWidth <= 920) return;            // posisi HP diatur CSS
    const r = btn.getBoundingClientRect(), w = menu.offsetWidth || 340;
    menu.style.top = Math.round(r.bottom + 6) + 'px';
    menu.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - w - 8))) + 'px';
  }
  function open(hover){
    clearTimeout(tClose); clearTimeout(tOpen);
    if(window.closeLabMenu) window.closeLabMenu();
    const cur = state.page === 'panduan' ? state.pdTab : null;
    items().forEach(x=>x.setAttribute('aria-current', String(x.dataset.guidetab === cur)));
    menu.hidden = false; btn.setAttribute('aria-expanded','true'); byHover = !!hover; place();
  }
  function close(){ clearTimeout(tOpen); menu.hidden = true; btn.setAttribute('aria-expanded','false'); byHover = false; }
  window.closeGuideMenu = close;
  window.guideMenuClick = function(){
    if(menu.hidden) open(false);
    else if(byHover) byHover = false;        // dibuka lewat hover: klik "mengunci" menu tetap terbuka
    else close();
  };
  if(canHover){
    const enter = ()=>{ clearTimeout(tClose); if(menu.hidden) tOpen = setTimeout(()=>{ if(menu.hidden) open(true); }, 120); };
    const leave = ()=>{ clearTimeout(tOpen); if(byHover) tClose = setTimeout(close, 220); };
    btn.addEventListener('mouseenter', enter); btn.addEventListener('mouseleave', leave);
    menu.addEventListener('mouseenter', ()=>clearTimeout(tClose)); menu.addEventListener('mouseleave', leave);
  }
  menu.addEventListener('click', e=>{
    const it = e.target.closest('[data-guidetab]'); if(!it) return;
    close();
    if(it.dataset.guidetab === 'learn'){ setPage('learn'); return; }   /* v8.04 — Start Here (#learn) */
    state.pdTab = it.dataset.guidetab;
    setPage('panduan');
  });
  btn.addEventListener('keydown', e=>{
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(menu.hidden) open(false);
      const its = items(); (e.key === 'ArrowDown' ? its[0] : its[its.length-1]).focus(); }
  });
  menu.addEventListener('keydown', e=>{
    const its = items(), i = its.indexOf(document.activeElement);
    if(e.key === 'Escape'){ e.preventDefault(); close(); btn.focus(); }
    else if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault();
      its[(i + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length].focus(); }
  });
  document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close(); });
  document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && !menu.hidden) close(); });
  addEventListener('resize', ()=>{ if(!menu.hidden) place(); });
  addEventListener('scroll', ()=>{ if(!menu.hidden && innerWidth > 920) place(); }, {passive:true});
  $('#navTabs').addEventListener('scroll', ()=>{ if(!menu.hidden) close(); }, {passive:true});
})();

/* ==================== v7.30 — NAV GROUPS ====================
   Permintaan pemilik (Nov 2026): terlalu banyak tab di atas; pengguna baru bingung dan di HP
   sebagian tab baru terlihat setelah digeser. 11 tab → 6: My Lab ▾ · Home · Cards ▾ (All Cards,
   Sets) · Decks ▾ (Deck Builder, User Decks, Tournament Decks) · Community ▾ (News, Events,
   Weekly Rush LGS) · Guide ▾. Perilaku sama dengan LAB MENU / GUIDE MENU (hover di desktop,
   klik/keyboard, panel di atas bar bawah di HP). Memilih item = setPage(<halaman>), jadi hash
   lama (#cards, #build, #lgs, …) tidak berubah. Tab grup menyala (data-on) kalau halaman aktif
   ada di dalam grupnya — diperbarui lewat pembungkus setPage di bawah. */
(function(){
  const nav = $('#navTabs'); if(!nav) return;
  const canHover = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  const G = [];
  const closeAll = except => G.forEach(g=>{ if(g !== except) g.close(); });
  window.closeNavGroups = ()=>closeAll(null);
  document.querySelectorAll('.grp-menu').forEach(menu=>{
    const btn = nav.querySelector(`[data-group="${menu.dataset.groupmenu}"]`); if(!btn) return;
    const all = ()=>[...menu.querySelectorAll('[data-go]')];
    const items = ()=>all().filter(x=>!x.hidden);
    const pages = all().map(x=>x.dataset.go);
    let byHover = false, tOpen = 0, tClose = 0;
    function place(){
      if(innerWidth <= 920) return;            // posisi HP diatur CSS (.lab-menu)
      const r = btn.getBoundingClientRect(), w = menu.offsetWidth || 340;
      menu.style.top = Math.round(r.bottom + 6) + 'px';
      menu.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - w - 8))) + 'px';
    }
    function open(hover){
      clearTimeout(tClose); clearTimeout(tOpen);
      closeAll(g); if(window.closeLabMenu) window.closeLabMenu(); if(window.closeGuideMenu) window.closeGuideMenu();
      all().forEach(x=>{ x.setAttribute('aria-current', String(x.dataset.go === state.page));
        const o = nav.querySelector(`[data-page="${x.dataset.go}"]`); x.hidden = !!(o && o.hidden); });   // tab asli hidden → item hidden
      menu.hidden = false; btn.setAttribute('aria-expanded','true'); byHover = !!hover; place();
    }
    function close(){ clearTimeout(tOpen); menu.hidden = true; btn.setAttribute('aria-expanded','false'); byHover = false; }
    const g = { btn, menu, pages, open, close }; G.push(g);
    btn.addEventListener('click', ()=>{
      if(menu.hidden) open(false);
      else if(byHover) byHover = false;        // dibuka lewat hover: klik "mengunci" menu tetap terbuka
      else close();
    });
    if(canHover){
      const enter = ()=>{ clearTimeout(tClose); if(menu.hidden) tOpen = setTimeout(()=>{ if(menu.hidden) open(true); }, 120); };
      const leave = ()=>{ clearTimeout(tOpen); if(byHover) tClose = setTimeout(close, 220); };
      btn.addEventListener('mouseenter', enter); btn.addEventListener('mouseleave', leave);
      menu.addEventListener('mouseenter', ()=>clearTimeout(tClose)); menu.addEventListener('mouseleave', leave);
    }
    menu.addEventListener('click', e=>{
      const it = e.target.closest('[data-go]'); if(!it) return;
      close(); setPage(it.dataset.go);
    });
    btn.addEventListener('keydown', e=>{
      if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(menu.hidden) open(false);
        const its = items(); (e.key === 'ArrowDown' ? its[0] : its[its.length-1]).focus(); }
    });
    menu.addEventListener('keydown', e=>{
      const its = items(), i = its.indexOf(document.activeElement);
      if(e.key === 'Escape'){ e.preventDefault(); close(); btn.focus(); }
      else if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault();
        its[(i + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length].focus(); }
    });
    document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && !menu.hidden) close(); });
    addEventListener('resize', ()=>{ if(!menu.hidden) place(); });
    addEventListener('scroll', ()=>{ if(!menu.hidden && innerWidth > 920) place(); }, {passive:true});
    nav.addEventListener('scroll', ()=>{ if(!menu.hidden) close(); }, {passive:true});
  });
  /* membuka My Lab / Guide (klik atau hover) menutup menu grup, supaya hanya satu sub-menu terbuka */
  nav.querySelectorAll('[data-labmenu],[data-guidemenu]').forEach(b=>{
    b.addEventListener('click', ()=>closeAll(null), true);
    if(canHover) b.addEventListener('mouseenter', ()=>closeAll(null));
  });
  /* tab grup menyala kalau halaman aktif ada di grupnya */
  const mark = ()=>G.forEach(g=>g.btn.dataset.on = String(g.pages.includes(state.page)));
  const setPage0 = setPage;
  setPage = function(){ const r = setPage0.apply(this, arguments); mark(); return r; };
  mark();
})();

/* ==================== HALAMAN DECK KOMUNITAS ==================== */
function deckStats(deck){
  const col = {}; let tot = 0, lvSum = 0;
  for(const [no,q] of Object.entries(deck)){
    const c = DB.find(d=>d.no===no); if(!c) continue;
    col[c.c] = (col[c.c]||0)+q; tot += q; lvSum += c.l*q;
  }
  return {tot, col, avgLv: tot ? (lvSum/tot).toFixed(2) : '0',
          warna: Object.keys(col).sort((a,b)=>CORDER[a]-CORDER[b])};
}

/* kartu Lv tertinggi dipakai sebagai pratinjau strip gambar */
function previewCards(deck, n){
  return Object.keys(deck).map(no=>DB.find(d=>d.no===no)).filter(Boolean)
    .sort((a,b)=>b.l-a.l || b.p-a.p).slice(0,n);
}

let metaFilterWarna = '';

function renderMeta(){
  const parsed = DECK_KOMUNITAS.map(d=>({d, r:decodeDeck(d.cd)}))
    .filter(x=>x.r && Object.keys(x.r.deck).length)
    .map(x=>({...x, s:deckStats(x.r.deck)}));

  $('#navMeta').textContent = parsed.length;

  // filter kombinasi warna
  const kombinasi = [...new Set(parsed.map(x=>x.s.warna.join(' - ')))].sort();
  $('#metaFilter').innerHTML =
    [`<button data-mf="" aria-pressed="${metaFilterWarna===''}">${t('metaAll')} (${parsed.length})</button>`]
    .concat(kombinasi.map(k=>{
      const n = parsed.filter(x=>x.s.warna.join(' - ')===k).length;
      return `<button data-mf="${k}" aria-pressed="${metaFilterWarna===k}">${k} (${n})</button>`;
    })).join('');

  const tampil = metaFilterWarna
    ? parsed.filter(x=>x.s.warna.join(' - ')===metaFilterWarna) : parsed;

  $('#metaGrid').innerHTML = tampil.map(({d,s},i)=>{
    const idx = DECK_KOMUNITAS.indexOf(d);
    const strip = previewCards(decodeDeck(d.cd).deck, 4).map(c=>
      `<img alt="" data-ext="0" src="images/${c.no}.jpg" loading="lazy"
        onerror="metaImgFallback(this,'${c.no}','${CMAP[c.c]}')">`).join('') ||
      `<div class="ph"></div>`;
    const bar = Object.entries(s.col).sort((a,b)=>CORDER[a[0]]-CORDER[b[0]])
      .map(([c,n])=>`<div style="width:${n/s.tot*100}%;background:${CMAP[c]}" title="${escHtml(t(c))}: ${n}"></div>`).join('');
    return `<div class="meta-card">
      <div class="meta-strip">${strip}</div>
      <div class="meta-body">
        <div class="meta-top">
          <span class="meta-nm">${escHtml(namaDeckLokal(d.nm))}</span>
          ${d.cr?`<span class="meta-by">by <b>${escHtml(d.cr)}</b></span>`:''}
        </div>
        <div class="meta-bar">${bar}</div>
        <div class="meta-stat">
          <span><b>${s.tot}</b> ${t('cards')}</span>
          <span>${t('metaAvgLv')} <b>${s.avgLv}</b></span>
        </div>
        ${d.ds?`<div class="meta-desc">${escHtml(d.ds)}</div>`:''}
        <div class="meta-act">
          <button class="main" data-meta-load="${idx}">${t('metaLoad')}</button>
          <button data-meta-view="${idx}">${t('metaView')}</button>
          <button data-meta-cmp="${idx}" title="${t('cmpWithMine')}">${t('cmpShort')}</button>
        </div>
      </div>
    </div>`;
  }).join('') || `<div class="empty">${t('metaNone')}</div>`;
  renderPubGrid();
}

/* ==================== v6.36 (Phase 3) — GALERI PUBLIK "DARI PENGGUNA" ====================
   Deck yang dipublikasikan pengguna langsung dari akun mereka (tombol
   "Publikasikan" di panel Deck Saya — lihat IIFE "DECK SAYA (AKUN)" dekat
   akhir berkas ini). Terpisah total dari DECK_KOMUNITAS di atas (data
   berbeda, tabel database vs data.js) tapi menumpang gaya kartu yang sama
   (.meta-card/.meta-grid) supaya terasa satu keluarga visual. Auto-publish +
   moderasi reaktif (bukan antrean review) — begitu di-toggle publik oleh
   pemiliknya, langsung muncul di sini untuk SEMUA pengunjung (termasuk yang
   belum login), admin cuma menyembunyikan/menghapus SESUDAHNYA kalau perlu. */
let PUB_FLAT = [];   // diisi ulang tiap renderPubGrid(); dipakai handler klik cari berdasar id
/* v6.37 (revamp galeri) — {[deckId]: {likes, comments, likedByMe}}, diisi
   ulang bareng PUB_FLAT lewat window.MHRSocial.engagementFor(). Dipakai
   renderPubGrid() untuk gambar tombol like/komentar, dan diperbarui secara
   OPTIMIS di klien (tanpa render ulang seluruh galeri) tiap like/komentar
   baru supaya terasa instan — lihat handler 'like'/'cmtSend'/'cmtDel'. */
let PUB_ENGAGE = {};

async function renderPubGrid(){
  const grid = $('#pubGrid');
  if(!grid) return;
  if(!window.MHRDecks || !window.MHRDecks.ready){ grid.innerHTML = ''; return; }
  const { data, error } = await window.MHRDecks.listPublic();
  if(error){ grid.innerHTML = `<div class="empty">${t('pubListErr')}</div>`; return; }
  PUB_FLAT = data;
  if(!data.length){ grid.innerHTML = `<div class="empty">${t('pubNone')}</div>`; return; }
  PUB_ENGAGE = {};
  if(window.MHRSocial && window.MHRSocial.ready){
    const { data: eng } = await window.MHRSocial.engagementFor(data.map(r=>r.id));
    PUB_ENGAGE = eng || {};
  }
  grid.innerHTML = data.map(row=>{
    const res = decodeDeck(row.deck_code);
    if(!res || !Object.keys(res.deck).length) return '';
    const s = deckStats(res.deck);
    const eng = PUB_ENGAGE[row.id] || { likes:0, comments:0, likedByMe:false };
    const strip = previewCards(res.deck, 4).map(c=>
      `<img alt="" data-ext="0" src="images/${c.no}.jpg" loading="lazy"
        onerror="metaImgFallback(this,'${c.no}','${CMAP[c.c]}')">`).join('') ||
      `<div class="ph"></div>`;
    const bar = Object.entries(s.col).sort((a,b)=>CORDER[a[0]]-CORDER[b[0]])
      .map(([c,n])=>`<div style="width:${n/s.tot*100}%;background:${CMAP[c]}" title="${escHtml(t(c))}: ${n}"></div>`).join('');
    /* v6.47 — tanggal publish (permintaan pemilik, format DD-MM-YYYY lewat
       tanggalDMY()). published_at diisi setPublic() (decks.js) tiap kali deck
       di-toggle jadi publik; fallback ke created_at untuk deck yang sudah
       publik SEBELUM migrasi kolom ini (published_at-nya masih kosong sampai
       kapan pun deck itu di-republish). */
    const tglPublish = tanggalDMY(row.published_at || row.created_at);
    return `<div class="meta-card">
      <div class="meta-strip">${strip}</div>
      <div class="meta-body">
        <div class="meta-top">
          <span class="meta-nm">${escHtml(row.name)}</span>
          ${row.username?`<span class="meta-by">by <b>${escHtml(row.username)}</b></span>`:''}
        </div>
        <div class="meta-bar">${bar}</div>
        <div class="meta-stat">
          <span><b>${s.tot}</b> ${t('cards')}</span>
          <span>${t('metaAvgLv')} <b>${s.avgLv}</b></span>
          <span title="${t('pubDateTip')}">📅 <b>${tglPublish}</b></span>
        </div>
        ${row.playstyle?`<div class="meta-desc">${escHtml(row.playstyle)}</div>`:''}
        <div class="pub-engage">
          <button class="like-btn" data-act="like" data-id="${row.id}" aria-pressed="${eng.likedByMe?'true':'false'}" title="${t('pubLikeTitle')}">${eng.likedByMe?'❤️':'🤍'} <span>${eng.likes}</span></button>
          <button class="cmt-toggle" data-act="cmts" data-id="${row.id}" title="${t('pubCommentsTitle')}">💬 <span class="cmt-count">${eng.comments}</span></button>
        </div>
        <div class="pub-comments" id="pubComments-${row.id}" hidden></div>
        <div class="meta-act">
          <button class="main" data-act="load" data-id="${row.id}">${t('metaLoad')}</button>
          <button data-act="view" data-id="${row.id}">${t('metaView')}</button>
          <button data-act="cmp" data-id="${row.id}" title="${t('cmpWithMine')}">${t('cmpShort')}</button>
        </div>
        ${isAccountAdmin?`<div class="pub-mod">
          <button data-act="hide" data-id="${row.id}">${t('pubModHide')}</button>
          <button data-act="del" data-id="${row.id}">${t('pubModDelete')}</button>
        </div>`:''}
      </div>
    </div>`;
  }).join('') || `<div class="empty">${t('pubNone')}</div>`;
}

/* Panel komentar SATU deck — dimuat malas (lazy), cuma dipanggil saat
   tombol 💬 dibuka pertama kali atau sesudah kirim/hapus komentar. Tidak
   dipanggil di muka untuk semua kartu galeri sekaligus (lihat
   window.MHRSocial.engagementFor() untuk hitungan ringkas yang memang
   dipanggil di muka). */
async function renderPubCommentPanel(deckId){
  const panel = document.getElementById('pubComments-' + deckId);
  if(!panel) return;
  panel.innerHTML = `<p class="auth-note">${t('pubCommentsLoading')}</p>`;
  const { data, error } = await window.MHRSocial.listComments(deckId);
  if(error){ panel.innerHTML = `<p class="auth-note" style="color:var(--merah)">${t('pubCommentsErr')}</p>`; return; }
  const session = (window.MHRAuth && window.MHRAuth.ready) ? await window.MHRAuth.getSession() : null;
  const myUid = (session && session.user) ? session.user.id : null;
  const list = data.length ? data.map(cm=>`
    <div class="pub-comment-row">
      <div class="pub-comment-body">
        <b>${escHtml(cm.username || '???')}</b><span class="pub-comment-date">${tanggalRingkas(cm.created_at)}</span>
        <p>${escHtml(cm.body)}</p>
      </div>
      ${(myUid===cm.user_id || isAccountAdmin)?`<button class="qbtn" data-act="cmtDel" data-id="${deckId}" data-cid="${cm.id}" title="${t('pubCommentDeleteBtn')}">🗑</button>`:''}
    </div>`).join('') : `<p class="auth-note">${t('pubCommentsEmpty')}</p>`;
  const formHTML = myUid ? `
    <div class="pub-comment-form">
      <textarea rows="2" maxlength="500" data-i18n-ph="pubCommentPh" placeholder="${t('pubCommentPh')}"></textarea>
      <button class="btn2 main" data-act="cmtSend" data-id="${deckId}">${t('pubCommentSend')}</button>
    </div>` : `<p class="auth-note">${t('pubCommentLoginHint')}</p>`;
  panel.innerHTML = list + formHTML;
}

$('#pubGrid').addEventListener('click', async e=>{
  const btn = e.target.closest('button[data-act]'); if(!btn) return;
  const id = btn.dataset.id;
  const row = PUB_FLAT.find(r=>r.id===id); if(!row) return;
  if(btn.dataset.act === 'load'){
    const res = decodeDeck(row.deck_code);
    if(!res || !Object.keys(res.deck).length){ alert(t('mBadCode')); return; }
    let nama = row.name + (row.username?` (${row.username})`:'');
    const asli = nama; let i = 2;
    while(store.decks[nama]) nama = `${asli} ${i++}`;
    store.decks[store.active] = state.deck;
    store.decks[nama] = {...res.deck};
    adoptDeckArt(nama, res.deck, res.art);   // v7.58
    store.active = nama;
    state.deck = store.decks[nama];
    renderDeckSelect();
    setTimeout(()=>{ setPage('build'); renderAll(); }, 0);
  } else if(btn.dataset.act === 'cmp'){                    /* v6.96 — bandingkan dengan deck saya */
    const res = decodeDeck(row.deck_code);
    if(res && Object.keys(res.deck).length) openCompare(res.deck, row.name + (row.username?` · ${row.username}`:''));
  } else if(btn.dataset.act === 'view'){
    const res = decodeDeck(row.deck_code);
    if(!res){ alert(t('mBadCode')); return; }
    openDeckView({...res.deck}, row.name + (row.username?` — by ${row.username}`:''));
  } else if(btn.dataset.act === 'hide'){
    if(!confirm(t('pubModConfirmHide'))) return;
    const { error } = await window.MHRDecks.setPublic({ id, isPublic:false });
    if(error){ alert(t('pubModErr')); return; }
    renderPubGrid();
  } else if(btn.dataset.act === 'del'){
    if(!confirm(t('pubModConfirmDelete'))) return;
    const { error } = await window.MHRDecks.remove(id);
    if(error){ alert(t('pubModErr')); return; }
    renderPubGrid();
  } else if(btn.dataset.act === 'like'){
    /* v6.37 — wajib login (keputusan pemilik): kalau belum masuk, buka
       modal akun alih-alih diam-diam gagal (RLS akan menolak insert-nya
       kalau tetap dipaksa lewat). window.MHRUI.openAuthModal() diekspos
       oleh IIFE "AUTH UI" dekat akhir berkas — lihat komentarnya di sana. */
    const session = (window.MHRAuth && window.MHRAuth.ready) ? await window.MHRAuth.getSession() : null;
    if(!session || !session.user){
      if(window.MHRUI && window.MHRUI.openAuthModal) window.MHRUI.openAuthModal();
      return;
    }
    const eng = PUB_ENGAGE[id] || { likes:0, comments:0, likedByMe:false };
    const wasLiked = eng.likedByMe;
    const { error } = await window.MHRSocial.toggleLike(id, wasLiked);
    if(error) return;
    eng.likedByMe = !wasLiked;
    eng.likes = Math.max(0, eng.likes + (eng.likedByMe ? 1 : -1));
    PUB_ENGAGE[id] = eng;
    btn.setAttribute('aria-pressed', String(eng.likedByMe));
    btn.innerHTML = `${eng.likedByMe?'❤️':'🤍'} <span>${eng.likes}</span>`;
  } else if(btn.dataset.act === 'cmts'){
    const panel = document.getElementById('pubComments-' + id);
    if(!panel) return;
    if(!panel.hidden){ panel.hidden = true; return; }
    panel.hidden = false;
    await renderPubCommentPanel(id);
  } else if(btn.dataset.act === 'cmtSend'){
    const panel = document.getElementById('pubComments-' + id);
    const ta = panel && panel.querySelector('textarea');
    const body = ta ? ta.value : '';
    if(!body.trim()) return;
    btn.disabled = true;
    const { error } = await window.MHRSocial.addComment(id, body);
    btn.disabled = false;
    if(error){ alert(t('pubCommentPostErr')); return; }
    const eng = PUB_ENGAGE[id] || { likes:0, comments:0, likedByMe:false };
    eng.comments += 1;
    PUB_ENGAGE[id] = eng;
    await renderPubCommentPanel(id);
    const countEl = document.querySelector(`#pubGrid [data-act="cmts"][data-id="${id}"] .cmt-count`);
    if(countEl) countEl.textContent = eng.comments;
  } else if(btn.dataset.act === 'cmtDel'){
    if(!confirm(t('pubCommentDeleteConfirm'))) return;
    const cid = btn.dataset.cid;
    const { error } = await window.MHRSocial.deleteComment(cid);
    if(error){ alert(t('pubCommentDeleteErr')); return; }
    const eng = PUB_ENGAGE[id] || { likes:0, comments:0, likedByMe:false };
    eng.comments = Math.max(0, eng.comments - 1);
    PUB_ENGAGE[id] = eng;
    await renderPubCommentPanel(id);
    const countEl = document.querySelector(`#pubGrid [data-act="cmts"][data-id="${id}"] .cmt-count`);
    if(countEl) countEl.textContent = eng.comments;
  }
});

function metaImgFallback(img,no,warna){
  const exts=['jpg','png','webp'];
  let i=parseInt(img.dataset.ext)+1;
  if(i<exts.length){ img.dataset.ext=i; img.src=`images/${no}.${exts[i]}`; }
  else { img.onerror=null; img.outerHTML = `<div class="ph" style="--phc:${warna}"></div>`; }
}
/* v6.27: fallback thumbnail 32px untuk baris analisis Tournament Decks — beda dari
   metaImgFallback() karena elemen penggantinya bukan flex item di dalam
   .meta-strip, jadi butuh ukuran tetap sendiri (.tny-usage-thumb). */
function tnyUsageImgFallback(img,no,warna){
  const exts=['jpg','png','webp'];
  let i=parseInt(img.dataset.ext)+1;
  if(i<exts.length){ img.dataset.ext=i; img.src=`images/${no}.${exts[i]}`; }
  else { img.onerror=null; img.outerHTML = `<div class="tny-usage-thumb" style="background:${warna}"></div>`; }
}

/* ==================== v6.37 (Phase 4/5) — DASHBOARD SAYA ====================
   Halaman baru login-gated, gabungan dua hal: (1) daftar deck tersimpan di
   akun — dulu tampil sebagai kotak kecil di panel Deck Builder (#cloudList),
   sekarang dipindah ke sini sebagai #dashCloudList (elemen JS-nya, yaitu
   renderCloudList() di IIFE "DECK SAYA (AKUN)" dekat akhir berkas, TIDAK
   diubah sama sekali — cuma id target elemennya yang beda); dan (2) koleksi
   kartu pribadi (BARU, Phase 4), lihat blok KOLEKSI KARTU di bawah. */
async function renderDashboardPage(){
  const loginHint = $('#dashLoginHint'), loginBtn = $('#dashLoginBtn'), body = $('#dashLoggedIn');
  const session = (window.MHRAuth && window.MHRAuth.ready) ? await window.MHRAuth.getSession() : null;
  const loggedIn = !!(session && session.user);
  if(loginHint) loginHint.hidden = loggedIn;
  if(loginBtn) loginBtn.hidden = loggedIn;
  if(body) body.hidden = !loggedIn;
  if(!loggedIn) return;
  if(window.MHRBindersUI && dashTab !== 'bind') window.MHRBindersUI.refresh();   // v7.06 — angka di kotak Binders
  if(window.MHRPerfUI && dashTab !== 'perf') window.MHRPerfUI.refresh();         // v7.13 — angka di kotak Performance
  setDashTab(dashTab);   // v7.05
  if(window.MHRUI && window.MHRUI.renderCloudList) window.MHRUI.renderCloudList();
  renderCollectionGrid();
}
if($('#dashLoginBtn')) $('#dashLoginBtn').addEventListener('click', ()=>{
  if(window.MHRUI && window.MHRUI.openAuthModal) window.MHRUI.openAuthModal();
});
/* Refresh otomatis kalau status login berubah SAAT halaman Dashboard sedang
   terbuka (mis. login dari tab lain, atau token refresh) — tanpa ini,
   pengguna harus pindah halaman lalu balik lagi untuk melihat kontennya
   muncul sesudah login. */
if(window.MHRAuth && window.MHRAuth.ready){
  window.MHRAuth.onAuthChange(()=>{ if(state.page === 'dashboard') renderDashboardPage(); });
}

/* ==================== v6.37 (Phase 4) — KOLEKSI KARTU SAYA ====================
   Peta {[nomor kartu]: jumlah salinan dimiliki} milik akun yang sedang
   login — lihat catatan desain lengkap di collection.js. Dimuat SEKALI
   tiap kali Dashboard dibuka (renderCollectionGrid()), lalu disimpan ulang
   ke server tiap ada perubahan lewat collQueueSave() (dengan jeda singkat,
   supaya klik +/- berturut-turut tidak jadi satu permintaan jaringan per
   klik). Filter (pencarian teks + dropdown status kepemilikan — v6.44:
   semua/sudah/belum dimiliki, sebelumnya cuma checkbox "belum punya") murni
   di sisi klien, state terpisah dari `state` global (filter kartu biasa)
   supaya tidak saling ganggu.

   v6.38 — dirombak dari daftar sempit (baris kecil, batas 0-3) jadi GRID
   kartu besar (mirip tampilan grid di halaman Kartu) dengan dua perubahan:
   (1) tiap kartu bisa diklik gambar/namanya (data-zoom) untuk membuka
   openLightbox() yang SAMA PERSIS dengan halaman Kartu/Deck Builder —
   detail lengkap (gambar besar, stat, teks efek, kartu terkait) tanpa
   perlu bikin viewer detail terpisah; dan (2) batas jumlah dinaikkan dari
   3 ke 1000, DAN sekarang bisa diketik langsung lewat <input type=number>
   (bukan cuma diklik +/- satu-satu — 1000 kali klik tidak masuk akal).
   1000 ini murni batas praktis UI (jaga supaya angkanya tidak diketik
   ugal-ugalan / kepencet), SAMA SEKALI TIDAK berkaitan dengan batas
   salinan legal deck builder (maxCopy(), tetap 3 sesuai aturan 101.1.d
   resmi) — koleksi ini soal berapa banyak kartu FISIK yang benar-benar
   dimiliki pemain, dua hal yang sengaja dipisah.

   v7.05 — My Dashboard v2 (permintaan pemilik 23 Okt 2026):
   (1) TAB: kotak ringkasan "My Decks" / "Card Collection" di atas sekaligus
       tombol tab (setDashTab), tab terakhir diingat di localStorage.
   (2) KOLEKSI PER SET: deretan kotak set (dikelompokkan Starter / Expansion /
       Promo & other dari window.SETS) dengan progres masing-masing + kotak
       "All". Ringkasan set: % dimiliki, jumlah belum punya, versi dimiliki,
       tombol salin daftar kartu yang belum punya. (v7.09: konsep salinan
       "spare" di atas 3 dihapus atas permintaan pemilik — koleksi cukup
       mencatat jumlah kartu yang dimiliki.)
   (3) KOLEKSI PER VERSI (pilihan B pemilik): kunci collMap sekarang per versi.
       Versi utama (ra[0]) tetap nomor polos "SD05-001" — SAMA dengan format
       lama, jadi data lama otomatis terbaca sebagai versi utama tanpa migrasi.
       Versi lain memakai akhiran kode rarity seperti nama berkas gambar:
       "SD05-001_SEC", "SP01-021_HR_616". Deck Builder memakai total semua versi
       per nomor kartu (collTotals() di setDeckCollection()). */
let collMap = {};
let collQ = '';
let collOwnFilter = 'all'; /* 'all' | 'owned' | 'missing' | 'vers' */
const COLL_MAX = 1000;
const COLL_SET_KEY = 'mhr_coll_set';
const DASH_TAB_KEY = 'mhr_dash_tab';
let collSet = null;                  // kode set terpilih, 'ALL' = semua set
const collOpenV = new Set();         // nomor kartu yang panel "Versions"-nya sedang terbuka
let dashTab = 'decks';
try{ collSet = localStorage.getItem(COLL_SET_KEY) || null; }catch(e){}
try{ const v = localStorage.getItem(DASH_TAB_KEY); if(v === 'decks' || v === 'coll' || v === 'bind' || v === 'perf') dashTab = v; }catch(e){}

function collKey(c, r){ return (!r || r === c.ra[0]) ? c.no : `${c.no}_${r}`; }
function collQtyV(c, r){ return collMap[collKey(c, r)] || 0; }
function collTotal(c){ let n = 0; c.ra.forEach(r=>{ n += collMap[collKey(c, r)] || 0; }); return n; }
function collNoOfKey(k){ const i = k.indexOf('_'); return i < 0 ? k : k.slice(0, i); }
/* total per nomor kartu (semua versi digabung) — dipakai Deck Builder */
function collTotals(map){
  const out = {};
  if(!map) return out;
  for(const [k, v] of Object.entries(map)){ if(v > 0){ const no = collNoOfKey(k); out[no] = (out[no] || 0) + v; } }
  return out;
}

const COLL_GRP = [['Starter Deck', 'Starter Deck'], ['Expansion Pack', 'Expansion'], ['Other', 'Promo & other']];
function collSetList(){
  const have = new Set(DB.filter(cardVisible).map(c=>c.s));
  const sets = (Array.isArray(window.SETS) ? window.SETS : []).filter(s=>have.has(s.kode));
  have.forEach(k=>{ if(!sets.some(s=>s.kode === k)) sets.push({ kode:k, nama:'', tipe:'Other' }); });
  return sets;
}
function collSetName(s){ return s ? (s.nama || s.namaSementara || '') : ''; }
function collCurSet(){
  const list = collSetList();
  if(collSet === 'ALL' || list.some(s=>s.kode === collSet)) return collSet;
  /* bawaan: set pertama di urutan tampilan (Starter → Expansion → Promo) */
  for(const [tp] of COLL_GRP){ const s = list.find(x=>(COLL_GRP.some(g=>g[0] === x.tipe) ? x.tipe : 'Other') === tp); if(s) return s.kode; }
  return 'ALL';
}
function collSetStat(code){
  const cards = DB.filter(c=>cardVisible(c) && (code === 'ALL' || c.s === code));
  let own = 0, vt = 0, vo = 0;
  cards.forEach(c=>{
    const tq = collTotal(c);
    if(tq > 0) own++;
    vt += c.ra.length;
    c.ra.forEach(r=>{ if(collQtyV(c, r) > 0) vo++; });
  });
  return { cards, tot:cards.length, own, vt, vo, pct: cards.length ? Math.floor(own / cards.length * 100) : 0 };
}

function collFiltered(){
  const q = collQ.trim().toLowerCase();
  const code = collCurSet();
  return DB.filter(cardVisible).filter(c=>{
    if(code !== 'ALL' && c.s !== code) return false;
    const tq = collTotal(c);
    if(collOwnFilter === 'owned' && tq <= 0) return false;
    if(collOwnFilter === 'missing' && tq > 0) return false;
    if(collOwnFilter === 'vers' && !(c.ra.length > 1 && c.ra.some(r=>collQtyV(c, r) <= 0))) return false;
    if(!q) return true;
    return c.no.toLowerCase().includes(q) || cardName(c).toLowerCase().includes(q);
  });
}

/* stepper untuk satu versi. mini = baris di panel "Versions" (dengan thumbnail) */
function collStepHTML(c, r, mini){
  const k = collKey(c, r), q = collMap[k] || 0, lbl = escHtml(rarLabel(r, c));
  const ctl = `<button class="qbtn" data-coll-dec="${k}"${q<=0?' disabled':''} aria-label="Remove one ${lbl}">−</button>
      <input class="coll-qty-input" type="number" inputmode="numeric" min="0" max="${COLL_MAX}" data-coll-input="${k}" value="${q}" aria-label="${lbl} copies">
      <button class="qbtn" data-coll-inc="${k}"${q>=COLL_MAX?' disabled':''} aria-label="Add one ${lbl}">+</button>`;
  if(mini) return `<div class="coll-vrow"><img alt="" loading="lazy" src="${artThumb(c.no, r)}" data-zoom="${c.no}" onerror="this.onerror=null;this.classList.add('failed')"><span title="${escHtml(rarTitle(r, c))}">${lbl}</span>${ctl}</div>`;
  return `<div class="coll-stepper">${c.ra.length > 1 ? `<span class="coll-rl" title="${escHtml(rarTitle(r, c))}">${lbl}</span>` : ''}${ctl}</div>`;
}
/* data-zoom di gambar & nama → openLightbox() (sama dengan halaman Kartu). Listener klik
   #collList mengecek tombol stepper/versi LEBIH DULU sebelum jatuh ke data-zoom. */
function collRowHTML(c){
  const tot = collTotal(c);
  const multi = c.ra.length > 1;
  const open = multi && collOpenV.has(c.no);
  const vOwned = c.ra.filter(r=>collQtyV(c, r) > 0).length;
  const nm = escHtml(cardName(c));
  return `<div class="coll-card${tot>0?'':' miss'}" data-no="${c.no}">
    <div class="coll-card-img" data-zoom="${c.no}">
      <img alt="" data-ext="0" src="${artFile(c.no, c.ra[0])}" loading="lazy" decoding="async" onerror="imgFallback(this,'${c.no}')">
      ${tot>0?`<span class="coll-owned-badge" title="All versions together">×${tot}</span>`:''}
    </div>
    <div class="coll-cap" data-zoom="${c.no}" title="${nm}">${nm}</div>
    <div class="coll-sub">${c.no} · L${c.l} · ${t(c.c)}</div>
    ${collStepHTML(c, c.ra[0], false)}
    ${multi ? `<button type="button" class="coll-vbtn" data-coll-vers="${c.no}" aria-expanded="${open}">${open?'▴':'▾'} Versions <b>${vOwned}/${c.ra.length}</b></button>` : ''}
    ${open ? `<div class="coll-vers">${c.ra.slice(1).map(r=>collStepHTML(c, r, true)).join('')}</div>` : ''}
  </div>`;
}

function renderCollectionHead(){
  const cur = collCurSet();
  const list = collSetList();
  /* kotak ringkasan di tab */
  const all = collSetStat('ALL');
  const v = $('#dtCollV'), s = $('#dtCollS'), bar = $('#dtCollBar');
  if(v) v.textContent = all.own;
  if(s) s.textContent = `/ ${all.tot} cards · ${all.pct}%`;
  if(bar) bar.style.width = all.pct + '%';
  /* deretan set */
  const strip = $('#collSets');
  if(strip){
    const tile = (code, title, sub) => { const st = collSetStat(code);
      return `<button type="button" class="cs-tile${st.tot && st.own===st.tot?' cs-done':''}" data-coll-set="${code}" aria-pressed="${code===cur}" title="${escHtml(title + (sub?' · '+sub:''))}">
        <b>${escHtml(title)}</b><small>${escHtml(sub||' ')}</small><small>${st.own}/${st.tot}</small><span class="cs-bar"><i style="width:${st.pct}%"></i></span></button>`; };
    const grp = tp => list.filter(x=>(COLL_GRP.some(g=>g[0] === x.tipe) ? x.tipe : 'Other') === tp);
    strip.innerHTML = `<div class="cs-grp"><span>&nbsp;</span><div>${tile('ALL', 'All', 'All sets')}</div></div>` +
      COLL_GRP.map(([tp, label])=>{ const arr = grp(tp); return arr.length ? `<div class="cs-grp"><span>${label}</span><div>${arr.map(x=>tile(x.kode, x.kode, collSetName(x))).join('')}</div></div>` : ''; }).join('');
  }
  /* ringkasan set terpilih */
  const hero = $('#collHero');
  if(hero){
    const st = collSetStat(cur);
    const so = list.find(x=>x.kode === cur);
    const title = cur === 'ALL' ? 'All sets' : `${cur}${collSetName(so) ? ' · ' + collSetName(so) : ''}`;
    hero.innerHTML = `<div class="coll-hero"><div class="coll-ring" style="--p:${st.pct}"><span>${st.pct}%</span></div>
      <div><h3>${escHtml(title)}${so && so.tipe ? `<small>${escHtml(so.tipe === 'Other' ? 'Promo & other' : so.tipe)}</small>` : ''}</h3>
        <div class="coll-mini"><span><b>${st.own}</b> / ${st.tot} cards owned</span><span><b>${st.tot - st.own}</b> missing</span>
          <span title="UR, MR, SEC… each version counted separately"><b>${st.vo}</b> / ${st.vt} versions</span></div></div>
      <div class="coll-hero-acts">${st.tot - st.own ? `<button type="button" class="btn2" data-coll-act="missing">📋 Copy missing list</button>` : ''}</div></div>`;
  }
}
/* dipertahankan namanya (dipanggil dari tempat lain sebelum v7.05) */
function renderCollectionProgress(){ renderCollectionHead(); }

function renderCollectionList(){
  const grid = $('#collList'); if(!grid) return;
  const arr = collFiltered();
  grid.innerHTML = arr.length ? arr.map(collRowHTML).join('') : `<div class="empty">${t('dashCollNone')}</div>`;
}

async function renderCollectionGrid(){
  const grid = $('#collList'); if(!grid) return;
  if(!window.MHRCollection || !window.MHRCollection.ready){ grid.innerHTML=''; return; }
  const { data } = await window.MHRCollection.get();
  collMap = data || {};
  setDeckCollection(collMap);   // v6.96 — badge koleksi di Deck Builder ikut segar
  renderCollectionHead();
  renderCollectionList();
}

let collSaveTmr = null;
function collQueueSave(){
  clearTimeout(collSaveTmr);
  collSaveTmr = setTimeout(()=>{ if(window.MHRCollection) window.MHRCollection.save(collMap); }, 500);
}

/* Terapkan satu nilai baru (dari +/- ATAU mengetik langsung) untuk SATU kunci versi,
   lalu re-render kartu itu saja + ringkasan. */
function collSetQty(key, v){
  v = Math.max(0, Math.min(COLL_MAX, Math.round(v)||0));
  if(v <= 0) delete collMap[key]; else collMap[key] = v;
  window.MHRUsage && window.MHRUsage.mark('coll_edit');   // v7.25
  setDeckCollection(collMap);   // v6.96/v6.97 — badge koleksi di Deck Builder ikut segar
  const no = collNoOfKey(key);
  const card = $(`.coll-card[data-no="${no}"]`);
  const c = DB.find(d=>d.no===no);
  if(card && c) card.outerHTML = collRowHTML(c);
  renderCollectionHead();
  collQueueSave();
}

function collCopyList(kind, btn){
  const code = collCurSet();
  const st = collSetStat(code);
  const label = code === 'ALL' ? 'all sets' : code;
  if(kind !== 'missing') return;
  const rows = st.cards.filter(c=>collTotal(c) <= 0).map(c=>`${c.no} ${cardName(c)}`);
  if(!rows.length) return;
  const head = `Cards I still need from ${label} (${rows.length}):`;
  salinTeks(`${head}\n${rows.join('\n')}\n— mhrdecklab.com`, btn);
}

function setDashTab(tab){
  dashTab = (tab === 'coll' || tab === 'bind' || tab === 'perf') ? tab : 'decks';
  try{ localStorage.setItem(DASH_TAB_KEY, dashTab); }catch(e){}
  if(state.page === 'dashboard') window.MHRUsage && window.MHRUsage.mark('tab_' + dashTab);   // v7.25
  document.querySelectorAll('[data-dtab]').forEach(b=>b.setAttribute('aria-selected', String(b.dataset.dtab === dashTab)));
  const pd = $('#dashPanelDecks'), pc = $('#dashPanelColl');
  if(pd) pd.hidden = dashTab !== 'decks';
  if(pc) pc.hidden = dashTab !== 'coll';
  const pb = $('#dashPanelBind');                      // v7.06
  if(pb) pb.hidden = dashTab !== 'bind';
  if(dashTab === 'bind' && window.MHRBindersUI) window.MHRBindersUI.renderTab();
  const pp = $('#dashPanelPerf');                      // v7.13
  if(pp) pp.hidden = dashTab !== 'perf';
  if(dashTab === 'perf' && window.MHRPerfUI) window.MHRPerfUI.renderTab();
}
if($('#dashTabs')) $('#dashTabs').addEventListener('click', e=>{
  const b = e.target.closest('[data-dtab]'); if(b) setDashTab(b.dataset.dtab);
});

if($('#collSets')) $('#collSets').addEventListener('click', e=>{
  const b = e.target.closest('[data-coll-set]'); if(!b) return;
  collSet = b.dataset.collSet;
  try{ localStorage.setItem(COLL_SET_KEY, collSet); }catch(err){}
  renderCollectionHead(); renderCollectionList();
});
if($('#collHero')) $('#collHero').addEventListener('click', e=>{
  const b = e.target.closest('[data-coll-act]'); if(b) collCopyList(b.dataset.collAct, b);
});
if($('#collList')) $('#collList').addEventListener('click', e=>{
  const inc = e.target.closest('[data-coll-inc]');
  const dec = e.target.closest('[data-coll-dec]');
  if(inc){ collSetQty(inc.dataset.collInc, (collMap[inc.dataset.collInc]||0) + 1); return; }
  if(dec){ collSetQty(dec.dataset.collDec, (collMap[dec.dataset.collDec]||0) - 1); return; }
  const vb = e.target.closest('[data-coll-vers]');
  if(vb){
    const no = vb.dataset.collVers;
    if(collOpenV.has(no)) collOpenV.delete(no); else collOpenV.add(no);
    const card = vb.closest('.coll-card'); const c = DB.find(d=>d.no===no);
    if(card && c) card.outerHTML = collRowHTML(c);
    return;
  }
  if(e.target.closest('.coll-qty-input')) return;
  const z = e.target.closest('[data-zoom]');
  if(z){ openLightbox(z.dataset.zoom); }
});
/* 'change' (bukan 'input') dipakai supaya tidak menyimpan tiap ketukan
   tombol sementara angka masih diketik — cuma saat selesai (blur/Enter). */
if($('#collList')) $('#collList').addEventListener('change', e=>{
  const inp = e.target.closest('[data-coll-input]'); if(!inp) return;
  collSetQty(inp.dataset.collInput, parseInt(inp.value, 10));
});
if($('#collQ')) $('#collQ').addEventListener('input', ()=>{ collQ = $('#collQ').value; renderCollectionList(); });
if($('#collOwnFilter')) $('#collOwnFilter').addEventListener('change', ()=>{
  collOwnFilter = $('#collOwnFilter').value; renderCollectionList();
});

$('#metaFilter').addEventListener('click', e=>{
  const b = e.target.closest('[data-mf]'); if(!b) return;
  metaFilterWarna = b.dataset.mf;
  renderMeta();
});

$('#metaGrid').addEventListener('click', e=>{
  const bc = e.target.closest('[data-meta-cmp]');           /* v6.96 — bandingkan dengan deck saya */
  if(bc){
    const dd = DECK_KOMUNITAS[parseInt(bc.dataset.metaCmp)]; const r = dd && decodeDeck(dd.cd);
    if(r && Object.keys(r.deck).length) openCompare(r.deck, namaDeckLokal(dd.nm) + (dd.cr?` · ${dd.cr}`:''));
    return;
  }
  const bl = e.target.closest('[data-meta-load]');
  const bv = e.target.closest('[data-meta-view]');
  if(!bl && !bv) return;
  const d = DECK_KOMUNITAS[parseInt(bl ? bl.dataset.metaLoad : bv.dataset.metaView)];
  if(!d) return;
  const r = decodeDeck(d.cd);
  if(!r || !Object.keys(r.deck).length){ alert(t('mBadCode')); return; }

  if(bl){
    let nama = namaDeckLokal(d.nm) + (d.cr?` (${d.cr})`:'');
    const asli = nama; let i = 2;
    while(store.decks[nama]) nama = `${asli} ${i++}`;
    store.decks[store.active] = state.deck;      // amankan deck yang sedang dibuka
    store.decks[nama] = {...r.deck};
    adoptDeckArt(nama, r.deck, r.art);   // v7.58
    store.active = nama;
    state.deck = store.decks[nama];
    renderDeckSelect();
    /* v6.20 — sama seperti fix #navTabs di atas: setTimeout(0) menggantikan
       requestAnimationFrame supaya browser benar-benar sempat mengecat
       sebelum kerja berat (gambar ulang ratusan kartu) jalan — tombol ini
       tercatat 392 ms lalu 360 ms di laporan INP dan paling sering diklik
       pengunjung, lihat analitik-agustus-2026.md. */
    setTimeout(()=>{ setPage('build'); renderAll(); }, 0);
  } else {
    // pratinjau murni: tidak menyentuh deck yang sedang disusun sama sekali
    openDeckView({...r.deck}, namaDeckLokal(d.nm) + (d.cr?` — by ${d.cr}`:''));
  }
});

/* ==================== v6.26/v6.65: HALAMAN TOURNAMENTS ====================
   Deck Top-N dari turnamen resmi Marvel Hero Rush. v6.65 (Fase 4): datanya
   sekarang dari tabel Supabase public.tournaments (window.MHRTournaments,
   lihat tournaments.js) lewat form admin di halaman ini sendiri — BUKAN lagi
   window.TOURNAMENTS di data.js (lihat catatan "DEPRECATED sejak v6.65" di
   sana; mhr_decklab_v665_tournaments.sql men-seed ulang datanya ke Supabase
   supaya tidak hilang). Gerbang form admin isAccountAdmin (akun admin
   beneran via Supabase, SAMA seperti editor Berita) — beda dari `isAdmin`
   (?admin=1) yang cuma buat generator kode deck lama, TIDAK dipakai di sini.

   Tiap deck di dalam event.top memakai field `cd` dengan format PERSIS SAMA
   dengan encodeDeck()/decodeDeck() yang sudah dipakai User Decks,
   supaya bisa langsung dimuat ke Deck Builder atau dilihat visual lewat
   jalur (openDeckView) yang sama — tidak ada kode baru untuk decode/render
   kartu. Struktur satu entri di event.top:
     { pk:'Juara 1', nm:'Merah - Hijau', cr:'', ds:'', cd:'1.....' }
   pk = label peringkat (badge, bebas teks — "Juara 1", "Semifinalis", dst),
   cr = nama pembuat/pemain kalau diketahui (opsional, kosongkan kalau tidak
   ada data resmi — JANGAN ditebak/dikarang). */
let TOURNAMENTS = [];
const TNY_ST = { loaded:false, loading:false };

async function loadTournaments(force){
  if(TNY_ST.loading) return;
  if(TNY_ST.loaded && !force) return;
  if(!window.MHRTournaments || !window.MHRTournaments.ready) return;
  TNY_ST.loading = true;
  const { data, error } = await window.MHRTournaments.list();
  TNY_ST.loading = false;
  if(!error){ TOURNAMENTS = data; TNY_ST.loaded = true; }
}

let TOURNEY_FLAT = [];   // diisi ulang tiap renderTourneyBody(); {ev, d} datar untuk handler klik

function tnyFmtTanggal(iso){
  if(!iso) return '';
  try{ return new Date(iso+'T00:00:00').toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'}); }
  catch(e){ return iso; }
}

/* v6.27: analisis "kartu paling sering dipakai" per event. SENGAJA dihitung
   otomatis di sini dari deck-deck event.top (decodeDeck() yang sama seperti
   di atas) — BUKAN angka yang ditulis manual — supaya hasilnya selalu ikut
   berubah kalau admin menambah/mengurangi deck Top suatu turnamen, tanpa
   perlu hitung ulang manual. deckCount = jumlah deck (dari deck valid di
   event ini) yang memakai kartu tsb, pct = persentasenya, copies = total
   salinan kartu itu dijumlah semua deck. Diurutkan: paling banyak deck
   dulu, lalu paling banyak salinan, lalu abjad. Kalau event cuma punya <2
   deck valid, persentase tidak bermakna — kembalikan rows kosong (bagian
   analisis disembunyikan di renderTourneyBody()). */
function tourneyCardUsage(ev){
  const tally = {};   // no -> {deckCount, copies}
  let n = 0;
  (ev.top||[]).forEach(d=>{
    const r = decodeDeck(d.cd);
    if(!r || !Object.keys(r.deck).length) return;
    n++;
    Object.entries(r.deck).forEach(([no,q])=>{
      const t = tally[no] || (tally[no] = {deckCount:0, copies:0});
      t.deckCount++;
      t.copies += q;
    });
  });
  if(n < 2) return {n, rows:[]};
  const rows = Object.keys(tally).map(no=>{
    const c = DB.find(x=>x.no===no);
    if(!c) return null;
    const tl = tally[no];
    return {no, c, deckCount:tl.deckCount, pct:Math.round(tl.deckCount/n*100), copies:tl.copies};
  }).filter(Boolean).sort((a,b)=>
    b.deckCount - a.deckCount || b.copies - a.copies ||
    cardName(a.c).localeCompare(cardName(b.c))
  ).slice(0, 10);   // top 10 cukup untuk gambaran, tidak memenuhi layar
  return {n, rows};
}

/* ======= v6.65 (Fase 4): statistik meta GABUNGAN — semua turnamen sekaligus,
   ditampilkan sebagai satu ringkasan di atas daftar event (beda dengan
   tourneyCardUsage() di atas yang menganalisis satu event saja). Sama-sama
   dihitung otomatis dari decodeDeck(), bukan angka manual, jadi selalu
   sinkron kalau admin menambah/mengedit/menghapus turnamen. Sumber data
   SENGAJA cuma Top-N turnamen resmi (bukan digabung dengan Deck Komunitas)
   supaya representasinya kompetitif, bukan campur deck casual. */

/* persentase pemakaian warna — dihitung dari kartu ASLI tiap deck (field .c
   di DB lewat decodeDeck), bukan dari label teks `nm` yang formatnya bebas. */
function tourneyColorUsage(){
  const tally = {};  // warna -> jumlah kartu (dijumlah semua deck valid)
  let totalDeck = 0, totalKartu = 0;
  tnyView().forEach(ev=>(ev.top||[]).forEach(d=>{
    const r = decodeDeck(d.cd);
    if(!r || !Object.keys(r.deck).length) return;
    totalDeck++;
    Object.entries(r.deck).forEach(([no,q])=>{
      const c = DB.find(x=>x.no===no); if(!c) return;
      tally[c.c] = (tally[c.c]||0) + q;
      totalKartu += q;
    });
  }));
  const rows = Object.keys(tally).sort((a,b)=>CORDER[a]-CORDER[b])
    .map(c=>({c, n:tally[c], pct: totalKartu ? Math.round(tally[c]/totalKartu*100) : 0}));
  return {totalDeck, totalKartu, rows};
}

/* kartu paling sering dipakai — SAMA seperti tourneyCardUsage() tapi
   digabung lintas semua turnamen, bukan per event. */
function tourneyCardUsageAll(){
  const tally = {};
  let n = 0;
  tnyView().forEach(ev=>(ev.top||[]).forEach(d=>{
    const r = decodeDeck(d.cd);
    if(!r || !Object.keys(r.deck).length) return;
    n++;
    Object.entries(r.deck).forEach(([no,q])=>{
      const t = tally[no] || (tally[no] = {deckCount:0, copies:0});
      t.deckCount++;
      t.copies += q;
    });
  }));
  if(n < 2) return {n, rows:[]};
  const rows = Object.keys(tally).map(no=>{
    const c = DB.find(x=>x.no===no);
    if(!c) return null;
    const tl = tally[no];
    return {no, c, deckCount:tl.deckCount, pct:Math.round(tl.deckCount/n*100), copies:tl.copies};
  }).filter(Boolean).sort((a,b)=>
    b.deckCount - a.deckCount || b.copies - a.copies ||
    cardName(a.c).localeCompare(cardName(b.c))
  ).slice(0, 10);
  return {n, rows};
}

/* tren bulanan — dikelompokkan dari field `tanggal` tiap turnamen (sekarang
   tanggal ISO asli dari Supabase, bukan lagi teks bebas seperti sebelum
   v6.65), jadi otomatis terurut rapi walau turnamen ditambah tidak
   berurutan. Per bulan: total deck valid + sebaran warnanya (kartu asli,
   sama seperti tourneyColorUsage), diurutkan kronologis lama→baru. */
function tourneyMonthlyTrend(){
  const bulan = {};  // 'YYYY-MM' -> {totalDeck, warna:{c:n}, totalKartu}
  tnyView().forEach(ev=>{
    const iso = String(ev.tanggal||'').slice(0,7);  // 'YYYY-MM'
    if(!/^\d{4}-\d{2}$/.test(iso)) return;
    (ev.top||[]).forEach(d=>{
      const r = decodeDeck(d.cd);
      if(!r || !Object.keys(r.deck).length) return;
      const b = bulan[iso] || (bulan[iso] = {totalDeck:0, warna:{}, totalKartu:0});
      b.totalDeck++;
      Object.entries(r.deck).forEach(([no,q])=>{
        const c = DB.find(x=>x.no===no); if(!c) return;
        b.warna[c.c] = (b.warna[c.c]||0) + q;
        b.totalKartu += q;
      });
    });
  });
  return Object.keys(bulan).sort().map(k=>{
    const b = bulan[k];
    const label = new Date(k+'-01T00:00:00').toLocaleDateString('en-US',{month:'short',year:'numeric'});
    const warna = Object.keys(b.warna).sort((a,c)=>CORDER[a]-CORDER[c])
      .map(c=>({c, pct: b.totalKartu ? b.warna[c]/b.totalKartu*100 : 0}));
    return {key:k, label, totalDeck:b.totalDeck, warna};
  });
}

function renderTnyStats(){
  const box = $('#tnyStats'); if(!box) return;
  const color = tourneyColorUsage();
  if(!color.totalDeck){ box.innerHTML = ''; return; }
  /* v7.41: tren bulanan disembunyikan saat periode = satu bulan (cuma satu baris) */
  const usage = tourneyCardUsageAll();
  const trend = tourneyMonthlyTrend();
  const colorHtml = color.rows.map(r=>`<div class="tny-color-row">
      <span class="tny-color-dot" style="background:${CMAP[r.c]}"></span>
      <span class="tny-color-nm">${escHtml(t(r.c))}</span>
      <span class="tny-color-bar-wrap"><div class="tny-color-bar" style="width:${r.pct}%;background:${CMAP[r.c]}"></div></span>
      <span class="tny-color-pct">${r.pct}%</span>
    </div>`).join('');
  const cardHtml = usage.rows.length ? usage.rows.map((r,i)=>`<div class="tny-usage-row">
      <span class="tny-usage-rank">${i+1}</span>
      <img class="tny-usage-thumb" alt="" data-ext="0" src="images/${r.no}.jpg" loading="lazy"
        onerror="tnyUsageImgFallback(this,'${r.no}','${CMAP[r.c.c]}')">
      <span class="tny-usage-nm">${escHtml(cardName(r.c))}</span>
      <span class="tny-usage-right">
        <span class="tny-usage-bar-wrap"><div class="tny-usage-bar" style="width:${r.pct}%;background:${CMAP[r.c.c]}"></div></span>
        <span class="tny-usage-meta">${r.deckCount}/${usage.n} ${t('tourneyUsageDeck')} (${r.pct}%) · ${r.copies} ${t('tourneyUsageCopy')}</span>
      </span>
    </div>`).join('') : `<div class="tny-stats-empty">${t('tnyStatsCardNone')}</div>`;
  const trendHtml = trend.length > 1 ? trend.map(m=>`<div class="tny-trend-row">
      <span class="tny-trend-month">${escHtml(m.label)}</span>
      <span class="tny-trend-bar">${m.warna.map(w=>`<span style="width:${w.pct}%;background:${CMAP[w.c]}" title="${escHtml(t(w.c))}: ${Math.round(w.pct)}%"></span>`).join('')}</span>
      <span class="tny-trend-n">${m.totalDeck} ${t('tourneyUsageDeck')}</span>
    </div>`).join('') : `<div class="tny-stats-empty">${t('tnyStatsTrendNone')}</div>`;
  box.innerHTML = `<div class="tny-stats">
    <h3>${t('tnyStatsHead')}</h3>
    <div class="sub">${t('tnyStatsSub').replace('{n}', tnyView().length).replace('{d}', color.totalDeck)}${tnyFiltered() ? ' · ' + escHtml(tnyFilterLabel()) : ''}</div>
    <div class="tny-stats-grid">
      <div class="tny-stats-block"><h4>${t('tnyStatsColorHead')}</h4>${colorHtml}</div>
      <div class="tny-stats-block"><h4>${t('tnyStatsCardHead')}</h4>${cardHtml}</div>
      <div class="tny-stats-block"><h4>${t('tnyStatsTrendHead')}</h4>${trendHtml}</div>
    </div>
  </div>`;
}

async function renderTourney(){
  const w = $('#tourneyList');
  if(!window.MHRTournaments || !window.MHRTournaments.ready){
    w.innerHTML = `<div class="empty">Tournaments require an internet connection.</div>`;
    $('#navTourney').textContent = 0;
    return;
  }
  renderTnyAdminBox();
  renderTourneyBody();
  await loadTournaments();
  if(state.page === 'tourney'){ renderTnyAdminBox(); renderTourneyBody(); }
}

/* ======= v7.41 — halaman Tournament Decks lebih ringkas (permintaan pemilik 15 Nov 2026) =======
   1) Filter periode / tempat / warna (#tnyFilters), disimpan per perangkat. 2) Meta Statistics ikut periode & filter.
   3) Tiap turnamen = kartu ringkas (nama, tanggal, tempat, deck juara) yang bisa dibuka; turnamen teratas terbuka. */
const TNY_UI = (()=>{ try{ return Object.assign({ per:'all', loc:'', col:'' }, JSON.parse(localStorage.getItem('mhr_tny_ui')||'{}')); }catch(e){ return { per:'all', loc:'', col:'' }; } })();
function tnySaveUi(){ try{ localStorage.setItem('mhr_tny_ui', JSON.stringify(TNY_UI)); }catch(e){} }
const tnyPlace = ev => String(ev.lokasi || ev.penyelenggara || '').trim();
function tnyEventColors(ev){
  const set = new Set();
  (ev.top||[]).forEach(d=>{ const r = decodeDeck(d.cd); if(!r) return; Object.keys(r.deck).forEach(no=>{ const c = DB.find(x=>x.no===no); if(c) set.add(c.c); }); });
  return set;
}
function tnyView(){
  const now = Date.now();
  return TOURNAMENTS.filter(ev=>{
    const iso = String(ev.tanggal||'');
    if(TNY_UI.per === 'd30' || TNY_UI.per === 'd90'){
      const days = TNY_UI.per === 'd30' ? 30 : 90, ms = Date.parse(iso + 'T00:00:00');
      if(!(ms >= now - days*864e5)) return false;
    } else if(/^\d{4}-\d{2}$/.test(TNY_UI.per) && iso.slice(0,7) !== TNY_UI.per) return false;
    if(TNY_UI.loc && tnyPlace(ev) !== TNY_UI.loc) return false;
    if(TNY_UI.col && !tnyEventColors(ev).has(TNY_UI.col)) return false;
    return true;
  });
}
const tnyFiltered = () => TNY_UI.per !== 'all' || !!TNY_UI.loc || !!TNY_UI.col;
function tnyMonthLabel(k){ return new Date(k + '-01T00:00:00').toLocaleDateString('en-US', { month:'long', year:'numeric' }); }
function tnyFilterLabel(){
  const per = TNY_UI.per === 'd30' ? t('tnyLast30') : TNY_UI.per === 'd90' ? t('tnyLast90') : TNY_UI.per === 'all' ? '' : tnyMonthLabel(TNY_UI.per);
  return [per, TNY_UI.loc, TNY_UI.col ? t(TNY_UI.col) : ''].filter(Boolean).join(' · ');
}
function renderTnyFilters(){
  const box = $('#tnyFilters'); if(!box) return;
  if(!TOURNAMENTS.length){ box.innerHTML = ''; return; }
  const months = [...new Set(TOURNAMENTS.map(ev=>String(ev.tanggal||'').slice(0,7)).filter(k=>/^\d{4}-\d{2}$/.test(k)))].sort().reverse();
  const places = [...new Set(TOURNAMENTS.map(tnyPlace).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const cols = new Set(); TOURNAMENTS.forEach(ev=>tnyEventColors(ev).forEach(c=>cols.add(c)));
  if(TNY_UI.loc && !places.includes(TNY_UI.loc)) TNY_UI.loc = '';
  if(/^\d{4}-\d{2}$/.test(TNY_UI.per) && !months.includes(TNY_UI.per)) TNY_UI.per = 'all';
  const opt = (v, l, cur) => `<option value="${escHtml(v)}"${v===cur?' selected':''}>${escHtml(l)}</option>`;
  box.innerHTML = `<div class="tny-filters">
    <label><span>${t('tnyPeriod')}</span><select data-tnyf="per">${opt('all', t('tnyAllTime'), TNY_UI.per)}${opt('d30', t('tnyLast30'), TNY_UI.per)}${opt('d90', t('tnyLast90'), TNY_UI.per)}${months.map(k=>opt(k, tnyMonthLabel(k), TNY_UI.per)).join('')}</select></label>
    ${places.length > 1 ? `<label><span>${t('tnyPlace')}</span><select data-tnyf="loc">${opt('', t('tnyAllPlaces'), TNY_UI.loc)}${places.map(x=>opt(x, x, TNY_UI.loc)).join('')}</select></label>` : ''}
    <div class="tny-fcol"><span>${t('tnyColor')}</span><div>${[...cols].sort((a,b)=>CORDER[a]-CORDER[b]).map(c=>`<button data-tnycol="${escHtml(c)}" aria-pressed="${TNY_UI.col===c}" style="--c:${CMAP[c]}" title="${escHtml(t(c))}"><i></i>${escHtml(t(c))}</button>`).join('')}</div></div>
    ${tnyFiltered() ? `<button class="tny-freset" data-tnyreset="1">${t('tnyReset')}</button>` : ''}
  </div>`;
}
$('#tnyFilters').addEventListener('change', e=>{
  const sel = e.target.closest('[data-tnyf]'); if(!sel) return;
  TNY_UI[sel.dataset.tnyf] = sel.value; tnySaveUi(); renderTourneyBody();
});
$('#tnyFilters').addEventListener('click', e=>{
  const c = e.target.closest('[data-tnycol]');
  if(c){ TNY_UI.col = TNY_UI.col === c.dataset.tnycol ? '' : c.dataset.tnycol; tnySaveUi(); renderTourneyBody(); return; }
  if(e.target.closest('[data-tnyreset]')){ TNY_UI.per = 'all'; TNY_UI.loc = ''; TNY_UI.col = ''; tnySaveUi(); renderTourneyBody(); }
});

function renderTourneyBody(){
  TOURNEY_FLAT = [];
  if(!TOURNAMENTS.length){
    $('#tourneyList').innerHTML = `<div class="empty">${t('tourneyNone')}</div>`;
    $('#navTourney').textContent = 0;
    $('#tnyStats').innerHTML = '';
    $('#tnyFilters').innerHTML = '';
    return;
  }
  renderTnyFilters();
  const view = tnyView();
  const admOn = (typeof isAccountAdmin !== 'undefined' && isAccountAdmin);
  $('#tourneyList').innerHTML = !view.length
    ? `<div class="empty">${t('tnyNoMatch')} <button class="tny-freset" data-tnyreset2="1">${t('tnyReset')}</button></div>`
    : view.map((ev, evi)=>{
    let champ = null;
    const kartu = (ev.top||[]).map(d=>{
      const r = decodeDeck(d.cd);
      if(!r || !Object.keys(r.deck).length) return '';
      const s = deckStats(r.deck);
      if(!champ) champ = { d, s };
      const idx = TOURNEY_FLAT.push({ev, d}) - 1;
      const strip = previewCards(r.deck, 4).map(c=>
        `<img alt="" data-ext="0" src="images/${c.no}.jpg" loading="lazy"
          onerror="metaImgFallback(this,'${c.no}','${CMAP[c.c]}')">`).join('') ||
        `<div class="ph"></div>`;
      const bar = Object.entries(s.col).sort((a,b)=>CORDER[a[0]]-CORDER[b[0]])
        .map(([c,n])=>`<div style="width:${n/s.tot*100}%;background:${CMAP[c]}" title="${escHtml(t(c))}: ${n}"></div>`).join('');
      return `<div class="meta-card">
        <div class="meta-strip">${strip}</div>
        <div class="meta-body">
          <div class="meta-top">
            ${d.pk?`<span class="tny-rank">${escHtml(d.pk)}</span>`:''}
            <span class="meta-nm">${escHtml(namaDeckLokal(d.nm))}</span>
            ${d.cr?`<span class="meta-by">by <b>${escHtml(d.cr)}</b></span>`:''}
          </div>
          <div class="meta-bar">${bar}</div>
          <div class="meta-stat">
            <span><b>${s.tot}</b> ${t('cards')}</span>
            <span>${t('metaAvgLv')} <b>${s.avgLv}</b></span>
          </div>
          ${d.ds?`<div class="meta-desc">${escHtml(d.ds)}</div>`:''}
          <div class="meta-act">
            <button class="main" data-tny-load="${idx}">${t('metaLoad')}</button>
            <button data-tny-view="${idx}">${t('metaView')}</button>
            <button data-tny-cmp="${idx}" title="${t('cmpWithMine')}">${t('cmpShort')}</button>
          </div>
        </div>
      </div>`;
    }).join('');
    const nDeck = (ev.top||[]).filter(d=>{ const r = decodeDeck(d.cd); return r && Object.keys(r.deck).length; }).length;
    const meta = [tnyFmtTanggal(ev.tanggal), ev.lokasi, ev.penyelenggara].filter(Boolean).join(' · ');
    const usage = tourneyCardUsage(ev);
    const usageHtml = usage.rows.length ? `<details class="tny-analysis">
      <summary><h4>${t('tourneyUsageHead')}</h4><span class="tny-tg" data-open="${escHtml(t('tnyHide'))}" data-closed="${escHtml(t('tnyShow'))}"></span></summary>
      <div class="sub">${t('tourneyUsageSub')}</div>
      ${usage.rows.map((r,i)=>`<div class="tny-usage-row">
        <span class="tny-usage-rank">${i+1}</span>
        <img class="tny-usage-thumb" alt="" data-ext="0" src="images/${r.no}.jpg" loading="lazy"
          onerror="tnyUsageImgFallback(this,'${r.no}','${CMAP[r.c.c]}')">
        <span class="tny-usage-nm">${escHtml(cardName(r.c))}</span>
        <span class="tny-usage-right">
          <span class="tny-usage-bar-wrap"><div class="tny-usage-bar" style="width:${r.pct}%;background:${CMAP[r.c.c]}"></div></span>
          <span class="tny-usage-meta">${r.deckCount}/${usage.n} ${t('tourneyUsageDeck')} (${r.pct}%) · ${r.copies} ${t('tourneyUsageCopy')}</span>
        </span>
      </div>`).join('')}
    </details>` : '';
    const admBtns = admOn ? `<div class="tny-event-adm">
        <button data-tny-edit="${escHtml(ev.id)}">✏️ Edit</button>
        <button data-tny-del="${escHtml(ev.id)}">🗑 Delete</button>
      </div>` : '';
    const champHtml = champ ? `<div class="tny-champ"><span class="tny-champ-bar">${Object.entries(champ.s.col).sort((a,b)=>CORDER[a[0]]-CORDER[b[0]]).map(([c,n])=>`<i style="flex:${n};background:${CMAP[c]}"></i>`).join('')}</span>🏆 <b>${escHtml(namaDeckLokal(champ.d.nm))}</b>${champ.d.cr?` <span class="ev-by">by ${escHtml(champ.d.cr)}</span>`:''}</div>` : '';
    return `<details class="tny-event"${evi === 0 ? ' open' : ''}>
      <summary class="tny-event-sum">
        <div class="tny-event-head">
          <div class="tny-event-nm">${escHtml(ev.nama)}</div>
          ${meta?`<div class="tny-event-meta">${escHtml(meta)}</div>`:''}
        </div>
        ${champHtml}
        <span class="tny-event-tg" data-open="${escHtml(t('tnyHideDecks'))}" data-closed="${escHtml(t('tnyShowDecks').replace('{n}', nDeck))}"></span>
      </summary>
      ${ev.sumber || admBtns ? `<div class="tny-event-ex">${ev.sumber?`<div class="tny-event-src">${t('tourneySrc')}: <a href="${escHtml(ev.sumber)}" target="_blank" rel="noopener">Instagram</a></div>`:''}${admBtns}</div>` : ''}
      <div class="tny-grid">${kartu}</div>
      ${usageHtml}
    </details>`;
  }).join('');
  $('#navTourney').textContent = TOURNAMENTS.reduce((n, ev)=>n + (ev.top||[]).length, 0);
  renderTnyStats();
}
$('#tourneyList').addEventListener('click', e=>{
  if(e.target.closest('[data-tnyreset2]')){ TNY_UI.per = 'all'; TNY_UI.loc = ''; TNY_UI.col = ''; tnySaveUi(); renderTourneyBody(); }
});

$('#tourneyList').addEventListener('click', e=>{
  const edit = e.target.closest('[data-tny-edit]');
  const del = e.target.closest('[data-tny-del]');
  if(edit){
    const ev = TOURNAMENTS.find(x=>x.id === edit.dataset.tnyEdit);
    if(ev){
      TNY_ADM.editing = ev; TNY_ADM.open = true;
      renderTnyAdminBox();
      const box = $('#tnyAdminBox'); if(box && box.scrollIntoView) box.scrollIntoView({behavior:'smooth', block:'start'});
    }
    return;
  }
  if(del){
    const ev = TOURNAMENTS.find(x=>x.id === del.dataset.tnyDel);
    if(ev && confirm(`Delete tournament "${ev.nama}" along with all its Top decks? This action cannot be undone.`)){
      window.MHRTournaments.remove(ev.id).then(async ({error})=>{
        if(error){ alert('Failed to delete: '+error.message); return; }
        await loadTournaments(true);
        renderTourneyBody();
      });
    }
    return;
  }
  const bc = e.target.closest('[data-tny-cmp]');            /* v6.96 — bandingkan dengan deck saya */
  if(bc){
    const it = TOURNEY_FLAT[parseInt(bc.dataset.tnyCmp)]; const r = it && decodeDeck(it.d.cd);
    if(r && Object.keys(r.deck).length) openCompare(r.deck, `${it.ev.nama}${it.d.pk?` · ${it.d.pk}`:''}${it.d.cr?` · ${it.d.cr}`:''}`);
    return;
  }
  const bl = e.target.closest('[data-tny-load]');
  const bv = e.target.closest('[data-tny-view]');
  if(!bl && !bv) return;
  const item = TOURNEY_FLAT[parseInt(bl ? bl.dataset.tnyLoad : bv.dataset.tnyView)];
  if(!item) return;
  const d = item.d;
  const r = decodeDeck(d.cd);
  if(!r || !Object.keys(r.deck).length){ alert(t('mBadCode')); return; }

  if(bl){
    let nama = namaDeckLokal(d.nm) + (d.pk?` (${d.pk})`:'');
    const asli = nama; let i = 2;
    while(store.decks[nama]) nama = `${asli} ${i++}`;
    store.decks[store.active] = state.deck;      // amankan deck yang sedang dibuka
    store.decks[nama] = {...r.deck};
    adoptDeckArt(nama, r.deck, r.art);   // v7.58
    store.active = nama;
    state.deck = store.decks[nama];
    renderDeckSelect();
    /* sama seperti #metaGrid: setTimeout(0) supaya browser sempat mengecat
       dulu sebelum kerja berat (gambar ulang ratusan kartu) jalan. */
    setTimeout(()=>{ setPage('build'); renderAll(); }, 0);
  } else {
    openDeckView({...r.deck}, namaDeckLokal(d.nm) + (d.pk?` — ${d.pk}`:''));
  }
});

/* ======= v6.65 (Fase 4): form admin tambah/edit turnamen =======
   Gerbang isAccountAdmin (akun admin beneran via Supabase — SAMA seperti
   editor Berita), bukan lagi ?admin=1. Begitu disimpan, hasil langsung
   tayang untuk semua pengunjung (tidak ada status draft di sini — beda
   dari Berita — karena hasil turnamen cuma ditambahkan admin setelah
   datanya lengkap dari sumber resmi). */
const TNY_ADM = { open:false, editing:null };

function tnyDeckRowHTML(d){
  d = d || {pk:'', nm:'', cr:'', ds:'', cd:''};
  return `<div class="tny-deckrow">
    <button type="button" class="tny-deckrow-del" data-tny-delrow title="Delete row">✕</button>
    <div class="tny-deckrow-grid">
      <input class="tny-d-pk" placeholder="Placement (e.g. 1st Place)" value="${escHtml(d.pk||'')}">
      <input class="tny-d-nm" placeholder="Colour name (e.g. Red - Green)" value="${escHtml(d.nm||'')}">
      <input class="tny-d-cr" placeholder="Player name (optional)" value="${escHtml(d.cr||'')}">
    </div>
    <input class="tny-d-ds" placeholder="Short note (optional)" value="${escHtml(d.ds||'')}">
    <textarea class="tny-d-cd" placeholder="Paste the deck code (Copy deck link button in Deck Builder / My Decks)">${escHtml(d.cd||'')}</textarea>
  </div>`;
}

function tnyFormHTML(ev){
  const decks = (ev && ev.top && ev.top.length) ? ev.top : [null];
  return `<div class="tny-form" id="tnyForm">
    <h4>${ev ? 'Edit Tournament' : 'Add New Tournament'}</h4>
    <div class="tny-row4">
      <label>Tournament Name<input id="tnyFNama" value="${escHtml(ev?ev.nama:'')}" placeholder="e.g. Multiverse Battle"></label>
      <label>Date<input id="tnyFTanggal" type="date" value="${escHtml(ev?ev.tanggal:'')}"></label>
    </div>
    <div class="tny-row4">
      <label>Location<input id="tnyFLokasi" value="${escHtml(ev?(ev.lokasi||''):'')}" placeholder="City / venue (optional)"></label>
      <label>Organizer<input id="tnyFPenyelenggara" value="${escHtml(ev?(ev.penyelenggara||''):'')}" placeholder="Committee/store/community name (optional)"></label>
    </div>
    <label>Source Link<input id="tnyFSumber" value="${escHtml(ev?(ev.sumber||''):'')}" placeholder="https://... (optional, link to the official results post)"></label>
    <div id="tnyDeckRows" style="display:flex;flex-direction:column;gap:10px">
      ${decks.map(tnyDeckRowHTML).join('')}
    </div>
    <button type="button" class="tny-adddeckbtn" data-tny-addrow>+ Add Deck</button>
    <div class="tny-form-act">
      <button type="button" class="main" data-tny-save>${ev?'Save Changes':'Save Tournament'}</button>
      <button type="button" data-tny-cancel>Cancel</button>
      <span class="tny-form-status" id="tnyFStatus"></span>
    </div>
  </div>`;
}

function renderTnyAdminBox(){
  const box = $('#tnyAdminBox'); if(!box) return;
  if(typeof isAccountAdmin === 'undefined' || !isAccountAdmin){
    box.innerHTML = ''; TNY_ADM.open = false; TNY_ADM.editing = null;
    return;
  }
  box.innerHTML = TNY_ADM.open
    ? tnyFormHTML(TNY_ADM.editing)
    : `<div class="tny-admin-top"><button class="tny-admin-addbtn" data-tny-newform>+ Add Tournament</button></div>`;
}

function tnySetStatus(msg, bad){
  const s = $('#tnyFStatus'); if(s){ s.textContent = msg; s.classList.toggle('bad', !!bad); }
}

/* v6.68 — bug: form Tournament admin nyuruh tempel hasil tombol "Copy deck
   link" (lihat placeholder .tny-d-cd), tapi tombol itu menyalin FULL URL
   (https://mhrdecklab.com/#d=1.xxx.yyy), sedangkan decodeDeck() di
   saveTnyForm() cuma nerima kode telanjang (1.xxx.yyy) — code.split('.')
   pada URL penuh kena titik di "https://mhrdecklab.com" duluan, jadi selalu
   gagal ("Invalid deck code") walau kodenya sendiri benar. Sekarang ditempel
   apa pun (URL penuh, atau kode telanjang) dibersihkan dulu lewat
   cariKodeDeckDibagikan() (fungsi yang sama dipakai fitur "Import from
   text") sebelum disimpan — supaya yang tersimpan ke database SELALU kode
   telanjang, konsisten dengan asumsi decodeDeck()/openDeckView() di tempat
   lain. */
function readTnyForm(){
  const rows = [...$('#tnyDeckRows').children].map(row=>{
    const cdRaw = row.querySelector('.tny-d-cd').value.trim();
    return {
      pk: row.querySelector('.tny-d-pk').value.trim(),
      nm: row.querySelector('.tny-d-nm').value.trim(),
      cr: row.querySelector('.tny-d-cr').value.trim(),
      ds: row.querySelector('.tny-d-ds').value.trim(),
      cd: cariKodeDeckDibagikan(cdRaw) || cdRaw,
    };
  }).filter(d=>d.cd);   // baris kosong (belum ditempel kode) diabaikan
  return {
    nama: $('#tnyFNama').value.trim(),
    tanggal: $('#tnyFTanggal').value,
    lokasi: $('#tnyFLokasi').value.trim(),
    penyelenggara: $('#tnyFPenyelenggara').value.trim(),
    sumber: $('#tnyFSumber').value.trim(),
    top: rows,
  };
}

async function saveTnyForm(){
  const row = readTnyForm();
  if(row.nama.length < 3){ tnySetStatus('Tournament name must be at least 3 characters', true); return; }
  if(!row.tanggal){ tnySetStatus('Date is required', true); return; }
  if(!row.top.length){ tnySetStatus('At least 1 deck with a valid code is required', true); return; }
  for(const d of row.top){
    const r = decodeDeck(d.cd);
    const label = d.pk||d.nm||'one of the rows';
    if(!r){ tnySetStatus(`Invalid deck code on row "${label}" — it should look like 1.xxxx.yyyy (paste the "Copy deck link" output, or the code after #d=)`, true); return; }
    if(!Object.keys(r.deck).length){ tnySetStatus(`Deck code on row "${label}" didn't match any known cards — it may be corrupted or truncated`, true); return; }
  }
  if(row.sumber && !/^https:\/\//.test(row.sumber)){ tnySetStatus('Source link must start with https://', true); return; }
  if(TNY_ADM.editing) row.id = TNY_ADM.editing.id;
  tnySetStatus('Saving…');
  const { error } = await window.MHRTournaments.save(row);
  if(error){
    tnySetStatus(/duplicate|unique/i.test(error.message) ? 'A tournament with that name & date already exists' : 'Failed: '+error.message, true);
    return;
  }
  TNY_ADM.editing = null; TNY_ADM.open = false;
  await loadTournaments(true);
  renderTnyAdminBox();
  renderTourneyBody();
}

$('#tnyAdminBox').addEventListener('click', e=>{
  if(e.target.closest('[data-tny-newform]')){
    TNY_ADM.editing = null; TNY_ADM.open = true; renderTnyAdminBox();
    return;
  }
  if(e.target.closest('[data-tny-cancel]')){
    TNY_ADM.editing = null; TNY_ADM.open = false; renderTnyAdminBox();
    return;
  }
  if(e.target.closest('[data-tny-addrow]')){
    $('#tnyDeckRows').insertAdjacentHTML('beforeend', tnyDeckRowHTML(null));
    return;
  }
  const delRow = e.target.closest('[data-tny-delrow]');
  if(delRow){
    const rows = $('#tnyDeckRows').children;
    if(rows.length > 1) delRow.closest('.tny-deckrow').remove();
    else alert('A tournament must have at least 1 deck.');
    return;
  }
  if(e.target.closest('[data-tny-save]')){ saveTnyForm(); return; }
});

/* v6.36 — kotak submission manual publik (v6.18, "Kirim deck kamu ke Community
   Deck" lewat DM TikTok/email) DIHAPUS. Digantikan sepenuhnya oleh publikasi
   langsung dari akun (tombol "Publikasikan" di panel Deck Saya, lihat blok
   "GALERI PUBLIK "DARI PENGGUNA"" di bawah) — atas permintaan pemilik supaya orang
   tidak perlu lagi mengirim kode manual via DM/email untuk ditinjau. Kode
   generator ADMIN (`renderAdminBox`/`#adminBox`, gerbang `?admin=1`) TETAP
   ada — itu perkakas pemilik sendiri untuk menyusun DECK_KOMUNITAS/Tournaments
   di data.js, bukan bagian dari alur submission publik yang baru dihapus ini. */

/* --- pembuat kode deck komunitas (mode admin) --- */
function renderAdminBox(){
  $('#adminBox').innerHTML = !isAdmin ? '' : `
    <div class="admin-box">
      <div class="t">Admin mode — generate community deck code</div>
      <input id="admNm" placeholder="Deck name" value="${(store.active||'').replace(/"/g,'&quot;')}">
      <input id="admCr" placeholder="Deck creator credit (optional)">
      <input id="admDs" placeholder="Short description (optional, can be left blank)">
      <div style="display:flex;gap:8px;margin-bottom:8px">
        <button class="btn2" id="admGen" style="flex:none;padding:8px 12px;border-color:var(--accent);color:var(--accent);font-weight:700">Generate code from active deck</button>
        <button class="btn2" id="admCopy" style="flex:none;padding:8px 12px">Copy</button>
      </div>
      <textarea id="admOut" readonly placeholder="The code will appear here — paste it into the DECK_KOMUNITAS list in data.js"></textarea>
    </div>`;
}

/* Pemicu cetak kartu proxy — di panel deck (Deck Builder).
   v6.31: dipindah dari ?admin=1 ke isAccountAdmin (akun login + tabel
   admin_users), jadi admin-only.
   v6.39: permintaan pemilik — dibuka untuk SEMUA anggota yang sudah login
   & punya akun (gate sekarang isLoggedIn, BUKAN lagi isAccountAdmin; admin
   tetap tidak istimewa di sini, cuma anggota biasa juga boleh). Kalau belum
   login, tampil hint singkat (pola sama seperti #cloudHint) supaya orang
   tahu fiturnya ada dan diarahkan login, bukan cuma hilang tanpa jejak
   seperti perilaku admin-only lama. */
function renderProxyBox(){
  const box = $('#proxyBox');
  if(!box) return;
  box.innerHTML = !isLoggedIn
    ? `<p class="auth-note" id="proxyHint" style="margin-top:14px">🖨 Log in to print proxy cards (PDF).</p>`
    : `
    <div class="admin-box" style="margin-top:14px;margin-bottom:0">
      <div class="t">🖨 Print proxy cards</div>
      <p style="font-size:12px;color:#C9CFD8;line-height:1.55;margin-bottom:9px">
        Builds an A4 PDF file with cards sized 63 × 88 mm, 9 cards per page,
        ready to cut out. The print list is auto-filled from the active deck and can
        still be adjusted inside the panel. Available to all logged-in members.</p>
      <button class="btn2" id="btnProxy"
        style="width:100%;border-color:var(--accent);color:var(--accent);font-weight:700">
        🖨 Print proxy cards (PDF)</button>
    </div>`;
  if(isLoggedIn) $('#btnProxy').addEventListener('click', openProxy);
}

$('#adminBox').addEventListener('click', e=>{
  if(e.target.id === 'admGen'){
    if(!deckCount()){ alert(t('mDeckEmptyAdd')); return; }
    const nm = ($('#admNm').value || store.active).trim().replace(/'/g,"\\'");
    const cr = ($('#admCr').value || '').trim().replace(/'/g,"\\'");
    const ds = ($('#admDs').value || '').trim().replace(/'/g,"\\'");
    const cd = encodeDeck(state.deck, nm);
    $('#admOut').value =
      `  { nm:'${nm}',${cr?` cr:'${cr}',`:''}\n` +
      `    ds:'${ds}',\n` +
      `    cd:'${cd}' },`;
  }
  if(e.target.id === 'admCopy'){
    const t = $('#admOut');
    if(!t.value){ alert('Generate the code first.'); return; }
    t.select();
    navigator.clipboard.writeText(t.value).catch(()=>document.execCommand('copy'));
    e.target.textContent = '✓ Copied';
    setTimeout(()=>e.target.textContent = 'Copy', 1800);
  }
});

/* ==================== CETAK KARTU PROXY (ANGGOTA LOGIN) ====================
   v6.31: gatenya isAccountAdmin (akun admin, cek tabel admin_users di
   Supabase), bukan lagi ?admin=1.
   v6.39: gate diturunkan jadi isLoggedIn (akun apa pun yang sudah login) —
   permintaan eksplisit pemilik untuk membuka fitur ini ke semua anggota,
   bukan admin saja. Ini tetap cuma menyembunyikan dari pengunjung yang
   belum login, bukan pengamanan berlapis — dan itu tetap memadai, karena
   panel ini tidak punya kuasa apa pun atas situs: dia hanya menyusun PDF
   dari gambar yang sudah publik di folder images/, jadi membuka akses ke
   semua anggota login tidak membuka data atau aksi baru yang sensitif.

   Tata letak: A4 210 × 297 mm, kartu 63 × 88 mm (ukuran standar TCG),
   3 × 3 = 9 kartu per halaman, otomatis terpusat.
   jsPDF dimuat dari CDN hanya saat tombol Buat PDF diklik — pengunjung biasa
   tidak pernah mengunduhnya. */
const PXP = { PW:210, PH:297, CW:63, CH:88, COLS:3, ROWS:3 };
let pxSel = {};                 // nomor kartu -> jumlah yang dicetak
const pxImgCache = {};          // kunci berkas -> {url,fmt} | null

function pxTotal(){ return Object.values(pxSel).reduce((a,b)=>a+b,0); }

function openProxy(){
  if(!isLoggedIn) return;
  if(!pxTotal()) pxLoadFromDeck(false);
  renderPxList();
  $('#pxSug').innerHTML = '';
  $('#pxSearch').value = '';
  $('#proxyView').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeProxy(){
  $('#proxyView').hidden = true;
  document.body.style.overflow = '';
}
function pxLoadFromDeck(pesan){
  if(!deckCount()){ if(pesan) alert('The active deck is still empty. Build it first in the Deck Builder.'); return; }
  pxSel = {...state.deck};
  if(pesan) renderPxList();
}

function renderPxList(){
  const entries = Object.entries(pxSel)
    .map(([no,q])=>({c:DB.find(d=>d.no===no), q}))
    .filter(x=>x.c);
  entries.sort((a,b)=>CORDER[a.c.c]-CORDER[b.c.c] || a.c.l-b.c.l || a.c.no.localeCompare(b.c.no));

  const total = entries.reduce((a,x)=>a+x.q,0);
  const perPage = PXP.COLS * PXP.ROWS;
  const hal = Math.ceil(total / perPage) || 0;
  const sisa = total ? (hal*perPage - total) : 0;
  $('#pxSum').innerHTML = total
    ? `<b>${total}</b> cards · <b>${hal}</b> A4 page(s) · ` +
      (sisa ? `${sisa} empty slot(s) on the last page` : 'last page is full')
    : 'The print list is still empty.';

  $('#pxList').innerHTML = entries.length ? entries.map(({c,q})=>`
    <div class="px-row">
      <img alt="" data-ext="0" src="${artThumb(c.no)}" loading="lazy"
           onerror="pxRowImgFallback(this,'${c.no}')">
      <div class="nm"><b>${cardName(c).replace(/</g,'&lt;')}</b>
        <i>${c.no} · ${c.c} · Lv${c.l} · R-${c.r} / ${c.p}</i></div>
      <div class="px-q">
        <button data-px="dec" data-no="${c.no}" title="Decrease">−</button>
        <b>${q}</b>
        <button data-px="inc" data-no="${c.no}" title="Increase">+</button>
        <button data-px="del" data-no="${c.no}" title="Remove from list">✕</button>
      </div>
    </div>`).join('')
    : `<div class="px-empty">The print list is still empty.<br>
       Click <b>↺ Load from active deck</b> or search for a card in the search box above.</div>`;
}
/* Cadangan gambar untuk baris daftar: varian → versi utama → versi Indonesia */
function pxRowImgFallback(img,no){
  const rantai = pxRantaiGambar(no);
  const i = (parseInt(img.dataset.ext)||0) + 1;
  if(i < rantai.length){ img.dataset.ext = i; img.src = rantai[i]; return; }
  img.onerror = null;
  img.style.visibility = 'hidden';
  const nm = img.closest('.px-row') && img.closest('.px-row').querySelector('.nm');
  if(nm && !nm.querySelector('.noimg')){
    const tag = document.createElement('i');
    tag.className = 'noimg';
    tag.textContent = '⚠ no image file yet — will print as a text card';
    nm.appendChild(tag);
  }
}
/* Urutan pencarian berkas gambar: varian pilihan di bahasa aktif, versi utama
   di bahasa aktif, lalu versi Indonesia (yang selalu lengkap), baru png/webp. */
function pxRantaiGambar(no){
  const c = DB.find(d=>d.no===no);
  const dir = artDir(c);
  const alt = dir === 'images/en/' ? 'images/' : 'images/en/';
  const daftar = [artFile(no), `${dir}${no}.jpg`, `${dir}${no}.png`, `${dir}${no}.webp`,
                  `${alt}${no}.jpg`, `${alt}${no}.png`, `${alt}${no}.webp`];
  return [...new Set(daftar)];
}

/* --- kontrol daftar & pencarian --- */
$('#pxList').addEventListener('click', e=>{
  const b = e.target.closest('button[data-px]'); if(!b) return;
  const no = b.dataset.no;
  if(b.dataset.px === 'inc') pxSel[no] = Math.min(99, (pxSel[no]||0) + 1);
  if(b.dataset.px === 'dec'){ pxSel[no] = (pxSel[no]||0) - 1; if(pxSel[no] < 1) delete pxSel[no]; }
  if(b.dataset.px === 'del') delete pxSel[no];
  renderPxList();
});
$('#pxSearch').addEventListener('input', ()=>{
  const q = $('#pxSearch').value.trim().toLowerCase();
  if(q.length < 2){ $('#pxSug').innerHTML = ''; return; }
  const hit = DB.filter(c => cardVisible(c) && (cardName(c).toLowerCase().includes(q) ||
                             c.nm.toLowerCase().includes(q) ||
                             c.no.toLowerCase().includes(q))).slice(0,12);
  $('#pxSug').innerHTML = hit.length
    ? hit.map(c=>`<button data-add="${c.no}">+ ${c.no} · ${cardName(c).replace(/</g,'&lt;')}</button>`).join('')
    : `<span style="font-size:12px;color:var(--muted)">No cards match.</span>`;
});
$('#pxSug').addEventListener('click', e=>{
  const b = e.target.closest('button[data-add]'); if(!b) return;
  pxSel[b.dataset.add] = Math.min(99, (pxSel[b.dataset.add]||0) + 1);
  renderPxList();
});
$('#pxReload').addEventListener('click', ()=>pxLoadFromDeck(true));
$('#pxEmpty').addEventListener('click', ()=>{ pxSel = {}; renderPxList(); });
$('#pxClose').addEventListener('click', closeProxy);

/* --- memuat gambar kartu sebagai data URL untuk ditanam ke PDF ---
   Berkas .jpg dipakai apa adanya (tanpa dikompres ulang, jadi ketajamannya
   tetap dan ukuran PDF lebih kecil). Format lain dikonversi lewat canvas. */
function pxCanvasJpeg(im, mutu){
  const cv = document.createElement('canvas');
  cv.width  = im.naturalWidth  || 450;
  cv.height = im.naturalHeight || 620;
  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', mutu || 0.95);
}
function pxBlobToDataURL(b){
  return new Promise(res=>{
    const fr = new FileReader();
    fr.onload = ()=>res(fr.result);
    fr.onerror = ()=>res(null);
    fr.readAsDataURL(b);
  });
}
async function pxCardImage(no){
  const kunci = artFile(no) + '|' + artDir(DB.find(d=>d.no===no));
  if(kunci in pxImgCache) return pxImgCache[kunci];
  let out = null;
  for(const src of pxRantaiGambar(no)){
    try{
      const r = await fetch(src, {cache:'force-cache'});
      if(!r.ok) continue;
      const b = await r.blob();
      if(!b.size || (b.type && !/^image\//.test(b.type))) continue;
      const du = await pxBlobToDataURL(b);
      if(!du || !/^data:image\//.test(du)) continue;
      if(/\.jpe?g$/i.test(src)){ out = {url:du, fmt:'JPEG'}; break; }
      if(/\.png$/i.test(src)){  out = {url:du, fmt:'PNG'};  break; }
      const im = await loadImg(du);                       // webp → JPEG
      if(im){ out = {url:pxCanvasJpeg(im), fmt:'JPEG'}; break; }
    }catch(e){ /* fetch bisa gagal saat dibuka lewat file:// — pakai cara di bawah */ }
  }
  if(!out){                                               // cadangan: <img> + canvas
    for(const src of pxRantaiGambar(no)){
      const im = await loadImg(src);
      if(im){ out = {url:pxCanvasJpeg(im), fmt:'JPEG'}; break; }
    }
  }
  pxImgCache[kunci] = out;
  return out;
}

/* --- kartu teks untuk kartu yang belum ada berkas gambarnya --- */
function pxTextCard(c){
  const W = 450, H = 620, col = HEXC[c.c] || '#888';
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.fillStyle = '#F4F1E8'; x.fillRect(0,0,W,H);
  x.strokeStyle = col; x.lineWidth = 16; x.strokeRect(8,8,W-16,H-16);
  x.fillStyle = col; x.fillRect(16,16,W-32,86);

  x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center';
  x.beginPath(); x.arc(70,59,30,0,Math.PI*2); x.fill();
  x.fillStyle = col; x.font = '900 32px Arial, sans-serif';
  x.fillText(String(c.l), 70, 61);
  x.fillStyle = '#fff'; x.textAlign = 'right'; x.font = 'bold 20px Arial, sans-serif';
  x.fillText(`${c.c.toUpperCase()} · R-${c.r} · ${c.p}`, W-30, 61);

  x.textAlign = 'left'; x.textBaseline = 'top';
  let y = 128;
  const wrap = (txt, font, lh, maxY, warna)=>{
    x.font = font; x.fillStyle = warna;
    for(const par of String(txt).split('\n')){
      let line = '';
      for(const w of par.split(' ')){
        const tt = line ? line+' '+w : w;
        if(x.measureText(tt).width > W-70){
          x.fillText(line, 35, y); y += lh; line = w;
          if(y > maxY) return;
        } else line = tt;
      }
      x.fillText(line, 35, y); y += lh;
      if(y > maxY) return;
    }
  };
  wrap(cardName(c), 'bold 27px Arial, sans-serif', 33, 250, '#14181D');
  y += 6;
  wrap(`${c.f || '-'} · ${(c.ra||[]).map(r=>rarLabel(r,c)).join('/') || '-'}`, '19px Arial, sans-serif', 25, 300, '#5A6673');
  y += 10;
  x.strokeStyle = '#C9C3B4'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(35,y); x.lineTo(W-35,y); x.stroke();
  y += 14;
  wrap(cardEff(c) || '', '20px Arial, sans-serif', 27, H-120, '#2A3038');

  x.fillStyle = '#8B8677'; x.font = '19px "Courier New", monospace';
  x.fillText(c.no, 35, H-58);
  x.textAlign = 'right';
  x.fillText('PROXY · SAMPLE', W-35, H-58);

  x.save();                                    // watermark miring
  x.translate(W/2, H/2); x.rotate(-Math.PI/9);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(20,24,29,.10)';
  x.font = '900 74px Arial, sans-serif';
  x.fillText('SAMPLE', 0, 0);
  x.restore();

  return {url: cv.toDataURL('image/jpeg', 0.92), fmt:'JPEG'};
}

/* --- memuat jsPDF hanya saat dibutuhkan --- */
function pxEnsureJsPDF(){
  if(window.jspdf && window.jspdf.jsPDF) return Promise.resolve(true);
  return new Promise(res=>{
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload  = ()=>res(!!(window.jspdf && window.jspdf.jsPDF));
    s.onerror = ()=>res(false);
    document.head.appendChild(s);
  });
}

/* --- pembuat PDF --- */
$('#pxPdf').addEventListener('click', async ()=>{
  const btn = $('#pxPdf');
  const list = [];
  Object.entries(pxSel).forEach(([no,q])=>{
    const c = DB.find(d=>d.no===no);
    if(c) for(let i=0;i<q;i++) list.push(c);
  });
  if(!list.length){ alert('The print list is still empty.'); return; }
  if(list.length > 180 &&
     !confirm(`${list.length} cards = ${Math.ceil(list.length/9)} A4 page(s). Continue?`)) return;

  list.sort((a,b)=>CORDER[a.c]-CORDER[b.c] || a.l-b.l || a.no.localeCompare(b.no));

  const asli = '⬇ Create PDF';
  btn.disabled = true; btn.textContent = 'Loading jsPDF…';
  if(!await pxEnsureJsPDF()){
    btn.disabled = false; btn.textContent = asli;
    alert('The PDF-generation library failed to load — an internet connection is required. Please try again once connected.');
    return;
  }

  const pakaiTeks = $('#pxText').checked;
  const unik = [...new Set(list.map(c=>c.no))];
  const src = {}, tanpaGambar = [];
  for(let i=0;i<unik.length;i++){
    const no = unik[i];
    let img = await pxCardImage(no);
    if(!img){
      tanpaGambar.push(no);
      img = pakaiTeks ? pxTextCard(DB.find(d=>d.no===no)) : null;
    }
    src[no] = img;
    btn.textContent = `Loading images… ${i+1}/${unik.length}`;
  }

  const cetak = list.filter(c=>src[c.no]);
  if(!cetak.length){
    btn.disabled = false; btn.textContent = asli;
    alert('No cards could be printed — none of the cards in the list have an image file yet, ' +
          'and the "text card" option is turned off.');
    return;
  }

  btn.textContent = 'Building PDF…';
  const {jsPDF} = window.jspdf;
  const pdf = new jsPDF({unit:'mm', format:'a4', orientation:'portrait', compress:true});

  const GAP = parseFloat($('#pxGap').value) || 0;
  const {CW,CH,COLS,ROWS,PW,PH} = PXP;
  const gridW = COLS*CW + (COLS-1)*GAP;
  const gridH = ROWS*CH + (ROWS-1)*GAP;
  const mx = (PW - gridW)/2, my = (PH - gridH)/2;
  const perPage = COLS*ROWS;
  const halaman = Math.ceil(cetak.length/perPage);
  const cut  = $('#pxCut').checked;
  const foot = $('#pxFoot').checked;
  const markL = Math.max(3, Math.min(6, Math.min(mx, my) - 2.5));

  for(let p=0; p<halaman; p++){
    if(p > 0) pdf.addPage();
    const isi = cetak.slice(p*perPage, (p+1)*perPage);
    const kolom = new Set(), baris = new Set();

    isi.forEach((c, s)=>{
      const cx = s % COLS, cy = Math.floor(s / COLS);
      kolom.add(cx); baris.add(cy);
      const x = mx + cx*(CW+GAP), y = my + cy*(CH+GAP);
      const im = src[c.no];
      try { pdf.addImage(im.url, im.fmt, x, y, CW, CH, undefined, 'FAST'); }
      catch(err){ console.error('[MHR Deck Lab] gagal menempel gambar ' + c.no, err); }
    });

    if(cut){                                   // tanda potong, hanya di area margin
      pdf.setLineWidth(0.08);
      pdf.setDrawColor(130);
      [...kolom].forEach(cx=>{
        const x1 = mx + cx*(CW+GAP);
        [x1, x1+CW].forEach(x=>{
          pdf.line(x, my - 2 - markL, x, my - 2);
          pdf.line(x, my + gridH + 2, x, my + gridH + 2 + markL);
        });
      });
      [...baris].forEach(cy=>{
        const y1 = my + cy*(CH+GAP);
        [y1, y1+CH].forEach(y=>{
          pdf.line(mx - 2 - markL, y, mx - 2, y);
          pdf.line(mx + gridW + 2, y, mx + gridW + 2 + markL, y);
        });
      });
    }

    if(foot){
      pdf.setFontSize(6);
      pdf.setTextColor(150);
      pdf.text(pdfSafe(`MHR Deck Lab · SAMPLE proxy (not an official card) · ${store.active} · print at 100% / actual size`),
               mx, PH - 5);
      pdf.text(`p. ${p+1}/${halaman}`, PW - mx, PH - 5, {align:'right'});
    }
  }

  const nama = (store.active.replace(/[^\w\- ]+/g,'').trim() || 'deck');
  pdf.save(`proxy-${nama}.pdf`);

  btn.disabled = false;
  btn.textContent = `✓ ${cetak.length} cards · ${halaman} page(s)`;
  setTimeout(()=>btn.textContent = asli, 4000);

  if(tanpaGambar.length){
    alert((pakaiTeks
        ? `${tanpaGambar.length} card(s) don't have an image file yet, so they were printed as text cards:\n`
        : `${tanpaGambar.length} card(s) were skipped because they don't have an image file yet:\n`)
      + tanpaGambar.join(', '));
  }
});


/* muat pengaturan tersimpan */
/* v6.46 — mekanisme penentuan bahasa CHROME UI (state.lang/store.lang/?lang=,
   dulu di sini) dihapus total bersama tombol #btnLang — lihat komentar
   'DUA BAHASA' di atas kamus T. Yang tersisa cuma preferensi bahasa KARTU
   (?cardlang=, di bawah), yang memang beda konsep sejak awal (lihat
   cardLangInfo()). */
/* v6.45 — preferensi bahasa TEKS KARTU, terpisah dari bahasa chrome di atas.
   Pola sama: ?cardlang=en/id untuk link yang dibagikan, lalu preferensi
   tersimpan, default ID. TIDAK menyembunyikan kartu apa pun — cuma menentukan
   nama/efek/gambar mana yang ditampilkan kalau kartu punya keduanya (lihat
   cardLangInfo()). */
(function tentukanBahasaKartu(){
  const p = (new URLSearchParams(location.search).get('cardlang') || '').toLowerCase();
  if(p === 'en' || p === 'id'){ store.cardLang = p; }
  else if(store.cardLang !== 'en' && store.cardLang !== 'id'){
    store.cardLang = 'id';
  }
  state.cardLang = (store.cardLang === 'en') ? 'en' : 'id';
})();
{ const fcl = $('#fCardLang'); if(fcl) fcl.value = state.cardLang; }
if(!store.view) store.view = 'grid';      // default tampilan grid
if(store.view === 'grid'){
  state.view = 'grid';
  [...$('#viewTog').children].forEach(x=>x.setAttribute('aria-pressed', x.dataset.view==='grid'));
}
$('#setSize').value = store.size || 50;
$('#setMax').value  = store.max  || 3;

/* Setiap langkah dijalankan terpisah supaya satu kegagalan tidak
   menghentikan seluruh proses dan membuat halaman tampil kosong. */
function amanJalankan(nama, fn){
  try { fn(); } catch(err){ console.error('[MHR Deck Lab] gagal pada ' + nama + ':', err); }
}
if(!DB.length){
  const box = $('#cards');
  if(box) box.innerHTML = `<div class="empty" style="padding:40px 20px">
    <b style="color:var(--merah)">Card database failed to load.</b><br><br>
    The file <code>cards.js</code> was not found or could not be read.<br>
    Make sure that file is in the same folder as index.html.
  </div>`;
}
amanJalankan('bahasa', applyText);
amanJalankan('renderDeckSelect', renderDeckSelect);
amanJalankan('renderAdminBox',   renderAdminBox);
amanJalankan('renderProxyBox', renderProxyBox);
amanJalankan('renderAll',        renderAll);
amanJalankan('dukung', renderDukung);
amanJalankan('navLgs',           ()=>{ $('#navLgs').textContent = LGS.length; });

/* Urutan penting: link deck (#d=) & link kartu satuan (#c=) diperiksa LEBIH
   DULU agar link lama yang sudah tersebar di komunitas tetap berfungsi, baru
   navigasi halaman biasa. */
const hashAwal = location.hash;
if(hashAwal.startsWith('#d=')){
  setPage('build', true);
  handleSharedLink();
} else if(hashAwal.startsWith('#c=')){
  handleCardLink();
} else if(hashAwal.startsWith('#event/') && window.eventIdFromHash && window.eventIdFromHash(hashAwal)){
  setPage('event/' + window.eventIdFromHash(hashAwal), true);
} else if(hashAwal.startsWith('#binder/') && window.binderCodeFromHash && window.binderCodeFromHash(hashAwal)){   /* v7.06 */
  setPage('binder/' + window.binderCodeFromHash(hashAwal), true);
} else if(hashAwal.startsWith('#set/') && window.setKodeFromHash && window.setKodeFromHash(hashAwal)){
  setPage('set/' + window.setKodeFromHash(hashAwal), true);
} else if(hashAwal.startsWith('#berita/') && window.beritaSlugFromHash && window.beritaSlugFromHash(hashAwal)){
  setPage('berita/' + window.beritaSlugFromHash(hashAwal), true);
} else if(/^#sim(\/|$)/.test(hashAwal)){   /* v7.29 — Battle Sim & link undangan room */
  setPage(decodeURIComponent(hashAwal.slice(1)), true);
} else if(/^#learn\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(hashAwal)){   /* v8.04 — satu pelajaran Start Here; v8.08: + #learn/glossary/<istilah> */
  setPage(hashAwal.slice(1), true);
} else if(/^#tower\//.test(hashAwal)){   /* v7.44 — Control Tower #tower/<tab> */
  setPage(decodeURIComponent(hashAwal.slice(1)), true);
} else if(/^#(faq|errata|rules)(\/|$)/.test(hashAwal)){   /* v7.24 */
  setPage(decodeURIComponent(hashAwal.slice(1)), true);
} else {
  /* v6.63 — tanpa #hash (buka mhrdecklab.com biasa) = halaman Beranda */
  const p = hashAwal.replace('#','');
  setPage(PAGES.includes(p) ? p : 'beranda', true);
}

/* dukung tombol maju/mundur browser */
window.addEventListener('hashchange', ()=>{
  const h = location.hash;
  if(h.startsWith('#d=')){ setPage('build', true); handleSharedLink(); return; }
  if(h.startsWith('#c=')){ handleCardLink(); return; }
  if(h === '#event' || h.startsWith('#event/')){                     /* v6.98 */
    const id = window.eventIdFromHash ? window.eventIdFromHash(h) : null;
    setPage(id ? 'event/'+id : 'event', true); return;
  }
  if(/^#sim(\/|$)/.test(h)){ setPage(decodeURIComponent(h.slice(1)), true); return; }   /* v7.29 */
  if(/^#tower(\/|$)/.test(h)){ setPage(decodeURIComponent(h.slice(1)), true); return; }   /* v7.44 */
  if(/^#learn(\/[a-z0-9-]+){0,2}$/.test(h)){ setPage(h.slice(1), true); return; }   /* v8.04 — juga pindah antar pelajaran; v8.08: + #learn/glossary/<istilah> */
  if(h.startsWith('#binder/')){                                       /* v7.06 */
    const code = window.binderCodeFromHash ? window.binderCodeFromHash(h) : null;
    setPage(code ? 'binder/'+code : 'dashboard', true); return;
  }
  if(h === '#set' || h.startsWith('#set/')){
    const kode = window.setKodeFromHash ? window.setKodeFromHash(h) : null;
    setPage(kode ? 'set/'+kode : 'set', true); return;
  }
  if(h === '#berita' || h.startsWith('#berita/')){
    const slug = window.beritaSlugFromHash ? window.beritaSlugFromHash(h) : null;
    setPage(slug ? 'berita/'+slug : 'berita', true); return;
  }
  if(/^#(faq|errata|rules|panduan)(\/|$)/.test(h)){ setPage(decodeURIComponent(h.slice(1)), true); return; }   /* v7.24 */
  const p = h.replace('#','');
  if(PAGES.includes(p) && p !== state.page) setPage(p, true);
});

/* ================= v6.30 — AUTH UI (login/signup/logout, tahap 1) =================
   Servis Supabase murni ada di auth.js (window.MHRAuth) — blok ini cuma
   nge-wire tombol header + modal ke API itu, pola sama seperti bagian lain
   file ini yang memisahkan servis/data dari markup+wiring. */
(function(){
  const btnAccount = $('#btnAccount');
  const authView = $('#authView');
  const authMsg = $('#authMsg');

  /* v6.34 — true selama sesi "pemulihan kata sandi" (klik link dari email
     lupa kata sandi) sedang berlangsung. Selama true, refreshAccountUI()
     SENGAJA tidak menyentuh tampilan loggedIn/loggedOut sama sekali — lihat
     komentar panjang di HTML #authFormReset untuk alasannya (sesi pemulihan
     Supabase tetap dihitung "loggedIn", padahal yang harus tampil adalah
     form ganti kata sandi, bukan tampilan "sudah masuk seperti biasa"). */
  let inPasswordRecovery = false;

  function showAuthMsg(text, kind){
    if(!authMsg) return;
    authMsg.textContent = text;
    authMsg.className = 'auth-msg ' + (kind || 'err');
    authMsg.hidden = false;
  }
  function clearAuthMsg(){ if(authMsg){ authMsg.hidden = true; authMsg.textContent = ''; } }
  function openAuthModal(){ clearAuthMsg(); const fc = $('#authFormChange'), ac = $('#authActs'); if(fc && !fc.hidden){ fc.reset(); fc.hidden = true; if(ac) ac.hidden = false; } if(authView) authView.hidden = false; }
  function closeAuthModal(){ if(authView) authView.hidden = true; }
  /* v6.37 — diekspos supaya kode LUAR IIFE ini (tombol "Masuk / Daftar" di
     halaman Dashboard Saya, dan tombol like galeri publik saat belum login)
     bisa membuka modal akun yang sama, tanpa perlu menduplikasi modalnya. */
  window.MHRUI = window.MHRUI || {};
  window.MHRUI.openAuthModal = openAuthModal;

  const codeBox = $('#authCodeBox');   // v7.50
  let pickAsked = false;   // v7.48 — form pilih username dibuka otomatis sekali per muatan halaman
  async function refreshAccountUI(session){
    if(inPasswordRecovery) return; // lihat komentar di deklarasi inPasswordRecovery di atas
    const loggedIn = !!(session && session.user);
    const loggedInBlock = $('#authLoggedIn');
    const loggedOutBlock = $('#authLoggedOut');
    if(btnAccount){
      btnAccount.style.visibility = 'visible';
      if(loggedIn){
        const name = await window.MHRAuth.getUsername(session);
        btnAccount.innerHTML = '👤 ' + escHtml(name || 'Player');
        const who = $('#authWhoAmI'); if(who) who.textContent = name || 'Player';
      } else {
        btnAccount.innerHTML = '👤 <span id="acctBtnLabel" data-i18n="acctLogin">' + t('acctLogin') + '</span>';
      }
    }
    const codeOpen = codeBox && !codeBox.hidden;   // v7.50: kode pemulihan sedang tampil
    if(loggedInBlock) loggedInBlock.hidden = !loggedIn || codeOpen;
    if(loggedOutBlock) loggedOutBlock.hidden = loggedIn || codeOpen;
    /* v7.48 — login Google: akun tanpa kata sandi (hanya Google) tidak punya tombol ganti kata sandi; akun Google baru
       (username sementara player_xxxxxxxx) langsung diminta memilih username; kembali ke halaman sebelum ke Google. */
    if(loggedIn && window.MHRAuth.providers){
      const prov = window.MHRAuth.providers(session), pwd = prov.includes('email');
      const cpw = $('#authChangePwBtn'); if(cpw) cpw.hidden = !pwd;
      const isPin = window.MHRAuth.isPinAccount && window.MHRAuth.isPinAccount(session);   // v7.50
      if(cpw) cpw.textContent = t(isPin ? 'acctChangePin' : 'acctChangePw');
      const ncb = $('#authNewCodeBtn'); if(ncb) ncb.hidden = !isPin;
      const cfg = $('#authChangeForgot'); if(cfg) cfg.hidden = !!isPin;
      const gNote = $('#authGoogleNote'); if(gNote) gNote.hidden = pwd || !prov.includes('google');
      const nm = $('#authWhoAmI') ? $('#authWhoAmI').textContent : '';
      const temp = window.MHRAuth.isTempUsername(nm), fu = $('#authFormUsername');
      if(fu) fu.hidden = !temp;
      if(authActs) authActs.hidden = temp;
      if(temp && authView && !pickAsked){ pickAsked = true; clearAuthMsg(); authView.hidden = false; const pi = $('#authPickUsername'); if(pi) setTimeout(()=>pi.focus(), 60); }
      const back = window.MHRAuth.oauthBack();
      if(back && back !== location.hash && back.length > 1) location.hash = back;
    }
    const ttl = $('#authTitle'); if(ttl) ttl.textContent = t(loggedIn ? 'acctModalTitleAccount' : 'acctModalTitleLogin');   // v7.19

    /* v6.31 — cek status admin akun (tabel admin_users di Supabase) tiap
       kali sesi berubah (login/logout/refresh token). v6.39 — isLoggedIn
       (dipakai gate cetak proxy) diperbarui bareng, lalu render ulang panel
       proxy supaya muncul/hilang langsung tanpa reload halaman. */
    isAccountAdmin = loggedIn && await window.MHRAuth.isAdmin(session);
    isLoggedIn = loggedIn;
    if(window.refreshSimNav) window.refreshSimNav();   // v7.29 — menu Battle Sim & kartu laporan (admin)
    if(window.refreshLgsAdmin) window.refreshLgsAdmin();   // v7.31 — bilah admin & tombol Edit di Weekly Rush LGS
    if(window.refreshAdminRoles) window.refreshAdminRoles();   // v7.33 — status super-admin; v7.44: memanggil refreshTower() (menu 🗼 Control Tower)
    if(typeof renderProxyBox === 'function') renderProxyBox();
    /* v6.62 — admin melihat draft + tombol tulis/edit di halaman Berita */
    if(typeof refreshBerita === 'function') refreshBerita();
  }

  if(btnAccount) btnAccount.addEventListener('click', openAuthModal);
  const authCloseBtn = $('#authClose');
  if(authCloseBtn) authCloseBtn.addEventListener('click', closeAuthModal);
  if(authView) authView.addEventListener('click', e=>{ if(e.target === authView) closeAuthModal(); });

  const tabLogin = $('#authTabLogin'), tabSignup = $('#authTabSignup');
  const formLogin = $('#authFormLogin'), formSignup = $('#authFormSignup');
  const formForgot = $('#authFormForgot'), formReset = $('#authFormReset');
  const forgotLink = $('#authForgotLink');
  const authTabsEl = $('.auth-tabs');
  const authNoteDefault = $('#authNoteDefault');

  /* v6.34 — dulu bernama setAuthTab(), cuma menukar formLogin<->formSignup.
     Diperluas jadi 4 tampilan (login/signup/forgot/reset) supaya "Lupa kata
     sandi?" dan form gantinya bisa ikut memakai mekanisme show/hide yang
     sama — tanpa itu, gampang lupa menyembunyikan salah satu form lagi
     (persis bug CSS v6.33 yang sudah diperbaiki di atas). */
  function setAuthView(which){
    clearAuthMsg();
    const isLogin = which === 'login', isSignup = which === 'signup',
          isForgot = which === 'forgot', isReset = which === 'reset', isPinReset = which === 'pinreset';   // v7.50
    const fpr = $('#authFormPinReset'); if(fpr) fpr.hidden = !isPinReset;
    if(tabLogin) tabLogin.setAttribute('aria-pressed', String(isLogin));
    if(tabSignup) tabSignup.setAttribute('aria-pressed', String(isSignup));
    if(authTabsEl) authTabsEl.hidden = isForgot || isReset || isPinReset;
    if(formLogin) formLogin.hidden = !isLogin;
    if(forgotLink) forgotLink.hidden = !isLogin;
    if(formSignup) formSignup.hidden = !isSignup;
    if(formForgot) formForgot.hidden = !isForgot;
    if(formReset) formReset.hidden = !isReset;
    if(authNoteDefault) authNoteDefault.hidden = isReset;
    const gBtn = $('#authGoogle'), gOr = $('#authOr');   // v7.48
    if(gBtn) gBtn.hidden = isForgot || isReset || isPinReset;
    if(gOr) gOr.hidden = isForgot || isReset || isPinReset;
  }
  if(tabLogin) tabLogin.addEventListener('click', ()=>setAuthView('login'));
  if(tabSignup) tabSignup.addEventListener('click', ()=>setAuthView('signup'));
  if(forgotLink) forgotLink.addEventListener('click', ()=>setAuthView('forgot'));
  const authForgotBackBtn = $('#authForgotBack');
  if(authForgotBackBtn) authForgotBackBtn.addEventListener('click', ()=>setAuthView('login'));

  if(formLogin) formLogin.addEventListener('submit', async e=>{
    e.preventDefault();
    clearAuthMsg();
    const uname = $('#authLoginUsername').value.trim();
    const pass = $('#authLoginPassword').value;
    const submitBtn = formLogin.querySelector('button[type="submit"]');
    if(submitBtn) submitBtn.disabled = true;
    const { error } = await window.MHRAuth.signIn(uname, pass);
    if(submitBtn) submitBtn.disabled = false;
    if(error){ showAuthMsg(t('acctErrInvalid'), 'err'); return; }
    closeAuthModal();
  });

  /* v7.48 — pemeriksaan email sebelum Supabase mengirim email (email Supabase 23 Nov 2026: tingkat bounce tinggi).
     Konfirmasi email di Supabase MATI, jadi alamat salah ketik/palsu bisa mendaftar lalu email reset kata sandinya mental.
     - Salah ketik domain populer (gmial.com, gmail.con, yaho.com, ...) → saran "Did you mean …?" + tombol pakai. Kirim ulang
       dengan alamat yang sama = tetap dipakai (pemakai yakin alamatnya benar).
     - Domain contoh/sekali pakai (example.com, test.com, mailinator, ...) atau format rusak → ditolak. */
  const EMAIL_POP = ['gmail.com','yahoo.com','yahoo.co.id','ymail.com','hotmail.com','outlook.com','live.com','icloud.com','protonmail.com','protonmail.ch','proton.me','pm.me','googlemail.com'];
  const EMAIL_FIX = { 'gmail.co':'gmail.com','gmail.con':'gmail.com','gmail.cm':'gmail.com','gmail.om':'gmail.com','gmail.cmo':'gmail.com','gmail.comm':'gmail.com','gmail.com.com':'gmail.com','gmail.id':'gmail.com','gmail.co.id':'gmail.com','gmai.com':'gmail.com','gmial.com':'gmail.com','gamil.com':'gmail.com','gmal.com':'gmail.com','gmil.com':'gmail.com','gnail.com':'gmail.com','gmaill.com':'gmail.com','gmeil.com':'gmail.com','gemail.com':'gmail.com','googlemail.co':'googlemail.com','yaho.com':'yahoo.com','yahooo.com':'yahoo.com','yahoo.co':'yahoo.com','yahoo.con':'yahoo.com','yaho.co.id':'yahoo.co.id','yahoo.id':'yahoo.co.id','hotmial.com':'hotmail.com','hotmal.com':'hotmail.com','hotmail.co':'hotmail.com','hotmail.con':'hotmail.com','outlok.com':'outlook.com','outlook.co':'outlook.com','outlook.con':'outlook.com','iclod.com':'icloud.com','icloud.co':'icloud.com','icloud.con':'icloud.com' };
  const EMAIL_FAKE = /^(example\.(com|net|org)|test\.(com|id)|email\.com|mail\.com\.com|domain\.com|abc\.com|asd\.com|aaa\.com|xxx\.com|mailinator\.com|guerrillamail\.[a-z]+|10minutemail\.[a-z]+|tempmail\.[a-z]+|temp-mail\.[a-z]+|yopmail\.com|sharklasers\.com|trashmail\.[a-z]+|getnada\.com|dispostable\.com|maildrop\.cc|pin\.mhrdecklab\.com)$/;   // v7.50: + domain akun PIN
  function lev(a, b){
    const m = a.length, n = b.length; if(Math.abs(m - n) > 2) return 9;
    let p = Array.from({length:n+1}, (_, j)=>j);
    for(let i = 1; i <= m; i++){ const c = [i]; for(let j = 1; j <= n; j++) c[j] = Math.min(p[j]+1, c[j-1]+1, p[j-1]+(a[i-1]===b[j-1]?0:1)); p = c; }
    return p[n];
  }
  function emailCheck(addr){
    const a = String(addr || '').trim().toLowerCase();
    const m = /^([^\s@]+)@([a-z0-9-]+(\.[a-z0-9-]+)+)$/.exec(a);
    if(!m || m[1].length > 64 || /\.\.|^\.|\.$/.test(m[1])) return { bad:'format' };
    const dom = m[2];
    if(EMAIL_FAKE.test(dom)) return { bad:'fake' };
    if(EMAIL_POP.includes(dom)) return {};
    let fix = EMAIL_FIX[dom];
    if(!fix && /\.(con|cmo|cm|om|vom|xom|comm)$/.test(dom)) fix = dom.replace(/\.[a-z]+$/, '.com');
    if(!fix){ const near = EMAIL_POP.find(p => lev(dom, p) === 1 || (lev(dom, p) === 2 && dom.length >= 8)); if(near) fix = near; }
    return fix && fix !== dom ? { suggest: m[1] + '@' + fix } : {};
  }
  function emailGate(input, tip){
    if(!input) return true;
    const val = input.value.trim(), r = emailCheck(val);
    if(!tip) return !r.bad;
    if(r.bad){ tip.className = 'auth-emailtip err'; tip.textContent = t(r.bad === 'fake' ? 'acctEmailBad' : 'acctEmailFormat'); tip.hidden = false; input.focus(); return false; }
    if(r.suggest && input.dataset.okTypo !== val){
      input.dataset.okTypo = val;   // kirim kedua kali dengan alamat yang sama = pemakai yakin
      tip.className = 'auth-emailtip'; tip.textContent = '';
      tip.append(t('acctEmailTypo').replace('{s}', r.suggest) + ' ');
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t('acctEmailUse');
      b.addEventListener('click', ()=>{ input.value = r.suggest; delete input.dataset.okTypo; tip.hidden = true; input.focus(); });
      tip.append(b, document.createElement('br'), t('acctEmailTypoKeep'));
      tip.hidden = false; return false;
    }
    tip.hidden = true; return true;
  }
  [['#authSignupEmail', '#authSignupEmailTip'], ['#authForgotEmail', '#authForgotEmailTip']].forEach(([i, tp])=>{
    const el = $(i), tipEl = $(tp);
    if(el && tipEl) el.addEventListener('input', ()=>{ tipEl.hidden = true; });
  });

  /* v7.48 — Continue with Google & simpan username pilihan */
  const googleBtn = $('#authGoogle');
  if(googleBtn) googleBtn.addEventListener('click', async ()=>{
    clearAuthMsg();
    googleBtn.disabled = true;
    const { error } = await window.MHRAuth.signInWithGoogle();
    googleBtn.disabled = false;   // berhasil = halaman pindah ke Google
    if(error) showAuthMsg(/not enabled|unsupported provider/i.test(error.message || '') ? t('acctGoogleOff') : t('acctErrGeneric'), 'err');
  });
  const formPick = $('#authFormUsername');
  if(formPick) formPick.addEventListener('submit', async e=>{
    e.preventDefault();
    clearAuthMsg();
    const btn = formPick.querySelector('button[type="submit"]'); if(btn) btn.disabled = true;
    const { data, error } = await window.MHRAuth.setUsername($('#authPickUsername').value);
    if(btn) btn.disabled = false;
    if(error){
      const m = error.message;
      showAuthMsg(t(m === 'INVALID_USERNAME' ? 'acctErrUsernameFormat' : m === 'USERNAME_TAKEN' ? 'acctErrUsernameTaken' : 'acctErrGeneric'), 'err');
      return;
    }
    const nm = data.username;
    const who = $('#authWhoAmI'); if(who) who.textContent = nm;
    if(btnAccount) btnAccount.innerHTML = '👤 ' + escHtml(nm);
    formPick.hidden = true; if(authActs) authActs.hidden = false;
    showAuthMsg(t('acctPickOk'), 'ok');
  });

  /* v7.50 — daftar dengan PIN (tanpa email), kode pemulihan, lupa PIN */
  let signMode = 'email';
  function setSignMode(m){
    signMode = m;
    document.querySelectorAll('[data-signmode]').forEach(b => b.classList.toggle('on', b.dataset.signmode === m));
    const se = formSignup && formSignup.querySelector('.sg-email'), sp = formSignup && formSignup.querySelector('.sg-pin');
    if(se) se.hidden = m !== 'email'; if(sp) sp.hidden = m !== 'pin';
    ['#authSignupEmail', '#authSignupPassword'].forEach(id => { const el = $(id); if(el) el.required = m === 'email'; });
    ['#authSignupPin', '#authSignupPin2'].forEach(id => { const el = $(id); if(el) el.required = m === 'pin'; });
    clearAuthMsg();
  }
  document.querySelectorAll('[data-signmode]').forEach(b => b.addEventListener('click', () => setSignMode(b.dataset.signmode)));
  const pinErr = m => t(m === 'INVALID_USERNAME' ? 'acctErrUsernameFormat' : m === 'USERNAME_TAKEN' ? 'acctErrUsernameTaken' : m === 'INVALID_PIN' ? 'acctPinBad' :
    m === 'WEAK_PIN' ? 'acctPinWeak' : m === 'PIN_NOT_ALLOWED' ? 'acctPinNotAllowed' : 'acctErrGeneric');
  function showCode(code){
    if(!codeBox || !code) return;
    $('#authCodeVal').textContent = code;
    codeBox.hidden = false;
    if(authView) authView.hidden = false;
    const lo = $('#authLoggedOut'), li = $('#authLoggedIn');
    if(lo) lo.hidden = true; if(li) li.hidden = true;
  }
  const codeCopy = $('#authCodeCopy');
  if(codeCopy) codeCopy.addEventListener('click', async ()=>{
    try{ await navigator.clipboard.writeText($('#authCodeVal').textContent); codeCopy.textContent = t('acctCodeCopied'); setTimeout(()=>{ codeCopy.textContent = t('acctCodeCopy'); }, 1800); }catch(e){}
  });
  const codeDone = $('#authCodeDone');
  if(codeDone) codeDone.addEventListener('click', async ()=>{
    codeBox.hidden = true; $('#authCodeVal').textContent = '';
    clearAuthMsg();
    const s2 = await window.MHRAuth.getSession();
    await refreshAccountUI(s2);
    if(!s2) setAuthView('login');
  });
  const prLink = $('#authPinResetLink'), prBack = $('#authPrBack'), formPr = $('#authFormPinReset');
  if(prLink) prLink.addEventListener('click', ()=>setAuthView('pinreset'));
  if(prBack) prBack.addEventListener('click', ()=>setAuthView('login'));
  if(formPr) formPr.addEventListener('submit', async e=>{
    e.preventDefault(); clearAuthMsg();
    const pin = $('#authPrPin').value, pin2 = $('#authPrPin2').value;
    if(pin !== pin2){ showAuthMsg(t('acctPinMismatch'), 'err'); return; }
    const btn = formPr.querySelector('button[type="submit"]'); if(btn) btn.disabled = true;
    const { data, error } = await window.MHRAuth.resetPin($('#authPrUser').value, $('#authPrCode').value, pin);
    if(btn) btn.disabled = false;
    if(error){ showAuthMsg(error.message === 'RESET_FAILED' ? t('acctPinResetFail') : pinErr(error.message), 'err'); return; }
    formPr.reset(); setAuthView('login');
    showCode(data.code); showAuthMsg(t('acctPinResetOk'), 'ok');
  });
  const newCodeBtn = $('#authNewCodeBtn');
  if(newCodeBtn) newCodeBtn.addEventListener('click', async ()=>{
    if(!confirm(t('acctNewCodeAsk'))) return;
    newCodeBtn.disabled = true;
    const { data, error } = await window.MHRAuth.newRecoveryCode();
    newCodeBtn.disabled = false;
    if(error){ showAuthMsg(t('acctErrGeneric'), 'err'); return; }
    clearAuthMsg(); showCode(data.code);
  });

  if(formSignup) formSignup.addEventListener('submit', async e=>{
    e.preventDefault();
    clearAuthMsg();
    if(signMode === 'pin'){   // v7.50
      const pin = $('#authSignupPin').value, pin2 = $('#authSignupPin2').value;
      if(pin !== pin2){ showAuthMsg(t('acctPinMismatch'), 'err'); return; }
      const b = formSignup.querySelector('button[type="submit"]'); if(b) b.disabled = true;
      const { data, error } = await window.MHRAuth.signUpPin($('#authSignupUsername').value, pin);
      if(b) b.disabled = false;
      if(error){ if(error.detail) console.warn('[PIN sign-up]', error.detail); showAuthMsg(pinErr(error.message), 'err'); return; }
      formSignup.reset(); setSignMode('email');
      showCode(data.code); showAuthMsg(t('acctSignupPinOk'), 'ok');
      return;
    }
    const uname = $('#authSignupUsername').value.trim();
    const email = $('#authSignupEmail').value.trim();
    const pass = $('#authSignupPassword').value;
    if(!emailGate($('#authSignupEmail'), $('#authSignupEmailTip'))) return;   // v7.48
    const submitBtn = formSignup.querySelector('button[type="submit"]');
    if(submitBtn) submitBtn.disabled = true;
    const { error } = await window.MHRAuth.signUp(email, pass, uname);
    if(submitBtn) submitBtn.disabled = false;
    if(error){
      /* v6.32 — kode error dari auth.js dipetakan ke pesan berbahasa yang
         sesuai; "Database error saving new user" adalah pesan generik
         Supabase kalau trigger handle_new_user() gagal karena race condition
         username (jarang — pengecekan di auth.js sudah menangkap kasus umum). */
      let msg = error.message || t('acctErrGeneric');
      if(msg === 'INVALID_USERNAME') msg = t('acctErrUsernameFormat');
      else if(msg === 'USERNAME_TAKEN' || /database error saving new user/i.test(msg)) msg = t('acctErrUsernameTaken');
      showAuthMsg(msg, 'err');
      return;
    }
    showAuthMsg(t('acctSignupOk'), 'ok');
  });

  /* v6.34 — "Lupa kata sandi?": kirim email (bukan username, lihat komentar
     panjang di HTML form ini). Pesannya SENGAJA sama persis baik email itu
     terdaftar maupun tidak (mengikuti perilaku resetPasswordForEmail()
     Supabase sendiri) — supaya form ini tidak jadi cara mengecek "email siapa
     saja yang punya akun di sini". */
  if(formForgot) formForgot.addEventListener('submit', async e=>{
    e.preventDefault();
    clearAuthMsg();
    const email = $('#authForgotEmail').value.trim();
    if(!emailGate($('#authForgotEmail'), $('#authForgotEmailTip'))) return;   // v7.48
    const submitBtn = formForgot.querySelector('button[type="submit"]');
    if(submitBtn) submitBtn.disabled = true;
    const { error } = await window.MHRAuth.resetPassword(email);
    if(submitBtn) submitBtn.disabled = false;
    if(error){ showAuthMsg(t('acctErrResetFailed'), 'err'); return; }
    showAuthMsg(t('acctForgotSentOk'), 'ok');
  });

  /* v6.34 — form ganti kata sandi baru, muncul lewat onPasswordRecovery()
     di bawah (BUKAN lewat tombol biasa). Sesudah berhasil, keluar dari mode
     "pemulihan" dan biarkan refreshAccountUI() jalan normal lagi supaya
     tampilan langsung berpindah ke "sudah masuk sebagai <username>". */
  if(formReset) formReset.addEventListener('submit', async e=>{
    e.preventDefault();
    clearAuthMsg();
    const newPass = $('#authResetPassword').value;
    const submitBtn = formReset.querySelector('button[type="submit"]');
    if(submitBtn) submitBtn.disabled = true;
    const { error } = await window.MHRAuth.updatePassword(newPass);
    if(submitBtn) submitBtn.disabled = false;
    if(error){ showAuthMsg(t('acctErrUpdateFailed'), 'err'); return; }
    showAuthMsg(t('acctResetOk'), 'ok');
    inPasswordRecovery = false;
    if(formReset) formReset.hidden = true;
    const session = await window.MHRAuth.getSession();
    await refreshAccountUI(session);
  });

  /* ================= v7.19 — GANTI KATA SANDI (saat sudah login) =================
     Form di panel "Logged in as …". Validasi di sini (isi, panjang >= 6, sama, beda dari
     yang lama), lalu window.MHRAuth.changePassword() memverifikasi kata sandi saat ini
     ke Supabase dan menyimpan yang baru. Pengguna tetap login sesudahnya. */
  const formChange = $('#authFormChange'), authActs = $('#authActs');
  function showChangeForm(on){
    clearAuthMsg();
    if(formChange){ formChange.hidden = !on; if(on) formChange.reset(); }
    if(authActs) authActs.hidden = !!on;
    const sh = $('#authChangeShow'); if(sh) sh.checked = false;
    ['#authChangeCur','#authChangeNew','#authChangeNew2'].forEach(id=>{ const el = $(id); if(el) el.type = 'password'; });
    if(on){ const u = $('#authChangeUser'), who = $('#authWhoAmI'); if(u && who) u.value = who.textContent; const c = $('#authChangeCur'); if(c) setTimeout(()=>c.focus(), 30); }
  }
  const changeBtn = $('#authChangePwBtn');
  if(changeBtn) changeBtn.addEventListener('click', ()=>showChangeForm(true));
  const changeCancel = $('#authChangeCancel');
  if(changeCancel) changeCancel.addEventListener('click', ()=>showChangeForm(false));
  const changeShow = $('#authChangeShow');
  if(changeShow) changeShow.addEventListener('change', ()=>{
    ['#authChangeCur','#authChangeNew','#authChangeNew2'].forEach(id=>{ const el = $(id); if(el) el.type = changeShow.checked ? 'text' : 'password'; });
  });
  const changeForgot = $('#authChangeForgot');
  if(changeForgot) changeForgot.addEventListener('click', async ()=>{
    clearAuthMsg();
    const session = await window.MHRAuth.getSession();
    const email = session && session.user && session.user.email;
    if(!email){ showAuthMsg(t('acctErrPwFailed'), 'err'); return; }
    changeForgot.disabled = true;
    const { error } = await window.MHRAuth.resetPassword(email);
    changeForgot.disabled = false;
    showAuthMsg(error ? t('acctErrResetFailed') : t('acctChangeMailOk'), error ? 'err' : 'ok');
  });
  if(formChange) formChange.addEventListener('submit', async e=>{
    e.preventDefault();
    clearAuthMsg();
    const cur = $('#authChangeCur').value, nw = $('#authChangeNew').value, nw2 = $('#authChangeNew2').value;
    if(!cur || !nw || !nw2){ showAuthMsg(t('acctErrPwFill'), 'err'); return; }
    if(nw.length < 6){ showAuthMsg(t('acctErrPwShort'), 'err'); return; }
    if(nw !== nw2){ showAuthMsg(t('acctErrPwMismatch'), 'err'); return; }
    if(nw === cur){ showAuthMsg(t('acctErrPwSameInput'), 'err'); return; }
    const submitBtn = formChange.querySelector('button[type="submit"]');
    if(submitBtn) submitBtn.disabled = true;
    const { error } = await window.MHRAuth.changePassword(cur, nw);
    if(submitBtn) submitBtn.disabled = false;
    if(error){
      const m = { WRONG_PASSWORD:'acctErrPwWrong', SAME_PASSWORD:'acctErrPwSameInput', WEAK_PASSWORD:'acctErrPwWeak', REAUTH_NEEDED:'acctErrPwReauth' }[error.message] || 'acctErrPwFailed';
      showAuthMsg(t(m), 'err');
      if(error.message === 'WRONG_PASSWORD'){ const c = $('#authChangeCur'); if(c){ c.value = ''; c.focus(); } }
      return;
    }
    showChangeForm(false);
    showAuthMsg(t('acctChangeOk'), 'ok');
  });

  const logoutBtn = $('#authLogout');
  if(logoutBtn) logoutBtn.addEventListener('click', async ()=>{
    await window.MHRAuth.signOut();
    closeAuthModal();
  });

  /* cek sesi begitu halaman siap, lalu dengarkan tiap perubahan (login/logout
     dari tab lain, token refresh, redirect balik dari Google OAuth, dst.) */
  if(window.MHRAuth && window.MHRAuth.ready){
    window.MHRAuth.getSession().then(refreshAccountUI);
    window.MHRAuth.onAuthChange(refreshAccountUI);
    /* v6.34 — orang baru saja klik link "lupa kata sandi" dari email dan
       mendarat kembali di situs ini. Paksa buka modal langsung ke form ganti
       kata sandi, apa pun tab/halaman yang lagi dibuka. */
    window.MHRAuth.onPasswordRecovery(()=>{
      inPasswordRecovery = true;
      const loggedInBlock = $('#authLoggedIn');
      const loggedOutBlock = $('#authLoggedOut');
      if(loggedInBlock) loggedInBlock.hidden = true;
      if(loggedOutBlock) loggedOutBlock.hidden = true;
      setAuthView('reset');
      if(authView) authView.hidden = false;
    });
  } else if(btnAccount){
    /* Supabase SDK gagal termuat (offline, diblokir adblocker, dst.) —
       sembunyikan tombol akun total daripada menampilkan fitur yang tidak jalan */
    btnAccount.hidden = true;
  }
})();

/* ================= v6.35 — DECK SAYA (AKUN): simpan/muat/hapus deck lewat
   akun (Phase 2). IIFE terpisah dari auth UI di atas (kalau salah satu
   berhenti karena error, yang lain tetap jalan), tapi memakai sinyal login
   yang SAMA (window.MHRAuth.onAuthChange) supaya kotak ini otomatis
   tampil/sembunyi begitu status masuk berubah. Penyimpanan localStorage
   yang sudah ada (STORE_KEY, deckmgr di atas) SAMA SEKALI tidak diubah oleh
   blok ini — akun cuma menambah tempat penyimpanan KEDUA yang sifatnya
   pilihan, dipakai atau tidak, deck di browser tetap jalan seperti biasa. */
(function(){
  if(!window.MHRDecks || !window.MHRDecks.ready) return; // decks.js gagal termuat

  /* ================= v6.95 — SINKRON OTOMATIS DECK ⇄ AKUN =================
     Masukan komunitas: orang lupa menekan "Save active deck to account", lalu
     deck-nya tidak ada saat membuka situs di perangkat lain. Sejak v6.95 tombol
     itu tidak diperlukan lagi:
       • PUSH — tiap kali deck berubah (tambah/kurang kartu, rename, duplikat,
         deck baru, impor), perubahan dikirim ke akun otomatis ~2,5 detik
         sesudah perubahan terakhir (debounce), plus saat tab disembunyikan /
         ditutup. Deck kosong yang belum pernah tersimpan tidak dikirim (supaya
         akun tidak penuh "Deck 1" kosong).
       • PULL — saat halaman dibuka dalam keadaan login, saat baru login, dan
         saat tab kembali aktif (paling cepat tiap 60 detik), daftar deck akun
         diambil dan digabung ke daftar deck di browser ini: deck baru dari
         perangkat lain otomatis muncul di pilihan deck.
       • Konflik (deck sama diedit di dua perangkat sebelum sempat tersinkron):
         versi yang terakhir disimpan menang (waktu edit lokal vs updated_at
         di server). Data lama tanpa info waktu (pengguna sebelum v6.95) yang
         isinya berbeda TIDAK ditimpa — dua-duanya disimpan, salinan dari akun
         diberi akhiran " (2)".
       • Hapus deck di satu tempat = terhapus di semua perangkat (keputusan
         pemilik, 16 Okt 2026). Deck publik ikut ter-update (galeri User Decks
         selalu menampilkan versi terbaru).
     Penyimpanan localStorage (STORE_KEY) tetap sumber utama di browser; akun
     adalah salinan kedua yang disinkronkan. Status sinkron per deck disimpan
     di `store` (ikut persist()):
       store.cloudLink    nama deck lokal → id baris di tabel decks
       store.cloudCode    nama deck lokal → deck_code terakhir yang sama dengan server
       store.cloudAt      id baris → updated_at server terakhir yang diketahui
       store.localAt      nama deck lokal → waktu edit lokal terakhir (ISO)
       store.cloudPending nama deck lokal belum tertaut yang perlu dibuat di akun
       store.cloudDel     id baris yang dihapus di browser ini, menunggu dihapus di server
       store.cloudOwner   id akun pemilik tautan di atas (ganti akun = tautan direset) */
  const cloudHint = $('#cloudHint');
  const cloudStatus = $('#cloudSyncStatus');
  const btnSyncNow = $('#btnCloudSync');
  const cloudNote = $('#cloudNote');
  const cloudListEl = $('#dashCloudList');
  const cloudDashHint = $('#cloudDashHint');

  let cloudNoteTmr = null;
  function showCloudNote(text){
    if(!cloudNote) return;
    cloudNote.textContent = text;
    clearTimeout(cloudNoteTmr);
    cloudNoteTmr = setTimeout(()=>{ cloudNote.textContent=''; }, 2600);
  }

  store.cloudLink = store.cloudLink || {};
  store.cloudCode = store.cloudCode || {};
  store.cloudAt = store.cloudAt || {};
  store.localAt = store.localAt || {};
  store.cloudPending = store.cloudPending || {};
  store.cloudDel = Array.isArray(store.cloudDel) ? store.cloudDel : [];

  let uid = null;              // akun yang sedang login (null = tidak sinkron)
  let firstSync = false;       // sinkron pertama browser ini untuk akun ini
  let pushTmr = null, retryTmr = null, lastPull = 0, lastOkAt = null;
  const renamed = {};          // nama lama → nama baru selama request berjalan
  let chain = Promise.resolve();
  const enqueue = fn => (chain = chain.then(fn).catch(err=>{ console.error('[MHR sync]', err); setStatus('error'); }));

  const deckIsEmpty = d => !d || !Object.keys(d).length;
  const codeOf = name => deckCodeOf(name, store.decks[name] || {});   // v7.58 — termasuk versi kartu
  /* updated_at Postgres bisa berpresisi mikrodetik (.123456+00:00) — dipotong ke
     milidetik supaya Date.parse konsisten di semua browser (termasuk Safari lama) */
  const ts = x => { const n = x ? Date.parse(String(x).replace(/(\.\d{3})\d+/, '$1')) : NaN; return isNaN(n) ? 0 : n; };
  const linkedName = id => Object.keys(store.cloudLink).find(n=>store.cloudLink[n]===id);
  const resolveName = n => { let x = n, g = 0; while(renamed[x] && g++ < 20) x = renamed[x]; return x; };
  function writeStore(){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(store)); }catch(e){} }

  function needsPush(name){
    const d = store.decks[name]; if(!d) return false;
    if(store.cloudLink[name]) return codeOf(name) !== store.cloudCode[name];
    return !!store.cloudPending[name] && !deckIsEmpty(d);
  }
  function anyPending(){
    return store.cloudDel.length > 0 || Object.keys(store.decks).some(needsPush);
  }

  function setStatus(s){
    if(!cloudStatus) return;
    cloudStatus.dataset.s = s;
    if(s === 'saving') cloudStatus.textContent = t('syncSaving');
    else if(s === 'error') cloudStatus.textContent = t('syncErr');
    else if(s === 'ok'){
      lastOkAt = new Date();
      const jam = lastOkAt.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      cloudStatus.textContent = `${t('syncOk')} · ${jam}`;
    } else cloudStatus.textContent = '';
  }

  /* ---- dipanggil dari luar IIFE (persist, rename, hapus) ---- */
  function mark(){
    if(!uid) return;
    const name = store.active; if(!store.decks[name]) return;
    if(codeOf(name) !== store.cloudCode[name]){
      store.localAt[name] = new Date().toISOString();
      if(!store.cloudLink[name]) store.cloudPending[name] = true;
      schedule();
    }
  }
  function onRename(oldN, newN){
    renamed[oldN] = newN;
    for(const k of ['cloudLink','cloudCode','localAt','cloudPending']){
      if(oldN in store[k]){ store[k][newN] = store[k][oldN]; delete store[k][oldN]; }
    }
    if(!store.cloudLink[newN]) store.cloudPending[newN] = true;
    store.localAt[newN] = new Date().toISOString();
    schedule();
  }
  function onDelete(name){
    const id = store.cloudLink[name];
    if(id && !store.cloudDel.includes(id)) store.cloudDel.push(id);
    for(const k of ['cloudLink','cloudCode','localAt','cloudPending']) delete store[k][name];
    schedule();
  }
  const isLinked = name => !!(uid && store.cloudLink[name]);

  function schedule(ms){
    if(!uid) return;
    clearTimeout(pushTmr);
    pushTmr = setTimeout(()=>enqueue(push), ms == null ? 2500 : ms);
  }

  /* ---- PUSH: kirim perubahan lokal ke akun ---- */
  async function push(){
    if(!uid) return;
    if(!anyPending()){ if(cloudStatus && cloudStatus.dataset.s !== 'ok') setStatus('ok'); return; }
    setStatus('saving');
    let gagal = false;
    for(const id of [...store.cloudDel]){
      const { error } = await window.MHRDecks.remove(id);
      if(error){ gagal = true; continue; }
      store.cloudDel = store.cloudDel.filter(x=>x!==id);
      delete store.cloudAt[id];
    }
    for(const name0 of Object.keys(store.decks)){
      if(!needsPush(name0)) continue;
      const code = codeOf(name0);
      const id = store.cloudLink[name0] || null;
      let { data, error } = await window.MHRDecks.save({ id, name: name0, deckCode: code });
      /* baris sudah tidak ada di akun (dihapus dari perangkat lain) padahal deck
         ini diedit di sini sesudahnya → buat ulang, edit terbaru jangan hilang */
      if(!error && !data && id) ({ data, error } = await window.MHRDecks.save({ id:null, name: name0, deckCode: code }));
      if(error || !data){ gagal = true; continue; }
      const name = resolveName(name0);
      if(!store.decks[name]) continue;
      store.cloudLink[name] = data.id;
      window.MHRUsage && window.MHRUsage.mark('mydecks_sync');   // v7.25
      store.cloudCode[name] = (name === name0) ? code : (store.cloudCode[name] || code);
      delete store.cloudPending[name];
      store.cloudAt[data.id] = data.updated_at;
    }
    for(const k of Object.keys(renamed)) delete renamed[k];
    writeStore();
    if(gagal){
      setStatus('error');
      clearTimeout(retryTmr); retryTmr = setTimeout(()=>schedule(0), 30000);
    } else {
      setStatus('ok');
      /* konfirmasi singkat di dekat pilihan deck (tempat yang sama dengan "Saved automatically") */
      const n = $('#saveNote'); if(n){ n.textContent = t('syncNote'); clearTimeout(saveTmr); saveTmr = setTimeout(()=>n.textContent='', 1800); }
      if(anyPending()) schedule(300);       // ada perubahan baru selama request
    }
    if(state.page === 'dashboard') renderCloudList();
  }

  /* ---- PULL: ambil deck akun dan gabungkan ke browser ini ---- */
  async function pull(){
    if(!uid) return;
    const { data, error } = await window.MHRDecks.listMine();
    if(error){ setStatus('error'); return; }
    lastPull = Date.now();
    let changed = false;
    const ids = new Set(data.map(r=>r.id));
    const nowIso = new Date().toISOString();

    /* 1) deck tertaut yang barisnya sudah hilang = dihapus di perangkat lain */
    for(const [name, id] of Object.entries(store.cloudLink)){
      if(ids.has(id) || store.cloudDel.includes(id)) continue;
      delete store.cloudLink[name]; delete store.cloudAt[id];
      if(store.decks[name] && codeOf(name) !== store.cloudCode[name] && store.cloudCode[name] !== undefined){
        store.cloudPending[name] = true;    // diedit di sini sesudahnya → simpan ulang
      } else if(store.cloudCode[name] !== undefined){
        delete store.decks[name]; changed = true;
      } else {
        store.cloudPending[name] = true;    // data lama tanpa info sinkron → jangan dihapus
      }
      delete store.cloudCode[name];
    }

    /* 2) baris dari akun */
    for(const row of data){
      if(store.cloudDel.includes(row.id)) continue;
      const res = decodeDeck(row.deck_code || ''); if(!res) continue;
      const rowName = (row.name || res.nama || 'Deck').trim() || 'Deck';
      const name = linkedName(row.id);
      if(name && store.decks[name]){
        const legacy = store.cloudCode[name] === undefined;
        if(legacy){
          if(encodeDeck(store.decks[name], rowName) === encodeDeck(res.deck, rowName)){
            store.cloudCode[name] = row.deck_code;
            store.cloudAt[row.id] = row.updated_at;
            continue;
          }
          /* isi beda & tidak tahu mana yang lebih baru → simpan dua-duanya */
          delete store.cloudLink[name]; store.cloudPending[name] = true; store.localAt[name] = nowIso;
          let nm = `${rowName} (2)`, i = 3; while(store.decks[nm]) nm = `${rowName} (${i++})`;
          store.decks[nm] = res.deck; store.cloudLink[nm] = row.id; store.cloudCode[nm] = row.deck_code;
          adoptDeckArt(nm, res.deck, res.art);
          store.cloudAt[row.id] = row.updated_at; changed = true;
          continue;
        }
        if(ts(row.updated_at) <= ts(store.cloudAt[row.id])) continue;     // tidak berubah di server
        const localDirty = codeOf(name) !== store.cloudCode[name];
        if(localDirty && ts(store.localAt[name]) > ts(row.updated_at)) continue; // lokal lebih baru → di-push
        let target = name;
        if(rowName !== name && !store.decks[rowName]){                    // di-rename di perangkat lain
          target = rowName;
          for(const k of ['cloudLink','cloudCode','localAt','cloudPending','deckArt']){
            if(name in store[k]){ store[k][target] = store[k][name]; delete store[k][name]; }
          }
          delete store.decks[name];
          if(store.active === name) store.active = target;
        }
        store.decks[target] = res.deck; adoptDeckArt(target, res.deck, res.art);
        store.cloudLink[target] = row.id;
        store.cloudCode[target] = row.deck_code;
        store.cloudAt[row.id] = row.updated_at;
        delete store.cloudPending[target];
        changed = true;
      } else {
        if(name) delete store.cloudLink[name];
        /* deck lokal belum tertaut dengan nama sama: isinya sama / kosong → tautkan */
        if(store.decks[rowName] && !store.cloudLink[rowName]){
          const local = store.decks[rowName];
          if(deckIsEmpty(local) || encodeDeck(local, rowName) === encodeDeck(res.deck, rowName)){
            store.decks[rowName] = res.deck; store.cloudLink[rowName] = row.id; adoptDeckArt(rowName, res.deck, res.art);
            store.cloudCode[rowName] = row.deck_code; store.cloudAt[row.id] = row.updated_at;
            delete store.cloudPending[rowName]; changed = true;
            continue;
          }
        }
        let nm = rowName, i = 2; while(store.decks[nm]) nm = `${rowName} (${i++})`;
        store.decks[nm] = res.deck; store.cloudLink[nm] = row.id; adoptDeckArt(nm, res.deck, res.art);
        store.cloudCode[nm] = row.deck_code; store.cloudAt[row.id] = row.updated_at;
        changed = true;
      }
    }

    /* 3) sinkron pertama di perangkat ini: buang deck bawaan kosong ("Deck 1"
          dst.) kalau akun sudah punya deck, supaya pilihan deck tidak berantakan */
    if(firstSync && data.length){
      for(const name of Object.keys(store.decks)){
        if(Object.keys(store.decks).length <= 1) break;
        if(!store.cloudLink[name] && deckIsEmpty(store.decks[name]) && /^Deck \d+$/.test(name)){
          delete store.decks[name]; delete store.cloudPending[name]; changed = true;
        }
      }
    }
    firstSync = false;
    if(!Object.keys(store.decks).length){ store.decks['Deck 1'] = {}; changed = true; }
    if(!store.decks[store.active]){ store.active = Object.keys(store.decks)[0]; changed = true; }

    if(changed){
      state.deck = store.decks[store.active];
      renderDeckSelect(); renderAll();          // renderAll → persist() → simpan store
    } else writeStore();
    if(!anyPending()) setStatus('ok');
  }

  const syncAll = () => { enqueue(pull); enqueue(push); };

  function onLogin(newUid){
    if(store.cloudOwner && store.cloudOwner !== newUid){
      /* akun lain login di browser ini: tautan milik akun sebelumnya direset.
         Deck lokal yang sudah ada TIDAK otomatis dikirim ke akun baru ini —
         hanya deck yang diedit sesudah login (lihat mark()). */
      store.cloudLink = {}; store.cloudCode = {}; store.cloudAt = {};
      store.localAt = {}; store.cloudPending = {}; store.cloudDel = [];
      firstSync = true;
    } else if(!store.cloudOwner){
      /* sinkron pertama browser ini → semua deck berisi ikut disimpan ke akun
         (menggantikan kotak "impor deck dari browser ini" versi lama) */
      for(const n of Object.keys(store.decks)) if(!store.cloudLink[n]) store.cloudPending[n] = true;
      firstSync = true;
    }
    store.cloudOwner = newUid;
    writeStore();
  }

  /* v7.05 — My Decks v2: kartu deck (gambar sampul = kartu Lv tertinggi, label warna,
     jumlah kartu, tanggal) dalam grid, atau daftar ringkas satu baris per deck.
     Pencarian (nama deck ATAU nama/nomor kartu di dalamnya), filter warna / publik /
     belum 50 kartu, urutan, pin ★ (disimpan di localStorage browser ini — DK_PIN_KEY),
     hanya 8 deck tampil dulu + tombol "Show all". Aksi utama "Open in Builder";
     aksi lain (publish, riwayat versi, bandingkan, hapus) di menu ⋯.
     Data deck diambil SEKALI per render (listMine), filter/urut murni di klien. */
  const DK_PIN_KEY = 'mhr_deck_pins', DK_VIEW_KEY = 'mhr_deck_view';
  const DK_FIRST = 8;
  const dk = { rows:[], q:'', sort:'upd', view:'grid', col:'', pub:false, bad:false, all:false, menu:null, pins:new Set() };
  try{ dk.pins = new Set(JSON.parse(localStorage.getItem(DK_PIN_KEY) || '[]')); }catch(e){}
  try{ if(localStorage.getItem(DK_VIEW_KEY) === 'list') dk.view = 'list'; }catch(e){}
  function dkSavePins(){ try{ localStorage.setItem(DK_PIN_KEY, JSON.stringify([...dk.pins])); }catch(e){} }

  function dkPrep(row){
    const r = row.deck_code ? decodeDeck(row.deck_code) : null;
    const deck = (r && r.deck) || {};
    const st = deckStats(deck);
    const cover = previewCards(deck, 1)[0] || null;
    const words = Object.keys(deck).map(no=>{ const c = DB.find(d=>d.no===no); return c ? `${no} ${cardName(c)}` : no; }).join(' ');
    return { row, deck, tot:st.tot, cols:st.warna, cover, hay:`${row.name} ${words}`.toLowerCase() };
  }
  function dkList(){
    const q = dk.q.trim().toLowerCase();
    let arr = dk.rows.filter(x=>{
      if(q && !x.hay.includes(q)) return false;
      if(dk.col && !x.cols.includes(dk.col)) return false;
      if(dk.pub && !x.row.is_public) return false;
      if(dk.bad && x.tot === 50) return false;
      return true;
    });
    const tm = x => Date.parse(x.row.updated_at || x.row.created_at || 0) || 0;
    if(dk.sort === 'name') arr.sort((a,b)=>a.row.name.localeCompare(b.row.name));
    else if(dk.sort === 'old') arr.sort((a,b)=>tm(a) - tm(b));
    else arr.sort((a,b)=>tm(b) - tm(a));
    return arr;
  }
  const dkDate = iso => tanggalRingkas(iso).split(',')[0];   // tanggal saja, tanpa jam
  function dkColsHTML(x){
    return x.cols.map(c=>`<span class="${DARK_TXT.has(c)?'dk-dark':''}" style="background:${CMAP[c]}">${escHtml(t(c))}</span>`).join('');
  }
  function dkMenuHTML(x){
    const id = x.row.id;
    return `<div class="dk-menu" ${dk.menu === id ? '' : 'hidden'} role="menu">
      <button type="button" data-act="pub" role="menuitem">${x.row.is_public ? '🌐 Unpublish from User Decks' : '📢 Publish to User Decks'}</button>
      <button type="button" data-act="hist" role="menuitem">${escHtml(t('histTitle'))}</button>
      <button type="button" data-act="cmp" role="menuitem">⇄ Compare with my active deck</button>
      <button type="button" data-act="view" role="menuitem">👁 Preview deck</button>
      <button type="button" data-act="perf" role="menuitem">📈 Log a match with this deck</button>
      <button type="button" data-act="del" role="menuitem" class="red">🗑 ${escHtml(t('cloudDeleteBtn'))}</button>
    </div>`;
  }
  function dkTileHTML(x){
    const r = x.row, pinned = dk.pins.has(r.id);
    const img = x.cover ? `<img alt="" loading="lazy" data-ext="0" src="${artFile(x.cover.no)}" onerror="imgFallback(this,'${x.cover.no}')">` : '';
    const cnt = x.tot === 50 ? '50 cards' : `<span class="bad">${x.tot}/50 cards</span>`;
    const pin = `<button type="button" class="dk-pin" data-act="pin" aria-pressed="${pinned}" title="${pinned ? 'Unpin' : 'Pin to top'}">${pinned ? '★' : '☆'}</button>`;
    const acts = `<div class="dk-act"><button type="button" class="btn2 main" data-act="load" title="Open in Deck Builder">Open<span class="dk-ob"> in Builder</span></button>
        <button type="button" class="btn2 dk-more" data-act="menu" aria-label="More actions" aria-expanded="${dk.menu === r.id}">⋯</button></div>`;
    if(dk.view === 'list'){
      const thumb = x.cover ? `<img class="dk-thumb" data-act="view" alt="" loading="lazy" data-ext="0" src="${artThumb(x.cover.no)}" onerror="imgFallback(this,'${x.cover.no}')">` : '<span class="dk-thumb"></span>';
      return `<div class="dk" data-id="${r.id}">${pin}${thumb}<div class="dk-body"><b title="${escHtml(r.name)}">${escHtml(r.name)}${r.is_public ? ' <span title="Public">🌐</span>' : ''}</b>
        <span class="dk-cl">${x.cols.map(c=>`<i style="background:${CMAP[c]}" title="${escHtml(t(c))}"></i>`).join('')}</span>
        <span class="dk-meta">${cnt} · ${dkDate(r.updated_at)}</span>${acts}</div>${dkMenuHTML(x)}</div>`;
    }
    return `<div class="dk" data-id="${r.id}">
      <div class="dk-cover" data-act="view" title="Preview deck">${img}<div class="dk-cols">${dkColsHTML(x)}</div>${r.is_public ? '<span class="dk-pub">🌐 Public</span>' : ''}</div>
      ${pin}
      <div class="dk-body"><b title="${escHtml(r.name)}">${escHtml(r.name)}</b>
        <div class="dk-meta">${cnt} · ${dkDate(r.updated_at)}</div>${acts}</div>
      ${dkMenuHTML(x)}</div>`;
  }
  function dkRenderChips(){
    const box = $('#dkChips'); if(!box) return;
    const present = new Set(); dk.rows.forEach(x=>x.cols.forEach(c=>present.add(c)));
    const cols = Object.keys(CORDER).filter(c=>present.has(c)).sort((a,b)=>CORDER[a]-CORDER[b]);
    box.innerHTML = `<button type="button" class="dk-chip" data-dkcol="" aria-pressed="${!dk.col}">All colours</button>` +
      cols.map(c=>`<button type="button" class="dk-chip" data-dkcol="${c}" aria-pressed="${dk.col===c}"><i style="background:${CMAP[c]}"></i>${escHtml(t(c))}</button>`).join('') +
      `<button type="button" class="dk-chip" data-dkflag="pub" aria-pressed="${dk.pub}">🌐 Public only</button>` +
      `<button type="button" class="dk-chip" data-dkflag="bad" aria-pressed="${dk.bad}">⚠ Not 50 cards</button>`;
  }
  function dkRender(){
    if(!cloudListEl) return;
    document.querySelectorAll('[data-dkview]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.dkview === dk.view)));
    dkRenderChips();
    const v = $('#dtDecksV'), s = $('#dtDecksS');
    if(v) v.textContent = dk.rows.length;
    if(s) s.textContent = `decks · ${dk.rows.filter(x=>x.row.is_public).length} public`;
    if(!dk.rows.length){ cloudListEl.innerHTML = `<p class="auth-note">${t('cloudEmpty')}</p>`; return; }
    const arr = dkList();
    if(!arr.length){ cloudListEl.innerHTML = `<div class="dk-empty">No decks match these filters.</div>`; return; }
    if(dk.view === 'list'){ cloudListEl.innerHTML = `<div class="dk-list">${arr.map(dkTileHTML).join('')}</div>`; return; }
    const filtering = !!(dk.q.trim() || dk.col || dk.pub || dk.bad);
    const pinned = arr.filter(x=>dk.pins.has(x.row.id));
    const rest = arr.filter(x=>!dk.pins.has(x.row.id));
    const limit = (dk.all || filtering) ? rest.length : Math.max(0, DK_FIRST - pinned.length);
    const shown = rest.slice(0, limit);
    let html = '';
    if(pinned.length) html += `<div class="dk-h">★ Pinned</div><div class="dk-grid">${pinned.map(dkTileHTML).join('')}</div>`;
    if(shown.length) html += `${pinned.length ? `<div class="dk-h">${dk.sort==='upd' ? 'Recently updated' : 'Other decks'}</div>` : ''}<div class="dk-grid">${shown.map(dkTileHTML).join('')}</div>`;
    if(shown.length < rest.length) html += `<div class="dk-more-row"><button type="button" class="btn2" data-dkall="1">Show all ${arr.length} decks ▾</button></div>`;
    else if(dk.all && arr.length > DK_FIRST && !filtering) html += `<div class="dk-more-row"><button type="button" class="btn2" data-dkall="0">Show fewer ▴</button></div>`;
    cloudListEl.innerHTML = html;
  }
  async function renderCloudList(){
    if(!cloudListEl) return;
    if(!dk.rows.length) cloudListEl.innerHTML = `<p class="auth-note">${t('cloudLoadingList')}</p>`;
    const { data, error } = await window.MHRDecks.listMine();
    if(error){ cloudListEl.innerHTML = `<p class="auth-note" style="color:var(--merah)">${t('cloudListErr')}</p>`; return; }
    dk.rows = (data || []).map(dkPrep);
    /* pin milik deck yang sudah dihapus ikut dibersihkan */
    const ids = new Set(dk.rows.map(x=>x.row.id));
    if(dk.rows.length && [...dk.pins].some(p=>!ids.has(p))){ dk.pins = new Set([...dk.pins].filter(p=>ids.has(p))); dkSavePins(); }
    dk.menu = null;
    dkRender();
  }
  const dkQ = $('#dkQ'), dkSort = $('#dkSort');
  if(dkQ) dkQ.addEventListener('input', ()=>{ dk.q = dkQ.value; dkRender(); });
  if(dkSort) dkSort.addEventListener('change', ()=>{ dk.sort = dkSort.value; dkRender(); });
  document.querySelectorAll('[data-dkview]').forEach(b=>b.addEventListener('click', ()=>{
    dk.view = b.dataset.dkview; dk.menu = null;
    try{ localStorage.setItem(DK_VIEW_KEY, dk.view); }catch(e){}
    dkRender();
  }));
  if($('#dkChips')) $('#dkChips').addEventListener('click', e=>{
    const c = e.target.closest('[data-dkcol]'); const f = e.target.closest('[data-dkflag]');
    if(c) dk.col = c.dataset.dkcol;
    else if(f) dk[f.dataset.dkflag] = !dk[f.dataset.dkflag];
    else return;
    dkRender();
  });
  /* klik di luar menu ⋯ menutupnya */
  document.addEventListener('click', e=>{
    if(dk.menu && !e.target.closest('.dk-menu') && !e.target.closest('[data-act="menu"]')){ dk.menu = null; dkRender(); }
  });

  if(cloudListEl) cloudListEl.addEventListener('click', async e=>{
    const more = e.target.closest('[data-dkall]');
    if(more){ dk.all = more.dataset.dkall === '1'; dkRender(); return; }
    const btn = e.target.closest('[data-act]'); if(!btn) return;
    const row = btn.closest('[data-id]'); const id = row && row.dataset.id;
    if(!id) return;
    /* v7.05 — aksi baru My Decks v2 */
    const act = btn.dataset.act;
    if(act === 'menu'){ dk.menu = dk.menu === id ? null : id; dkRender(); return; }
    if(act === 'pin'){ if(dk.pins.has(id)) dk.pins.delete(id); else dk.pins.add(id); dkSavePins(); dkRender(); return; }
    const x = dk.rows.find(r=>r.row.id === id);
    if(dk.menu){ dk.menu = null; dkRender(); }
    if(act === 'view'){ if(x && Object.keys(x.deck).length) openDeckView({...x.deck}, x.row.name); return; }
    if(act === 'cmp'){ if(x) openCompare(x.deck, x.row.name); return; }
    if(act === 'perf'){ if(window.MHRPerfUI) window.MHRPerfUI.openLog({ deckId:id }); return; }   // v7.13
    if(btn.dataset.act === 'hist'){
      /* v6.97 — buka riwayat versi deck ini (dijadikan deck aktif dulu) */
      await chain;
      let name = linkedName(id);
      if(!name || !store.decks[name]){ await enqueue(pull); name = linkedName(id); }
      if(!name || !store.decks[name]){ showCloudNote(t('cloudListErr')); return; }
      store.decks[store.active] = state.deck;
      store.active = name; state.deck = store.decks[name];
      renderDeckSelect(); renderAll(); setPage('build');
      openHistory();
      return;
    }
    if(btn.dataset.act === 'load'){
      /* v6.95 — deck akun sudah ada di browser ini lewat sinkron otomatis:
         cukup jadikan deck aktif dan buka Deck Builder (dulu: dibuat salinan
         lokal baru tiap kali tombol ini ditekan). */
      await chain;
      let name = linkedName(id);
      if(!name || !store.decks[name]){ await enqueue(pull); name = linkedName(id); }
      if(!name || !store.decks[name]){ showCloudNote(t('cloudListErr')); return; }
      store.decks[store.active] = state.deck;
      store.active = name;
      state.deck = store.decks[name];
      renderDeckSelect(); renderAll();
      setPage('build');
      showCloudNote(t('cloudLoadOk'));
    } else if(btn.dataset.act === 'del'){
      if(!confirm(t('cloudDeleteConfirm'))) return;
      const { error } = await window.MHRDecks.remove(id);
      if(error){ showCloudNote(t('cloudDeleteErr')); return; }
      const name = linkedName(id);
      delete store.cloudAt[id];
      if(name){
        for(const k of ['cloudLink','cloudCode','localAt','cloudPending']) delete store[k][name];
        if(Object.keys(store.decks).length > 1){
          delete store.decks[name];
          if(store.active === name){ store.active = Object.keys(store.decks)[0]; state.deck = store.decks[store.active]; }
        } else {
          store.decks[name] = {}; if(store.active === name) state.deck = store.decks[name];
        }
        renderDeckSelect(); renderAll();
      } else writeStore();
      renderCloudList();
    } else if(btn.dataset.act === 'pub'){
      /* v6.36 (Phase 3) — toggle publikasi. Auto-publish + moderasi reaktif
         (atas permintaan pemilik): begitu di-toggle "Publikasikan", deck ini
         LANGSUNG tampil di galeri publik "Dari Pengguna" — tidak ada antrean
         review. Membatalkan publikasi cukup toggle balik, tidak perlu
         konfirmasi (beda dari Hapus, yang menghapus permanen). */
      const { data: mine, error: e0 } = await window.MHRDecks.listMine();
      const deckRow = !e0 && mine.find(d=>d.id===id);
      if(!deckRow) return;
      const willPublish = !deckRow.is_public;
      let playstyle = deckRow.playstyle;
      if(willPublish){
        const isian = prompt(t('pubPlaystylePrompt'), deckRow.playstyle || '');
        if(isian === null) return; // batal
        playstyle = isian;
      }
      const { error } = await window.MHRDecks.setPublic({ id, isPublic: willPublish, playstyle });
      if(error){ showCloudNote(t('pubErr')); return; }
      showCloudNote(t(willPublish ? 'pubPublishOk' : 'pubUnpublishOk'));
      renderCloudList();
      if(state.page === 'meta' && typeof renderPubGrid === 'function') renderPubGrid();
    }
  });

  if(btnSyncNow) btnSyncNow.addEventListener('click', ()=>{ clearTimeout(pushTmr); syncAll(); });

  async function renderCloudBox(session){
    const newUid = (session && session.user) ? session.user.id : null;
    if(cloudHint) cloudHint.hidden = !!newUid;
    if(cloudStatus) cloudStatus.hidden = !newUid;
    if(btnSyncNow) btnSyncNow.hidden = !newUid;
    if(cloudDashHint) cloudDashHint.hidden = !newUid;
    if(!newUid){
      uid = null; clearTimeout(pushTmr); setStatus('');
      if(deckColl.map) setDeckCollection(null);   // v6.96
      if(cloudListEl) cloudListEl.innerHTML = '';
      dk.rows = []; dk.menu = null;   // v7.05
      return;
    }
    const baru = newUid !== uid;
    uid = newUid;
    if(baru){
      onLogin(newUid); syncAll();
      /* v6.96 — koleksi kartu untuk badge "dimiliki/dibutuhkan" di Deck Builder */
      if(window.MHRCollection && window.MHRCollection.ready)
        window.MHRCollection.get().then(({data, error})=>{ if(!error && uid === newUid){ try{ collMap = data || {}; }catch(e){} setDeckCollection(data || {}); } });
    }
    renderCloudList();
  }

  document.addEventListener('visibilitychange', ()=>{
    if(!uid) return;
    if(document.visibilityState === 'hidden'){
      if(anyPending()){ clearTimeout(pushTmr); enqueue(push); }
    } else if(Date.now() - lastPull > 60000) syncAll();
  });
  window.addEventListener('online', ()=>{ if(uid) syncAll(); });

  window.MHRCloudSync = { mark, onRename, onDelete, isLinked, syncNow: syncAll,
    /* v6.97 — dipakai riwayat versi */
    isOn: () => !!uid,
    linkOf: name => store.cloudLink[name] || null,
    flush: () => { clearTimeout(pushTmr); return enqueue(push); } };
  window.MHRUI = window.MHRUI || {};
  window.MHRUI.renderCloudList = renderCloudList;

  if(window.MHRAuth && window.MHRAuth.ready){
    window.MHRAuth.getSession().then(renderCloudBox);
    window.MHRAuth.onAuthChange(renderCloudBox);
  }
})();

/* =====================================================================
   v6.96 — TAHAP 1 (hasil riset fitur situs sejenis, 16 Okt 2026):
     (1) Koleksi di Deck Builder + daftar kartu yang kurang  → lihat juga renderDeck()
     (2) Bandingkan dua deck (openCompare)
     (3) Statistik turnamen per kartu di lightbox (fillLbTny)
   Tidak ada tabel/RLS Supabase baru: memakai collection (MHRCollection),
   tournaments (TOURNAMENTS) dan decks yang sudah ada.
   ===================================================================== */

/* ---------- modal sederhana bersama (dipakai fitur 1 & 2) ---------- */
function mxOpen(html, cls){
  let m = $('#mxModal');
  if(!m){
    m = document.createElement('div'); m.id = 'mxModal'; m.className = 'mx-modal';
    m.addEventListener('click', e=>{ if(e.target === m || e.target.closest('[data-mxclose]')) mxClose(); });
    document.body.appendChild(m);
  }
  m.innerHTML = `<div class="mx-box ${cls||''}" role="dialog" aria-modal="true"><button class="mx-x" data-mxclose aria-label="${t('close')}">✕</button>${html}</div>`;
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  return m;
}
function mxClose(){
  const m = $('#mxModal'); if(!m || m.hidden) return;
  m.hidden = true; m.innerHTML = '';
  if($('#lightbox').hidden) document.body.style.overflow = '';
}
document.addEventListener('keydown', e=>{
  if(e.key !== 'Escape') return;
  const m = $('#mxModal');
  if(m && !m.hidden && $('#lightbox').hidden) mxClose();
});
const mxThumb = no => `<img alt="" loading="lazy" data-ext="0" src="${artThumb(no)}" onerror="imgFallback(this,'${no}')">`;
function salinTeks(teks, btn){
  const ok = ()=>{ if(btn){ const a = btn.textContent; btn.textContent = t('mxCopied'); setTimeout(()=>btn.textContent = a, 1500); } };
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(teks).then(ok, ()=>prompt(t('mxCopyManual'), teks));
  else prompt(t('mxCopyManual'), teks);
}

/* ---------- (1) KOLEKSI ⇄ DECK BUILDER ---------- */
function deckMissingRows(){
  if(!deckColl.map) return [];
  return Object.entries(state.deck).map(([no,q])=>({c:DB.find(d=>d.no===no), q, o:Math.min(deckColl.map[no]||0, q)}))
    .filter(x=>x.c && x.o < x.q).sort((a,b)=>a.c.l-b.c.l || a.c.no.localeCompare(b.c.no));
}
function openMissing(){
  const rows = deckMissingRows();
  const need = rows.reduce((s,x)=>s + x.q - x.o, 0);
  const body = rows.length ? `
    <div class="mx-sub">${t('missSub').replace('{n}', need).replace('{deck}', escHtml(store.active))}</div>
    <div class="mx-tblwrap"><table class="mx-tbl">
      <tr><th></th><th>${t('missCard')}</th><th>${t('missRar')}</th><th>${t('missOwned')}</th><th>${t('missNeed')}</th></tr>
      ${rows.map(x=>`<tr><td class="th" data-zoom="${x.c.no}">${mxThumb(x.c.no)}</td>
        <td data-zoom="${x.c.no}" class="nm"><b>${escHtml(cardName(x.c))}</b><span>${x.c.no}</span></td>
        <td>${escHtml(x.c.ra[0])}</td><td>${x.o}</td><td><b class="need">${x.q - x.o}</b></td></tr>`).join('')}
    </table></div>
    <div class="mx-btns">
      <button class="btn2 main" data-miss="copy">${t('missCopy')}</button>
      <button class="btn2" data-miss="bought">${t('missBought')}</button>
      <button class="btn2" data-miss="dash">${t('missOpenColl')}</button>
    </div>
    <p class="mx-note">${t('missNote')}</p>`
    : `<div class="mx-sub">${t('missNone')}</div>`;
  const m = mxOpen(`<h3>${t('missTitle')}</h3>${body}`);
  m.querySelector('.mx-box').addEventListener('click', async e=>{
    const z = e.target.closest('[data-zoom]'); if(z){ openLightbox(z.dataset.zoom); return; }
    const b = e.target.closest('[data-miss]'); if(!b) return;
    if(b.dataset.miss === 'copy'){
      const teks = `${t('missCopyHead').replace('{deck}', store.active)}\n` +
        rows.map(x=>`${x.q - x.o}x ${x.c.no} ${cardName(x.c)}`).join('\n') + `\n— mhrdecklab.com`;
      salinTeks(teks, b);
    } else if(b.dataset.miss === 'bought'){
      if(!confirm(t('missBoughtConfirm').replace('{n}', need))) return;
      /* v7.05 — tambahkan ke VERSI UTAMA (kunci nomor polos) di peta asli per versi */
      const map = { ...(deckColl.raw || {}) };
      rows.forEach(x=>{ map[x.c.no] = Math.min(COLL_MAX, (map[x.c.no]||0) + (x.q - x.o)); });
      b.disabled = true;
      const { error } = window.MHRCollection ? await window.MHRCollection.save(map) : { error:{} };
      if(error){ b.disabled = false; alert(t('missSaveErr')); return; }
      try{ collMap = map; }catch(err){}
      setDeckCollection(map);
      mxClose(); renderDeck();
    } else if(b.dataset.miss === 'dash'){
      try{ dashTab = 'coll'; localStorage.setItem(DASH_TAB_KEY, 'coll'); }catch(err){}
      mxClose(); setPage('dashboard');
    }
  });
}
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-dlcoll]'); if(!b) return;
  if(b.dataset.dlcoll === 'missing') openMissing();
  else if(b.dataset.dlcoll === 'filter'){ deckColl.missingOnly = !deckColl.missingOnly; renderDeck(); }
});

/* ---------- (2) BANDINGKAN DUA DECK ---------- */
const CMP = { ext:null, a:null, b:null };   // ext = {name, deck} dari luar (turnamen/User Decks/link)
function cmpSources(){
  const src = Object.keys(store.decks).map(n=>({key:'L:'+n, label:n, deck: n===store.active ? state.deck : store.decks[n]}));
  if(CMP.ext) src.unshift({key:'X', label:CMP.ext.name, deck:CMP.ext.deck});
  return src;
}
function openCompare(extDeck, extName){
  if(extDeck) CMP.ext = { name: extName || 'Deck', deck: {...extDeck} };
  CMP.a = 'L:' + store.active;
  const lain = Object.keys(store.decks).find(n=>n !== store.active);
  CMP.b = CMP.ext ? 'X' : (lain ? 'L:' + lain : 'L:' + store.active);
  renderCompare();
}
function renderCompare(){
  const src = cmpSources();
  const get = k => src.find(s=>s.key===k) || src[0];
  const A = get(CMP.a), B = get(CMP.b);
  const nos = [...new Set([...Object.keys(A.deck), ...Object.keys(B.deck)])];
  const rows = nos.map(no=>({c:DB.find(d=>d.no===no), a:A.deck[no]||0, b:B.deck[no]||0})).filter(x=>x.c)
    .sort((x,y)=>x.c.l-y.c.l || x.c.no.localeCompare(y.c.no));
  const onlyA = rows.filter(x=>x.a && !x.b), onlyB = rows.filter(x=>x.b && !x.a), both = rows.filter(x=>x.a && x.b);
  const totA = Object.values(A.deck).reduce((s,q)=>s+q,0), totB = Object.values(B.deck).reduce((s,q)=>s+q,0);
  const sama = both.reduce((s,x)=>s+Math.min(x.a,x.b),0);
  const pct = Math.max(totA,totB) ? Math.round(sama/Math.max(totA,totB)*100) : 0;
  const opts = sel => src.map(s=>`<option value="${escHtml(s.key)}"${s.key===sel?' selected':''}>${escHtml(s.key==='X'?'⭐ '+s.label:s.label)}</option>`).join('');
  const row = (x,q,cls)=>`<div class="cmp-r" data-zoom="${x.c.no}" title="${escHtml(cardName(x.c))} · ${x.c.no}">${mxThumb(x.c.no)}<span class="n">${escHtml(cardName(x.c))}</span><span class="q ${cls}">${q}</span></div>`;
  const col = (judul, cls, arr, fmt) => `<div class="cmp-col"><h4 class="${cls}">${judul} <small>${arr.reduce((s,x)=>s+fmt.n(x),0)}</small></h4>
    ${arr.length ? arr.map(x=>row(x, fmt.q(x), fmt.c(x))).join('') : `<div class="cmp-empty">—</div>`}</div>`;
  const m = mxOpen(`<h3>${t('cmpTitle')}</h3>
    <div class="cmp-pick">
      <label><span>🅰</span><select data-cmpsel="a">${opts(CMP.a)}</select></label>
      <button class="btn2" data-cmp="swap" title="${t('cmpSwap')}">⇄</button>
      <label><span>🅱</span><select data-cmpsel="b">${opts(CMP.b)}</select></label>
    </div>
    <div class="cmp-paste"><input type="text" id="cmpPaste" placeholder="${t('cmpPastePh')}"><button class="btn2" data-cmp="paste">${t('cmpPasteBtn')}</button></div>
    <div class="cmp-sum">
      <div><i>${t('cmpSame')}</i><b>${sama}</b></div>
      <div><i>${t('cmpOverlap')}</i><b>${pct}%</b></div>
      <div><i>${t('cmpOnlyA')}</i><b>${onlyA.reduce((s,x)=>s+x.a,0)}</b></div>
      <div><i>${t('cmpOnlyB')}</i><b>${onlyB.reduce((s,x)=>s+x.b,0)}</b></div>
    </div>
    <div class="cmp-grid">
      ${col(t('cmpColA'), 'ca', onlyA, {n:x=>x.a, q:x=>'×'+x.a, c:()=>'ca'})}
      ${col(t('cmpColBoth'), '', both, {n:x=>Math.min(x.a,x.b), q:x=>x.a===x.b?'×'+x.a:`${x.a}→${x.b}`, c:x=>x.a===x.b?'':'cd'})}
      ${col(t('cmpColB'), 'cb', onlyB, {n:x=>x.b, q:x=>'×'+x.b, c:()=>'cb'})}
    </div>
    <div class="mx-btns">
      ${CMP.b==='X' ? `<button class="btn2 main" data-cmp="saveb">${t('cmpSaveB')}</button>` : `<button class="btn2 main" data-cmp="openb">${t('cmpOpenB')}</button>`}
      <button class="btn2" data-cmp="copy">${t('cmpCopy')}</button>
    </div>`, 'mx-wide');
  const box = m.querySelector('.mx-box');
  box.querySelectorAll('[data-cmpsel]').forEach(s=>s.addEventListener('change', ()=>{ CMP[s.dataset.cmpsel] = s.value; renderCompare(); }));
  box.addEventListener('click', e=>{
    const z = e.target.closest('[data-zoom]'); if(z){ openLightbox(z.dataset.zoom); return; }
    const b = e.target.closest('[data-cmp]'); if(!b) return;
    const act = b.dataset.cmp;
    if(act === 'swap'){ [CMP.a, CMP.b] = [CMP.b, CMP.a]; renderCompare(); }
    else if(act === 'paste'){
      const v = ($('#cmpPaste').value || '').trim();
      const kode = (typeof cariKodeDeckDibagikan === 'function' && cariKodeDeckDibagikan(v)) || v.replace(/^.*#d=/, '');
      const r = kode ? decodeDeck(decodeURIComponent(kode)) : null;
      if(!r || !Object.keys(r.deck).length){ alert(t('mBadCode')); return; }
      CMP.ext = { name: r.nama || 'Deck', deck: r.deck }; CMP.b = 'X'; renderCompare();
    }
    else if(act === 'saveb' && CMP.ext){
      let nama = CMP.ext.name, i = 2; while(store.decks[nama]) nama = `${CMP.ext.name} ${i++}`;
      store.decks[store.active] = state.deck;
      store.decks[nama] = {...CMP.ext.deck}; store.active = nama; state.deck = store.decks[nama];
      mxClose(); renderDeckSelect(); setTimeout(()=>{ setPage('build'); renderAll(); }, 0);
    }
    else if(act === 'openb' && B.key.startsWith('L:')){
      store.decks[store.active] = state.deck;
      store.active = B.key.slice(2); state.deck = store.decks[store.active];
      mxClose(); renderDeckSelect(); setTimeout(()=>{ setPage('build'); renderAll(); }, 0);
    }
    else if(act === 'copy'){
      const ln = (arr, f) => arr.map(x=>`  ${f(x)} ${x.c.no} ${cardName(x.c)}`).join('\n') || '  —';
      salinTeks(`⇄ ${A.label}  vs  ${B.label}\n${t('cmpSame')}: ${sama} (${pct}%)\n\n${t('cmpColA')}:\n${ln(onlyA,x=>x.a+'x')}\n\n${t('cmpColB')}:\n${ln(onlyB,x=>x.b+'x')}\n\n${t('cmpColBoth')}:\n${ln(both,x=>x.a===x.b?x.a+'x':x.a+'→'+x.b)}\n— mhrdecklab.com`, b);
    }
  });
}

/* ---------- (3) STATISTIK TURNAMEN PER KARTU (lightbox) ---------- */
let TNY_DECKS_CACHE = null;   // [{ev, d, deck}] — dibangun ulang kalau TOURNAMENTS berganti
let TNY_DECKS_SRC = null;
function tnyAllDecks(){
  if(TNY_DECKS_SRC === TOURNAMENTS && TNY_DECKS_CACHE) return TNY_DECKS_CACHE;
  const out = [];
  TOURNAMENTS.forEach(ev=>(ev.top||[]).forEach(d=>{
    const r = decodeDeck(d.cd);
    if(r && Object.keys(r.deck).length) out.push({ev, d, deck:r.deck});
  }));
  TNY_DECKS_SRC = TOURNAMENTS; TNY_DECKS_CACHE = out;
  return out;
}
function lbTnyHTML(no){
  const all = tnyAllDecks(); if(!all.length) return '';
  const pakai = all.filter(x=>x.deck[no]).sort((a,b)=>String(b.ev.tanggal||'').localeCompare(String(a.ev.tanggal||'')));
  const n = all.length, k = pakai.length;
  const batas = new Date(Date.now() - 90*864e5).toISOString().slice(0,10);
  const baru = all.filter(x=>String(x.ev.tanggal||'') >= batas), kBaru = baru.filter(x=>x.deck[no]).length;
  if(!k) return `<div class="lb-tny"><div class="t">${t('lbTnyHead')}</div><div class="lb-tny-none">${t('lbTnyNone').replace('{n}', n)}</div></div>`;
  const avg = (pakai.reduce((s,x)=>s+x.deck[no],0)/k).toFixed(1);
  const co = {};
  pakai.forEach(x=>Object.keys(x.deck).forEach(o=>{ if(o!==no) co[o] = (co[o]||0) + 1; }));
  const teman = Object.entries(co).sort((a,b)=>b[1]-a[1]).slice(0,3)
    .map(([o,c])=>({c:DB.find(d=>d.no===o), pct:Math.round(c/k*100)})).filter(x=>x.c && x.pct>=50);
  const idxOf = x => all.indexOf(x);
  return `<div class="lb-tny">
    <div class="t">${t('lbTnyHead')}</div>
    <div class="lb-tny-kpi">
      <div><i>${t('lbTnyIn')}</i><b>${k} / ${n}</b><small>${Math.round(k/n*100)}%</small></div>
      <div><i>${t('lbTnyAvg')}</i><b>${avg}</b></div>
      <div><i>${t('lbTny90')}</i><b>${baru.length ? `${kBaru} / ${baru.length}` : '—'}</b></div>
    </div>
    ${pakai.slice(0,4).map(x=>`<div class="lb-tny-d"><span>${escHtml(x.ev.nama)}${x.d.pk?` · ${escHtml(x.d.pk)}`:''}${x.d.cr?` · ${escHtml(x.d.cr)}`:''}</span><span>×${x.deck[no]} <button data-lbtny="${idxOf(x)}">${t('lbTnyView')}</button></span></div>`).join('')}
    ${k>4?`<div class="lb-tny-more">${t('lbTnyMore').replace('{n}', k-4)}</div>`:''}
    ${teman.length?`<div class="lb-tny-co">${t('lbTnyWith')} ${teman.map(x=>`<a data-zoom="${x.c.no}">${escHtml(cardName(x.c))}</a> (${x.pct}%)`).join(', ')}</div>`:''}
    ${n<10?`<div class="lb-tny-note">${t('lbTnySmall').replace('{n}', n)}</div>`:''}
  </div>`;
}
function fillLbTny(no){
  const slot = $('#lbTny'); if(!slot) return;
  try{
    if(TNY_ST.loaded){ slot.innerHTML = lbTnyHTML(no); return; }
    if(!window.MHRTournaments || !window.MHRTournaments.ready) return;
    loadTournaments().then(()=>{ if(lbNo === no && $('#lbTny')) $('#lbTny').innerHTML = TNY_ST.loaded ? lbTnyHTML(no) : ''; });
  }catch(e){ console.error(e); }
}
$('#lightbox').addEventListener('click', e=>{
  const b = e.target.closest('[data-lbtny]');
  if(b){
    const x = tnyAllDecks()[parseInt(b.dataset.lbtny)]; if(!x) return;
    closeLightbox();
    openDeckView({...x.deck}, `${x.ev.nama}${x.d.pk?` — ${x.d.pk}`:''}${x.d.cr?` — ${x.d.cr}`:''}`);
    return;
  }
  const z = e.target.closest('.lb-tny [data-zoom]');
  if(z){ e.stopPropagation(); openLightbox(z.dataset.zoom); }
}, true);

$('#btnCompare').addEventListener('click', ()=>{ CMP.ext = null; openCompare(); });

/* =====================================================================
   v6.97 — TAHAP 2: RIWAYAT VERSI DECK
   Versi otomatis dibuat database (trigger decks_snapshot_version, lihat
   mhr_decklab_v697_deck_versions.sql): isi deck sebelum diubah, maks. satu
   per 30 menit. Di sini: lihat daftar versi, simpan versi manual berlabel,
   bandingkan versi dengan deck sekarang (openCompare), kembalikan (restore),
   hapus. Hanya untuk deck yang tersimpan di akun (login).
   ===================================================================== */
function waktuRelatif(iso){
  const ms = Date.now() - Date.parse(String(iso).replace(/(\.\d{3})\d+/, '$1'));
  const m = Math.round(ms/60000);
  if(m < 1) return t('histJustNow');
  if(m < 60) return t('histMinAgo').replace('{n}', m);
  const h = Math.round(m/60);
  if(h < 24) return t('histHourAgo').replace('{n}', h);
  const d = Math.round(h/24);
  if(d < 30) return t('histDayAgo').replace('{n}', d);
  return new Date(iso).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
}
function waktuLengkap(iso){
  try{ return new Date(String(iso).replace(/(\.\d{3})\d+/, '$1')).toLocaleString('en-GB', {day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}); }
  catch(e){ return iso; }
}
function deckColorBar(deck){
  const tot = Object.values(deck).reduce((s,q)=>s+q,0) || 1;
  const col = {};
  Object.entries(deck).forEach(([no,q])=>{ const c = DB.find(d=>d.no===no); if(c) col[c.c] = (col[c.c]||0) + q; });
  return Object.entries(col).sort((a,b)=>CORDER[a[0]]-CORDER[b[0]])
    .map(([c,n])=>`<i style="width:${n/tot*100}%;background:${CMAP[c]}" title="${t(c)}: ${n}"></i>`).join('');
}
function deckDiffCount(a, b){
  let plus = 0, minus = 0;
  new Set([...Object.keys(a), ...Object.keys(b)]).forEach(no=>{
    const d = (b[no]||0) - (a[no]||0);
    if(d > 0) plus += d; else minus -= d;
  });
  return {plus, minus};
}
const HIST = { rows:[], deckName:null, deckId:null };

async function openHistory(){
  const sync = window.MHRCloudSync;
  if(!sync || !sync.isOn()){
    mxOpen(`<h3>${t('histTitle')}</h3><div class="mx-sub">${t('histLogin')}</div>`);
    return;
  }
  mxOpen(`<h3>${t('histTitle')}</h3><div class="mx-sub">${t('histLoading')}</div>`);
  await sync.flush();                                   // pastikan deck aktif sudah tersimpan & tertaut
  const id = sync.linkOf(store.active);
  if(!id){
    mxOpen(`<h3>${t('histTitle')}</h3><div class="mx-sub">${t(deckCount() ? 'histNotSaved' : 'histEmptyDeck')}</div>`);
    return;
  }
  HIST.deckName = store.active; HIST.deckId = id;
  const { data, error } = await window.MHRDecks.listVersions(id);
  if(error){
    mxOpen(`<h3>${t('histTitle')}</h3><div class="mx-sub">${t(error.missing ? 'histMissing' : 'histErr')}</div>`);
    return;
  }
  HIST.rows = data.map(r=>({...r, deck: (decodeDeck(r.deck_code)||{deck:{}}).deck}));
  renderHistory();
}

function renderHistory(){
  const now = state.deck;
  const tot = deckCount();
  const items = HIST.rows.map((r,i)=>{
    const n = Object.values(r.deck).reduce((s,q)=>s+q,0);
    const df = deckDiffCount(r.deck, now);
    const sama = !df.plus && !df.minus;
    return `<div class="hist-row">
      <div class="hist-main">
        <div class="hist-when"><b>${escHtml(waktuRelatif(r.created_at))}</b> <span>${escHtml(waktuLengkap(r.created_at))}</span></div>
        <div class="hist-lbl">${r.label ? `<span class="hist-tag">📌 ${escHtml(r.label)}</span>` : `<span class="hist-auto">${t('histAuto')}</span>`}
          <span class="hist-n">${n} ${t('cards')}</span>
          <span class="hist-diff">${sama ? t('histSame') : `${t('histVsNow')} <b class="p">+${df.plus}</b> <b class="m">−${df.minus}</b>`}</span></div>
        <div class="hist-bar">${deckColorBar(r.deck)}</div>
      </div>
      <div class="hist-acts">
        <button class="btn2" data-hist="cmp" data-i="${i}" ${sama?'disabled':''}>${t('histCompare')}</button>
        <button class="btn2 main" data-hist="restore" data-i="${i}" ${sama?'disabled':''}>${t('histRestore')}</button>
        <button class="btn2" data-hist="del" data-i="${i}" title="${t('histDelete')}" aria-label="${t('histDelete')}">🗑</button>
      </div>
    </div>`;
  }).join('');
  const m = mxOpen(`<h3>${t('histTitle')}</h3>
    <div class="mx-sub">${t('histSub').replace('{deck}', escHtml(HIST.deckName))}</div>
    <div class="hist-now">
      <div class="hist-main"><div class="hist-when"><b>${t('histNow')}</b></div>
        <div class="hist-lbl"><span class="hist-n">${tot} ${t('cards')}</span></div>
        <div class="hist-bar">${deckColorBar(now)}</div></div>
      <div class="hist-acts"><button class="btn2 main" data-hist="save" ${tot?'':'disabled'}>${t('histSaveNow')}</button></div>
    </div>
    ${items || `<div class="hist-empty">${t('histNone')}</div>`}
    <p class="mx-note">${t('histNote')}</p>`, 'mx-hist');
  m.querySelector('.mx-box').addEventListener('click', async e=>{
    const b = e.target.closest('[data-hist]'); if(!b || b.disabled) return;
    const act = b.dataset.hist, r = HIST.rows[parseInt(b.dataset.i)];
    if(store.active !== HIST.deckName){ mxClose(); return; }      // deck aktif sudah berganti
    if(act === 'save'){
      const label = prompt(t('histLabelPrompt'), '');
      if(label === null) return;
      b.disabled = true;
      await window.MHRCloudSync.flush();
      const { data, error } = await window.MHRDecks.saveVersion({ deckId: HIST.deckId, name: store.active,
        deckCode: deckCodeOf(store.active, state.deck), label: label.trim() || t('histLabelDefault') });
      if(error || !data){ b.disabled = false; alert(t(error && error.missing ? 'histMissing' : 'histErr')); return; }
      HIST.rows.unshift({...data, deck:{...state.deck}});
      renderHistory();
    } else if(act === 'cmp' && r){
      CMP.ext = null;
      openCompare(r.deck, `${t('histVersionOf')} ${waktuLengkap(r.created_at)}${r.label?` · ${r.label}`:''}`);
    } else if(act === 'restore' && r){
      if(!confirm(t('histRestoreConfirm').replace('{when}', waktuLengkap(r.created_at)))) return;
      b.disabled = true;
      /* simpan dulu isi sekarang sebagai versi "Before restore" supaya bisa dibatalkan */
      if(deckCount()){
        await window.MHRCloudSync.flush();
        const { error } = await window.MHRDecks.saveVersion({ deckId: HIST.deckId, name: store.active,
          deckCode: deckCodeOf(store.active, state.deck), label: t('histBeforeRestore') });
        if(error && !confirm(t('histRestoreNoBackup'))){ b.disabled = false; return; }
      }
      state.deck = {...r.deck};
      store.decks[store.active] = state.deck;
      mxClose(); renderAll();
      const n = $('#saveNote'); if(n){ n.textContent = t('histRestored'); clearTimeout(saveTmr); saveTmr = setTimeout(()=>n.textContent='', 2400); }
    } else if(act === 'del' && r){
      if(!confirm(t('histDeleteConfirm'))) return;
      const { error } = await window.MHRDecks.removeVersion(r.id);
      if(error){ alert(t('histErr')); return; }
      HIST.rows = HIST.rows.filter(x=>x !== r);
      renderHistory();
    }
  });
}
$('#btnHistory').addEventListener('click', openHistory);

/* --- PWA: daftarkan service worker (lihat sw.js) ---
   Dibungkus try/catch dan dicek dulu dukungannya — kalau gagal (mis. dibuka
   dari file:// lokal, atau browser lama), situs tetap jalan normal seperti
   biasa, cuma tanpa mode offline. sw.js sendiri pakai strategi network-first
   untuk index.html/data.js/cards.js supaya update selalu kepakai duluan saat
   online — bukan cache-first, jadi tidak mengulang masalah "cache lama nyangkut"
   yang pernah terjadi sebelum ada README versi. */
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js').catch(err=>{
      console.error('[MHR Deck Lab] service worker gagal didaftarkan:', err);
    });
  });
}
