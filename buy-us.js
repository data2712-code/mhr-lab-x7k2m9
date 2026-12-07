/* ===================================================================
   MHR DECK LAB — buy-us.js (v8.03)
   Tombol "Buy in the US" + label afiliasi. Dipakai ulang di halaman Set
   (set-ui.js) dan nanti di halaman K1/K2/K3/K4/K7.
   -------------------------------------------------------------------
   SAKLAR: komponen MATI secara default (enabled:false). Selama mati,
   render() mengembalikan '' sehingga tidak ada tombol maupun label di situs.
   Aktifkan hanya setelah (1) G4F mengirim link afiliasi resmi, (2) produk MHR
   benar-benar bisa dibeli di G4F. Lalu isi CFG.url dan ubah enabled:true.
   -------------------------------------------------------------------
   Aturan konten (CLAUDE.md): G4F ditulis "US retailer", bukan "official
   partner" / "authorized distributor". Label afiliasi wajib (FTC).
   UTM: utm_source=mhrdecklab, utm_medium=affiliate, utm_campaign=<halaman>,
   supaya klik bisa dicocokkan dengan backend Shopify G4F. Parameter yang
   sudah ada di CFG.url (mis. ?ref=...) dipertahankan.
   =================================================================== */
(function(){
  const CFG = {
    enabled: false,          // saklar utama
    url: '',                 // link afiliasi G4F (https://...), diisi Data
    retailer: 'Goods4Fans',  // nama toko di label
    sets: null               // null = semua set; atau ['SD01','BP01'] = hanya set yang distok toko
  };
  const E = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function buildUrl(campaign){
    if(!CFG.url) return '';
    try{
      const u = new URL(CFG.url);
      if(u.protocol !== 'https:') return '';
      u.searchParams.set('utm_source', 'mhrdecklab');
      u.searchParams.set('utm_medium', 'affiliate');
      u.searchParams.set('utm_campaign', String(campaign||'site').toLowerCase().replace(/[^a-z0-9_-]+/g,'-'));
      return u.toString();
    }catch(e){ return ''; }
  }

  /* campaign: nama halaman (mis. 'set-sd01', 'k2-starter'); setKode: opsional,
     dicek terhadap CFG.sets. Mengembalikan HTML (tombol + label) atau ''. */
  function render(campaign, setKode){
    if(!CFG.enabled) return '';
    if(setKode && Array.isArray(CFG.sets) && !CFG.sets.includes(String(setKode).toUpperCase())) return '';
    const href = buildUrl(campaign);
    if(!href) return '';
    return `<span class="buyus"><a class="nw-btn buyus-btn" href="${E(href)}" target="_blank" rel="sponsored nofollow noopener" data-buyus="${E(campaign)}">🛒 Buy in the US</a>`
      + `<small class="buyus-note">Affiliate link to ${E(CFG.retailer)}, a US retailer. We may earn a commission when you buy through this link, at no extra cost to you.</small></span>`;
  }

  window.MHRBuyUS = { config: CFG, render, buildUrl };
})();
