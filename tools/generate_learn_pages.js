#!/usr/bin/env node
/* =====================================================================
   generate_learn_pages.js — MHR Deck Lab v8.04
   =====================================================================
   Kenapa ada: halaman Start Here (#learn, #learn/<slug>) hidup di dalam SPA.
   Google dan crawler preview link (WhatsApp dkk.) tidak membaca #..., jadi
   tiap pelajaran butuh halaman statis kecil dengan <title> dan meta
   description sendiri — pola sama dengan faq/ (generate_faq_pages.js).

   Skrip ini membaca LESSONS langsung dari learn-ui.js lalu menulis:
     learn/index.html     daftar pelajaran        → #learn
     learn/<slug>.html    satu pelajaran (isi + Key terms, tanpa kuis) → #learn/<slug>
   dan memperbarui blok <url> learn/ di sitemap.xml (pelajaran "soon" dilewati).
   Kartu contoh tidak ikut (butuh cards.js); halaman langsung redirect ke aplikasi.
   Berkas ditulis CRLF dan hanya ditulis ulang kalau isinya berubah.

   WAJIB dijalankan ulang setiap kali isi/judul pelajaran di learn-ui.js berubah:
     node tools/generate_learn_pages.js        (Node 18+, di folder repo)
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://mhrdecklab.com/';
const CRLF = s => s.replace(/\r?\n/g, '\r\n');
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TODAY = new Date().toISOString().slice(0, 10);

const api = require(path.join(ROOT, 'learn-ui.js'));
const LESSONS = api.lessons;
const READY = LESSONS.filter(L => !L.soon);

function write(rel, txt) {
  const f = path.join(ROOT, rel), out = CRLF(txt);
  const old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  if (old === out) return false;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, out);
  return true;
}

function page({ file, hash, title, ogTitle, desc, kick, h1, inner }) {
  const url = SITE + file, app = SITE + hash;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${E(title)}</title>
<meta name="description" content="${E(desc)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="MHR Deck Lab">
<meta property="og:title" content="${E(ogTitle)}">
<meta property="og:description" content="${E(desc)}">
<meta property="og:image" content="${SITE}og-image.jpg?v=7.03">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${E(ogTitle)}">
<meta name="twitter:description" content="${E(desc)}">
<meta name="twitter:image" content="${SITE}og-image.jpg?v=7.03">
<link rel="canonical" href="${url}">
<link rel="icon" href="${SITE}icons/favicon-32.png">
<meta http-equiv="refresh" content="0; url=${app}">
<style>
  :root{--ink:#0E1216;--panel:#171D24;--panel2:#1F2731;--line:#2C3644;--paper:#EDE7DA;--muted:#8B96A5;--accent:#F2B01E}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--ink);color:var(--paper);font-family:'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:15px;line-height:1.6}
  header{border-bottom:2px solid var(--line);padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px}
  header img{height:36px;display:block;max-width:55vw}
  .open{background:var(--accent);color:#1A1206;text-decoration:none;font-weight:800;font-size:13px;border-radius:999px;padding:9px 16px;white-space:nowrap}
  main{max-width:760px;margin:0 auto;padding:24px 16px 60px}
  .kick{color:var(--muted);font-size:12px;letter-spacing:.08em;text-transform:uppercase}
  h1{font-size:clamp(22px,4.6vw,30px);line-height:1.25;margin:8px 0 16px}
  h2,h3{margin:18px 0 6px} p,ul,ol{margin:0 0 10px} ul,ol{padding-left:20px} li{margin:3px 0}
  a{color:var(--accent)}
  .pd-ref{font-family:Consolas,monospace;font-size:11px;color:var(--muted);border:1px solid var(--line);border-radius:5px;padding:0 4px}
  .pd-box,.pd-term,.ln-new{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:10px 0}
  .ln-board,.ln-dist{display:none}
  .ln-fig{margin:8px 0}.ln-fig p{margin:0}.ln-fig figcaption{color:var(--muted);font-size:13px}
  table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid var(--line);padding:4px 8px}
  dt{font-weight:700}dd{margin:0 0 8px;color:#C9CFD8}
  .note{color:var(--muted);font-size:12px;margin-top:22px}
</style>
</head>
<body>
<header><a href="${SITE}"><img src="${SITE}icons/logo-header.png" alt="MHR Deck Lab"></a><a class="open" href="${app}">Open in MHR Deck Lab →</a></header>
<main>
  <div class="kick">${E(kick)}</div>
  <h1>${E(h1)}</h1>
${inner}
  <p class="note">Written by MHR Deck Lab in plain words. If anything here differs from the Marvel Hero Rush Comprehensive Rules or an official ruling, the official text wins.</p>
</main>
<script>location.replace(${JSON.stringify(app)});</script>
</body>
</html>
`;
}

let changed = 0;
const files = [];
/* daftar */
files.push('learn/index.html');
if (write('learn/index.html', page({
  file: 'learn/', hash: '#learn',
  title: 'Start Here: How to Play Marvel Hero Rush — MHR Deck Lab',
  ogTitle: 'Start Here: How to Play Marvel Hero Rush',
  desc: 'Learn to play the Marvel Hero Rush TCG step by step: short lessons with pictures and quick quizzes, for new players and players coming from other card games. Free, no account needed.',
  kick: 'Start Here · Learn to play', h1: 'How to Play Marvel Hero Rush',
  inner: `  <ol>\n${LESSONS.map(L => `    <li>${L.soon ? `${E(L.title)} <i>(coming soon)</i>` : `<a href="${SITE}learn/${L.slug}.html">${E(L.title)}</a> — ${E(L.goal)}`}</li>`).join('\n')}\n  </ol>`
}))) changed++;
/* tiap pelajaran yang sudah jadi */
for (const L of READY) {
  const f = `learn/${L.slug}.html`; files.push(f);
  const inner = `  <p><b>Goal:</b> ${E(L.goal)}</p>\n  <div>${L.body()}</div>\n  <h2>Key terms</h2>\n  <dl>${L.terms.map(([k, v]) => `<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join('')}</dl>`;
  if (write(f, page({
    file: f, hash: '#learn/' + L.slug,
    title: `${L.n}. ${L.title} — Learn Marvel Hero Rush — MHR Deck Lab`,
    ogTitle: `Lesson ${L.n}: ${L.title}`,
    desc: L.short, kick: `Start Here · Lesson ${L.n} of ${LESSONS.length - 1}`, h1: L.title, inner
  }))) changed++;
}
/* hapus halaman pelajaran yang tidak ada lagi */
const dir = path.join(ROOT, 'learn');
for (const f of fs.readdirSync(dir)) if (!files.includes('learn/' + f)) { fs.unlinkSync(path.join(dir, f)); changed++; }

/* sitemap.xml: ganti semua <url> learn/ dengan daftar baru, sesudah entri beranda */
const smf = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smf, 'utf8');
const nl = sm.includes('\r\n') ? '\r\n' : '\n';
sm = sm.replace(new RegExp(`  <url>${nl}    <loc>${SITE.replace(/\./g, '\\.')}learn/[^<]*</loc>[\\s\\S]*?</url>${nl}`, 'g'), '');

const block = ['learn/', ...READY.map(L => `learn/${L.slug}.html`)].map(u =>
  `  <url>${nl}    <loc>${SITE}${u}</loc>${nl}    <lastmod>${TODAY}</lastmod>${nl}    <changefreq>monthly</changefreq>${nl}    <priority>${u === 'learn/' ? '0.8' : '0.7'}</priority>${nl}  </url>${nl}`).join('');
const i = sm.indexOf('</url>') + ('</url>' + nl).length;
const sm2 = sm.slice(0, i) + block + sm.slice(i);
if (sm2 !== fs.readFileSync(smf, 'utf8')) { fs.writeFileSync(smf, sm2); changed++; }
console.log(`learn pages: ${files.length} files, ${changed} written/updated (sitemap included).`);
