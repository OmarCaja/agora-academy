#!/usr/bin/env node
/**
 * Builds a PDF book from theory topics (src/content/topics/*.json).
 *
 *   node scripts/build-book.mjs --topics matrices,determinantes --title "Matrices y determinantes"
 *     --out public/libros/matrices-determinantes.pdf [--html]
 *   node scripts/build-book.mjs --all        (pnpm books: rebuild every book in scripts/books.json)
 *
 * Topics -> one HTML (formulas via the site's renderMath) -> Paged.js lays out
 * the pages (cover, TOC with page numbers, running header/footer) -> PDF via
 * headless Chrome. Chapters follow the order given in --topics. A single build
 * is recorded in scripts/books.json (keyed by --out) so --all can redo it after
 * the topics change. Override the browser with CHROME=/path/to/chrome.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { renderMath } from '../src/utils/math.ts';
import { SITE_NAME, SITE_URL, ADDRESS } from '../src/data/site.ts';
import { KIND_LABELS } from '../src/data/itemKinds.ts';
import { theoryOfSheets } from '../src/data/exercises.ts';
import { PDFDocument, PDFName, PDFHexString } from 'pdf-lib';
import { fail, escapeHtml as esc, findChrome } from './pdf.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BOOKS = path.join(root, 'scripts/books.json');
const PAGEDJS = '/node_modules/pagedjs/dist/paged.polyfill.js';
const CHROME = findChrome();
// Topic HTML references images site-relative (/ejemplos/...); the server below serves the
// project root, so point them at /public/.
// Paged.js drops whitespace-only text nodes, so a plain space between a tag and a
// formula (`</strong> $x$`) vanishes; a non-breaking space survives (the zero-width one lets the line break).
// Punctuation stays on the line of a short formula: «($\pi$),» never leaves «),» alone.
const content = s => renderMath(s
  .replace(/\$\$.*?\$\$|([(«¿]*)\$([^$]*)\$([),.;:»?]*)/g, (whole, before = '', formula, after) =>
    formula && before + after && formula.length <= 40 ? `<span class="together">${whole}</span>` : whole)
  .replace(/(<\/\w+>) (?=\$|<\w)|((?<!\$)\$) (?=<\w)/g, '$1$2\u00a0\u200b')).replace(/src=(["'])\//g, 'src=$1/public/');

const { values: args } = parseArgs({ options: {
  topics: { type: 'string' }, title: { type: 'string' },
  out: { type: 'string' }, html: { type: 'boolean' }, all: { type: 'boolean' } } });
const books = JSON.parse(fs.readFileSync(BOOKS, 'utf8'));
// `at` maps every chapter, section and card id to its (1-based) PDF page: keep it on one line per book.
const writeBooks = () => fs.writeFileSync(BOOKS, '[\n' + books.map(({ at, ...rest }) =>
  JSON.stringify(rest, null, 2).replace(/\n}$/, `,\n  "at": ${JSON.stringify(at ?? {})}\n}`).replace(/^/gm, '  ')).join(',\n') + '\n]\n');

// Cover drawing: the cubic of the home page with its tangent lines (components/TangentFigure.astro).
const f = x => x ** 3 / 8 - (3 * x) / 2, df = x => (3 * x * x) / 8 - 3 / 2;
const tangent = (a, cls) => `<line class="${cls}" x1="-30" y1="${-(f(a) + df(a) * (-30 - a))}" x2="30" y2="${-(f(a) + df(a) * (30 - a))}"/>`;
const coverFigure = `<svg viewBox="-5.25 -4 10.5 8.4">
  <defs><pattern id="squares" width="0.5" height="0.5" patternUnits="userSpaceOnUse"><path class="square" d="M0.5 0H0V0.5"/></pattern></defs>
  <rect x="-5.25" y="-4" width="10.5" height="8.4" fill="url(#squares)"/>
  <line class="axis" x1="-6" y1="0" x2="6" y2="0"/><line class="axis" x1="0" y1="-5" x2="0" y2="5"/>
  ${Array.from({ length: 41 }, (_, i) => tangent(-4 + i * 0.2, 'tangent')).join('')}
  <polyline class="curve" points="${Array.from({ length: 121 }, (_, i) => -4.5 + i * 0.075).map(x => `${x.toFixed(3)},${(-f(x)).toFixed(3)}`).join(' ')}"/>
  ${tangent(3, 'active')}<circle cx="3" cy="${-f(3)}" r="0.14"/>
</svg>`;

if (args.all) {
  // Four at a time: each one runs its own Chrome.
  const queue = [...books];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let book; (book = queue.shift()); ) Object.assign(book, await buildBook(book, args.html));
  }));
  writeBooks();
} else {
  if (!args.topics || !args.title || !args.out) {
    console.log('Usage: build-book.mjs --topics a,b --title "..." --out file.pdf [--html] | --all');
    process.exit(1);
  }
  const book = { topics: args.topics.split(',').map(s => s.trim()), title: args.title,
    out: path.relative(root, path.resolve(args.out)) };
  Object.assign(book, await buildBook(book, args.html));
  const i = books.findIndex(b => b.out === book.out);
  if (i === -1) books.push(book); else books[i] = book;
  writeBooks();
}

async function buildBook(book, keepHtml) {
  const chapters = book.topics.map(slug => {
    const file = path.join(root, 'src/content/topics', slug.trim() + '.json');
    if (!fs.existsSync(file)) fail('Topic not found: ' + file);
    return { slug: slug.trim(), ...JSON.parse(fs.readFileSync(file, 'utf8')) };
  });
  const id = (ch, j, k) => j === undefined ? ch.slug : k === undefined ? `${ch.slug}-${j}` : `${ch.slug}-${j}-${k}`;

  const toc = chapters.map((ch, i) => `
    <li class="toc-chapter"><a href="#${id(ch)}"><span>${i + 1}. ${esc(ch.title)}</span></a>
      <ol>${ch.sections.map((sec, j) => `<li><a href="#${id(ch, j)}"><span>${content(sec.title)}</span></a></li>`).join('')}</ol>
    </li>`).join('');

  // The parts of a card that a page break never splits. A title stays with what follows it.
  const itemBlocks = it => {
    const title = `<h3><span>${content(it.title)}</span>${it.kind ? `<em class="kind">${KIND_LABELS[it.kind]}</em>` : ''}</h3>`;
    const [first = '', ...rest] = [
      it.description && `<div class="description">${content(it.description)}</div>`,
      it.formula && `<div class="formula">${content(it.formula)}</div>`,
      it.example && `${it.kind === 'ejemplo' ? '' : '<p class="label">Ejemplo</p>'}<div class="example">${content(it.example)}</div>`,
    ].filter(Boolean);
    return [title + first, ...rest];
  };
  // Chapters whose theory page lists exams end with a link to them: the page is always up to date.
  const practised = new Set(Object.values(theoryOfSheets).flat());
  const body = chapters.map((ch, i) => `
  <section class="chapter">
    <header class="chapter-head" id="${id(ch)}">
      <h1>${i + 1}. ${esc(ch.title)}</h1>
      ${ch.description ? `<p class="chapter-desc">${content(ch.description)}</p>` : ''}
    </header>
    ${ch.sections.map((sec, j) => `
    <h2 id="${id(ch, j)}">${content(sec.title)}</h2>
    ${sec.items.map((it, k) => `
    <div class="item is-${it.kind}" id="${id(ch, j, k)}">
      ${itemBlocks(it).map(block => `<div class="block">${block}</div>`).join('')}
    </div>`).join('')}`).join('')}
    ${practised.has(ch.slug) ? `<p class="practice">Practica este tema con ejercicios y exámenes resueltos:<br>
      <a href="${SITE_URL}/teoria/${ch.slug}/#ejercicios-y-examenes">${SITE_URL.replace(/^https?:\/\//, '')}/teoria/${ch.slug}</a></p>` : ''}
  </section>`).join('');

  // «Resumen»: each topic's hand-written key points and formulas (`summary` in its JSON).
  const summarised = chapters.filter(ch => ch.summary?.length);
  const summary = summarised.length ? `
  <section class="summary"><h1 id="resumen">Resumen</h1>
    ${summarised.map(ch => `<h2>${chapters.indexOf(ch) + 1}. ${esc(ch.title)}</h2>
    ${ch.summary.map(p => `<div class="point"><h3>${content(p.title)}</h3>
      ${p.text ? `<div class="description">${content(p.text)}</div>` : ''}
      ${p.formula ? `<div class="formula">${content(p.formula)}</div>` : ''}</div>`).join('')}`).join('')}
  </section>` : '';

  // Alphabetical index of the book's definitions and theorems, each with its page.
  const plain = t => t.replace(/\$([^$]*)\$/g, ' $1 ').replace(/<[^>]+>/g, ' ').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const concepts = chapters.flatMap(ch => ch.sections.flatMap((sec, j) => sec.items.flatMap((it, k) =>
    it.kind === 'definicion' || it.kind === 'teorema'
      ? [{ id: id(ch, j, k), title: it.title, kind: it.kind, key: plain(it.title).replace(/^qu[eé] es (el |la |los |las |un |una )?/i, '') }] : [])));
  const letterOf = c => { const l = c.key.charAt(0).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); return /[A-Z]/.test(l) ? l : '#'; };
  const byLetter = new Map();
  for (const c of concepts.sort((a, b) => (a.key || '~').localeCompare(b.key || '~', 'es')))
    (byLetter.get(letterOf(c)) ?? byLetter.set(letterOf(c), []).get(letterOf(c))).push(c);
  const conceptIndex = concepts.length ? `
  <nav class="concept-index"><h1 id="indice-conceptos">Índice de conceptos</h1>
    ${[...byLetter].map(([letter, list]) => `<h2 class="letter">${letter}</h2><ol>${list.map(c =>
      `<li><a href="#${c.id}"><span><span class="t">${content(c.title)}</span><em>${KIND_LABELS[c.kind]}</em></span></a></li>`).join('')}</ol>`).join('')}
  </nav>` : '';

  const year = new Date().getFullYear();
  const html = `<!doctype html>
  <html lang="es"><head><meta charset="utf-8"><title>${esc(book.title)}</title>
  <link rel="stylesheet" href="/node_modules/katex/dist/katex.min.css">
  <link rel="stylesheet" href="/node_modules/@fontsource-variable/gabarito/index.css">
  <link rel="stylesheet" href="/node_modules/@fontsource-variable/atkinson-hyperlegible-next/index.css">
  <style>
    /* The site's look (DESIGN.md) on paper: one ink, Gabarito for headings and
       Atkinson for reading, across the full width of the sheet. */
    @page { size: A4; margin: 22mm 18mm 18mm;
      @top-left { content: "${SITE_NAME}"; font: 8.5pt "Atkinson Hyperlegible Next Variable", sans-serif; color: #5a5a5a; }
      @top-right { content: string(chapter); font: 8.5pt "Atkinson Hyperlegible Next Variable", sans-serif; color: #5a5a5a; }
      @bottom-left { content: "${SITE_URL.replace(/^https?:\/\//, '')}"; font: 8.5pt "Atkinson Hyperlegible Next Variable", sans-serif; color: #5a5a5a; }
      @bottom-right { content: counter(page); font: 700 10pt "Gabarito Variable", sans-serif; } }
    @page cover { margin: 0; @top-left { content: none; } @top-right { content: none; }
      @bottom-left { content: none; } @bottom-right { content: none; } }
    @page toc { @top-right { content: "Índice"; } }
    @page index { @top-right { content: "Índice de conceptos"; } }
    @page summary { @top-right { content: "Resumen"; } }

    body { font: 11pt/1.5 "Atkinson Hyperlegible Next Variable", sans-serif; color: #1f1f1f; }
    a { color: inherit; text-decoration: none; }
    h1, h2, h3 { font-family: "Gabarito Variable", sans-serif; }
    h1 { font-size: 30pt; font-weight: 700; line-height: 1.05; letter-spacing: -.015em; margin: 0; }
    ol { list-style: none; padding: 0; margin: 0; }
    p { margin: 0; }

    .cover { page: cover; position: relative; width: 210mm; height: 297mm; overflow: hidden; background: #f4f4f4; break-after: page; }
    .cover .brand { position: absolute; left: 20mm; top: 20mm; display: flex; align-items: center; gap: 4mm; font: 700 14pt "Gabarito Variable", sans-serif; }
    .cover .brand img { width: 12mm; margin: 0; }
    .cover h1 { position: absolute; left: 20mm; right: 20mm; top: 48mm; font-size: 50pt; font-weight: 800; line-height: .98; letter-spacing: -.025em; text-wrap: balance; }
    .cover svg { position: absolute; left: 0; bottom: 0; width: 210mm; height: 168mm; }
    .cover footer { position: absolute; left: 20mm; bottom: 14mm; padding: 1mm 3mm; background: #f4f4f4; }
    .square { fill: none; stroke: #dedede; stroke-width: .014; }
    .axis { stroke: #1f1f1f; stroke-width: .016; opacity: .55; }
    .tangent { stroke: #1f1f1f; stroke-width: .013; opacity: .3; }
    .curve { fill: none; stroke: #1f1f1f; stroke-width: .06; stroke-linecap: round; }
    .active { stroke: #1f1f1f; stroke-width: .036; }
    circle { fill: #1f1f1f; stroke: #f4f4f4; stroke-width: .04; }

    .toc { page: toc; break-after: page; }
    .toc h1 { margin-bottom: 9mm; }
    .toc-chapter { font: 700 12.5pt "Gabarito Variable", sans-serif; margin-bottom: 5mm; }
    .toc-chapter ol { font: 10.5pt/1.55 "Atkinson Hyperlegible Next Variable", sans-serif; margin: 1mm 0 0 6mm; }
    .toc a { display: flex; align-items: baseline; }
    .toc a > span { flex: 1; }
    .toc a::after { content: target-counter(attr(href), page); font-variant-numeric: tabular-nums; }

    .chapter { break-before: page; }
    .chapter > h2 { margin: 0; }
    .chapter-head { padding-bottom: 7mm; }
    .chapter-head h1 { string-set: chapter content(text); margin: 0; }
    .chapter-desc { margin-top: 3mm; color: #5a5a5a; }
    .chapter > h2 { font-size: 18pt; font-weight: 700; line-height: 1.15; padding-top: 5mm; padding-bottom: 4mm; break-after: avoid; }
    .item { padding-bottom: 6mm; }
    .block, .formula, .practice { break-inside: avoid; }
    .item h3 { font-size: 12.5pt; font-weight: 700; line-height: 1.3; margin: 0 0 1.5mm; }
    .is-definicion h3 > span { background: #dcdcdc; padding: .3mm 1.5mm; margin-left: -1.5mm; border-radius: .8mm; }
    .kind { margin-left: 2.5mm; font: 9pt "Atkinson Hyperlegible Next Variable", sans-serif; color: #5a5a5a; }
    .formula { background: #f1f1f1; border: 1.2pt solid #f1f1f1; border-radius: 2mm; padding: 2.5mm 4mm; margin: 3mm 0 0; }
    .is-teorema .formula { background: none; border-color: #1f1f1f; } /* the result to remember */
    .katex-display { margin: .4em 0; }
    .label { margin: 3mm 0 .5mm; font-size: 9pt; font-weight: 700; color: #5a5a5a; }
    .description p { margin: 0 0 2mm; }
    .description ul { margin: 1mm 0; padding-left: 5mm; }
    .practice { padding-top: 3mm; padding-bottom: 3mm; }
    .practice a { font-weight: 700; text-decoration: underline; text-underline-offset: 2pt; }
    img { max-width: 100%; height: auto; display: block; margin: 2mm auto; }
    .katex { font-size: 1.08em; }
    .together { white-space: nowrap; }
    /* Lines with fractions don't touch: KaTeX's boxes are shorter than what they hold. */
    .tall { margin-block: .22em; }

    .summary { page: summary; break-before: page; }
    .summary h1 { margin-bottom: 5mm; }
    .summary h2 { font-size: 15pt; margin: 7mm 0 3mm; break-after: avoid; }
    .summary .point { break-inside: avoid; margin: 0 0 3.5mm; }
    .summary h3 { font-size: 11pt; margin: 0; }
    .summary .formula { margin-top: 1mm; padding: 1mm 3mm; }

    .concept-index { page: index; break-before: page; }
    .concept-index h1 { margin-bottom: 6mm; }
    .concept-index .letter { font-size: 12.5pt; margin: 4mm 0 .5mm; break-after: avoid; }
    .concept-index a { display: flex; align-items: baseline; }
    .concept-index a > span { flex: 1; }
    .concept-index em { font-style: normal; font-size: 8.5pt; color: #5a5a5a; margin-left: 2mm; }
    .concept-index a::after { content: target-counter(attr(href), page); font-variant-numeric: tabular-nums; }
  </style>
  <script>window.PagedConfig = { auto: false }; new Image().src = '/wait';</script>
  <script src="${PAGEDJS}"></script>
  <script>document.addEventListener('DOMContentLoaded', () =>
    document.fonts.ready.then(() => {
      document.querySelectorAll('.description .katex-base, .example .katex-base').forEach(base => base.classList.toggle('tall', !!base.querySelector('.mfrac')));
      // Formulas wider than their column shrink to fit it (measured at the width of the page's text).
      document.body.style.width = '174mm';
      for (const box of document.querySelectorAll('.formula, .example, .description')) {
        const style = getComputedStyle(box);
        const room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        for (const formula of box.querySelectorAll('.katex-html')) {
          const widths = [...formula.querySelectorAll(':scope > .katex-base')].map(base => base.getBoundingClientRect().width);
          const width = formula.closest('.katex-display') ? widths.reduce((a, b) => a + b, 0) : Math.max(...widths);
          if (width > room) formula.closest('.katex').style.fontSize = (1.08 * 0.99 * room / width).toFixed(3) + 'em';
        }
      }
      document.body.style.width = '';
      return PagedPolyfill.preview();
    }).then(() => {
      // Page (0-based, as in the PDF) where every chapter and section heading ended up: the PDF outline.
      const pages = [...document.querySelectorAll('.pagedjs_page')], at = {};
      document.querySelectorAll('.chapter-head[id], h2[id], .item[id], #resumen, #indice-conceptos').forEach(el => {
        const page = el.closest('.pagedjs_page'); if (page) at[el.id] = pages.indexOf(page);
      });
      return fetch('/outline', { method: 'POST', body: JSON.stringify(at) });
    }).finally(() => fetch('/done')));</script>
  </head><body>
  <section class="cover">
    <div class="brand"><img src="/public/favicon/favicon.svg" alt="">${esc(SITE_NAME)}</div>
    <h1>${esc(book.title)}</h1>
    ${coverFigure}
    <footer>${ADDRESS.city}, ${year}</footer>
  </section>
  <nav class="toc"><h1>Índice</h1><ol>${toc}${[summary && ['resumen', 'Resumen'], conceptIndex && ['indice-conceptos', 'Índice de conceptos']]
    .filter(Boolean).map(([href, t]) => `<li class="toc-chapter"><a href="#${href}"><span>${t}</span></a></li>`).join('')}</ol></nav>
  ${body}
  ${summary}
  ${conceptIndex}
  </body></html>`;

  const out = path.resolve(root, book.out);
  if (keepHtml) fs.writeFileSync(out.replace(/\.pdf$/, '') + '.html', html);

  // Paged.js fetch()es stylesheets, which file:// pages can't do, so serve the book (and the
  // project root for CSS, fonts and images) over HTTP while Chrome prints it.
  // Chrome's --print-to-pdf prints on the load event, so a detached /wait image keeps the
  // page loading until Paged.js reports /done (or 60 s pass). The polyfill's own auto-start
  // waits for load, so the page starts it at DOMContentLoaded instead.
  let headingPages = {};
  const waiting = [];
  const release = () => waiting.splice(0).forEach(r => { r.statusCode = 204; r.end(); });
  const timeout = setTimeout(release, 60000);
  const types = { '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (url === '/book.html') return res.end(html);
    if (url === '/wait') return waiting.push(res);
    if (url === '/outline') {
      let body = ''; req.on('data', c => body += c);
      req.on('end', () => { try { headingPages = JSON.parse(body); } catch { console.error('Warning: could not read heading pages; the PDF will have no bookmarks.'); } res.end(); });
      return;
    }
    if (url === '/done') { clearTimeout(timeout); res.end(); return release(); }
    const file = path.join(root, path.normalize(url));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  await new Promise((resolve, reject) => execFile(CHROME, [
    '--headless', '--disable-gpu', '--no-pdf-header-footer',
    `--print-to-pdf=${out}`, `http://127.0.0.1:${server.address().port}/book.html`,
  ], err => err ? reject(err) : resolve()));
  clearTimeout(timeout);
  server.close();
  if (!fs.existsSync(out)) fail('Chrome did not produce the PDF.');
  // renderMath doesn't throw on bad LaTeX; it emits .katex-error spans that render as red text.
  const katexErrors = (html.match(/class="katex-error"/g) || []).length;
  if (katexErrors) console.error(`Warning: ${katexErrors} formula(s) failed to render (search katex-error with --html).`);
  if (!Object.keys(headingPages).length) console.error(`Warning: no heading pages reported for ${book.title}; the PDF has no bookmarks and /libros no deep links.`);
  const pages = await setPdfMetadata(out, book, chapters, headingPages, id);
  console.log(path.relative(process.cwd(), out));
  return { pages, at: Object.fromEntries(Object.entries(headingPages).map(([k, v]) => [k, v + 1])) };
}

// PDF bookmarks (the outline panel of any reader): a chapter per topic, a child per section.
// Entries whose heading page is unknown are skipped.
function addOutline(pdf, nodes) {
  const ctx = pdf.context, pages = pdf.getPages();
  const build = (list, parent) => {
    const items = list.filter(n => Number.isInteger(n.page) && pages[n.page]);
    const refs = items.map(() => ctx.nextRef());
    items.forEach((n, k) => {
      const kids = build(n.children || [], refs[k]);
      const dict = { Title: PDFHexString.fromText(n.title), Parent: parent,
        Dest: [pages[n.page].ref, PDFName.of('XYZ'), null, null, null] };
      if (k > 0) dict.Prev = refs[k - 1];
      if (k < items.length - 1) dict.Next = refs[k + 1];
      if (kids.first) { dict.First = kids.first; dict.Last = kids.last; dict.Count = kids.count; }
      ctx.assign(refs[k], ctx.obj(dict));
    });
    return { first: refs[0], last: refs[refs.length - 1], count: items.length };
  };
  const root = ctx.nextRef();
  const top = build(nodes, root);
  if (!top.first) return;
  ctx.assign(root, ctx.obj({ Type: 'Outlines', First: top.first, Last: top.last, Count: top.count }));
  pdf.catalog.set(PDFName.of('Outlines'), root);
  pdf.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
}

// Chrome only writes the page title into the PDF. Add what readers and search engines show in
// the file's properties: author, subject (what the book covers) and keywords (chapter and
// section titles). Returns the page count, which the /libros page lists.
async function setPdfMetadata(file, book, chapters, headingPages, id) {
  const pdf = await PDFDocument.load(fs.readFileSync(file));
  const sections = chapters.flatMap(ch => ch.sections.map(sec => sec.title));
  pdf.setTitle(book.title);
  pdf.setAuthor(SITE_NAME);
  pdf.setSubject(`${chapters.map(ch => ch.title).join(', ')}. ${chapters.map(ch => ch.description).join(' ')}`.slice(0, 1000));
  pdf.setKeywords([...chapters.map(ch => ch.title), ...sections]);
  pdf.setCreator(SITE_NAME);
  pdf.setProducer(SITE_URL.replace(/^https?:\/\//, ''));
  pdf.setLanguage('es');
  const now = new Date();
  pdf.setCreationDate(now);
  pdf.setModificationDate(now);
  if (Object.keys(headingPages).length) addOutline(pdf, [...chapters.map((ch, i) => ({
    title: `${i + 1}. ${ch.title}`, page: headingPages[id(ch)],
    children: ch.sections.map((sec, j) => ({ title: sec.title.replace(/\$/g, ''), page: headingPages[id(ch, j)] })),
  })), { title: 'Resumen', page: headingPages.resumen }, { title: 'Índice de conceptos', page: headingPages['indice-conceptos'] }]);
  fs.writeFileSync(file, await pdf.save());
  return pdf.getPageCount();
}
