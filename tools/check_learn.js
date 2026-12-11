#!/usr/bin/env node
/* =====================================================================
   check_learn.js — MHR Deck Lab v8.08
   =====================================================================
   Pemeriksaan cepat Start Here (learn-ui.js) tanpa browser:
     1. Setiap entri Rules Battle Sim yang ditaut glossary (KW.sim, TERM_SIM) ada di
        sim/sim-rules.js, judulnya (SIMT) sama dengan en[0], dan cocok dengan rute
        #sim/rules/<id> di sim-host.js (VIEW_RE).
     2. Id glossary unik; setiap pelajaran asal ada.
     3. Semua tautan href="#..." di daftar, tiap pelajaran, glossary, kuis dan Next steps
        menuju halaman yang dikenal (PAGES di index.html, pelajaran, glossary/<id>, rute sim).
     4. Bank kuis: tiap soal punya jawaban yang valid; pickQuiz() memberi 10 soal unik dari
        semua pelajaran.
     5. (v8.16) Starter Decks: jumlah kartu RETREAT/prune/VOID dan Hero File per deck dihitung
        ulang dari cards.js; semua nomor kartu yang disebut ada.
   Jalankan: node tools/check_learn.js   (keluar dengan kode 1 bila ada masalah)
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
const api = require(path.join(ROOT, 'learn-ui.js'));
global.document = {};
require(path.join(ROOT, 'sim', 'sim-rules.js'));
const SIM = window.MHRSimRules.list;

const bad = [];
const ok = (cond, msg) => { if (!cond) bad.push(msg); };

/* 1 — Rules Battle Sim */
const hostSrc = fs.readFileSync(path.join(ROOT, 'sim-host.js'), 'utf8');
const VIEW_RE = new RegExp(/const VIEW_RE = \/(.*)\/;/.exec(hostSrc)[1]);
const G = api.glossary();
const simIds = new Set(G.flatMap(g => g.sim));
for (const id of simIds) {
  const r = SIM.find(x => x.id === id);
  ok(r, `sim rule ${id} tidak ada di sim/sim-rules.js`);
  if (r) ok(api.SIMT[id] === r.en[0], `judul ${id} berbeda: "${api.SIMT[id]}" vs "${r.en[0]}"`);
  ok(VIEW_RE.test('rules/' + id), `rute #sim/rules/${id} tidak diterima sim-host.js`);
}

/* 2 — glossary */
const ids = G.map(g => g.id);
ok(new Set(ids).size === ids.length, 'id glossary ganda: ' + ids.filter((x, i) => ids.indexOf(x) !== i).join(', '));
const slugs = new Set(api.lessons.map(L => L.slug));
G.forEach(g => { ok(g.ls.length, `${g.t}: tanpa pelajaran asal`); g.ls.forEach(s => ok(slugs.has(s), `${g.t}: pelajaran ${s} tidak ada`)); });
api.lessons.forEach(L => L.terms.forEach(([t]) => ok(ids.includes(api.gid(t)), `Key term "${t}" (${L.slug}) tidak ada di glossary`)));
ok(!api.lessons.some(L => api.extra[L.slug]), 'slug pelajaran bentrok dengan glossary/quiz/next-steps');

/* 3 — tautan */
const idx = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');   // v8.35: skrip utama pindah dari index.html ke app.js
const PAGES = eval(/const PAGES = (\[[^\]]*\])/.exec(idx)[1]);
const GUIDE = /^(panduan|faq|errata|rules)(\/.*)?$/;
function known(h) {
  if (/^learn$/.test(h)) return true;
  let m = /^learn\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(h);
  if (m) return m[2] ? ((m[1] === 'glossary' && ids.includes(m[2])) || (m[1] === 'starter-decks' && (m[2] === 'duo' || api.starters.some(d => d.k.toLowerCase() === m[2])))) : (slugs.has(m[1]) || !!api.extra[m[1]]);
  m = /^sim\/(.*)$/.exec(h); if (m) return VIEW_RE.test(m[1]);
  m = /^set\/([A-Z0-9]+)$/.exec(h); if (m) return true;
  if (GUIDE.test(h)) return true;
  return PAGES.includes(h);
}
const pages = { index: api.views.index(), glossary: api.views.glossary(), quiz: api.views.quiz(), next: api.views.next(), starter: api.views.starter() };
api.lessons.forEach(L => { pages['lesson ' + L.slug] = api.views.lesson(L); });
let n = 0;
for (const [k, html] of Object.entries(pages)) {
  for (const m of html.matchAll(/href="#([^"]*)"/g)) { n++; ok(known(m[1]), `${k}: tautan tidak dikenal #${m[1]}`); }
}

/* 5 — v8.16 K2 Starter Decks: hitungan & nomor kartu cocok dengan cards.js */
require(path.join(ROOT, 'cards.js'));
const CARDS = window.CARDS;
ok(api.starters.length === 6, 'starters: harus 6 deck (SD01–SD06)');
api.starters.forEach(d => {
  const cs = CARDS.filter(c => c.s === d.k);
  ok(cs.length === 18, `${d.k}: ${cs.length} kartu, bukan 18 (teks "of 18" perlu diubah)`);
  const n = cs.filter(c => /RETREAT|prune|VOID/.test(c.e_en || '')).length;
  ok(n === d.n, `${d.k}: n=${d.n}, cards.js menghitung ${n} kartu dengan RETREAT/prune/VOID`);
  const hf = cs.filter(c => /no effect text/i.test(c.e_en || '')).length;
  ok(hf === d.hf, `${d.k}: hf=${d.hf}, cards.js menghitung ${hf} kartu Hero File tanpa teks`);
  if (d.bbm != null) { const b = cs.filter(c => /BATTLE-BASE Move/.test(c.e_en || '')).length; ok(b === d.bbm, `${d.k}: bbm=${d.bbm}, cards.js menghitung ${b} kartu BATTLE-BASE Move`); }
  ok(CARDS.some(c => c.no === d.k + '-001'), `${d.k}-001 (kartu sampul) tidak ada di cards.js`);
  for (const m of d.how.matchAll(/\b(SD0\d-\d{3})\b/g)) ok(CARDS.some(c => c.no === m[1]), `${d.k}: kartu ${m[1]} tidak ada di cards.js`);
});
ok(api.starters[2].k === 'SD03' && api.starters[3].k === 'SD04', 'starters: urutan SD berubah (teks bundle memakai SD[2]/SD[3])');
ok(/k2-starter/.test(fs.readFileSync(path.join(ROOT, 'learn-ui.js'), 'utf8')), "starter-decks: kampanye 'k2-starter' hilang");

/* 4 — kuis */
const bank = api.bank();
bank.forEach(q => ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length, `soal tanpa jawaban valid: ${q.q}`));
for (let i = 0; i < 200; i++) {
  const p = api.pickQuiz();
  ok(p.length === api.QN && new Set(p).size === api.QN, 'pickQuiz: jumlah/duplikat salah');
  ok(new Set(p.map(q => q.slug)).size === api.lessons.filter(L => !L.soon).length, 'pickQuiz: tidak semua pelajaran terwakili');
}

if (bad.length) { console.error('MASALAH:\n- ' + [...new Set(bad)].join('\n- ')); process.exit(1); }
console.log(`check_learn: OK — ${G.length} istilah glossary, ${simIds.size} entri Rules Battle Sim, ${n} tautan, ${bank.length} soal di bank kuis.`);
