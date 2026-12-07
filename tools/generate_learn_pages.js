#!/usr/bin/env node
/* =====================================================================
   generate_learn_pages.js — MHR Deck Lab v8.04 (v8.08: glossary, quiz, next-steps, og-learn.jpg, JSON-LD; v8.16: starter-decks)
   =====================================================================
   Kenapa ada: halaman Start Here (#learn, #learn/<slug>) hidup di dalam SPA.
   Google dan crawler preview link (WhatsApp dkk.) tidak membaca #..., jadi
   tiap pelajaran butuh halaman statis kecil dengan <title> dan meta
   description sendiri — pola sama dengan faq/ (generate_faq_pages.js).

   Skrip ini membaca LESSONS langsung dari learn-ui.js lalu menulis:
     learn/index.html     daftar pelajaran        → #learn
     learn/<slug>.html    satu pelajaran (isi + Key terms, tanpa kuis) → #learn/<slug>
     learn/glossary.html, learn/quiz.html, learn/next-steps.html (v8.08) → #learn/glossary dst.
   Semua memakai og-learn.jpg (1200×630) dan JSON-LD (Article / DefinedTermSet / Quiz).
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

global.window = global.window || {};   /* v8.08 — learn-ui.js membaca window.MHRBuyUS di pelajaran terakhir */
const api = require(path.join(ROOT, 'learn-ui.js'));
const OG = SITE + 'og-learn.jpg?v=8.08';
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

function page({ file, hash, title, ogTitle, desc, kick, h1, inner, ld }) {
  const url = SITE + file, app = SITE + hash;
  const json = ld ? '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n' : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${E(title)}</title>
<meta name="description" content="${E(desc)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="MHR Deck Lab">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${E(ogTitle)}">
<meta property="og:description" content="${E(desc)}">
<meta property="og:image" content="${OG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Start Here: How to Play Marvel Hero Rush — MHR Deck Lab">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${E(ogTitle)}">
<meta name="twitter:description" content="${E(desc)}">
<meta name="twitter:image" content="${OG}">
<link rel="canonical" href="${url}">
<link rel="icon" href="${SITE}icons/favicon-32.png">
<meta http-equiv="refresh" content="0; url=${app}">
${json}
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
  .ln-board,.ln-dist,.ln-mat-hint{display:none}
  .ln-fig{margin:8px 0}.ln-fig p{margin:0}.ln-fig figcaption{color:var(--muted);font-size:13px}
  table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid var(--line);padding:4px 8px}
  dt{font-weight:700}dd{margin:0 0 8px;color:#C9CFD8}
  .note{color:var(--muted);font-size:12px;margin-top:22px}
  nav.more{margin-top:22px;padding-top:12px;border-top:1px solid var(--line);font-size:14px}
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

/* v8.08 — tautan internal di bagian bawah tiap halaman statis (crawler mengikuti tautan ini) */
const MORE = skip => `  <nav class="more">Start Here: <a href="${SITE}learn/">All lessons</a>${[['glossary', 'Glossary'], ['quiz', 'Final quiz'], ['starter-decks', 'Which Starter Deck?'], ['next-steps', 'Next steps']].filter(([s]) => s !== skip).map(([s, t]) => ` · <a href="${SITE}learn/${s}.html">${t}</a>`).join('')}</nav>`;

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
  inner: `  <ol>\n${LESSONS.map(L => `    <li>${L.soon ? `${E(L.title)} <i>(coming soon)</i>` : `<a href="${SITE}learn/${L.slug}.html">${E(L.title)}</a> — ${E(L.goal)}`}</li>`).join('\n')}\n  </ol>\n${MORE('')}`,
  ld: { '@context': 'https://schema.org', '@type': 'Course', name: 'How to Play Marvel Hero Rush', url: SITE + 'learn/',
    description: 'Free step-by-step lessons for the Marvel Hero Rush trading card game, made by MHR Deck Lab (fan-made).', inLanguage: 'en',
    isAccessibleForFree: true, provider: { '@type': 'Organization', name: 'MHR Deck Lab', url: SITE } }
}))) changed++;
/* tiap pelajaran yang sudah jadi */
for (const L of READY) {
  const f = `learn/${L.slug}.html`; files.push(f);
  const k = READY.indexOf(L), prev = READY[k - 1], next = READY[k + 1];
  const pn = `  <nav class="more">${prev ? `← <a href="${SITE}learn/${prev.slug}.html">Lesson ${prev.n}: ${E(prev.title)}</a>` : `← <a href="${SITE}learn/">All lessons</a>`}${next ? ` · <a href="${SITE}learn/${next.slug}.html">Lesson ${next.n}: ${E(next.title)}</a> →` : ` · <a href="${SITE}learn/next-steps.html">Next steps</a> →`}</nav>`;
  const inner = `  <p><b>Goal:</b> ${E(L.goal)}</p>\n  <div>${L.body()}</div>\n  <h2>Key terms</h2>\n  <dl>${L.terms.map(([k, v]) => `<dt><a href="${SITE}learn/glossary.html#${api.gid(k)}">${E(k)}</a></dt><dd>${E(v)}</dd>`).join('')}</dl>\n${pn}\n${MORE('')}`;
  if (write(f, page({
    file: f, hash: '#learn/' + L.slug,
    title: `${L.n}. ${L.title} — Learn Marvel Hero Rush — MHR Deck Lab`,
    ogTitle: `Lesson ${L.n}: ${L.title}`,
    desc: L.short, kick: `Start Here · Lesson ${L.n} of ${LESSONS.length - 1}`, h1: L.title, inner,
    ld: { '@context': 'https://schema.org', '@type': 'Article', headline: `Lesson ${L.n}: ${L.title}`, description: L.short,
      url: SITE + f, inLanguage: 'en', isAccessibleForFree: true, timeRequired: `PT${L.min}M`,
      isPartOf: { '@type': 'Course', name: 'How to Play Marvel Hero Rush', url: SITE + 'learn/' },
      author: { '@type': 'Organization', name: 'MHR Deck Lab', url: SITE }, publisher: { '@type': 'Organization', name: 'MHR Deck Lab', url: SITE } }
  }))) changed++;
}
/* v8.08 — Glossary, Final quiz, Next steps */
const X = api.extra, G = api.glossary();
const lessonA = slug => { const L = LESSONS.find(x => x.slug === slug); return L ? `<a href="${SITE}learn/${L.slug}.html">Lesson ${L.n}: ${E(L.title)}</a>` : ''; };
const extras = {
  glossary: {
    inner: `  <p>Every keyword from chapter 305 of the Marvel Hero Rush Comprehensive Rules and every term used in the Start Here lessons, in plain English.</p>\n  <dl>\n${G.map(g =>
      `    <dt id="${g.id}">${E(g.t)}${g.kw ? ` <span class="pd-ref">Keyword · ${E(g.ref)}</span>` : ''}</dt><dd>${E(g.d)}<br><small>Learn it in: ${g.ls.map(lessonA).join(' · ')}${g.sim.length ? ` · Battle Sim rules: ${g.sim.map(id => `<a href="${SITE}#sim/rules/${id}">${E(api.SIMT[id] || id)}</a>`).join(' · ')}` : ''}</small></dd>`).join('\n')}\n  </dl>\n${MORE('glossary')}`,
    ld: { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'Marvel Hero Rush Glossary', url: SITE + 'learn/glossary.html', inLanguage: 'en',
      hasDefinedTerm: G.map(g => ({ '@type': 'DefinedTerm', name: g.t, description: g.d, url: `${SITE}learn/glossary.html#${g.id}` })) }
  },
  quiz: {
    inner: `  <p>${api.QN} random questions from the "Check yourself" sections of the lessons, at least one from every lesson. You see the answer after each question, your score at the end and the lessons worth reading again. Your score stays on your device; nothing is sent to a server and you don't need an account.</p>\n  <p>The questions cover:</p>\n  <ul>\n${READY.map(L => `    <li>${lessonA(L.slug)}</li>`).join('\n')}\n  </ul>\n${MORE('quiz')}`,
    ld: { '@context': 'https://schema.org', '@type': 'Quiz', name: 'Marvel Hero Rush rules quiz', url: SITE + 'learn/quiz.html', inLanguage: 'en',
      isAccessibleForFree: true, educationalLevel: 'beginner', about: 'Marvel Hero Rush trading card game rules' }
  },
  'next-steps': {
    inner: `  <ol>\n    <li><b>Pick a starter deck</b>: <a href="${SITE}learn/starter-decks.html">Which Starter Deck should you buy?</a> compares all six.</li>\n    <li><b>Build your first deck</b> in the <a href="${SITE}#build">Deck Builder</a>: it checks the 50-card, 2-colour and 3-copy rules for you.</li>\n    <li><b>Look at decks that win</b> in <a href="${SITE}#tourney">Tournament Decks</a>.</li>\n    <li><b>Practise in Battle Sim</b>: start with <a href="${SITE}#sim/learn">Learn to Play</a>, then <a href="${SITE}#sim/practice">play against a bot</a> (free MHR Deck Lab account).</li>\n    <li><b>Play in person</b> at a <a href="${SITE}#lgs">Weekly Rush</a>.</li>\n  </ol>\n  <p><i>Coming soon:</i> a Where to buy page.</p>\n${MORE('next-steps')}`,
    ld: { '@context': 'https://schema.org', '@type': 'Article', headline: X['next-steps'].title, description: X['next-steps'].desc, url: SITE + 'learn/next-steps.html', inLanguage: 'en',
      author: { '@type': 'Organization', name: 'MHR Deck Lab', url: SITE }, publisher: { '@type': 'Organization', name: 'MHR Deck Lab', url: SITE } }
  }
};
/* v8.16 — K2: ringkasan statis dari api.starters (tanpa gambar kartu & tanpa tombol beli) */
const SDS = api.starters, CXN = ['', 'Easier', 'Medium', 'Harder'];
const noHash = h => h.replace(/href="#learn\/glossary\/([a-z0-9-]+)"/g, `href="${SITE}learn/glossary.html#$1"`);
extras['starter-decks'] = {
  inner: `  <p>Marvel Hero Rush has six starter decks, SD01 to SD06. Each is built around one colour and one cover character.</p>\n  <p><b>Not sure?</b> New to card games: start with SD03 (Blue, Captain America), then SD01 (Red, Iron Man). Two players learning together: SD03 + SD04 (Blue vs Green), which share a BATTLE-BASE Move theme and the same characters. Newest: SD05 (Orange, Odin) and SD06 (Purple, Thanos).</p>\n  <table><tr><th>Deck</th><th>Colour</th><th>Cover</th><th>Play style</th><th>Text complexity</th></tr>\n${SDS.map(d =>
    `    <tr><td><a href="${SITE}#set/${d.k}">${d.k}${d.set ? ' ' + d.set : ''}</a></td><td>${d.col}</td><td>${E(d.cover)}</td><td>${E(d.style)}</td><td>${CXN[d.cx]} (${d.n} of 18 cards use RETREAT, prune or VOID)</td></tr>`).join('\n')}\n  </table>\n${SDS.map(d =>
    `  <h2>${d.k}${d.set ? ' ' + d.set : ''}: ${d.col}, ${E(d.cover)}</h2>\n  <p><b>${E(d.style)}.</b> ${noHash(d.how)}</p>\n  <p><b>Good for:</b> ${E(d.good)}</p>`).join('\n')}\n  <p>Play styles and complexity are our read from the official English card text, not tournament results. SD05 and SD06 have no official English name yet.</p>\n${MORE('starter-decks')}`,
  ld: { '@context': 'https://schema.org', '@type': 'Article', headline: X['starter-decks'].title, description: X['starter-decks'].desc, url: SITE + 'learn/starter-decks.html', inLanguage: 'en',
    author: { '@type': 'Organization', name: 'MHR Deck Lab', url: SITE }, publisher: { '@type': 'Organization', name: 'MHR Deck Lab', url: SITE } }
};
for (const [slug, o] of Object.entries(extras)) {
  const x = X[slug], f = `learn/${slug}.html`; files.push(f);
  if (write(f, page({ file: f, hash: '#learn/' + slug, title: api.extraTitle(x), ogTitle: x.title, desc: x.desc, kick: x.kick, h1: x.h1, inner: o.inner, ld: o.ld }))) changed++;
}
/* hapus halaman pelajaran yang tidak ada lagi */
const dir = path.join(ROOT, 'learn');
for (const f of fs.readdirSync(dir)) if (!files.includes('learn/' + f)) { fs.unlinkSync(path.join(dir, f)); changed++; }

/* sitemap.xml: ganti semua <url> learn/ dengan daftar baru, sesudah entri beranda */
const smf = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smf, 'utf8');
const nl = sm.includes('\r\n') ? '\r\n' : '\n';
sm = sm.replace(new RegExp(`  <url>${nl}    <loc>${SITE.replace(/\./g, '\\.')}learn/[^<]*</loc>[\\s\\S]*?</url>${nl}`, 'g'), '');

const block = ['learn/', ...READY.map(L => `learn/${L.slug}.html`), ...Object.keys(extras).map(s => `learn/${s}.html`)].map(u =>
  `  <url>${nl}    <loc>${SITE}${u}</loc>${nl}    <lastmod>${TODAY}</lastmod>${nl}    <changefreq>monthly</changefreq>${nl}    <priority>${u === 'learn/' ? '0.8' : '0.7'}</priority>${nl}  </url>${nl}`).join('');
const i = sm.indexOf('</url>') + ('</url>' + nl).length;
const sm2 = sm.slice(0, i) + block + sm.slice(i);
if (sm2 !== fs.readFileSync(smf, 'utf8')) { fs.writeFileSync(smf, sm2); changed++; }
console.log(`learn pages: ${files.length} files, ${changed} written/updated (sitemap included).`);
