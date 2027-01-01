const fs = require('node:fs');
const vm = require('node:vm');
const base = 'https://lawrencekhlim.github.io';
// Use the same catalog as React so publication links stay in sync.
const source = fs.readFileSync('src/data/publications.js', 'utf8');
const papers = vm.runInNewContext(source.replace('export default publications;', 'publications;'));
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const articles = papers.map(p => `<article id="${escape(p.id)}"><h2><a href="${escape(p.link)}">${escape(p.title)}</a></h2><p>${escape(p.authors)}</p><p>${escape(p.venue)} · ${escape(p.year)}</p><p>${escape(p.abstract)}</p><p><a href="${escape(p.link)}">Read paper: ${escape(p.title)}</a></p></article>`).join('\n');
fs.mkdirSync('build/publications', { recursive: true });
fs.writeFileSync('build/publications/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lawrence Lim — Publications</title>
<meta name="description" content="Publications by Lawrence Lim, with authors, abstracts, and links to papers.">
<link rel="canonical" href="${base}/publications/">
<style>body{font:18px/1.6 system-ui,sans-serif;max-width:850px;margin:3rem auto;padding:0 1.5rem;color:#17212b}a{color:#1556a0}article{margin:3rem 0}h1,h2{line-height:1.3}</style>
</head><body><nav><a href="/">Lawrence Lim — Home</a></nav><main><h1>Lawrence Lim — Publications</h1><p>Complete publication catalog, including abstracts and links to publisher pages, preprints, and available PDFs.</p>${articles}</main></body></html>`);
// Supplemental paper copies are public but are not promoted in site navigation.
const hosted = [
  ['vayu-2026', 'vayu'],
  ['optimal-matmul-2026', 'matrix-multiplication'],
  ['private-llm-tutorial-vldb-2026', 'vldb-tutorial']
].filter(([, slug]) => fs.existsSync(`public/papers/${slug}/paper.pdf`));
for (const [id, slug] of hosted) {
  const p = papers.find(p => p.id === id);
  const url = `${base}/papers/${slug}/`;
  fs.mkdirSync(`build/papers/${slug}`, { recursive: true });
  fs.writeFileSync(`build/papers/${slug}/index.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(p.title)}</title><link rel="canonical" href="${url}">
<meta name="citation_title" content="${escape(p.title)}">
${p.authors.split(', ').map(name => `<meta name="citation_author" content="${escape(name)}">`).join('\n')}
<meta name="citation_publication_date" content="${p.year}">
<meta name="citation_pdf_url" content="${url}paper.pdf">
</head><body><main><h1>${escape(p.title)}</h1><p>${escape(p.authors)}</p><p>${escape(p.venue)} · ${p.year}</p>
<h2>Abstract</h2><p>${escape(p.abstract)}</p><p><a href="paper.pdf">Read PDF</a> · <a href="${escape(p.link)}">Original publication</a></p></main></body></html>`);
}
// List only URLs hosted here, including unlisted paper landing pages and PDFs.
fs.writeFileSync('build/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${base}/</loc></url>
<url><loc>${base}/publications/</loc></url>
${hosted.map(([, slug]) => `<url><loc>${base}/papers/${slug}/</loc></url><url><loc>${base}/papers/${slug}/paper.pdf</loc></url>`).join('\n')}
</urlset>\n`);
console.log(`Generated static catalog with ${papers.length} paper links and sitemap.`);
