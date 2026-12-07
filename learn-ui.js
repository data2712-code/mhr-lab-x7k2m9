/* ===================================================================
   MHR DECK LAB — learn-ui.js (v8.17) · K1 "Start Here: How to Play Marvel Hero Rush"
   ===================================================================
   Halaman belajar bertahap untuk pemain TCG lain DAN orang yang belum pernah main TCG.
   Tanpa akun: bisa dibaca pengunjung yang belum login. Progres hanya di localStorage
   ('mhr_learn_v1', perangkat ini saja).
   Rute:
     #learn          daftar tahap + progres
     #learn/<slug>   satu pelajaran: tujuan, isi, Key terms, Check yourself (pilihan ganda
                     + penjelasan), Previous/Next, kotak "Try it" ke Learn to Play Battle Sim
   Sumber isi: Comprehensive Rules (nomor pasal sama di CR 1.03 dan CR 1.05 kecuali yang
   ditandai NEW). Ditulis ulang dengan kata-kata sendiri, bukan salinan rulebook. Teks kartu
   contoh diambil LANGSUNG dari cards.js (nm_en / e_en resmi), tidak diterjemahkan sendiri.
   Halaman ini TIDAK menggantikan Site Guide (#panduan, GUIDE), Learn to Play Battle Sim
   (#sim/learn) maupun tab Rules Battle Sim; ia pintu masuk yang menaut ke keduanya.
   v8.05: pelajaran 6–7 terisi; diagram SVG inline (papan, jarak, fase, alur serangan, hasil),
   kartu beranotasi (SD05-003) di pelajaran 1, dan "Walk through one turn" (langkah Next/Back,
   tanpa mesin permainan) di akhir pelajaran 5. Interaksi papan sungguhan tetap di Battle Sim
   (#sim/learn, app/sim-learn.js di repo mhr-simulator); halaman ini hanya menaut ke sana.
   v8.08 (penutup K1): #learn/glossary[/<id>] (kata kunci bab 305 + semua Key terms, pencarian,
   tautan balik ke pelajaran & ke #sim/rules/<id>), #learn/quiz (10 soal acak dari bank Check
   yourself, skor hanya di localStorage), #learn/next-steps (Deck Builder, Tournament Decks, Battle
   Sim Learn to Play → bot, placeholder K2/K7). Cek otomatis: node tools/check_learn.js.
   v8.16 (K2): #learn/starter-decks "Which Starter Deck should you buy?" (EXTRA + starterHTML, data SD);
   tombol beli lewat MHRBuyUS.render('k2-starter', kode set) — tidak tampil selama saklar buy-us.js mati.
   v8.17: bundle 2 pemain K2 = SD03 + SD04 (keputusan Data); deck pertama SD03, lalu SD01; #learn/starter-decks/duo.
   Flag soon:true masih didukung untuk pelajaran baru yang belum ditulis.
   Halaman statis learn/<slug>.html (untuk Google & preview link) dibuat oleh
   tools/generate_learn_pages.js dari data LESSONS di berkas ini — WAJIB dijalankan ulang
   setiap isi/judul pelajaran berubah.
   Dipanggil dari setPage('learn') di index.html. Global dari blok inline (DB, artThumb,
   artFile, imgFallback, setPage, state) dicek dengan typeof sebelum dipakai.
   =================================================================== */
(function(){
  const E = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $q = s => (typeof document !== 'undefined') ? document.querySelector(s) : null;
  const ref = s => `<span class="pd-ref">${s}</span>`;
  const NEWNOTE = 'CR 1.05 is released in China; CR 1.03 is still the reference for Indonesian events.';
  const isNew = (tag, txt) => `<div class="ln-new"><span class="ln-new-tag">${tag}</span><div>${txt}<small>${NEWNOTE}</small></div></div>`;
  const SIM = '#sim/learn';

  /* ---------- kartu contoh: data & gambar dari cards.js (teks resmi Inggris) ---------- */
  function cardBox(no, caption){
    if(typeof DB === 'undefined') return '';
    const c = DB.find(d=>d.no===no); if(!c) return '';
    const r = c.ra[0];
    const img = (typeof artThumb === 'function') ? artThumb(no, r) : '';
    const full = (typeof artFile === 'function') ? artFile(no, r) : img;
    const COLN = {Merah:'Red',Kuning:'Yellow',Biru:'Blue',Hijau:'Green',Orange:'Orange',Purple:'Purple',Ungu:'Purple',Oranye:'Orange'};
    return `<figure class="ln-card">
      <a href="${E(full)}" target="_blank" rel="noopener"><img src="${E(img)}" alt="${E(no+' '+(c.nm_en||c.nm))}" loading="lazy"${typeof imgFallback==='function'?` onerror="imgFallback(this,'${E(no)}')"`:''}></a>
      <figcaption><b>${E(c.nm_en||c.nm)}</b>
        <span>${E(no)} · ${E(COLN[c.c]||c.c)} · Lv${c.l} · R-${c.r} · Attack Power ${c.p}</span>
        <span>Trait: <i>${E(c.f)}</i></span>
        <q>${E(c.e_en||'')}</q>
        ${caption?`<em>${caption}</em>`:''}</figcaption>
    </figure>`;
  }

  const flow = (arr, on) => `<div class="ln-flow">${arr.map((x,i)=>`<span${on===i?' class="on"':''}><b>${i+1}</b>${x}</span>`).join('')}</div>`;
  const tip = (t, h) => `<div class="pd-box ln-tip"><b>${t}</b> ${h}</div>`;
  const oops = h => `<div class="pd-box warn ln-oops"><b>Common mistake:</b> ${h}</div>`;

  /* ======================= v8.05 — DIAGRAM SVG =======================
     SVG inline tanpa pustaka. Warna lewat kelas .lnv-* di index.html (memakai variabel CSS
     situs; atribut presentasi SVG tidak bisa memakai var()). Tiap diagram: <title> + <desc>
     (teks alternatif) dan satu kalimat <figcaption>. Id unik per render (FIG). Di Node
     (generator halaman statis learn/*.html) SVG tidak dibuat: hanya teks <desc> + figcaption. */
  let FIG = 0;
  function fig(vb, title, desc, inner, cap, cls){
    if(typeof document === 'undefined') return `<figure class="ln-fig"><p>${E(desc)}</p>${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
    const k = 'lnv' + (++FIG);
    return `<figure class="ln-fig${cls?' '+cls:''}"><svg viewBox="${vb}" role="img" aria-labelledby="${k}t ${k}d" focusable="false"><title id="${k}t">${E(title)}</title><desc id="${k}d">${E(desc)}</desc>
      <defs><marker id="${k}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="lnv-ah"/></marker></defs>
      ${inner(`url(#${k}a)`)}</svg>${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
  }
  /* teks; lines = string atau array baris (tspan) */
  function T(x, y, lines, cls, anchor, lh){
    const a = Array.isArray(lines) ? lines : [lines];
    return `<text x="${x}" y="${y}" class="${cls||'lnv-t'}" text-anchor="${anchor||'middle'}">${a.map((l,i)=>`<tspan x="${x}" dy="${i?(lh||14):0}">${E(l)}</tspan>`).join('')}</text>`;
  }
  const R = (x,y,w,h,cls,rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx==null?7:rx}" class="${cls}"/>`;

  /* v8.09 — pelajaran 2: satu sisi meja seperti playmat (permintaan pemilik, contoh gambar playmat): kiri TIMELINE +
     RUSH DECK, tengah BATTLE berbentuk belah ketupat (FRONT 1, WING 2, WING 2, BACK 3 = urutan serang),
     bawah BASE 6 slot, kanan VOID / RETREAT / DECK. FIELD (BATTLE + BASE) diberi garis putus-putus. Digambar sendiri
     (bukan salinan art playmat). Di layar sempit SVG bisa digeser ke samping (.ln-mat, CSS di index.html). */
  function svgMat(cap){   /* v8.15 — cap opsional: keterangan pengganti (dipakai Site Guide lewat MHRLearn.mat) */
    /* kotak area: judul & keterangan boleh array (beberapa baris), ditulis dari bawah ke atas */
    const box = (x, y, w, h, title, sub) => {
      const ti = [].concat(title), su = [].concat(sub || []);
      const ySub = y + h - 14 - (su.length - 1) * 15, yTi = ySub - (su.length ? 22 : 0) - (ti.length - 1) * 22;
      return R(x, y, w, h, 'lnm-box', 10) + T(x + 14, yTi, ti, 'lnm-ti', 'start', 22) + (su.length ? T(x + 14, ySub, su, 'lnm-sub', 'start', 15) : '');
    };
    /* Revisi: tanpa daftar fase (sudah ada di pelajaran lain) dan tanpa keterangan posisi di slot BATTLE.
       Tiga lapis area: FIELD (emas, putus-putus) membungkus panel BATTLE (merah) dan panel BASE (biru). */
    const slot = (x, y, name, num) => R(x, y, 92, 112, 'lnm-bt', 8)
      + T(x + 70, y + 56, String(num), 'lnm-num') + T(x + 10, y + 98, name, 'lnm-ti', 'start');
    const inner = () => [
      R(2, 2, 916, 466, 'lnm-bg', 16),
      /* lapis 1: FIELD = BATTLE + BASE */
      R(190, 10, 550, 450, 'lnm-field', 14),
      T(206, 32, 'FIELD', 'lnm-fl', 'start'), T(272, 32, '= BATTLE + BASE', 'lnm-sub', 'start'),
      /* kiri */
      box(12, 12, 166, 280, 'TIMELINE', ['Your scored Rush Points.', '9 here = you win.']),
      box(12, 304, 166, 154, ['RUSH POINT', 'DECK'], ['9 Rush Points,', 'face-down.']),
      /* lapis 2a: BATTLE */
      R(204, 44, 522, 252, 'lnm-battle', 10),
      T(218, 68, 'BATTLE', 'lnm-flb', 'start'), T(218, 86, '1 Character per spot', 'lnm-sub', 'start'), T(218, 102, 'Only these can attack', 'lnm-sub', 'start'),
      slot(419, 54, 'FRONT', 1),
      slot(309, 114, 'WING', 2),
      slot(529, 114, 'WING', 2),
      slot(419, 176, 'BACK', 3),
      /* lapis 2b: BASE */
      R(204, 308, 522, 140, 'lnm-base', 10),
      T(218, 332, 'BASE', 'lnm-fls', 'start'), T(272, 332, "Up to 6 Characters or face-down cards. Can't attack or be attacked.", 'lnm-sub', 'start'),
      [0,1,2,3,4,5].map(i => R(219 + i * 84, 344, 72, 92, 'lnm-bs', 6)).join(''),
      /* kanan */
      box(752, 12, 156, 124, 'VOID', ['Pruned cards.', 'Face-up, public.']),
      box(752, 148, 156, 146, 'RETREAT', ['Retreated and', 'discarded cards.', 'Face-up, public.']),
      box(752, 306, 156, 152, 'DECK', ['50 Characters,', 'face-down.', '0 cards = you lose.'])
    ].join('');
    return fig('0 0 920 470', 'Your side of the table, laid out like a playmat',
      'Left: TIMELINE, where scored Rush Points go (9 wins), and below it the RUSH POINT DECK with 9 face-down Rush Points. In the middle, the FIELD, drawn as a dashed outline around two panels: BATTLE: FRONT at the top, a WING on each side, BACK behind the FRONT; the numbers 1, 2, 2, 3 are the attack order. Below it, the BASE panel with 6 card spaces. Right: VOID for Pruned cards, RETREAT for Retreated and discarded cards, and your DECK.',
      inner,
      cap || 'Your side of the table. The gold dashed line is your <b>FIELD</b>: the red <b>BATTLE</b> panel plus the blue <b>BASE</b> panel. Everything else sits around it. The big numbers are the attack order: FRONT first, then the WINGs, then the BACK (Lesson 5). Your opponent has the same layout, with their FRONT facing yours. <span class="ln-mat-hint">Swipe sideways to see the whole board.</span>',
      'ln-mat');
  }

  function svgRange(){
    const rows = ['Opp. BACK','Opp. WING','Opp. FRONT','Your FRONT','Your WING','Your BACK'];
    const y = i => 8 + i*44, cy = i => y(i)+17;
    const inner = m => {
      let s = '';
      rows.forEach((r,i)=>{ s += R(120, y(i), 120, 34, 'lnv-sl '+(i<3?'lnv-opb':'lnv-meb')+(/FRONT/.test(r)?' lnv-fr':'')); s += T(180, y(i)+22, r, 'lnv-n'); });
      for(let i=0;i<5;i++) s += T(256, cy(i)+26, '1', 'lnv-d', 'start');
      /* kurung jarak: FRONT–FRONT 1, WING–WING 3, BACK–BACK 5 */
      [[2,3,104,'1',144],[1,4,80,'3',102],[0,5,56,'5',60]].forEach(([a,b,x,t,ly])=>{
        s += `<path d="M118 ${cy(a)} H${x} V${cy(b)} H118" class="lnv-br" marker-end="${m}" marker-start="${m}"/>`;
        s += `<circle cx="${x}" cy="${ly}" r="11" class="lnv-dc"/>` + T(x, ly+4, t, 'lnv-dn');
      });
      s += T(4, 140, ['FRONT to','FRONT'], 'lnv-k', 'start', 12) + T(4, 98, ['WING to','WING'], 'lnv-k', 'start', 12) + T(4, 56, ['BACK to','BACK'], 'lnv-k', 'start', 12);
      return s;
    };
    return fig('0 0 300 272', 'Attack range: counting distance', 'Six spots in a column, from the opponent\'s BACK at the top to your BACK at the bottom. Each step between neighbouring spots counts as 1. FRONT to the opposing FRONT is 1, WING to the opposing WING is 3, BACK to the opposing BACK is 5.', inner,
      'Each step is 1, so a Character can attack any target whose distance is no more than its R.');
  }

  function svgTurn(){
    const P = [
      ['Start of Turn','"At the start of the turn" effects happen'],
      ['Draw Phase','Draw 2 cards'],
      ['Action Phase','Base Deployment, up to 3 CALLs, moves, ACTI'],
      ['Battle Phase','Attack in order: FRONT, WINGs, BACK'],
      ['Counter Phase','Opponent first, then you: COUNTER CALL or pass'],
      ['End Phase','"This turn" effects end; discard down to 9']
    ];
    const inner = m => {
      let s = '';
      P.forEach(([h,t],i)=>{
        const y = 6 + i*54, act = i===2 || i===3;
        s += R(10, y, 320, 44, 'lnv-sl'+(act?' lnv-hl':''), 9);
        s += `<circle cx="32" cy="${y+22}" r="13" class="${act?'lnv-dcA':'lnv-dc'}"/>` + T(32, y+27, String(i+1), act?'lnv-dnA':'lnv-dn');
        s += T(54, y+19, h, 'lnv-n lnv-l', 'start') + T(54, y+35, t, 'lnv-m', 'start');
      });
      s += `<line x1="170" y1="330" x2="170" y2="352" class="lnv-ar" marker-end="${m}"/>` + T(170, 370, 'Then your opponent\'s turn starts at phase 1', 'lnv-m');
      return s;
    };
    return fig('0 0 340 380', 'The six phases of a turn', 'A column of six boxes in order: Start of Turn, Draw Phase, Action Phase, Battle Phase, Counter Phase, End Phase, with what happens in each. The Action and Battle Phases are highlighted as the phases where you make most of your choices. After the End Phase the opponent\'s turn begins.', inner,
      'Every turn runs through the same six phases; you make most of your choices in the two highlighted ones.');
  }

  function svgAttack(){
    const inner = m => {
      let s = '';
      s += R(34, 8, 220, 52, 'lnv-sl', 9) + T(144, 29, '1 · Select Target Step', 'lnv-n lnv-l') + T(144, 47, 'a Character or Weakness within R', 'lnv-m');
      s += `<line x1="144" y1="60" x2="144" y2="84" class="lnv-ar" marker-end="${m}"/>`;
      s += R(34, 86, 220, 92, 'lnv-sl lnv-hl', 9) + T(144, 107, '2 · Counter Step', 'lnv-n lnv-l') + T(144, 125, ['Defender acts first, then you, in turn:','COUNTER CALL, COUNTER ACTI or pass.','Ends when both pass in a row, or at','once if the attacker\'s R becomes 0.'], 'lnv-m', null, 13);
      s += `<line x1="144" y1="178" x2="144" y2="202" class="lnv-ar" marker-end="${m}"/>`;
      s += R(34, 204, 220, 52, 'lnv-sl', 9) + T(144, 225, '3 · Confirmation Step', 'lnv-n lnv-l') + T(144, 243, 'compare Attack Power, or score', 'lnv-m');
      /* kembali memilih target */
      s += `<path d="M254 125 H296 V34 H258" class="lnv-ar" marker-end="${m}"/>`;
      s += `<text x="312" y="84" class="lnv-m" text-anchor="middle" transform="rotate(90 312 84)">target no longer legal: retarget</text>`;
      /* NEW 1.05: pertempuran berakhir */
      s += `<path d="M34 34 H16 V292 H30" class="lnv-ar lnv-dash"/><path d="M34 125 H16" class="lnv-ar lnv-dash"/><line x1="16" y1="292" x2="32" y2="292" class="lnv-ar lnv-dash" marker-end="${m}"/>`;
      s += R(34, 270, 292, 46, 'lnv-new', 9) + T(46, 288, 'NEW in CR 1.05', 'lnv-newk', 'start') + T(46, 306, 'Attacker left BATTLE or is no longer a Character: battle ends', 'lnv-m', 'start');
      return s;
    };
    return fig('0 0 340 324', 'The flow of one attack', 'Three boxes from top to bottom: Select Target Step, Counter Step, Confirmation Step. The Counter Step ends when both players pass in a row, or at once if the attacker\'s R becomes 0. An arrow loops from the Counter Step back to Select Target, labelled: target no longer legal, retarget. A dashed line from the first two steps leads to a purple box marked NEW in CR 1.05: if the attacker has left BATTLE or is no longer a Character, the battle ends.', inner,
      'Every attack goes through these three steps, and the Counter Step can send it back to choosing a target.');
  }

  function svgResults(){
    const rows = [
      ['lnv-g','Higher Attack Power','attacker wins',['The defending Character is','Retreated. Yours stays.'],null],
      ['lnv-r','Lower Attack Power','attacker loses',['Your attacking Character','is Retreated.'],null],
      ['lnv-o','Equal Attack Power','BOTH LOSE',['Both Characters are Retreated.'],['QUICK ATTACK: not Retreated by BOTH LOSE','in your own turn (NEW 1.04).']],
      ['lnv-y','Target is a Weakness','empty spot',['Place 1 Rush Point into','your Timeline.'],['ONSLAUGHT: 1 more, also on an ASSAULT win (NEW 1.04).','ASSAULT: a won fight also counts as a Weakness hit.']]
    ];
    const inner = () => {
      let s = '', y = 6;
      rows.forEach(([c,h,sub,res,note])=>{
        const hgt = 56 + (note ? note.length*13 + 6 : 0);
        s += R(8, y, 324, hgt, 'lnv-sl', 9) + `<rect x="8" y="${y}" width="6" height="${hgt}" rx="3" class="${c}"/>`;
        s += T(22, y+22, h, 'lnv-n lnv-l', 'start') + T(22, y+38, sub, 'lnv-m', 'start');
        s += T(160, y+22, res, 'lnv-t', 'start', 14);
        if(note) s += T(22, y+64, note, 'lnv-new2', 'start', 13);
        y += hgt + 8;
      });
      return s;
    };
    return fig('0 0 340 328', 'Attack results', 'Four rows. Higher Attack Power: the defending Character is Retreated. Lower Attack Power: your attacking Character is Retreated. Equal: BOTH LOSE, both are Retreated, except a QUICK ATTACK Character in your own turn. Weakness: place 1 Rush Point into your Timeline; with ASSAULT a won fight counts as hitting a Weakness; ONSLAUGHT adds 1 more Rush Point, also for a fight won with ASSAULT.', inner,
      'The Confirmation Step has only four possible results, and three keywords change them.');
  }

  /* --- kartu beranotasi: satu kartu rilis (SD05-003), label diambil dari cards.js --- */
  function annoCard(no){
    if(typeof DB === 'undefined') return '';
    const c = DB.find(d=>d.no===no); if(!c) return '';
    /* selalu cetakan Inggris (images/en/): label dan posisi pin mengikuti teks kartu resmi Inggris */
    const img = 'images/en/' + no + '.jpg';
    const COLN = {Merah:'Red',Kuning:'Yellow',Biru:'Blue',Hijau:'Green',Orange:'Orange',Purple:'Purple'};
    /* [titik bagian kartu, posisi pin, label, isi, pasal] — koordinat pada gambar 500x698.
       Pin di margin kiri (x -24), kanan (x 524) dan bawah (y 722) supaya tidak menutupi kartu. */
    const P = [
      [[22,40],[-24,40],'Level (Lv)', `Lv${c.l}`, '201.6'],
      [[40,84],[-24,84],'Colour', COLN[c.c]||c.c, '201.5'],
      [[446,26],[524,26],'Card number and rarity', `${c.no} · ${c.ra[0]}`, '201.13–14'],
      [[312,414],[524,414],'Name', c.nm_en||c.nm, '201.7'],
      [[40,491],[-24,491],'Season', 'S1', '201.8'],
      [[482,491],[524,491],'Trait', c.f, '201.9'],
      [[20,525],[-24,525],'Abilities', 'UNIQUE, QUICK ATTACK', '201.10.g'],
      [[20,563],[-24,563],'Effect type and location', 'TRIG【FIELD/ONCE PER TURN】', '201.10.d'],
      [[478,600],[524,600],'Effect text', 'what happens', '201.10'],
      [[365,664],[365,722],'Range (R)', `R-${c.r}`, '201.11'],
      [[440,664],[440,722],'Attack Power', String(c.p), '201.12']
    ];
    const pins = P.map(([f,p],i)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${f[0]}" y2="${f[1]}" class="lnv-pl"/><circle cx="${f[0]}" cy="${f[1]}" r="4" class="lnv-pd"/><circle cx="${p[0]}" cy="${p[1]}" r="15" class="lnv-pin"/>${T(p[0], p[1]+6, String(i+1), 'lnv-pn')}`).join('');
    const desc = `Card ${c.no}, ${c.nm_en}, with ${P.length} numbered labels: ` + P.map((x,i)=>`${i+1} ${x[2]}`).join(', ') + '.';
    const svg = `<svg viewBox="-44 0 588 744" role="img" aria-labelledby="lnanT lnanD" focusable="false"><title id="lnanT">${E('Parts of a card: '+(c.nm_en||c.nm))}</title><desc id="lnanD">${E(desc)}</desc>
      <image href="${E(img)}" x="0" y="0" width="500" height="698" preserveAspectRatio="xMidYMid meet"/>${pins}</svg>`;
    return `<figure class="ln-anno">${svg}<figcaption><ol>${P.map(x=>`<li><b>${E(x[2])}</b> <span>${E(x[3])}</span> ${ref(x[4])}</li>`).join('')}</ol>
      <em>${E(c.nm_en)} (${E(c.no)}): every number and label on a Character.</em></figcaption></figure>`;
  }

  /* --- "Walk through one turn": langkah Next/Back + narasi, tanpa mesin permainan --- */
  /* v8.11: tiap kartu membawa nomor kartunya (no) → gambar asli di papan playmat (walkBoard) */
  const C_ = (n,p,nw,no) => ({n,p,nw,no});
  const HULK = C_('Hulk',4500,0,'SD01-013'), IRON = C_('Iron Man',6000,1,'SD01-012'), THOR = C_('Thor',2500,1,'SD02-012'), VIS = C_('Vision',2500,1,'SD02-013');
  const CAP = C_('Cap. America',5500,0,'SD03-012'), OVIS = C_('Vision',2500,0,'SD02-013'), GUARD = C_('Guardian Hulk',3000,1,'SD02-004');

  /* v8.11 — papan Walk through dengan format playmat pelajaran 2 (permintaan pemilik): dua sisi meja, sisi lawan
     diputar 180° (FRONT lawan berhadapan dengan FRONT Anda, TIMELINE lawan di kanan). Tiap sisi: TIMELINE (jumlah
     Rush Point) + RUSH POINT DECK di kiri, FIELD emas = panel BATTLE merah (belah ketupat, gambar kartu asli) + panel
     BASE biru (kartu tertutup), VOID / RETREAT / DECK / HAND di kanan. st (format lama boardSVG(), kini dihapus):
     { me:{FRONT,W1,W2,BACK,base,rp,hand}, op:{…}, hl:[…], arrow:[a,b], wk } */
  function walkBoard(st, title, desc){
    st = st || {}; const hl = st.hl || [];
    const W = 920, SH = 340, GAP = 26, Y0 = { op:0, me:SH + GAP };
    const CW = 80, CH = 112;
    /* posisi lokal (orientasi "Anda": BATTLE di atas menghadap tengah); sisi lawan dicerminkan dua sumbu */
    const LOC = { FRONT:[420,14], W1:[322,74], W2:[518,74], BACK:[420,134] };
    const box = (s, x, y, w, h) => s === 'me' ? [x, Y0.me + y, w, h] : [W - x - w, Y0.op + (SH - y - h), w, h];
    const img = no => (typeof artThumb === 'function') ? artThumb(no) : 'images/en/t/' + no + '.jpg';
    const ctr = key => { const [s,a] = key.split('.'), b = box(s, LOC[a][0], LOC[a][1], CW, CH); return [b[0] + CW/2, b[1] + CH/2]; };
    const area = (s, x, y, w, h, ti, val, sub, on) => {
      const [X, Y] = box(s, x, y, w, h);
      return R(X, Y, w, h, 'lnm-box' + (on ? ' lnw-hlbox' : ''), 9) + [].concat(ti).map((t, i) => T(X + 10, Y + 20 + i * 17, t, 'lnw-ti', 'start')).join('')
        + (val != null ? T(X + 10, Y + h - (sub ? 24 : 12), String(val), 'lnw-big', 'start') : '')
        + (sub ? T(X + 10, Y + h - 10, sub, 'lnm-sub', 'start') : '');
    };
    const side = s => {
      const d = st[s] || {}, out = [], rp = d.rp || 0;
      let [X, Y] = box(s, 2, 0, 916, SH); out.push(R(X, Y, 916, SH, 'lnm-bg', 14));
      /* kiri (Anda) / kanan (lawan): TIMELINE + RUSH POINT DECK */
      out.push(area(s, 12, 8, 138, 212, 'TIMELINE', d.rp, 'Rush Points', hl.includes(s + '.rp')));
      out.push(area(s, 12, 228, 138, 104, ['RUSH POINT', 'DECK'], 9 - rp, 'left'));
      /* kanan (Anda) / kiri (lawan): VOID, RETREAT, DECK, HAND */
      out.push(area(s, 770, 8, 138, 64, 'VOID'), area(s, 770, 80, 138, 64, 'RETREAT'), area(s, 770, 152, 138, 64, 'DECK'));
      out.push(area(s, 770, 228, 138, 104, 'HAND', d.hand, 'not on the table', hl.includes(s + '.hand')));
      /* FIELD = BATTLE + BASE */
      [X, Y] = box(s, 160, 2, 600, 334); out.push(R(X, Y, 600, 334, 'lnm-field', 12));
      [X, Y] = box(s, 172, 8, 576, 248); out.push(R(X, Y, 576, 248, 'lnm-battle', 9) + T(X + 14, Y + 24, 'BATTLE', 'lnm-flb', 'start') + T(X + 14, Y + 42, s === 'me' ? 'YOU' : 'OPPONENT', 'lnw-who', 'start'));
      ['FRONT','W1','W2','BACK'].forEach(a => {
        const [x, y] = box(s, LOC[a][0], LOC[a][1], CW, CH), c = d[a], on = hl.includes(s + '.' + a);
        if(c){
          out.push(`<image href="${E(img(c.no))}" x="${x}" y="${y}" width="${CW}" height="${CH}" preserveAspectRatio="xMidYMid slice"/>`);
          out.push(R(x, y + CH - 30, CW, 30, 'lnw-band', 0) + T(x + CW/2, y + CH - 17, c.n, 'lnw-nm') + T(x + CW/2, y + CH - 5, String(c.p), 'lnw-pw'));
          out.push(R(x, y, CW, CH, 'lnw-card' + (c.nw ? ' lnw-nw' : '') + (on ? ' lnw-hl' : ''), 5));
        } else {
          out.push(R(x, y, CW, CH, 'lnw-slot' + (on ? ' lnw-hl' : ''), 5) + T(x + CW/2, y + 50, a === 'FRONT' || a === 'BACK' ? a : 'WING', 'lnw-lb'));
          if(st.wk) out.push(T(x + CW/2, y + 68, 'Weakness', 'lnw-wk'));
        }
      });
      [X, Y] = box(s, 172, 264, 576, 66); out.push(R(X, Y, 576, 66, 'lnm-base' + (hl.includes(s + '.BASE') ? ' lnw-hlbox' : ''), 9) + T(X + 14, Y + 40, 'BASE', 'lnm-fls', 'start'));
      const base = d.base || [];
      for(let i = 0; i < 6; i++){
        const [x, y] = box(s, 262 + i * 56, 269, 42, 56), b = base[i];
        out.push(R(x, y, 42, 56, b === 'fd' ? 'lnw-fd' : 'lnm-bs', 5));
        if(b === 'fd') out.push(T(x + 21, y + 32, '?', 'lnw-fdq'));
      }
      return out.join('');
    };
    const inner = m => {
      let s = side('op') + side('me');
      s += T(W/2, SH + GAP/2 + 5, '▲ OPPONENT  ·  their FRONT faces your FRONT  ·  YOU ▼', 'lnw-mid');
      if(st.arrow){ const [a, b] = st.arrow.map(ctr); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="lnv-atk lnw-atk" marker-end="${m}"/>`; }
      return s;
    };
    return fig(`0 0 ${W} ${SH * 2 + GAP}`, title, desc, inner, '', 'ln-mat ln-wmat');
  }
  const fd = n => Array(n).fill('fd');
  const WALK = (()=>{
    const op0 = { FRONT:CAP, W1:OVIS, base:fd(2), rp:4, hand:4 };
    const S = (me, op, more) => Object.assign({ wk:true, me, op }, more||{});
    return [
      { ph:'Before you start', t:'The situation',
        n:`It is turn 5 and <b>your turn</b>. You both have 4 Rush Points. You have 「Hero File」Hulk (4500) in FRONT and 3 face-down cards in BASE. In your HAND: 「Hero File」Iron Man, 「Hero File」Vision and 3 other cards. Your opponent has 「Hero File」Captain America (5500) in FRONT and 「Hero File」Vision (2500) in a WING.`,
        b:S({ FRONT:HULK, base:fd(3), rp:4, hand:5 }, op0) },
      { ph:'1–2 · Start of Turn, Draw Phase', t:'Draw 2',
        n:`Nothing happens at the start of the turn here, so you go straight to drawing <b>2 cards</b>: 「Hero File」Thor and a second 「Hero File」Vision. HAND: 7.`,
        b:S({ FRONT:HULK, base:fd(3), rp:4, hand:7 }, op0, { hl:['me.hand'] }) },
      { ph:'3 · Action Phase', t:'The quiet phase', tricky:1,
        n:`Now nothing happens until <b>you</b> act. You may do Base Deployment, CALL up to 3 times, move and use ACTI effects, <b>in any order you like</b>, and the phase only ends when you say so. Make a plan first: Hulk (4500) would lose to Captain America (5500), so you want something bigger in FRONT.`,
        b:S({ FRONT:HULK, base:fd(3), rp:4, hand:7 }, op0, { hl:['me.FRONT','op.FRONT'] }) },
      { ph:'3 · Action Phase', t:'Base Deployment',
        n:`Set the extra 「Hero File」Vision <b>face-down</b> in your BASE, then draw 1 card. Once per turn, and it gives you a card back. BASE now has 4 face-down cards; HAND is still 7.`,
        b:S({ FRONT:HULK, base:fd(4), rp:4, hand:7 }, op0, { hl:['me.BASE'] }) },
      { ph:'3 · Action Phase', t:'CALL a Lv6 with a cost (CALL 1 of 3)',
        n:`「Hero File」Iron Man is <b>Lv6</b>, so you must Retreat cards from your FIELD whose Lv adds up to exactly 6: Hulk from FRONT (Lv3) plus 3 face-down cards (Lv1 each). Hulk's spot is now free, so Iron Man goes straight into <b>FRONT</b> ${ref('301.19.b · 301.43')}.`,
        b:S({ FRONT:IRON, base:fd(1), rp:4, hand:6 }, op0, { hl:['me.FRONT','me.BASE'] }) },
      { ph:'3 · Action Phase', t:'Two more CALLs (2 and 3 of 3)',
        n:`CALL 「Hero File」Thor (Lv3, free) into a WING and 「Hero File」Vision (Lv2, free) into BACK. That is 3 CALLs: the limit. Characters CALLed into BATTLE can attack this turn; they just can't do a BATTLE-BASE MOVE yet. Now <b>end the Action Phase</b> (in Battle Sim: "⚔ Start Battle").`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:4, hand:4 }, op0, { hl:['me.W1','me.BACK'] }) },
      { ph:'4 · Battle Phase', t:'FRONT attacks first',
        n:`You skip the optional rearrange. Attacks go FRONT, then WINGs, then BACK. 「Hero File」Iron Man (R2) chooses Captain America in the opposing FRONT: distance 1.`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:4, hand:4 }, op0, { hl:['me.FRONT','op.FRONT'], arrow:['me.FRONT','op.FRONT'] }) },
      { ph:'4 · Counter Step', t:'Who acts first?', tricky:1,
        n:`Before the fight, the <b>defender</b> gets the first chance to respond, then you, back and forth. Your opponent passes; you pass. Two passes in a row end the Counter Step. Confirmation: 6000 beats 5500, so Captain America is <b>Retreated</b>.`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:4, hand:4 }, { W1:OVIS, base:fd(2), rp:4, hand:4 }, { hl:['op.FRONT'] }) },
      { ph:'4 · Battle Phase', t:'WING attacks a Weakness',
        n:`「Hero File」Thor (WING, R4) chooses the <b>empty</b> opposing WING: distance 3, a Weakness. If this goes through, you score.`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:4, hand:4 }, { W1:OVIS, base:fd(2), rp:4, hand:4 }, { hl:['me.W1','op.W2'], arrow:['me.W1','op.W2'] }) },
      { ph:'4 · Counter Step', t:'The COUNTER CALL', tricky:1,
        n:`Your opponent acts first and <b>COUNTER CALLs</b> 「Tough Guardian」Hulk from their HAND into that empty WING. That uses their one COUNTER CALL for this whole Battle Phase. The spot Thor chose is no longer a Weakness, so the target is no longer legal ${ref('303.2.a.4.3.2.2')}.`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:4, hand:4 }, { W1:OVIS, W2:GUARD, base:fd(2), rp:4, hand:3 }, { hl:['op.W2'] }) },
      { ph:'4 · Select Target again', t:'Choose a new target',
        n:`Back to choosing a target. Attacking their Vision (2500) would be a tie, BOTH LOSE. The 「Tough Guardian」Hulk that just arrived is a legal target too, but at 3000 it would beat Thor. The opposing FRONT, though, is <b>empty</b> since Captain America left: distance 2, within R4. Thor chooses the FRONT.`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:4, hand:4 }, { W1:OVIS, W2:GUARD, base:fd(2), rp:4, hand:3 }, { hl:['op.FRONT'], arrow:['me.W1','op.FRONT'] }) },
      { ph:'4 · Counter Step', t:'A new Counter Step',
        n:`The new target gets a new Counter Step, defender first again. Your opponent can't COUNTER CALL a second time in this Battle Phase. Both pass. Weakness hit: <b>Rush Point 5</b> goes to your Timeline.`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:5, hand:4 }, { W1:OVIS, W2:GUARD, base:fd(2), rp:4, hand:3 }, { hl:['me.rp'] }) },
      { ph:'4 · Battle Phase', t:'BACK attacks last',
        n:`「Hero File」Vision (BACK, R3) reaches the opposing FRONT: distance 3. It is still empty, so it is still a Weakness. Counter Step: both pass. <b>Rush Point 6.</b>`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:6, hand:4 }, { W1:OVIS, W2:GUARD, base:fd(2), rp:4, hand:3 }, { hl:['me.rp'], arrow:['me.BACK','op.FRONT'] }) },
      { ph:'5–6 · Counter Phase, End Phase', t:'Close the turn',
        n:`Counter Phase: your opponent first, then you. Each player gets a <b>separate</b> COUNTER CALL here, apart from the Battle Phase one. Both pass. End Phase: you have 4 cards in HAND, well under 9. Your turn is over: you went from 4 to 6 Rush Points, and your BATTLE line is full.`,
        b:S({ FRONT:IRON, W1:THOR, BACK:VIS, base:fd(1), rp:6, hand:4 }, { W1:OVIS, W2:GUARD, base:fd(2), rp:4, hand:3 }) }
    ];
  })();
  function walkHTML(){
    const N = WALK.length;
    /* halaman statis: narasi saja, tanpa papan */
    if(typeof document === 'undefined') return `<h3>Walk through one turn</h3><ol>${WALK.map(w=>`<li><b>${E(w.ph)}: ${E(w.t)}.</b> ${w.n}</li>`).join('')}</ol>`;
    return `<section class="ln-walk" data-lnwalk aria-roledescription="step-by-step example" aria-label="Walk through one turn">
      <h3>🚶 Walk through one turn</h3>
      <p class="ln-walk-i">A worked example with real cards. Use <b>Next</b> and <b>Back</b> (or the ← → keys). The <span class="ln-walk-tk">Tricky moment</span> steps are the ones new players most often get wrong. The board uses the playmat layout from <a href="#learn/the-board">Lesson 2</a>, with your opponent's side turned to face yours. A white dashed outline marks a Character that came onto the FIELD this turn; gold marks what changed in that step. <span class="ln-mat-hint">Swipe the board sideways to see all of it.</span></p>
      <div class="ln-walk-c"><button type="button" class="nw-btn" data-wgo="-1" disabled>← Back</button><span class="ln-walk-x">Step 1 of ${N}</span><button type="button" class="nw-btn ln-main" data-wgo="1">Next →</button></div>
      <p class="ln-sr" aria-live="polite"></p>
      <ol class="ln-walk-s">${WALK.map((w,i)=>`<li data-ws="${i}"${i?' hidden':''}>
        <div class="ln-walk-h"><span class="ln-kick">${E(w.ph)}</span><b>${w.tricky?'<span class="ln-walk-tk">Tricky moment</span> ':''}${E(w.t)}</b></div>
        <p class="ln-walk-n">${w.n}</p>
        ${walkBoard(w.b, 'Board at step '+(i+1)+': '+w.t, 'Board diagram for this step. '+w.n.replace(/<[^>]+>/g,''))}</li>`).join('')}</ol>
    </section>`;
  }
  function walkGo(box, d){
    const items = box.querySelectorAll('[data-ws]'), N = items.length;
    let i = +(box.dataset.wi || 0); i = Math.max(0, Math.min(N-1, i + d)); box.dataset.wi = i;
    items.forEach((li,j)=>{ li.hidden = j !== i; });
    const b = box.querySelector('[data-wgo="-1"]'), n = box.querySelector('[data-wgo="1"]');
    b.disabled = i === 0; n.disabled = i === N-1;
    n.textContent = i === N-1 ? 'Done ✓' : 'Next →';
    const x = box.querySelector('.ln-walk-x'); if(x) x.textContent = `Step ${i+1} of ${N}`;
    const sr = box.querySelector('.ln-sr'); if(sr) sr.textContent = `Step ${i+1} of ${N}. ${WALK[i].ph}: ${WALK[i].t}. ${WALK[i].n.replace(/<[^>]+>/g,'')}`;
    /* fokus: jangan sampai hilang saat tombol jadi disabled */
    if(document.activeElement && document.activeElement.disabled) (i===0 ? n : b).focus();
  }

  /* ======================= PELAJARAN =======================
     slug, n, title, short (meta description), goal, min (menit baca), body(),
     terms [[istilah, arti]], quiz [{q, o:[...], a, why}], sim {k: nomor pelajaran di
     Learn to Play, t: judul}, ref (pasal utama). soon:true = kerangka saja. */
  const LESSONS = [
  {
    slug:'what-is-mhr', n:0, title:'What is Marvel Hero Rush and how do you win?', min:3,
    short:'Marvel Hero Rush in 3 minutes: a 1-on-1 Marvel trading card game. Learn the three ways to win, starting with 9 Rush Points on your Timeline.',
    goal:'Know what you are trying to do in a game of Marvel Hero Rush.',
    ref:'103',
    body:()=>`
      <p><b>Marvel Hero Rush</b> (MHR) is a <b>trading card game</b> (TCG): a game where each player brings their own deck of cards and plays them against one other player. You collect cards, build a deck, and play 1-on-1.</p>
      <p>Every card in your deck is a <b>Character</b>, a Marvel hero or villain. You put Characters onto your side of the table, and they attack your opponent's side.</p>
      <h3>Three ways to win ${ref('103.1')}</h3>
      <div class="pd-box win">
        <b>1. You have 9 Rush Points in your Timeline.</b> ${ref('103.1.a')} This is how most games end.<br><br>
        <b>2. Your opponent's Deck has 0 cards.</b> ${ref('103.1.b')} So drawing too many cards can make you lose.<br><br>
        <b>3. A card effect says you win.</b> ${ref('103.1.c')}
      </div>
      <h3>Where do Rush Points come from?</h3>
      <p>Besides your deck, you bring <b>9 Rush Point cards</b>. They sit face-down in a separate pile. Each time one of your Characters successfully attacks an <b>empty</b> spot on your opponent's battle line, you move the top Rush Point card onto your <b>Timeline</b> ${ref('303.2.a.4.3.3.2.1')}. That empty spot is called a <b>Weakness</b>.</p>
      <p>So the game is a race: score 9 Rush Points before your opponent does, and keep your own battle line full so they can't score.</p>
      ${tip('Already play other card games?','There are no life points and no mana or energy cards. You win by scoring Rush Points. Big Characters are paid for by sending your own cards from the table to the discard pile (Lesson 4).')}
      ${tip('A game is short.','You draw 2 cards every turn and can put up to 3 Characters into play, so things move fast. Most games end with someone reaching 9 Rush Points.')}`,
    terms:[
      ['Trading card game (TCG)','A game where each player brings their own deck of collectible cards.'],
      ['Character','The only type of card in your 50-card Deck: a Marvel hero or villain.'],
      ['Rush Point','A separate card. You need 9 in your Timeline to win.'],
      ['Timeline','The area where your scored Rush Points go.'],
      ['Weakness','An empty spot in your opponent\'s battle line. Hitting it scores a Rush Point.']
    ],
    quiz:[
      {q:'How many Rush Points in your Timeline do you need to win?', o:['6','9','10'], a:1, why:'You win as soon as there are 9 Rush Points in your Timeline (103.1.a).'},
      {q:'Your opponent has 0 cards left in their Deck. What happens?', o:['They shuffle their RETREAT back in','Nothing until their next Draw Phase','You win the game'], a:2, why:'If the opposing player\'s Deck contains 0 cards, you win (103.1.b). In Battle Sim this is checked right away, even in the middle of drawing.'},
      {q:'How do you score a Rush Point?', o:['Defeat any opposing Character','Successfully attack an empty spot (a Weakness) in the opponent\'s battle line','Draw a Rush Point card'], a:1, why:'Only a successful attack on a Weakness moves a Rush Point to your Timeline (303.2.a.4.3.3.2.1). Defeating a Character does not score by itself.'}
    ],
    sim:{k:1, t:'The board and how to win'}
  },
  {
    slug:'deck-and-cards', n:1, title:'Your deck and how to read a card', min:5,
    short:'Marvel Hero Rush deck rules (50 Characters, up to 2 colours, up to 3 per name, 9 Rush Points) and how to read every part of a card.',
    goal:'Know what makes a legal deck and what every number on a card means.',
    ref:'101 · 201 · 202',
    body:()=>`
      <h3>Deck rules ${ref('101')}</h3>
      <div class="ln-rules">
        <div><b>50</b><span>Characters, exactly. No more, no less. ${ref('101.1.b')}</span></div>
        <div><b>2</b><span>colours at most. ${ref('101.1.c')}</span></div>
        <div><b>3</b><span>copies at most of the same Character name. ${ref('101.1.d')}</span></div>
        <div><b>9</b><span>Rush Points in a separate Rush Point Deck. Any Rush Points are fine. ${ref('101.2')}</span></div>
      </div>
      <p>The name means the <b>whole</b> name, including the title in brackets ${ref('201.7.b')}. 「Hero File」Hulk and 「Tough Guardian」Hulk are different names, so you may play 3 of each. The same name printed in another language, with another card number or another rarity, still counts as the same name ${ref('201.7.d–e')}.</p>
      ${tip('Let the site check it.','The <a href="#build">Deck Builder</a> on this site counts cards, colours and names for you and warns you before you share a deck.')}
      <h3>Reading a Character ${ref('201.3')}</h3>
      ${annoCard('SD05-003')}
      <div class="ln-cards">${cardBox('SD02-004','A card with an effect: the COUNTER ability (Lesson 5).')}${cardBox('SD01-013','A "Hero File" card has no effect text: perfect for learning.')}</div>
      <ul class="ln-anat">
        <li><b>Colour</b> ${ref('201.5')} — the gem in the top-left corner, also lit up in the strip at the bottom-left. There are 6 colours: red, yellow, blue, green, orange and purple.</li>
        <li><b>Level (Lv)</b> ${ref('201.6')} — Lv1 to Lv6, top-left. It decides what it costs to put the Character into play (Lesson 4).</li>
        <li><b>Name</b> ${ref('201.7')} — in the middle. Used for the 3-copy rule and by card effects.</li>
        <li><b>Season</b> ${ref('201.8')} — "S" and a number, below the name on the left.</li>
        <li><b>Trait</b> ${ref('201.9')} — italic text below the name on the right, for example <i>Human/Avengers</i>. Card effects often look for a trait.</li>
        <li><b>Effects</b> ${ref('201.10')} — below the name. The coloured tag tells you when the effect works (Lesson 6).</li>
        <li><b>Range (R)</b> ${ref('201.11')} — "R-" and a number at the bottom right: how far the Character can attack (Lesson 5).</li>
        <li><b>Attack Power</b> ${ref('201.12')} — the number next to R. In a fight, the higher number wins.</li>
        <li><b>Card number and rarity</b> ${ref('201.13–14')} — top right, for example SD01-013 R. Rarity is about how rare the print is. It never changes how the card plays.</li>
      </ul>
      <p><b>Rush Point cards</b> only have a card number and rarity ${ref('202.4')}. They are not Characters and never go into your 50-card Deck.</p>`,
    terms:[
      ['Deck','Your 50 Characters, kept face-down.'],
      ['Rush Point Deck','Your 9 Rush Points, kept face-down in their own pile.'],
      ['Lv (Level)','1 to 6. Higher Lv Characters are stronger but cost more to play.'],
      ['R (Range)','How far a Character can attack. R0 cannot attack at all.'],
      ['Attack Power','The fighting number. Higher wins.'],
      ['Trait','A group label such as Avengers or Asgard, used by effects.'],
      ['Rarity','How rare the print is (R, SR, SEC…). It does not change the rules.']
    ],
    quiz:[
      {q:'Which deck is legal?', o:['48 Characters in 2 colours','50 Characters in 3 colours','50 Characters in 2 colours, no more than 3 of any name'], a:2, why:'Exactly 50 Characters, at most 2 colours, at most 3 per name (101.1).'},
      {q:'You have 3 「Hero File」Hulk. Can you also add 「Tough Guardian」Hulk?', o:['Yes: the full name with its title is different','No: both are called Hulk'], a:0, why:'The name includes everything printed in it, titles too (201.7.b). Different full name = different card for the 3-copy rule.'},
      {q:'A card has a rare SEC print. What does that change in play?', o:['Nothing: rarity never changes the rules','It gets +1000 Attack Power','It does not count toward the 3-copy limit'], a:0, why:'Rarity is only about the print (201.14). A SEC copy is the same card with the same name.'}
    ],
    sim:{k:1, t:'The board and how to win'}, extra:{href:'#build', t:'Open the Deck Builder'}
  },
  {
    slug:'the-board', n:2, title:'The board: FIELD, BATTLE, BASE and the other areas', min:4,
    short:'The Marvel Hero Rush playing field explained: BATTLE (FRONT, two WINGs, BACK), BASE with 6 slots, and the Deck, Rush Point Deck, Timeline, RETREAT, VOID and HAND.',
    goal:'Know every area of the table and what happens there.',
    ref:'102 · 302',
    body:()=>`
      ${svgMat()}
      <p class="ln-mat-hand"><b>Not on the table:</b> your <b>HAND</b>. Keep it secret; only the number of cards is public.</p>
      <h3>The FIELD ${ref('102.2')}</h3>
      <p>Your side of the table in play is the <b>FIELD</b>. It has two parts:</p>
      <ul>
        <li><b>BATTLE</b> ${ref('302.2–302.5')} — four spots, each holding <b>1 Character</b>: the <b>FRONT</b>, two <b>WINGs</b> and the <b>BACK</b>. Only Characters in BATTLE can attack ${ref('302.2.b')}.</li>
        <li><b>BASE</b> ${ref('302.6')} — up to <b>6 cards</b> in total: Characters and face-down cards together. Characters in BASE are safe from attacks but cannot attack either.</li>
      </ul>
      <p>An empty spot in BATTLE is a <b>Weakness</b> ${ref('301.20')}. If your opponent can reach it, they can score a Rush Point there.</p>
      <h3>Face-down cards in BASE ${ref('301.21')}</h3>
      <p>Once per turn you may put a card from your HAND <b>face-down</b> into your BASE (Lesson 4). A face-down card has no effects and only you may look at it. Its job is to help pay for big Characters: it counts as <b>Lv1</b> when you send it away to pay a cost ${ref('301.21.g')}.</p>
      <h3>Areas outside the FIELD ${ref('102.4 · 302.7–302.13')}</h3>
      <div class="pd-grid2">
        <div class="pd-term"><span class="k">Deck</span><p>Face-down pile. Nobody may look at it or change its order, but anyone may count it. 0 cards = its owner loses.</p></div>
        <div class="pd-term"><span class="k">Rush Point Deck</span><p>Your 9 Rush Points, face-down.</p></div>
        <div class="pd-term"><span class="k">Timeline</span><p>Where scored Rush Points go. 9 here = you win.</p></div>
        <div class="pd-term"><span class="k">RETREAT</span><p>Face-up pile for Retreated cards (for example, Characters that lost a fight or paid a cost) and discarded cards. Both players may look at it any time. (Other games call this a discard pile or graveyard.)</p></div>
        <div class="pd-term"><span class="k">VOID</span><p>Face-up pile for <b>Pruned</b> cards: cards removed by an effect. Also public.</p></div>
        <div class="pd-term"><span class="k">HAND</span><p>Your cards in hand. Secret, but the number of cards is public. No limit during the turn; at the end of your own turn you discard down to 9.</p></div>
      </div>
      ${oops('thinking BASE is only for face-down cards. Characters can be in BASE too, and face-down cards share the same 6 spots.')}`,
    terms:[
      ['FIELD','BATTLE + BASE: everything you have in play.'],
      ['BATTLE','FRONT, two WINGs and BACK. 1 Character each. Attacks happen here.'],
      ['BASE','Up to 6 cards: Characters and face-down cards.'],
      ['Weakness','An empty BATTLE spot.'],
      ['Face-down card','A card set face-down in BASE. No effects; worth Lv1 when paying a cost.'],
      ['RETREAT','Public pile for defeated and discarded cards.'],
      ['VOID','Public pile for Pruned (removed) cards.'],
      ['Prune','To put a card into the VOID.']
    ],
    quiz:[
      {q:'How many cards can your BASE hold?', o:['4','6, face-down cards included','Unlimited'], a:1, why:'The BASE limit is 6 cards, Characters and face-down cards together (302.6).'},
      {q:'Which of your Characters can attack?', o:['Any Character on the FIELD','Only Characters in BATTLE','Only the FRONT'], a:1, why:'A Character can only attack while it is in BATTLE (302.2.b). FRONT, WINGs and BACK can all attack.'},
      {q:'Your Character loses a fight. Where does it go?', o:['RETREAT','VOID','Back to your HAND'], a:0, why:'The losing Character is Retreated: it goes to its owner\'s RETREAT (303.2.a.4.3.3.1, 301.3.e).'}
    ],
    sim:{k:1, t:'The board and how to win'}
  },
  {
    slug:'starting-the-game', n:3, title:'Starting the game: shuffle, draw 6, mulligan', min:3,
    short:'How a Marvel Hero Rush game starts: shuffle, choose the first player, draw 6, mulligan, and the special rules for the first player\'s first turn.',
    goal:'Set up a game on your own and know the first player\'s limits.',
    ref:'303.1',
    body:()=>`
      <h3>Setup, step by step ${ref('303.1')}</h3>
      <ol class="ln-steps">
        <li>Each player shuffles their 50-card Deck and puts it face-down ${ref('303.1.a')}.</li>
        <li>Each player puts their 9 Rush Points face-down as their Rush Point Deck ${ref('303.1.b')}.</li>
        <li>Decide who goes first with any method both players agree on, such as a coin toss or a dice roll ${ref('303.1.c')}.</li>
        <li>Each player draws <b>6 cards</b> ${ref('303.1.d')}.</li>
        <li><b>Mulligan</b> (redraw), once each, first player decides first ${ref('303.1.e')}: put any number of cards you don't want face-down on the <b>bottom</b> of your Deck, draw the same number from the top, then shuffle your Deck. You may also keep your hand.</li>
        <li>The first player starts their turn ${ref('303.1.f')}.</li>
      </ol>
      <div class="pd-box warn"><b>The first player's first turn is limited:</b>
        <ul>
          <li>They may CALL (play) only <b>1</b> Character in the Action Phase instead of 3 ${ref('303.2.a.3.1.2.3')}.</li>
          <li>They <b>skip the Battle Phase</b>, so nobody attacks on turn 1 ${ref('303.2.a.4.1')}.</li>
        </ul>
        <b>Still allowed on that turn:</b>
        <ul>
          <li><b>Base Deployment</b>: set 1 card from their HAND <b>face-down</b> into their BASE, then <b>draw 1 card</b> ${ref('303.2.a.3.1.1')}.</li>
          <li>The normal Draw Phase: they draw 2 cards ${ref('303.2.a.2.1')}.</li>
        </ul></div>
      ${tip('What makes a good opening hand?','A few Lv1–3 Characters you can play right away. A hand full of Lv5–6 cards is hard to start with, because big Characters need cards on the FIELD to pay for them (Lesson 4).')}
      ${oops('thinking the mulligan is all-or-nothing. You choose which cards go back: 0, some or all 6.')}`,
    terms:[
      ['First player / second player','Who takes the first turn. Decided by a method both agree on.'],
      ['Mulligan','Swapping some cards of your opening hand once, before the game starts.'],
      ['Turn Player','The player whose turn it is.'],
      ['CALL','Putting a Character from your HAND onto your FIELD.']
    ],
    quiz:[
      {q:'Where do the cards you mulligan go?', o:['RETREAT','The bottom of your Deck, then you shuffle','The VOID'], a:1, why:'Put them face-down on the bottom, draw the same number, then shuffle your Deck (303.1.e).'},
      {q:'It is the first player\'s very first turn. What can they do?', o:['CALL up to 3 Characters and attack','CALL 1 Character, and skip the Battle Phase','Nothing except draw'], a:1, why:'On their first turn the first player may CALL only once (303.2.a.3.1.2.3) and skips the Battle Phase (303.2.a.4.1).'},
      {q:'Does the first player draw in their first Draw Phase?', o:['Yes, 2 cards like every turn','No, the first player never draws on turn 1'], a:0, why:'The Draw Phase rule (303.2.a.2.1) has no exception for the first turn: the Turn Player draws 2.'},
      {q:'On their very first turn, may the first player set a card face-down in their BASE?', o:['No, only 1 CALL is allowed on turn 1','Yes: Base Deployment, then draw 1 card'], a:1, why:'The first-turn limit is only on CALL and the Battle Phase. Base Deployment works as usual: set 1 card face-down, then draw 1 (303.2.a.3.1.1).'}
    ],
    sim:{k:2, t:'Your first turn: set, CALL, attack'}
  },
  {
    slug:'a-turn', n:4, title:'One turn, phase by phase', min:6,
    short:'The six phases of a Marvel Hero Rush turn: draw 2, Base Deployment, CALL up to 3 Characters, paying for Lv4+ Characters, BATTLE-BASE MOVE, Counter Phase and the 9-card hand limit.',
    goal:'Know what you may do in each phase, and how to pay for big Characters.',
    ref:'303.2',
    body:()=>`
      ${svgTurn()}
      <h3>1. Start of Turn ${ref('303.2.a.1')}</h3>
      <p>Effects that say "at the start of the turn" happen now.</p>
      <h3>2. Draw Phase ${ref('303.2.a.2')}</h3>
      <p>You draw <b>2 cards</b>.</p>
      <h3>3. Action Phase ${ref('303.2.a.3')}</h3>
      <p>This is where you build your board. Do any of these, in any order, then say you are done ${ref('303.2.a.3.2')}:</p>
      <div class="ln-acts">
        <div><b>Base Deployment</b> <small>once per turn, first turn included</small> ${ref('303.2.a.3.1.1')}<p>Put 1 card from your HAND face-down into your BASE, then draw 1 card. It costs nothing and gives you a card back, so it is almost always worth doing.</p></div>
        <div><b>CALL</b> <small>up to 3 times (1 on the first player's first turn)</small> ${ref('303.2.a.3.1.2')}<p>Put a Character from your HAND onto your FIELD: into an empty BATTLE spot or into your BASE.</p></div>
        <div><b>BATTLE-BASE MOVE</b> <small>once per Character per turn</small> ${ref('303.2.a.3.1.3')}<p>Move a Character between BATTLE and BASE. A Character that came onto the FIELD this turn cannot do this yet ${ref('303.2.a.3.1.3.3')}. A face-down card that was flipped face-up is the exception ${ref('301.22.b')}.</p></div>
        <div><b>Activated effects</b> ${ref('303.2.a.3.1.4')}<p>Use an ACTI or COUNTER ACTI effect on one of your cards (Lesson 6).</p></div>
      </div>
      <h3>What does a CALL cost? ${ref('301.19')}</h3>
      <div class="pd-grid2">
        <div class="pd-term"><span class="k">Lv1 – Lv3</span><p>Free. Just put the Character onto your FIELD ${ref('301.19.a')}.</p></div>
        <div class="pd-term"><span class="k">Lv4 – Lv6</span><p>First Retreat cards from <b>your FIELD</b> (BATTLE or BASE) whose Lv adds up to <b>exactly</b> the new Character's Lv. Each face-down card counts as Lv1 ${ref('301.19.b · 301.21.g')}.</p></div>
      </div>
      <div class="pd-box ln-ex"><b>Example:</b> to CALL 「Hero File」Iron Man (Lv6), Retreat 「Hero File」Thor (Lv3) from BATTLE plus 3 face-down cards from BASE: 3 + 1 + 1 + 1 = 6. A Lv4 plus a Lv3 (= 7) would <b>not</b> work: the total must match exactly.</div>
      ${tip('Free spot:','if a card you Retreat as the cost was in BATTLE, its spot is free again, so the new Character may go right there' + ' ' + ref('301.43') + '.')}
      ${oops('trying to pay a cost with cards from your HAND. The cost always comes from your FIELD.')}
      <h3>4. Battle Phase ${ref('303.2.a.4')}</h3>
      <p>Your Characters in BATTLE attack. This has its own lesson: <a href="#learn/battle">Lesson 5</a>.</p>
      <h3>5. Counter Phase ${ref('303.2.a.5')}</h3>
      <p>After the battles, both players get one more chance to act. Your <b>opponent goes first</b>, then you, taking turns. Each time you may ${ref('303.2.a.5.2')}:</p>
      <ul><li><b>COUNTER CALL</b> a Character that has the COUNTER ability (each player at most once in this phase; this is separate from the one COUNTER CALL allowed in the Battle Phase),</li><li>use a <b>COUNTER ACTI</b> effect, or</li><li><b>pass</b>.</li></ul>
      <p>When both players pass one after the other, the phase ends ${ref('303.2.a.5.3')}.</p>
      <h3>6. End Phase ${ref('303.2.a.6')}</h3>
      <p>"At the end of the turn" effects happen, effects that last "this turn" stop, and if the Turn Player has more than 9 cards in HAND they discard down to 9 ${ref('303.2.a.6.1.3')}. Then the other player's turn begins.</p>
      ${tip('Your Action Phase can feel quiet.','Nothing happens until you act and then end it. In Battle Sim, the big button "⚔ Start Battle" ends your Action Phase.')}
      <p>To see a whole turn played out with real cards, step through <a href="#learn/battle">Walk through one turn</a> at the end of Lesson 5.</p>`,
    terms:[
      ['Phase','One part of a turn. A turn has 6, always in the same order.'],
      ['Base Deployment','Once per turn: set 1 card from HAND face-down in BASE, then draw 1.'],
      ['CALL','Put a Character from HAND onto your FIELD. Up to 3 per turn.'],
      ['Cost (Lv4+)','Retreat cards from your FIELD whose Lv adds up exactly to the new Character\'s Lv.'],
      ['Retreat','Send a card to the RETREAT pile.'],
      ['BATTLE-BASE MOVE','Move a Character between BATTLE and BASE, once per Character per turn.'],
      ['COUNTER CALL','Calling a Character with the COUNTER ability outside your Action Phase.'],
      ['Pass','Choosing to do nothing when it is your chance to act.']
    ],
    quiz:[
      {q:'You want to CALL a Lv5 Character. Which cost works?', o:['A Lv3 Character + 2 face-down cards','A Lv4 + a Lv2 Character','2 cards from your HAND'], a:0, why:'3 + 1 + 1 = 5, exactly the Lv. 4 + 2 = 6 is too much, and the cost must come from your FIELD, not your HAND (301.19.b, 301.21.g).'},
      {q:'How often may you do Base Deployment?', o:['Once per turn, and you draw 1 card after it','Up to 3 times per turn','Only on your first turn'], a:0, why:'Once per turn in the Action Phase; after setting the card you draw 1 (303.2.a.3.1.1).'},
      {q:'You CALL a Character into BASE this turn. Can it move to BATTLE right away?', o:['Yes, with a BATTLE-BASE MOVE','No, not this turn'], a:1, why:'A Character placed onto the FIELD during the current turn cannot do a BATTLE-BASE MOVE (303.2.a.3.1.3.3). CALL it straight into BATTLE if you want it to attack.'}
    ],
    sim:{k:3, t:'Big Characters: CALL with a cost'}, sim2:{k:2, t:'Your first turn: set, CALL, attack'}
  },
  {
    slug:'battle', n:5, title:'Battle: range, attack order, Counter Step and Rush Points', min:7,
    short:'How attacks work in Marvel Hero Rush: rearranging, attack order FRONT to WING to BACK, Range and distance, Weakness, the Counter Step, Attack Power and scoring Rush Points.',
    goal:'Attack in the right order, pick legal targets, and know how a fight is decided.',
    ref:'303.2.a.4',
    body:()=>`
      <p>The Battle Phase is where Rush Points are scored. The first player skips it on their very first turn ${ref('303.2.a.4.1')}.</p>
      <h3>1. Rearrange (optional) ${ref('303.2.a.4.2.1')}</h3>
      <p>Before attacking, you may <b>once</b> rearrange the Characters in your BATTLE (up to all 4). This does not count as moving them.</p>
      <h3>2. Attack in order ${ref('303.2.a.4.2.2')}</h3>
      ${flow(['FRONT','WING (you pick which first)','BACK'])}
      <p>Each Character gets <b>1 attack</b> per turn ${ref('303.2.a.4.4')}. You may skip it, but then it is lost for this turn ${ref('303.2.a.4.7')}. Once you declare an attack, it must go ahead ${ref('303.2.a.4.5')}.</p>
      <h3>3. Range: who can you reach? ${ref('303.2.a.4.3.1.1')}</h3>
      <p>Count the steps from your attacker to the target. Each step is 1. The attacker can choose a target whose distance is <b>equal to or less than its R</b>:</p>
      ${svgRange()}
      <table class="pd-table"><tr><th>Attacker in</th><th>Opp. FRONT</th><th>Opp. WING</th><th>Opp. BACK</th></tr>
        <tr><td>FRONT</td><td>R1</td><td>R2</td><td>R3</td></tr>
        <tr><td>WING</td><td>R2</td><td>R3</td><td>R4</td></tr>
        <tr><td>BACK</td><td>R3</td><td>R4</td><td>R5</td></tr></table>
      <p>The target is either an opposing <b>Character in BATTLE</b> or an empty spot, a <b>Weakness</b>. A Character with R0, or with nothing in range, cannot attack ${ref('303.2.a.4.6')}. Characters in BASE can never be attacked.</p>
      ${svgAttack()}
      <h3>4. Counter Step: both players may respond ${ref('303.2.a.4.3.2')}</h3>
      <p>After the target is chosen, players take turns, <b>starting with the defending player</b> ${ref('303.2.a.4.3.2.1')}. Each time, a player may:</p>
      <ul><li><b>COUNTER CALL</b> a Character with COUNTER (each player at most once per turn for <b>all</b> attacks in the Battle Phase together, not once per attack; the Counter Phase has its own separate one) ${ref('303.2.a.4.3.2.3.1')},</li><li>use a <b>COUNTER ACTI</b> effect, or</li><li><b>pass</b>.</li></ul>
      <p>When both pass one after the other, the step ends. If the target stops being a legal target (for example, the defender COUNTER CALLs a Character into the empty spot being attacked), the attacker chooses a target again ${ref('303.2.a.4.3.2.2')}. The new target may even be the Character that was just COUNTER CALLed.</p>
      <div class="pd-box warn"><b>R drops to 0? The battle is over.</b> If an effect makes the attacking Character's <b>R become 0</b> during the Counter Step, finish resolving the effects already in progress, then the battle <b>ends</b>: an R0 Character has no target in range and cannot attack ${ref('303.2.a.4.3.2.5 · 303.2.a.4.3.2.7 · 303.2.a.4.6')}. There is no Confirmation Step: no fight, no Retreat and no Rush Point from this attack. The same applies in the Select Target Step ${ref('303.2.a.4.3.1.3 · 303.2.a.4.3.1.5')}. More generally: if the attacker is left with no legal target within its R, the battle ends, unless the effects give it a legal target again (then you choose a target again).</div>
      <div class="ln-cards">${cardBox('SD02-004','Hold this in your HAND during your opponent\'s turn: COUNTER CALL it into the empty spot they attack.')}</div>
      <h3>5. Who wins? ${ref('303.2.a.4.3.3')}</h3>
      ${svgResults()}
      <div class="pd-grid2">
        <div class="pd-term"><span class="k">Character vs Character</span><p>Compare Attack Power. The higher one <b>Wins the Fight</b>; the other is Retreated. <b>Equal = BOTH LOSE</b>: both are Retreated ${ref('303.2.a.4.3.3.1')}. The attacker is not safe just because it attacked.</p></div>
        <div class="pd-term"><span class="k">Character vs Weakness</span><p>The attack succeeds: move the top card of your Rush Point Deck to your Timeline ${ref('303.2.a.4.3.3.2.1')}.</p></div>
      </div>
      <div class="pd-box ln-ex"><b>Example:</b> your 「Hero File」Hulk (FRONT, R1, 4500) attacks their 「Hero File」Falcon in FRONT (3500): Falcon is Retreated. Next your 「Hero File」Thor (WING, R4) can reach any spot: if their WINGs and BACK are empty, Thor attacks one of them and you score a Rush Point.</div>
      ${isNew('NEW in CR 1.05', `If the attacking Character leaves BATTLE at any moment during the Select Target Step or the Counter Step, or stops being a Character (for example it is turned face-down), the battle simply ends ${ref('303.2.a.4.3.1.7–8 · 303.2.a.4.3.2.8–9')}. Under CR 1.03 the battle ended only if the attacker left the FIELD or could no longer attack.`)}
      ${tip('Defending:','your best defence is a full battle line. Every empty BATTLE spot your opponent can reach is a possible Rush Point for them.')}
      ${oops('thinking a tie favours the attacker. Equal Attack Power means BOTH LOSE.')}
      ${walkHTML()}`,
    terms:[
      ['Rearrange','Once per Battle Phase, swap your BATTLE Characters around. Not a move.'],
      ['Distance','Steps between two spots. Your BACK to the opposing BACK is 5.'],
      ['Attack Target','The Character or Weakness being attacked.'],
      ['Counter Step','The response window inside every attack. Defender acts first.'],
      ['Win the Fight / Lose the Fight','Higher Attack Power wins; the loser is Retreated.'],
      ['BOTH LOSE','Equal Attack Power: both Characters are Retreated.']
    ],
    quiz:[
      {q:'Your Character in FRONT has R1. Which opposing spot can it attack?', o:['Only the opposing FRONT','The FRONT or a WING','Any spot'], a:0, why:'From your FRONT, the opposing FRONT is 1 step away, a WING is 2 and the BACK is 3 (303.2.a.4.3.1.1).'},
      {q:'Your 4000 Attack Power Character attacks a 4000 Attack Power Character. Result?', o:['The attacker wins','Nothing happens','BOTH LOSE: both are Retreated'], a:2, why:'Equal Attack Power means BOTH LOSE and both are Retreated (303.2.a.4.3.3.1.3).'},
      {q:'In the Counter Step, who may act first?', o:['The attacking player','The defending player (the opponent of the Turn Player)','Whoever is faster'], a:1, why:'The opponent chooses first, then the Turn Player, and so on until both pass in a row (303.2.a.4.3.2.1).'},
      {q:'During the Counter Step, an effect makes your attacker\'s R become 0. What happens?', o:['You choose a new target within range','The effects finish resolving, then the battle ends','Nothing: R only matters when you choose the target'], a:1, why:'An R0 Character has no target in range and cannot attack: finish resolving the effects, then the battle ends with no fight and no Rush Point (303.2.a.4.3.2.5, 303.2.a.4.3.2.7).'}
    ],
    sim:{k:4, t:'Defend with a COUNTER'}, sim2:{k:5, t:'Finish the game'}
  },
  {
    slug:'effects-and-keywords', n:6, title:'Effects and keywords', min:7,
    short:'How to read Marvel Hero Rush card effects: TRIG, AUTO, ACTI and COUNTER ACTI, optional and mandatory effects, and the keywords COUNTER, BLOCK, Double Attack, ASSAULT, AIR STRIKE, UNIQUE, QUICK ATTACK and ONSLAUGHT.',
    goal:'Read any effect on a card and know when it happens.',
    ref:'201.10 · 304 · 305',
    body:()=>`
      <p>Most cards do something extra. That extra is an <b>effect</b>, printed below the name ${ref('201.10.a')}. Every effect answers three questions: <b>what kind</b> is it, <b>where</b> must the card be, and <b>what</b> happens.</p>
      <h3>How an effect is written ${ref('201.10')}</h3>
      <div class="pd-box ln-ex"><b>Read it left to right:</b> a coloured <b>type</b> tag, then a black box with the <b>location</b> (and sometimes a condition after a slash), then the <b>effect text</b>. For example <code>TRIG【FIELD/ONCE PER TURN】</code> means: a Trigger effect that works while the card is on your FIELD, at most once per turn.</div>
      <div class="ln-cards">${cardBox('SD05-003','Two abilities (UNIQUE, QUICK ATTACK) and one TRIG effect.')}</div>
      <h3>The four effect types</h3>
      <div class="pd-grid2 ln-etypes">
        <div class="pd-term"><span class="k ln-tag ln-trig">TRIG</span><p><b>Trigger effect</b>, red tag. Happens <b>when</b> something specific occurs ("When this card enters the field…") while the card is in the named location ${ref('201.10.d')}.</p></div>
        <div class="pd-term"><span class="k ln-tag ln-auto">AUTO</span><p><b>Auto effect</b>, green tag. Always on while the card is in the named location. You don't use it; it just applies ${ref('201.10.e')}.</p></div>
        <div class="pd-term"><span class="k ln-tag ln-acti">ACTI</span><p><b>Activated effect</b>, blue tag. You choose to use it during <b>your own Action Phase</b> ${ref('201.10.f.2')}.</p></div>
        <div class="pd-term"><span class="k ln-tag ln-acti">COUNTER ACTI</span><p>An ACTI you may also use in <b>either player's Counter Phase</b> and in the <b>Counter Step</b> of an attack ${ref('201.10.f.3')}.</p></div>
      </div>
      <p>A word in a black box with no type tag, such as <b>UNIQUE</b> or <b>BLOCK</b>, is an <b>Ability</b>: a keyword that stands for a whole effect ${ref('201.10.g')}. The keyword list is further down.</p>
      <h3>"May" means you choose ${ref('304.1.a–b')}</h3>
      <p>If a Trigger effect's text says <b>may</b>, you decide whether to use it. If it doesn't, it is <b>mandatory</b>: it happens even if you would rather it didn't.</p>
      <h3>How effects resolve ${ref('304.1.c–g')}</h3>
      <ul>
        <li>An effect resolves <b>immediately</b> once it triggers or is activated, and you do <b>as much of it as you can</b>.</li>
        <li>Several effects at once? They resolve <b>one at a time</b>. If they are all yours, you pick the order.</li>
        <li>If both players have effects at the same moment, the <b>Turn Player</b> orders theirs first, then the opponent.</li>
        <li>You may only activate an ACTI if its text has something that can actually happen ${ref('304.2.b')}.</li>
      </ul>
      ${isNew('NEW in CR 1.04', `An effect used from your HAND must be shown: reveal the card when a TRIG effect in your HAND resolves, or when you activate an ACTI effect from your HAND ${ref('304.1.g.4 · 304.2.d')}. You don't need to announce a HAND trigger beforehand ${ref('304.1.g.2')}.`)}
      ${isNew('NEW in CR 1.04 / 1.05', `If an effect's text puts a card onto the FIELD but in the end it can't place that card (for example, there is no free spot), you can't use it at all: an ACTI can't be activated ${ref('304.2.e')} (1.04), and a TRIG can't be resolved ${ref('304.1.m')} (1.05).`)}
      <h3>Keywords ${ref('305')}</h3>
      <p>Names below are written as they are printed on the English cards. Where the rulebook uses a different name, it is shown in brackets.</p>
      <div class="ln-kw">
        <div class="pd-term"><span class="k">COUNTER</span><p>This card can be COUNTER CALLed from your HAND in the Counter Step or Counter Phase, including on your opponent's turn ${ref('305.1')}.</p></div>
        <div class="pd-term"><span class="k">BLOCK</span><p>A COUNTER ACTI, once per turn, while this card is in BATTLE: if an opposing attacker could attack this card, its target changes to this card. A bodyguard ${ref('305.2')}. The Counter Step then simply carries on: players keep taking turns until both pass in a row.</p></div>
        <div class="pd-term"><span class="k">Double Attack</span><p>This Character gets a second chance to attack (rulebook: DOUBLE ATTACK) ${ref('305.3')}. The second attack doesn't have to come straight after the first: another Character in the same group may attack in between. But once attacks move on to the next group (FRONT → WINGs → BACK), an unused second attack is lost.</p></div>
        <div class="pd-term"><span class="k">ASSAULT</span><p>If this Character attacks and Wins the Fight, it also counts as a successful attack on a Weakness, so you score a Rush Point ${ref('305.4')}.</p></div>
        <div class="pd-term"><span class="k">AIR STRIKE</span><p>It may attack an opposing BATTLE spot that has a Character in it as if that spot were a Weakness (rulebook: AIR-ATTACK) ${ref('305.5')}.</p></div>
        <div class="pd-term"><span class="k">UNIQUE</span><p>You can't have another card with the same name on your FIELD. This can't be taken away by other effects ${ref('305.6')}.</p></div>
        <div class="pd-term"><span class="k">QUICK ATTACK <span class="pd-new">NEW 1.04</span></span><p>During your own turn, this Character is not Retreated by BOTH LOSE ${ref('305.7')}.</p></div>
        <div class="pd-term"><span class="k">ONSLAUGHT <span class="pd-new">NEW 1.04</span></span><p>When it successfully attacks a Weakness, you place 1 more Rush Point into your Timeline: 2 instead of 1 ${ref('305.8')}. It also counts when AIR STRIKE lets it attack a spot with a Character in it as a Weakness. A fight won with ASSAULT gets it too: a Character with both ASSAULT and ONSLAUGHT that Wins the Fight scores <b>2 Rush Points</b>.</p></div>
      </div>
      ${tip('QUICK ATTACK and ONSLAUGHT are official.','They became official keywords with the release of SD05 and SD06. The rulebook lists them from CR 1.04 ' + ref('305.7–305.8') + '.')}
      <div class="pd-box ln-ex"><b>Example (Double Attack):</b> your Double Attack Character in one WING attacks. Next, your Character in the other WING attacks. Then the first one may use its second attack. If your BACK attacks first, that second attack is gone.</div>
      <h3>Keywords on real cards</h3>
      <div class="ln-cards">${cardBox('SD02-004','COUNTER, with its reminder text in brackets.')}${cardBox('SD04-004','BLOCK, written out as a COUNTER ACTI.')}${cardBox('SD02-016','Gains ASSAULT for the turn it is CALLed.')}${cardBox('SD01-017','Gains Double Attack while it is alone in BATTLE.')}${cardBox('SP01-052','AIR STRIKE, printed without reminder text.')}${cardBox('SD06-001','UNIQUE and ONSLAUGHT.')}</div>
      ${tip('Reminder text','in brackets after a keyword just explains it. If a card and this page ever seem to disagree, the card text and the official rulebook win.')}
      ${oops('thinking a TRIG effect without "may" is optional. If the text does not say "may", it must happen.')}`,
    terms:[
      ['Effect','Anything extra a card does, printed below its name.'],
      ['TRIG (Trigger)','Red tag. Happens when its condition is met.'],
      ['AUTO','Green tag. Always on while the card is in the named location.'],
      ['ACTI (Activated)','Blue tag. You choose to use it in your Action Phase.'],
      ['COUNTER ACTI','An ACTI you may also use in the Counter Step and either Counter Phase.'],
      ['Ability','A keyword such as UNIQUE that stands for a whole effect.'],
      ['Mandatory effect','A TRIG effect without "may": it must happen.'],
      ['Resolve','To carry out what an effect says.']
    ],
    quiz:[
      {q:'An effect has a green AUTO tag. When does it work?', o:['Only when you choose to use it','All the time, while the card is in the location named after the tag','Only during the Counter Step'], a:1, why:'An Auto effect applies continuously while the card is in its Effect Location (201.10.e.2).'},
      {q:'A TRIG effect reads "…you may discard 2 of your cards in HAND. If you do…". Do you have to discard?', o:['Yes, every Trigger effect is mandatory','No: "may" makes it your choice'], a:1, why:'With "may" the effect is optional; without it, it is mandatory (304.1.a–b).'},
      {q:'In your turn, your QUICK ATTACK Character (3500) attacks an opposing 3500 Character. What happens?', o:['Both are Retreated','Only the opposing Character is Retreated','Nothing happens'], a:1, why:'Equal Attack Power is BOTH LOSE, but during your turn QUICK ATTACK stops your Character from being Retreated by it (305.7). The opposing Character is still Retreated.'}
    ],
    sim:{k:4, t:'Defend with a COUNTER'}
  },
  {
    slug:'your-first-deck', n:7, title:'Your first deck and what to do next', min:4,
    short:'Your next steps in Marvel Hero Rush: look at the starter decks, build a legal 50-card deck in the Deck Builder, practise in Battle Sim and find a Weekly Rush near you.',
    goal:'Get a deck in your hands and play your first real games.',
    ref:'101',
    body:()=>`
      <p>You know the rules. Now you need a deck and someone to play with.</p>
      <h3>1. Start with a starter deck</h3>
      <p>Each starter deck (SD) is built around <b>one colour</b>, so it is an easy first deck to learn with. See every card in each one on the Set pages:</p>
      <ul class="ln-sets">
        <li><a href="#set/SD01">SD01</a> red · <a href="#set/SD02">SD02</a> yellow · <a href="#set/SD03">SD03</a> blue</li>
        <li><a href="#set/SD04">SD04</a> green · <a href="#set/SD05">SD05</a> orange · <a href="#set/SD06">SD06</a> purple</li>
        <li>Or browse <a href="#set">all sets</a>.</li>
      </ul>
      <div class="pd-box ln-tip"><b>Not sure which one?</b> <a href="#learn/starter-decks">Which Starter Deck should you buy?</a> compares all six: colour, cover character, play style and how much there is to read on each card.</div>
      <div class="pd-box ln-soon"><b>Coming soon on MHR Deck Lab:</b> <b>Where to buy</b>: where to find Marvel Hero Rush products.</div>
      <h3>2. Build your own in the Deck Builder ${ref('101.1')}</h3>
      <p>The <a href="#build">Deck Builder</a> checks the rules for you: <b>50 Characters</b>, <b>2 colours</b> at most, <b>3 copies</b> at most of one name, plus <b>9 Rush Points</b>. Those are rules. Everything below is only <b>advice</b> for a first deck:</p>
      <ul>
        <li><b>Plenty of Lv1–3 Characters.</b> They are free to CALL, so you can fill your BATTLE line early and stay safe from Weakness hits.</li>
        <li><b>A few Lv4–6 Characters</b> to win fights, and remember what will pay for them: face-down cards and your own smaller Characters.</li>
        <li><b>Some COUNTER cards</b>, so you can defend on your opponent's turn.</li>
        <li><b>Check the Range.</b> An R1 Character can only attack from FRONT; R3 or more lets a Character attack from a WING or the BACK.</li>
        <li>For ideas, look at what wins: <a href="#tourney">Tournament Decks</a>.</li>
      </ul>
      <h3>3. Practise against the bot</h3>
      <p><a href="#sim">Battle Sim</a> lets you play your decks on a real board against a bot or a friend. If you haven't yet, its <a href="${SIM}">Learn to Play</a> takes you through 5 short interactive lessons first. Battle Sim needs a free MHR Deck Lab account.</p>
      <h3>4. Play in person</h3>
      <p>Find a <a href="#lgs">Weekly Rush</a> at a local game store. Bring your deck and 9 Rush Points; the rest you know now.</p>
      <h3>Keep learning</h3>
      <ul><li><a href="#panduan">Site Guide</a>: all the rules on one page.</li><li><a href="#faq">Rules FAQ</a>: answers to common questions.</li><li><a href="#rules">Official Rules 1.03</a>: the full rulebook.</li></ul>`,
    terms:[
      ['Starter deck (SD)','A ready-made deck built around one colour.'],
      ['Deck Builder','The MHR Deck Lab tool that builds and checks a 50-card deck.'],
      ['Battle Sim','Play Marvel Hero Rush online on MHR Deck Lab against a bot or another player.'],
      ['Weekly Rush','A regular in-store Marvel Hero Rush event.']
    ],
    quiz:[
      {q:'Which of these is a deck rule, not just advice?', o:['Play many Lv1–3 Characters','Use at most 2 colours','Include some COUNTER cards'], a:1, why:'At most 2 colours is a rule (101.1.c). The other two are tips that help most first decks.'},
      {q:'Where are R1 Characters able to attack from?', o:['Only from your FRONT','From any BATTLE spot','From BASE'], a:0, why:'From your FRONT the opposing FRONT is 1 step away. From a WING the nearest target is 2 steps away, so R1 is not enough.'},
      {q:'What do you bring to a game besides your 50-card Deck?', o:['Nothing else','9 Rush Point cards','6 Rush Point cards'], a:1, why:'Every player also brings a Rush Point Deck of 9 Rush Points (101.2).'}
    ],
    sim:{k:5, t:'Finish the game'}, extra:{href:'#build', t:'Open the Deck Builder'}
  }
  ];
  const READY = LESSONS.filter(L=>!L.soon);
  const lessonBy = slug => LESSONS.find(L=>L.slug===slug);

  /* ======================= v8.08 — GLOSSARY (#learn/glossary) =======================
     Isi = kata kunci bab 305 Comprehensive Rules (KW, ditulis ulang dengan kata sendiri, sama
     dengan pelajaran 6) + semua Key terms pelajaran (diambil otomatis dari LESSONS[].terms;
     istilah yang sama di beberapa pelajaran digabung, definisi terpanjang dipakai).
     sim = entri tab Rules Battle Sim (#sim/rules/<id>, rute di sim-host.js VIEW_RE: RS-\d{3} | GB-\d{2}).
     Judul di SIMT disalin dari sim/sim-rules.js (en[0]); tools/check_learn.js memastikan id & judul
     masih cocok. Battle Sim butuh akun gratis; glossary sendiri tidak. */
  const KW = [
    {t:'COUNTER', ref:'305.1', ls:['effects-and-keywords','battle'], sim:['RS-017','RS-006'],
      d:'An ability. A card with COUNTER can be COUNTER CALLed from your HAND in the Counter Step or a Counter Phase, also during your opponent\'s turn.'},
    {t:'BLOCK', ref:'305.2', ls:['effects-and-keywords'], sim:['RS-007','RS-017'],
      d:'A COUNTER ACTI usable once per turn while the card is in BATTLE: if an opposing attacker could attack this card, its target changes to this card. A bodyguard.'},
    {t:'DOUBLE ATTACK', ref:'305.3', ls:['effects-and-keywords'], sim:['RS-098'],
      d:'The Character gets a second chance to attack in the same Battle Phase. The second attack is lost once attacks move on to the next group (FRONT → WINGs → BACK).'},
    {t:'ASSAULT', ref:'305.4', ls:['effects-and-keywords','battle'], sim:['RS-034','RS-064'],
      d:'If this Character attacks and Wins the Fight, it also counts as a successful attack on a Weakness, so you score a Rush Point.'},
    {t:'AIR STRIKE', ref:'305.5', ls:['effects-and-keywords'], sim:['RS-026'],
      d:'The Character may attack an opposing BATTLE spot that has a Character in it as if that spot were a Weakness. Called AIR-ATTACK in the rulebook.'},
    {t:'UNIQUE', ref:'305.6', ls:['effects-and-keywords'], sim:['RS-029'],
      d:'You can\'t have another card with the same name on your FIELD. Other effects can\'t take this away.'},
    {t:'QUICK ATTACK', ref:'305.7', ls:['effects-and-keywords','battle'], sim:['RS-064'],
      d:'During your own turn, this Character is not Retreated by BOTH LOSE. In the rulebook since CR 1.04; on cards since SD05 and SD06.'},
    {t:'ONSLAUGHT', ref:'305.8', ls:['effects-and-keywords','battle'], sim:['RS-064','RS-098'],
      d:'When this Character successfully attacks a Weakness, you place 2 Rush Points into your Timeline instead of 1. This includes a fight won with ASSAULT: with both keywords, a won fight scores 2 Rush Points. In the rulebook since CR 1.04.'}
  ];
  /* tautan Rules Battle Sim untuk Key terms pelajaran (kunci = teks istilah persis) */
  const TERM_SIM = {
    'Rush Point':['GB-01'], 'Timeline':['GB-01'], 'Weakness':['GB-08','RS-007'],
    'FIELD':['GB-04'], 'BATTLE':['GB-04'], 'BASE':['GB-04'], 'Face-down card':['GB-04','RS-015','RS-028'],
    'RETREAT':['RS-030'], 'Retreat':['RS-030'], 'VOID':['GB-04','RS-059'],
    'First player / second player':['GB-02'], 'Mulligan':['GB-02'], 'Turn Player':['GB-03','RS-017'],
    'Phase':['GB-03'], 'Base Deployment':['GB-05'], 'CALL':['GB-05','RS-038'], 'Cost (Lv4+)':['GB-09','RS-012'],
    'BATTLE-BASE MOVE':['GB-05','RS-035'], 'COUNTER CALL':['RS-006','RS-011'], 'Pass':['RS-017'],
    'R (Range)':['GB-06'], 'Distance':['GB-06'], 'Rearrange':['GB-07'], 'Attack Target':['GB-08','RS-011'],
    'Counter Step':['RS-017'], 'Win the Fight / Lose the Fight':['GB-08'], 'BOTH LOSE':['RS-034'],
    'TRIG (Trigger)':['RS-016','RS-002'], 'Mandatory effect':['RS-014'], 'Resolve':['RS-016'], 'Effect':['RS-022']
  };
  const SIMT = {
    'GB-01':'How to win', 'GB-02':'Starting the game', 'GB-03':'Turn order', 'GB-04':'The areas of the FIELD',
    'GB-05':'Actions in the Action Phase', 'GB-06':'Range (R) and who can be attacked', 'GB-07':'The Battle Phase',
    'GB-08':'Resolving an attack', 'GB-09':'CALL cost for Lv4 and higher',
    'RS-002':'Declining an optional "once per turn" trigger does not use it up',
    'RS-006':'A Character called this turn can attack this turn',
    'RS-007':'Any empty BATTLE area within R is a valid Weakness target',
    'RS-011':'Choosing a new target after a COUNTER CALL or another change',
    'RS-012':'Attached Cards are not Characters',
    'RS-014':'An optional trigger with nothing it can do is skipped without asking',
    'RS-015':'A retreated Face-Down Card does not use its own trigger',
    'RS-016':'A trigger created while an effect is resolving resolves right after that effect',
    'RS-017':'Counter Step and Counter Phase: players alternate until both pass',
    'RS-022':'An effect can be used even if its result has no valid target',
    'RS-026':'AIR STRIKE', 'RS-028':'Flipping a Face-Down Card face-up is not placing it onto the FIELD',
    'RS-029':'UNIQUE', 'RS-030':'RETREAT (area) vs retreat (action)',
    'RS-034':'BOTH LOSE counts as losing the fight for both Characters',
    'RS-035':'A BATTLE-BASE MOVE made by an effect ignores the action\'s limits',
    'RS-038':'"When ... enters the field" counts every face-up arrival', 'RS-059':'"Enters VOID"',
    'RS-064':'QUICK ATTACK and ONSLAUGHT', 'RS-098':'DOUBLE ATTACK: the second attack does not have to come right away'
  };
  const GID_FIX = { 'RETREAT':'retreat-area', 'Retreat':'retreat' };
  const gid = t => GID_FIX[t] || String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  let GLOSS = null;
  function glossary(){
    if(GLOSS) return GLOSS;
    const map = new Map();
    KW.forEach(k=>map.set(k.t, { id:gid(k.t), t:k.t, d:k.d, ref:k.ref, kw:true, ls:k.ls.slice(), sim:k.sim.slice() }));
    READY.forEach(L=>L.terms.forEach(([t, d])=>{
      const g = map.get(t);
      if(g){ if(!g.ls.includes(L.slug)) g.ls.push(L.slug); if(d.length > g.d.length && !g.kw) g.d = d; return; }
      map.set(t, { id:gid(t), t, d, ref:'', kw:false, ls:[L.slug], sim:(TERM_SIM[t]||[]).slice() });
    }));
    const key = s => s.toLowerCase().replace(/[^a-z0-9]/g,'');
    GLOSS = [...map.values()].sort((a,b)=>key(a.t) < key(b.t) ? -1 : key(a.t) > key(b.t) ? 1 : 0);
    return GLOSS;
  }
  /* kata kunci 305 yang muncul di teks Inggris sebuah kartu (dipakai lightbox kartu di index.html).
     ctype = counterInfo(c).type di index.html: 'call' → COUNTER, 'acti' → COUNTER ACTI (istilah pelajaran 6). */
  function cardKeywords(textEn, ctype){
    const s = String(textEn||''), out = [];
    if(ctype === 'acti') out.push({ t:'COUNTER ACTI' });
    KW.forEach(k=>{
      if(k.t === 'COUNTER'){ if(ctype === 'call') out.push(k); return; }
      /* huruf besar saja (nama kartu seperti 「Soul-Shattering Assault」 tidak ikut); Double Attack juga ditulis begitu di beberapa kartu */
      const re = k.t === 'DOUBLE ATTACK' ? /(^|[^A-Za-z])(DOUBLE ATTACK|Double Attack)(?![A-Za-z])/ : new RegExp('(^|[^A-Za-z])' + k.t + '(?![A-Za-z])');
      if(re.test(s)) out.push(k);
    });
    return out.map(k=>({ id:gid(k.t), t:k.t }));
  }

  /* ======================= v8.08 — FINAL QUIZ (#learn/quiz) =======================
     10 soal acak dari bank "Check yourself" semua pelajaran: 1 soal per pelajaran (8) + 2 acak
     dari sisanya, lalu diacak urutannya. Urutan pilihan jawaban tidak diacak (beberapa pilihan
     "Yes: … / No: …" bergantung urutan). Skor hanya di perangkat ini (localStorage, kunci
     yang sama 'mhr_learn_v1' → quiz:{best,last,runs}); TIDAK dikirim ke server. */
  const QN = 10;
  const BANK = () => READY.flatMap(L=>L.quiz.map((q,i)=>({ ...q, slug:L.slug, qi:i })));
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }
  function pickQuiz(){
    const bank = BANK(), per = {};
    bank.forEach(q=>(per[q.slug] = per[q.slug] || []).push(q));
    const one = Object.values(per).map(arr=>arr[Math.floor(Math.random()*arr.length)]).slice(0, QN);
    const rest = shuffle(bank.filter(q=>!one.includes(q)));
    return shuffle(one.concat(rest.slice(0, Math.max(0, QN - one.length))));
  }
  let QZ = null;   /* {qs:[…], i, picks:[…]} — hanya di memori; mulai ulang saat halaman dimuat ulang */

  /* ---------------- progres (localStorage, perangkat ini saja) ---------------- */
  const KEY = 'mhr_learn_v1';
  function load(){ try{ const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { done: o.done || {}, ans: o.ans || {}, last: o.last || '', quiz: o.quiz || null }; }catch(e){ return { done:{}, ans:{}, last:'', quiz:null }; } }
  function save(p){ try{ localStorage.setItem(KEY, JSON.stringify(p)); }catch(e){} }
  const progress = () => { const p = load(); return { done: READY.filter(L=>p.done[L.slug]).length, total: READY.length, last: p.last }; };
  const allDone = () => { const p = progress(); return p.total > 0 && p.done >= p.total; };
  /* pelajaran yang disarankan berikutnya: yang pertama belum selesai */
  const nextLesson = () => { const p = load(); return READY.find(L=>!p.done[L.slug]) || null; };

  /* ---------------- meta (judul & deskripsi per halaman) ---------------- */
  let metaOrig = null;
  function setMeta(title, desc){
    document.title = title;
    const md = $q('meta[name="description"]'), og = $q('meta[property="og:description"]'), ot = $q('meta[property="og:title"]');
    if(!metaOrig) metaOrig = { d: md && md.getAttribute('content'), od: og && og.getAttribute('content'), ot: ot && ot.getAttribute('content') };
    if(md) md.setAttribute('content', desc); if(og) og.setAttribute('content', desc); if(ot) ot.setAttribute('content', title);
  }
  function leave(){
    if(!metaOrig) return;
    const md = $q('meta[name="description"]'), og = $q('meta[property="og:description"]'), ot = $q('meta[property="og:title"]');
    if(md && metaOrig.d != null) md.setAttribute('content', metaOrig.d);
    if(og && metaOrig.od != null) og.setAttribute('content', metaOrig.od);
    if(ot && metaOrig.ot != null) ot.setAttribute('content', metaOrig.ot);
    metaOrig = null;
  }
  const pageTitle = L => `${L.n}. ${L.title} — Learn Marvel Hero Rush — MHR Deck Lab`;
  const INDEX_TITLE = 'Start Here: How to Play Marvel Hero Rush — MHR Deck Lab';
  const INDEX_DESC = 'Learn to play the Marvel Hero Rush TCG step by step: short lessons with pictures and quick quizzes, for new players and players coming from other card games. Free, no account needed.';
  /* v8.08 — halaman penutup K1 (juga dipakai tools/generate_learn_pages.js untuk learn/<slug>.html) */
  const EXTRA = {
    glossary:{ slug:'glossary', title:'Marvel Hero Rush Glossary: keywords and game terms',
      h1:'Glossary', kick:'Start Here · Glossary',
      desc:'Every Marvel Hero Rush keyword (COUNTER, BLOCK, ASSAULT, AIR STRIKE, UNIQUE, QUICK ATTACK, ONSLAUGHT and more) and game term in plain English, with a link to the lesson that explains it. Free, no account needed.' },
    quiz:{ slug:'quiz', title:'Marvel Hero Rush rules quiz: 10 questions',
      h1:'Final quiz', kick:'Start Here · Final quiz',
      desc:'Test what you know about the Marvel Hero Rush TCG rules: 10 random questions from the Start Here lessons, your score at the end and the lessons worth reading again. Free, no account needed.' },
    'next-steps':{ slug:'next-steps', title:'Next steps after learning Marvel Hero Rush',
      h1:'Next steps', kick:'Start Here · Next steps',
      desc:'You know the Marvel Hero Rush rules. Next: build a legal deck in the Deck Builder, copy ideas from Tournament Decks and practise in Battle Sim against a bot.' },
    /* v8.16 — K2 */
    'starter-decks':{ slug:'starter-decks', title:'Which Marvel Hero Rush Starter Deck should you buy?',
      h1:'Which Starter Deck should you buy?', kick:'Start Here · Starter Decks',
      desc:'Compare the six Marvel Hero Rush starter decks, SD01 to SD06: colour, cover character, play style and how complex the card text is. Our pick for a first deck and for two players learning together.' }
  };
  const extraTitle = x => `${x.title} — MHR Deck Lab`;

  /* ---------------- tampilan ---------------- */
  function tryBox(L){
    const one = s => `<li><b>Learn to Play, lesson ${s.k}:</b> ${E(s.t)}</li>`;
    return `<aside class="ln-try"><span class="ln-try-k">🎮 Try it</span>
      <p>Play this on a real board in Battle Sim's <b>Learn to Play</b>, with a coach that tells you what to tap.</p>
      <ul>${one(L.sim)}${L.sim2?one(L.sim2):''}</ul>
      <div class="ln-try-a"><a class="nw-btn ln-main" href="${SIM}">⚔️ Practise it in Battle Sim</a>${L.extra?`<a class="nw-btn" href="${L.extra.href}">${E(L.extra.t)}</a>`:''}</div>
      <small>Battle Sim needs a free MHR Deck Lab account. These lessons don't.</small></aside>`;
  }
  function quizHTML(L, p){
    const ans = p.ans[L.slug] || {};
    return `<section class="ln-quiz" data-lnq="${E(L.slug)}"><h2>✅ Check yourself</h2>
      ${L.quiz.map((q,i)=>{
        const pick = ans[i], ok = pick === q.a;
        return `<div class="ln-q${pick!=null?(ok?' ok':' no'):''}" data-qi="${i}"><p><b>${i+1}.</b> ${E(q.q)}</p>
          <div class="ln-o">${q.o.map((o,j)=>`<button type="button" data-o="${j}" aria-pressed="${pick===j}"${pick===j?` class="${ok?'r':'w'}"`:''}>${E(o)}</button>`).join('')}</div>
          <div class="ln-why" ${pick==null?'hidden':''}>${pick==null?'':(ok?'<b>Right.</b> ':'<b>Not quite — try again.</b> ')+(ok?E(q.why):'')}</div></div>`;
      }).join('')}
      <div class="ln-qs">${p.done[L.slug]?'<span class="ln-ok">✓ Lesson complete</span>':`<button type="button" class="nw-btn" data-lnmark="${E(L.slug)}">Mark as complete</button><small>Answer every question correctly to complete the lesson automatically.</small>`}</div>
    </section>`;
  }
  function lessonHTML(L){
    const p = load();
    const i = LESSONS.indexOf(L), prev = LESSONS[i-1], next = LESSONS[i+1];
    const lastReady = READY[READY.length-1] === L;
    const crumbs = `<nav class="ln-crumb"><a href="#learn">Start Here</a> › Lesson ${L.n} of ${LESSONS.length-1}</nav>`;
    const dots = `<div class="ln-dots">${LESSONS.map(x=>`<a href="#learn/${x.slug}" class="${x===L?'on':''}${p.done[x.slug]?' ok':''}${x.soon?' soon':''}" title="${E(x.n+'. '+x.title)}">${x.n}</a>`).join('')}</div>`;
    const pn = `<nav class="ln-pn">${prev?`<a class="nw-btn" href="#learn/${prev.slug}">← ${prev.n}. ${E(prev.title)}</a>`:'<a class="nw-btn" href="#learn">← All lessons</a>'}${next?`<a class="nw-btn ln-main" href="#learn/${next.slug}" data-lnnext="${E(L.slug)}">${next.n}. ${E(next.title)}${next.soon?' (soon)':''} →</a>`:''}</nav>`;
    if(L.soon) return `${crumbs}${dots}<article class="ln-art"><span class="ln-kick">Lesson ${L.n} · coming soon</span><h1>${E(L.title)}</h1>
      <p class="ln-goal"><b>Goal:</b> ${E(L.goal)}</p><div class="pd-box"><b>This lesson is being written.</b> It will cover:<ul>${L.plan.map(x=>`<li>${E(x)}</li>`).join('')}</ul>
      Until then, the <a href="#panduan">Site Guide</a> and the <a href="#rules">Official Rules</a> cover these topics, and Battle Sim's <a href="#sim/rules">Rules tab</a> explains each keyword with examples.</div></article>${pn}`;
    const buy = (lastReady && window.MHRBuyUS && typeof window.MHRBuyUS.render === 'function') ? window.MHRBuyUS.render('k1-start-here') : '';
    return `${crumbs}${dots}<article class="ln-art">
      <span class="ln-kick">Lesson ${L.n} · about ${L.min} min · rules ${ref(L.ref)}</span>
      <h1>${E(L.title)}</h1>
      <p class="ln-goal"><b>Goal:</b> ${E(L.goal)}</p>
      <div class="ln-body pd-sec">${L.body()}</div>
      <section class="ln-terms"><h2>📖 Key terms</h2><dl>${L.terms.map(([k,v])=>`<div><dt><a href="#learn/glossary/${gid(k)}" title="Open in the Glossary">${E(k)}</a></dt><dd>${E(v)}</dd></div>`).join('')}</dl>
        <p class="ln-gl-more"><a href="#learn/glossary">All terms and keywords in the Glossary →</a></p></section>
      ${quizHTML(L, p)}
      ${tryBox(L)}
      ${lastReady?`<section class="ln-endbox"><h2>🎉 You're ready to play</h2><p>You know the board, a whole turn, battles, effects and keywords. Next: play a full game against the bot in Battle Sim, build your first deck, or find a Weekly Rush. You have finished all the lessons.</p>
        <div class="ln-try-a"><a class="nw-btn ln-main" href="#learn/next-steps">➡️ Continue: Next steps</a><a class="nw-btn" href="#learn/quiz">✅ Take the final quiz</a><a class="nw-btn" href="${SIM}">⚔️ Practise in Battle Sim</a><a class="nw-btn" href="#lgs">📅 Find a Weekly Rush</a></div>${buy?`<div class="st-actions ln-buy">${buy}</div>`:''}</section>`:''}
      <p class="ln-src">Rule numbers refer to the Marvel Hero Rush Comprehensive Rules. They are the same in CR 1.03 and CR 1.05 unless marked NEW. Written in plain words by MHR Deck Lab; if anything here differs from the rulebook or an official ruling, the official text wins. Full text: <a href="#rules">Official Rules 1.03</a>.</p>
    </article>${pn}`;
  }
  function indexHTML(){
    const p = load(), pr = progress(), nx = nextLesson();
    const pct = Math.round(pr.done / (pr.total||1) * 100);
    return `<div class="ln-hero">
      <span class="ln-kick">Start Here · free · no account needed</span>
      <h1>How to Play <em>Marvel Hero Rush</em></h1>
      <p class="lead">Short lessons with pictures and a quick quiz at the end of each. Made for complete beginners and for players coming from other card games. About 40 minutes in total.</p>
      <div class="ln-prog"><div class="ln-bar"><i style="width:${pct}%"></i></div><span>${pr.done} of ${pr.total} lessons complete${pr.done?'':' · progress is saved on this device'}</span></div>
      <div class="ln-try-a">${nx?`<a class="nw-btn ln-main" href="#learn/${nx.slug}">${pr.done?'▶ Continue':'▶ Start learning'}: ${nx.n}. ${E(nx.title)}</a>`:`<a class="nw-btn ln-main" href="#learn/next-steps">➡️ Continue: Next steps</a>`}<a class="nw-btn" href="${SIM}">🎮 Learn to Play in Battle Sim</a></div>
    </div>
    <ol class="ln-list">${LESSONS.map(L=>`<li class="${p.done[L.slug]?'ok':''}${L.soon?' soon':''}"><a href="#learn/${L.slug}">
      <span class="ln-n">${p.done[L.slug]?'✓':L.n}</span>
      <span class="ln-t"><b>${E(L.title)}</b><small>${L.soon?'Coming soon':E(L.goal)+' · '+L.min+' min'}</small></span><span class="ln-go">${L.soon?'Soon':p.done[L.slug]?'Review':'Open'} →</span></a></li>`).join('')}</ol>
    ${afterHTML(p)}
    <div class="pd-box ln-also"><b>Other ways to learn on MHR Deck Lab:</b>
      <ul><li><a href="${SIM}">Learn to Play in Battle Sim</a>: 5 interactive lessons on a real board, then practice against a bot (free account).</li>
      <li><a href="#panduan">Site Guide</a>: all the rules on one page, for quick reference.</li>
      <li><a href="#faq">Rules FAQ</a> and <a href="#sim/rules">Battle Sim Rules</a>: answers to common questions.</li></ul></div>`;
  }

  /* ---------------- v8.08 — halaman penutup: Glossary, Final quiz, Next steps ---------------- */
  const crumbX = t => `<nav class="ln-crumb"><a href="#learn">Start Here</a> › ${E(t)}</nav>`;
  function afterHTML(p, skip){
    const q = p && p.quiz;
    const T = (href, ic, t, d) => `<a class="ln-tile" href="${href}"><span class="ic" aria-hidden="true">${ic}</span><span><b>${t}</b><small>${d}</small></span></a>`;
    return `<section class="ln-after" aria-label="After the lessons"><h2>${skip?'More from Start Here':'After the lessons'}</h2><div class="ln-tiles">
      ${T('#learn/quiz','✅','Final quiz',`${QN} random questions from all lessons.${q&&q.best!=null?` Your best: ${q.best}/${QN}.`:''}`)}
      ${T('#learn/glossary','📖','Glossary','Every keyword and game term, with the lesson that explains it.')}
      ${skip==='starter-decks'?'':T('#learn/starter-decks','🃏','Which Starter Deck?','Compare SD01 to SD06 and pick a first deck.')}
      ${skip==='next-steps'?'':T('#learn/next-steps','➡️','Next steps','Build a deck, copy ideas from tournaments and practise in Battle Sim.')}
    </div></section>`;
  }
  const lessonLink = slug => { const L = lessonBy(slug); return L ? `<a href="#learn/${L.slug}">Lesson ${L.n}: ${E(L.title)}</a>` : ''; };

  function glossaryHTML(){
    const G = glossary(), nKw = G.filter(g=>g.kw).length;
    const letters = [];
    G.forEach(g=>{ const ch = (g.t.match(/[A-Za-z]/)||['#'])[0].toUpperCase(); let grp = letters.find(x=>x.ch===ch); if(!grp) letters.push(grp = { ch, items:[] }); grp.items.push(g); });
    const entry = g => `<div class="ln-gl-e${g.kw?' kw':''}" id="gl-${g.id}" data-s="${E((g.t+' '+g.d).toLowerCase())}" data-kw="${g.kw?1:0}">
        <dt>${E(g.t)}${g.kw?' <span class="ln-gl-tag">Keyword</span>':''}${g.ref?' '+ref(g.ref):''}<a class="ln-gl-a" href="#learn/glossary/${g.id}" aria-label="Link to ${E(g.t)}">#</a></dt>
        <dd>${E(g.d)}</dd>
        <dd class="ln-gl-l"><span>Learn it in:</span> ${g.ls.map(lessonLink).join(' · ')}</dd>
        ${g.sim.length?`<dd class="ln-gl-l"><span>Battle Sim rules:</span> ${g.sim.map(id=>`<a href="#sim/rules/${id}">${E(SIMT[id]||id)}</a>`).join(' · ')}</dd>`:''}
      </div>`;
    return `${crumbX('Glossary')}
      <div class="ln-hero"><span class="ln-kick">Start Here · ${G.length} terms · free · no account needed</span>
        <h1>Glossary</h1>
        <p class="lead">Every keyword from chapter 305 of the Comprehensive Rules and every term used in the lessons, in plain English. Each entry links back to the lesson that explains it.</p></div>
      <div class="ln-gl-tools">
        <label class="ln-gl-q"><span class="sr-only">Search the glossary</span><input type="search" id="lnGlQ" placeholder="Search terms, e.g. Weakness or COUNTER" autocomplete="off" enterkeyhint="search"></label>
        <div class="ln-gl-f" role="group" aria-label="Filter"><button type="button" data-glf="all" aria-pressed="true">All (${G.length})</button><button type="button" data-glf="kw" aria-pressed="false">Keywords (${nKw})</button></div>
      </div>
      <p class="ln-gl-none" id="lnGlNone" hidden>No term matches your search. Try a shorter word, or read the <a href="#panduan">Site Guide</a>.</p>
      <div class="ln-gl">${letters.map(grp=>`<section class="ln-gl-g" data-gl-g><h2>${grp.ch}</h2><dl>${grp.items.map(entry).join('')}</dl></section>`).join('')}</div>
      <p class="ln-src">Keyword numbers refer to chapter 305 of the Marvel Hero Rush Comprehensive Rules. Written in plain words by MHR Deck Lab (fan-made); if anything here differs from the rulebook or an official ruling, the official text wins. Battle Sim rules need a free MHR Deck Lab account; this page doesn't.</p>`;
  }
  function glFilter(w){
    const inp = w.querySelector('#lnGlQ'), fb = w.querySelector('[data-glf][aria-pressed="true"]');
    const q = (inp && inp.value || '').trim().toLowerCase(), kwOnly = fb && fb.dataset.glf === 'kw';
    let any = 0;
    w.querySelectorAll('[data-gl-g]').forEach(sec=>{
      let n = 0;
      sec.querySelectorAll('.ln-gl-e').forEach(e=>{ const ok = (!q || e.dataset.s.includes(q)) && (!kwOnly || e.dataset.kw === '1'); e.hidden = !ok; if(ok) n++; });
      sec.hidden = !n; any += n;
    });
    const none = w.querySelector('#lnGlNone'); if(none) none.hidden = !!any;
  }

  function finalQuizHTML(){
    const p = load(), best = p.quiz && p.quiz.best;
    const head = `${crumbX('Final quiz')}<div class="ln-hero"><span class="ln-kick">Start Here · ${QN} questions · free · no account needed</span><h1>Final quiz</h1>`;
    if(!QZ) return `${head}
      <p class="lead">${QN} random questions from the lessons' "Check yourself" sections, at least one from every lesson. You see the answer after each question and your score at the end, with the lessons worth reading again.</p>
      ${best!=null?`<p class="ln-qz-best">Your best score on this device: <b>${best}/${QN}</b></p>`:''}
      <div class="ln-try-a"><button type="button" class="nw-btn ln-main" data-qz="start">▶ Start the quiz</button><a class="nw-btn" href="#learn">Back to the lessons</a></div>
      <small class="ln-qz-note">Your score stays on this device only. Nothing is sent to a server, and you don't need an account.</small></div>`;
    const n = QZ.qs.length;
    if(QZ.i >= n){
      const right = QZ.picks.filter((j,i)=>j === QZ.qs[i].a).length;
      const wrong = QZ.qs.map((q,i)=>({ q, j:QZ.picks[i] })).filter(x=>x.j !== x.q.a);
      const bySlug = {}; wrong.forEach(x=>{ bySlug[x.q.slug] = (bySlug[x.q.slug]||0) + 1; });
      const review = READY.filter(L=>bySlug[L.slug]);
      const msg = right === n ? 'Perfect score. You\'re ready to play.' : right >= 8 ? 'Great result. A quick look at the lessons below and you\'ve got it all.' : right >= 5 ? 'Good start. Read the lessons below again, then try once more.' : 'Worth another read. Go through the lessons below, then try again.';
      return `${head}<div class="ln-qz-score" role="status"><b>${right}<small>/${n}</small></b><span>${msg}</span></div>
        ${p.quiz && p.quiz.best!=null?`<p class="ln-qz-best">Best on this device: <b>${p.quiz.best}/${QN}</b></p>`:''}</div>
        ${review.length?`<section class="ln-quiz"><h2>📚 Lessons to read again</h2><ul class="ln-qz-rev">${review.map(L=>`<li><a href="#learn/${L.slug}">Lesson ${L.n}: ${E(L.title)}</a> <small>${bySlug[L.slug]} wrong</small></li>`).join('')}</ul></section>`:''}
        ${wrong.length?`<section class="ln-quiz"><h2>Your mistakes</h2>${wrong.map(x=>`<div class="ln-q no"><p>${E(x.q.q)}</p><div class="ln-why"><b>Your answer:</b> ${E(x.q.o[x.j])}<br><b class="ok">Right answer:</b> ${E(x.q.o[x.q.a])}<br>${E(x.q.why)}</div></div>`).join('')}</section>`:''}
        <div class="ln-try-a"><button type="button" class="nw-btn ln-main" data-qz="start">↻ Try 10 new questions</button><a class="nw-btn" href="#learn/next-steps">➡️ Next steps</a><a class="nw-btn" href="#learn/glossary">📖 Glossary</a></div>
        <small class="ln-qz-note">Your score stays on this device only. Nothing is sent to a server.</small>`;
    }
    const q = QZ.qs[QZ.i], pick = QZ.picks[QZ.i], answered = pick != null, ok = pick === q.a, L = lessonBy(q.slug);
    return `${head}<div class="ln-prog"><div class="ln-bar"><i style="width:${Math.round(QZ.i/n*100)}%"></i></div><span>Question ${QZ.i+1} of ${n}</span></div></div>
      <section class="ln-quiz ln-qz" aria-live="polite">
        <div class="ln-q${answered?(ok?' ok':' no'):''}"><p><b>${QZ.i+1}.</b> ${E(q.q)}</p>
          <div class="ln-o">${q.o.map((o,j)=>`<button type="button" data-qzo="${j}" aria-pressed="${pick===j}"${answered?' disabled':''}${answered&&j===q.a?' class="r"':answered&&j===pick?' class="w"':''}>${E(o)}</button>`).join('')}</div>
          ${answered?`<div class="ln-why"><b>${ok?'Right.':'Not quite.'}</b> ${ok?'':'The right answer is <b class="ok">'+E(q.o[q.a])+'</b>. '}${E(q.why)}<br><small>From ${lessonLink(q.slug)}</small></div>`:''}
        </div>
        <div class="ln-qs">${answered?`<button type="button" class="nw-btn ln-main" data-qz="next">${QZ.i+1 < n ? 'Next question →' : 'See my score →'}</button>`:`<small>Pick an answer. ${L?'This question is from Lesson '+L.n+'.':''}</small>`}</div>
      </section>`;
  }

  function nextHTML(){
    const pr = progress(), all = pr.total && pr.done >= pr.total, nx = nextLesson();
    const step = (ic, t, d, links) => `<li class="ln-ns"><span class="ic" aria-hidden="true">${ic}</span><div><h2>${t}</h2><p>${d}</p><div class="ln-try-a">${links}</div></div></li>`;
    return `${crumbX('Next steps')}
      <div class="ln-hero"><span class="ln-kick">Start Here · Next steps</span>
        <h1>${all?'You know the rules. <em>What next?</em>':'Next steps'}</h1>
        <p class="lead">${all?'You finished every lesson. Here is how to get from the rules to real games.':`You have finished ${pr.done} of ${pr.total} lessons. You can look ahead here, or <a href="#learn${nx?'/'+nx.slug:''}">continue learning</a> first.`}</p></div>
      <ol class="ln-nsl">
        ${step('🃏','Pick a starter deck','Each starter deck is built around one colour. Compare all six and see which one suits you, or two players learning together.',
          '<a class="nw-btn ln-main" href="#learn/starter-decks">Which Starter Deck?</a>')}
        ${step('🛠','Build your first deck','The Deck Builder counts your 50 Characters, colours and copies for you, and warns you before you share a deck that breaks a rule.',
          '<a class="nw-btn ln-main" href="#build">Open the Deck Builder</a><a class="nw-btn" href="#learn/your-first-deck">Tips for a first deck</a>')}
        ${step('🏆','Look at decks that win','Tournament Decks lists decklists from real events. Open one to see the cards, or copy it into the Deck Builder as a starting point.',
          '<a class="nw-btn ln-main" href="#tourney">Open Tournament Decks</a>')}
        ${step('⚔️','Practise in Battle Sim','Play on a real board with every rule handled for you. Start with <b>Learn to Play</b> (5 short interactive lessons with a coach), then play a full game against a bot. Battle Sim needs a free MHR Deck Lab account.',
          `<a class="nw-btn ln-main" href="${SIM}">1. Learn to Play</a><a class="nw-btn" href="#sim/practice">2. Practise against a bot</a>`)}
        ${step('📅','Play in person','Find a Weekly Rush at a local game store. Bring your 50-card deck and 9 Rush Points.',
          '<a class="nw-btn" href="#lgs">Find a Weekly Rush</a>')}
      </ol>
      <div class="pd-box ln-soon"><b>Coming soon on MHR Deck Lab:</b> <b>Where to buy</b>: where to find Marvel Hero Rush products.</div>
      ${afterHTML(load(), 'next-steps')}
      <div class="pd-box ln-also"><b>Keep learning:</b><ul><li><a href="#panduan">Site Guide</a>: all the rules on one page.</li><li><a href="#faq">Rules FAQ</a>: answers to common questions.</li><li><a href="#rules">Official Rules 1.03</a>: the full rulebook.</li></ul></div>`;
  }

  /* ---------------- v8.16 — K2 "Which Starter Deck should you buy?" (#learn/starter-decks) ----------------
     Penilaian = bacaan kami dari teks kartu resmi Inggris di cards.js, BUKAN hasil turnamen; tanpa harga/stok.
     n = jumlah kartu unik (dari 18) yang teksnya memuat RETREAT, prune atau VOID (huruf besar/kecil persis);
     hf = jumlah kartu "Hero File" tanpa teks. tools/check_learn.js menghitung ulang keduanya dari cards.js.
     Nomor kartu yang disebut di teks juga dicek ada di cards.js. SD05/SD06 belum punya nama resmi: pakai kode + warna. */
  const gl = (id, t) => `<a href="#learn/glossary/${id}">${t}</a>`;
  const CX = ['', 'Easier', 'Medium', 'Harder'];
  const SD = [
    { k:'SD01', set:'REALITY', col:'Red', cls:'merah', cover:'Iron Man', cx:1, n:4, hf:2, style:'Attach and boost',
      how:`Many cards <b>attach</b> to one of your characters: the Hulk Buster cards (SD01-002, SD01-009, SD01-016) and Black Widow SD01-010, and most of them then give that character more R or Power. Thor SD01-017 gets ${gl('double-attack','Double Attack')} if it is your only card in BATTLE. Iron Man SD01-007 and SD01-014 can lower the Power of an opponent's character when you CALL them.`,
      cap:'The cover card. Its effect uses the cards attached to it.', good:'Players who like one big, boosted character.' },
    { k:'SD02', set:'MIND', col:'Yellow', cls:'kuning', cover:'Ultron', cx:2, n:6, hf:2, style:'Recycle small Machines',
      how:`Small <b>Lv1 Machine</b> characters keep coming back from your ${gl('retreat-area','RETREAT')}: War Machine SD02-010 and Vision SD02-015 place one into your ${gl('base','BASE')}, and Iron Man SD02-006 attaches two of them to itself, then moves one to BASE each turn. Ultron SD02-001 gets Power for every set card in your BASE. Vision SD02-009 and War Machine SD02-017 give an opponent's character Power-1000.`,
      cap:'The cover card: Power+1000 for each set card in your BASE.', good:'Players who like building up their BASE and reusing cards.' },
    { k:'SD03', set:'SPACE', col:'Blue', cls:'biru', cover:'Captain America', cx:1, n:3, hf:2, bbm:4, style:'Move and react',
      how:`Several cards do something when they take a ${gl('battle-base-move','BATTLE-BASE Move')}: Nick Fury SD03-003, Captain America SD03-005 and Ant-Man SD03-007. Scarlet Witch SD03-018 can give one at the end of the turn. Falcon SD03-002 moves an opponent's character from a WING to their BASE. Captain America SD03-001 is a ${gl('counter','COUNTER')} that adds the Power of one of your opponent's characters to its own.`,
      cap:'The cover card: a COUNTER you can CALL on your opponent\'s turn.', good:'Players who like moving characters around and answering on the opponent\'s turn.' },
    { k:'SD04', set:'TIME', col:'Green', cls:'hijau', cover:'Loki', cx:2, n:6, hf:2, bbm:5, style:'Discard for value',
      how:`Some cards work from your ${gl('retreat-area','RETREAT')}: Baron Zemo SD04-008 and Captain America SD04-009 and SD04-014 do something when an effect makes you discard them. The Ant-Man cards (SD04-003, SD04-005, SD04-015) ${gl('prune','prune')} themselves from RETREAT for an effect. New Captain America SD04-004 has ${gl('block','BLOCK')}, and Winter Soldier SD04-017 and SD04-018 react to a BATTLE-BASE Move.`,
      cap:'The cover card: attaches to a Human character, changes its R to 0 and gives it Power+1000.', good:'Players who like combos and planning a few turns ahead.' },
    { k:'SD05', set:'', col:'Orange', cls:'orange', cover:'Odin', cx:3, n:8, hf:0, style:'Push opponents back',
      how:`Heimdall SD05-014 and Sif SD05-010 and SD05-011 move an opponent's character to their BASE. Sif SD05-012 has ${gl('block','BLOCK')}, but its text says it cannot be called. The Hela cards (SD05-016, SD05-017, SD05-018) use characters from your RETREAT, and many cards ask you to discard the top card of your deck or a card from your hand.`,
      cap:'The cover card (UNIQUE): at the end of your turn, it lowers the Power of an opponent\'s character in BASE.', good:'Players who have finished the lessons and like controlling the board.' },
    { k:'SD06', set:'', col:'Purple', cls:'purple', cover:'Thanos', cx:3, n:14, hf:0, style:'Fuel from RETREAT',
      how:`Thanos SD06-001 and the Black Order cards SD06-002 to SD06-006 can ${gl('prune','prune')} a purple character in your RETREAT when you CALL them, for an extra effect. The Cabal cards SD06-014, SD06-015 and SD06-016 do something when your effect moves them from RETREAT to ${gl('void','VOID')}. Thanos also has ${gl('onslaught','ONSLAUGHT')}.`,
      cap:'The cover card: UNIQUE and ONSLAUGHT, plus a prune effect when you CALL it.', good:'Players who like long combos and don\'t mind reading every card.' }
  ];
  const sdBuy = (...ks) => {
    const B = window.MHRBuyUS; if(!B || typeof B.render !== 'function') return '';
    if(!ks.every(k=>B.render('k2-starter', k))) return '';
    const h = B.render('k2-starter', ks[0]);
    return h ? `<div class="st-actions ln-buy">${h}</div>` : '';
  };
  function starterHTML(){
    const name = d => `${d.k}${d.set?' '+d.set:''}`;
    const sw = d => `<span class="ln-sw" style="background:var(--${d.cls})" aria-hidden="true"></span>${d.col}`;
    const pips = d => `<span class="ln-pip" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=d.cx?'on':''}"></i>`).join('')}</span>`;
    const cx = d => `${pips(d)}<b>${CX[d.cx]}</b> <small>${d.n} of 18 cards use RETREAT, prune or VOID</small>`;
    const row = d => `<tr><td data-l="Deck"><a href="#learn/starter-decks/${d.k.toLowerCase()}">${name(d)}</a></td><td data-l="Colour">${sw(d)}</td><td data-l="Cover">${d.cover}</td><td data-l="Play style">${d.style}</td><td data-l="Complexity">${cx(d)}</td></tr>`;
    const deck = d => `<section class="ln-sd" id="sd-${d.k.toLowerCase()}">
        <h2>${sw(d)} · ${name(d)} <small>${d.cover}</small></h2>
        <p class="ln-sd-meta"><b>${d.style}</b> · ${cx(d)}${d.hf?` · ${d.hf} Hero File cards with no text`:''}</p>
        <div class="ln-cards">${cardBox(d.k+'-001', d.cap)}</div>
        <p>${d.how}</p>
        <p><b>Good for:</b> ${d.good}</p>
        <div class="ln-try-a"><a class="nw-btn" href="#set/${d.k}">See all 18 cards in ${d.k}</a></div>
        ${sdBuy(d.k)}
      </section>`;
    return `${crumbX('Starter Decks')}
      <div class="ln-hero"><span class="ln-kick">Start Here · Starter Decks · free · no account needed</span>
        <h1>Which <em>Starter Deck</em> should you buy?</h1>
        <p class="lead">Marvel Hero Rush has six starter decks, SD01 to SD06. Each is built around <b>one colour</b> and one cover character, so any of them is a good way to learn. They differ in how they play and in how much there is to read on each card.</p></div>
      <div class="pd-box ln-tip ln-pick"><b>Not sure? Start here.</b>
        <ul><li><b>New to card games:</b> start with <a href="#learn/starter-decks/sd03">SD03</a> (Blue, Captain America). It has the fewest cards that use RETREAT, prune or VOID (3 of 18) and two Hero File cards with no text, which are easy to learn with. Next: <a href="#learn/starter-decks/sd01">SD01</a> (Red, Iron Man), with 4 of 18.</li>
        <li><b>Two players:</b> <a href="#learn/starter-decks/sd03">SD03</a> + <a href="#learn/starter-decks/sd04">SD04</a> (Blue vs Green). <a href="#learn/starter-decks/duo">See why below</a>.</li>
        <li><b>Already played the lessons or another card game:</b> any deck works. Pick the colour or character you like best.</li>
        <li><b>Want the newest decks:</b> <a href="#learn/starter-decks/sd05">SD05</a> (Orange, Odin) and <a href="#learn/starter-decks/sd06">SD06</a> (Purple, Thanos), released in Indonesia on 14 November 2026. Their card text is longer, so they suit players who know the basics.</li></ul></div>
      <section class="ln-sdt"><h2>All six at a glance</h2>
        <table class="pd-table ln-sdtab"><thead><tr><th>Deck</th><th>Colour</th><th>Cover</th><th>Play style</th><th>Text complexity</th></tr></thead>
        <tbody>${SD.map(row).join('')}</tbody></table>
        <p class="ln-sd-note"><b>Text complexity</b> is our read from the card text, not tournament results: how many of the 18 cards use RETREAT, prune or VOID (see Lesson 2, <a href="#learn/the-board">The board</a>), and whether the deck has Hero File cards with no effect text. It does not say which deck is stronger.</p></section>
      ${SD.map(deck).join('')}
      <section class="ln-sd ln-duo" id="sd-duo"><h2>👥 Two players learning together</h2>
        <p>Buy two different starter decks, one for each player, and learn by playing them against each other.</p>
        <ul><li><b>Our pick: SD03 + SD04</b> (Blue vs Green). Both decks are built around ${gl('battle-base-move','BATTLE-BASE Move')} (${SD[2].bbm} cards in SD03, ${SD[3].bbm} in SD04) and share the same characters: Captain America, New Captain America, Ant-Man, Hawkeye and Nick Fury. SD04 has more to read: ${SD[3].n} of its 18 cards use RETREAT, prune or VOID, against ${SD[2].n} in SD03, so give Green to the player who knows the basics.</li>
        <li><b>Newest pair: SD05 + SD06</b> (Orange vs Purple). Released together; more to read on each card. PB02 is a promo pack that is not sold on its own: in Indonesia it came with a purchase of SD05 or SD06. Ask your store whether it is included.</li></ul>
        <p>Later, Blue and Green can become one deck: a deck can use up to <b>2 colours</b> ${ref('101.1')}, so you can mix SD03 and SD04 (or any two starter decks of different colours) in the <a href="#build">Deck Builder</a>, which checks the rules for you.</p>
        ${sdBuy('SD03','SD04')}</section>
      <ol class="ln-nsl">
        <li class="ln-ns"><span class="ic" aria-hidden="true">🛠</span><div><h2>Build on it</h2><p>Put your starter deck into the Deck Builder and change a few cards at a time.</p><div class="ln-try-a"><a class="nw-btn ln-main" href="#build">Open the Deck Builder</a></div></div></li>
        <li class="ln-ns"><span class="ic" aria-hidden="true">🏆</span><div><h2>See what wins</h2><p>Tournament Decks shows decklists from real events. Look for decks in your starter deck's colour.</p><div class="ln-try-a"><a class="nw-btn" href="#tourney">Open Tournament Decks</a></div></div></li>
        <li class="ln-ns"><span class="ic" aria-hidden="true">➡️</span><div><h2>Keep going</h2><p>Practise in Battle Sim and find a Weekly Rush.</p><div class="ln-try-a"><a class="nw-btn" href="#learn/next-steps">Next steps</a></div></div></li>
      </ol>
      <div class="pd-box ln-soon"><b>Coming soon on MHR Deck Lab:</b> <b>Where to buy</b>: where to find Marvel Hero Rush products.</div>
      ${afterHTML(load(), 'starter-decks')}
      <p class="ln-src">Written by MHR Deck Lab (fan-made) from the official English card text. Play styles and complexity are our read from the card text, not tournament results; we don't list prices or stock. SD05 and SD06 have no official English name yet, so we call them by code and colour.</p>`;
  }

  function render(sub){
    const w = $q('#learnWrap'); if(!w) return;
    const s = String(sub||'').toLowerCase(), parts = s.split('/');
    const L = sub ? LESSONS.find(x=>x.slug === s) : null;
    const X = !L && EXTRA[parts[0]] ? EXTRA[parts[0]] : null;
    try{
      if(X){
        setMeta(extraTitle(X), X.desc);
        if(X.slug === 'glossary'){
          w.innerHTML = glossaryHTML();
          const id = parts[1], el = id && w.querySelector('#gl-' + id.replace(/[^a-z0-9-]/g,''));
          if(el){ el.classList.add('on'); setTimeout(()=>el.scrollIntoView({ block:'center' }), 40); }
          else if(typeof window.scrollTo === 'function') window.scrollTo(0, 0);
        } else if(X.slug === 'quiz'){ w.innerHTML = finalQuizHTML(); }
        else if(X.slug === 'starter-decks'){   /* v8.16 — #learn/starter-decks/<sd01..sd06> menggulir ke deck itu */
          w.innerHTML = starterHTML();
          const id = parts[1], el = id && w.querySelector('#sd-' + id.replace(/[^a-z0-9]/g,''));   /* sd01..sd06, duo */
          if(el) setTimeout(()=>el.scrollIntoView({ block:'start' }), 40);
          else if(typeof window.scrollTo === 'function') window.scrollTo(0, 0);
        }
        else w.innerHTML = nextHTML();
      } else if(L){
        const p = load(); p.last = L.slug; save(p);
        setMeta(pageTitle(L), L.short);
        w.innerHTML = lessonHTML(L);
      } else {
        setMeta(INDEX_TITLE, INDEX_DESC);
        w.innerHTML = indexHTML();
      }
    }catch(e){
      w.innerHTML = '<div class="pd-box warn"><b>This page could not be shown.</b> Please reload, or read the <a href="#panduan">Site Guide</a> instead.</div>';
      if(window.console) console.error('learn-ui', e);
    }
  }

  /* klik: jawaban kuis, tandai selesai, Next, langkah Walk through */
  if(typeof document !== 'undefined') document.addEventListener('click', e=>{
    const w = e.target.closest && e.target.closest('#learnWrap'); if(!w) return;
    /* v8.08 — final quiz */
    const qz = e.target.closest('[data-qz],[data-qzo]');
    if(qz){
      if(qz.dataset.qz === 'start'){ QZ = { qs:pickQuiz(), i:0, picks:[] }; }
      else if(qz.dataset.qz === 'next' && QZ){
        QZ.i++;
        if(QZ.i >= QZ.qs.length){
          const right = QZ.picks.filter((j,i)=>j === QZ.qs[i].a).length, p = load();
          const old = p.quiz || {}; p.quiz = { best: Math.max(old.best||0, right), last: right, runs: (old.runs||0) + 1 }; save(p);
        }
      } else if(qz.dataset.qzo != null && QZ && QZ.picks[QZ.i] == null){ QZ.picks[QZ.i] = +qz.dataset.qzo; }
      else return;
      w.innerHTML = finalQuizHTML();
      const focus = w.querySelector('[data-qz="next"]') || w.querySelector('[data-qzo]') || w.querySelector('.ln-qz-score');
      if(qz.dataset.qz){ const top = w.querySelector('.ln-hero'); if(top && top.scrollIntoView) top.scrollIntoView({ block:'start' }); }
      if(focus && focus.focus) focus.focus({ preventScroll: !qz.dataset.qz });
      return;
    }
    /* v8.08 — glossary: filter Keyword / All */
    const gf = e.target.closest('[data-glf]');
    if(gf){ w.querySelectorAll('[data-glf]').forEach(b=>b.setAttribute('aria-pressed', String(b === gf))); glFilter(w); return; }
    const wg = e.target.closest('[data-wgo]');
    if(wg){ const box = wg.closest('[data-lnwalk]'); if(box) walkGo(box, +wg.dataset.wgo); return; }
    const ob = e.target.closest('.ln-q [data-o]');
    if(ob){
      const qs = ob.closest('[data-lnq]'), slug = qs.dataset.lnq, L = LESSONS.find(x=>x.slug===slug); if(!L) return;
      const qi = +ob.closest('.ln-q').dataset.qi, j = +ob.dataset.o, q = L.quiz[qi];
      const p = load(); p.ans[slug] = p.ans[slug] || {}; p.ans[slug][qi] = j;
      if(L.quiz.every((qq,i)=>p.ans[slug][i] === qq.a)) p.done[slug] = 1;
      save(p);
      const box = ob.closest('.ln-q'), ok = j === q.a;
      box.className = 'ln-q ' + (ok ? 'ok' : 'no');
      box.querySelectorAll('[data-o]').forEach(b=>{ b.className = +b.dataset.o === j ? (ok?'r':'w') : ''; b.setAttribute('aria-pressed', String(+b.dataset.o === j)); });
      const why = box.querySelector('.ln-why'); why.hidden = false;
      why.innerHTML = ok ? '<b>Right.</b> ' + E(q.why) : '<b>Not quite — try again.</b>';
      if(p.done[slug]){ const st = qs.querySelector('.ln-qs'); if(st) st.innerHTML = '<span class="ln-ok">✓ Lesson complete</span>'; }
      return;
    }
    const mk = e.target.closest('[data-lnmark]');
    if(mk){ const p = load(); p.done[mk.dataset.lnmark] = 1; save(p); const st = mk.closest('.ln-qs'); if(st) st.innerHTML = '<span class="ln-ok">✓ Lesson complete</span>'; }
  });

  /* keyboard: ← → saat fokus ada di dalam Walk through (tombol tetap bisa Tab + Enter/Spasi) */
  if(typeof document !== 'undefined') document.addEventListener('keydown', e=>{
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if(e.altKey || e.ctrlKey || e.metaKey) return;
    const box = e.target.closest && e.target.closest('[data-lnwalk]'); if(!box) return;
    e.preventDefault(); walkGo(box, e.key === 'ArrowRight' ? 1 : -1);
  });

  /* v8.08 — pencarian glossary: saring DOM langsung (tanpa render ulang, fokus & keyboard HP tetap) */
  if(typeof document !== 'undefined') document.addEventListener('input', e=>{
    if(!e.target || e.target.id !== 'lnGlQ') return;
    const w = e.target.closest('#learnWrap'); if(w) glFilter(w);
  });

  const slugFromHash = h => { const m = /^#learn\/([a-z0-9-]+)$/.exec(h||''); return m && LESSONS.some(L=>L.slug===m[1]) ? m[1] : null; };
  const api = { render, leave, progress, allDone, nextLesson, slugFromHash, lessons: LESSONS, NEWNOTE,
    glossary, cardKeywords, gid, mat: svgMat, extra: EXTRA, extraTitle, KW, SIMT, QN, bank: BANK, pickQuiz,
    starters: SD,   /* v8.16 */
    views: { index: indexHTML, lesson: lessonHTML, glossary: glossaryHTML, quiz: finalQuizHTML, next: nextHTML, starter: starterHTML } };   /* v8.08 */
  if(typeof window !== 'undefined'){ window.MHRLearn = api; window.renderLearn = render; }
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
})();
