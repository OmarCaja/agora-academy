#!/usr/bin/env node
/**
 * Renders an Ágora exam/exercise sheet from Markdown to PDF, locally.
 *
 *   node render.mjs --file exam.md --out public/ejercicios/2-bach/matrices [--base matrices] [--html]
 *   node render.mjs --file exercises-src/2-bach/matrices/matrices-3.md      (re-render in place)
 *
 * Markdown -> HTML (formulas via KaTeX, already a site dependency) -> PDF via
 * headless Chrome. A new sheet is named <base>-<next number> after the PDFs
 * already in --out, and its Markdown is kept as exercises-src/<level>/<topic>/<name>.md
 * so it can be edited and re-rendered later. Passing such a source file as --file
 * overwrites its PDF instead. --html also keeps the intermediate HTML next to
 * the PDF for debugging. Override the browser with CHROME=/path/to/chrome.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import katex from 'katex';
import { PDFDocument } from 'pdf-lib';
import { fail, escapeHtml, findChrome } from '../../../../scripts/pdf.mjs';
import { SITE_NAME, SITE_URL, ADDRESS } from '../../../../src/data/site.ts';
import { levelTitleOverrides, subjects, theoryOf } from '../../../../src/data/exercises.ts';
import { spaceRows } from '../../../../src/utils/math.ts';
import { inlineToHtml, parseSheet, sheetTitle, sheetToHtml } from '../../../../src/utils/sheet.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const PUBLIC_DIR = path.join(root, 'public/ejercicios');
const SOURCE_DIR = path.join(root, 'exercises-src');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) fail('Unexpected argument: ' + argv[i]);
    const name = argv[i].slice(2), next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) args[name] = true;
    else { args[name] = next; i++; }
  }
  return args;
}

const failedEquations = [];
function tex(src, displayMode) {
  try {
    return katex.renderToString(spaceRows(src), { displayMode, throwOnError: true });
  } catch (e) {
    failedEquations.push(src);
    return `<code class="tex-error">${escapeHtml(src)}</code>`;
  }
}

// Images are resolved against the Markdown file's folder.
const images = [];
const toHtml = (md, baseDir) => sheetToHtml(md, {
  tex,
  image(rel, alt) {
    const file = path.resolve(baseDir, rel);
    if (!fs.existsSync(file)) fail('Image not found: ' + rel);
    images.push({ rel, file });
    return `<img src="${pathToFileURL(file).href}" alt="${alt}">`;
  },
});

// The site's look (DESIGN.md) on A4: one ink, Gabarito for headings and Atkinson for reading. The
// header (academy link and logo) repeats on every page (a <thead> does in Chrome). Footer:
// creation date (dd/mm/yyyy) on the left, page number on the right.
function page(title, created, body) {
  const date = created.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const katexCss = pathToFileURL(path.join(root, 'node_modules/katex/dist/katex.min.css')).href;
  const font = name => pathToFileURL(path.join(root, `node_modules/@fontsource-variable/${name}/index.css`)).href;
  const logo = pathToFileURL(path.join(root, 'public/favicon/favicon.svg')).href;
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${katexCss}">
<link rel="stylesheet" href="${font('gabarito')}">
<link rel="stylesheet" href="${font('atkinson-hyperlegible-next')}">
<style>
  @page { size: A4; margin: 14mm 20mm 17mm;
    @bottom-left { content: "${date}"; font: 8.5pt "Atkinson Hyperlegible Next Variable", sans-serif; color: #5a5a5a; }
    @bottom-right { content: counter(page); font: 700 10pt "Gabarito Variable", sans-serif; color: #1f1f1f; } }
  /* --gap scales the space between blocks and exercises: see the script below. */
  body { --gap: 1; margin: 0; width: 170mm; font: 11pt/1.3 "Atkinson Hyperlegible Next Variable", sans-serif; color: #1f1f1f; }
  h1, h2, h3 { font-family: "Gabarito Variable", sans-serif; font-weight: 700; }
  table.layout { width: 100%; table-layout: fixed; border-collapse: collapse; }
  table.layout > * > tr > td { padding: 0; }
  .header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 5mm; font-size: 9pt; }
  .header a { color: #5a5a5a; text-decoration: none; }
  .header img { width: 30px; height: 30px; }
  h1 { font-size: 24pt; line-height: 1.1; letter-spacing: -.015em; margin: 0 0 4pt; text-wrap: balance; }
  .intro { margin: 0 0 10pt; color: #5a5a5a; }
  .intro p { margin: 0 0 2pt; }
  .course { display: flex; justify-content: space-between; }
  h2 { font-size: 18pt; margin: 0 0 calc(var(--gap) * 10pt); }
  * + h2 { margin-top: calc(var(--gap) * 18pt); }
  /* An exercise's title, with its points and the link to its solution (or back) on the right. */
  .head { display: flex; justify-content: space-between; align-items: baseline; gap: 5mm; break-inside: avoid; break-after: avoid;
    margin: calc(var(--gap) * 13pt) 0 calc(var(--gap) * 6pt); padding-top: calc(var(--gap) * 7pt); border-top: .6pt solid #c8c8c8; }
  h3 { font-size: 13pt; line-height: 1.25; margin: 0; }
  .aside { flex: none; font-size: 9.5pt; color: #5a5a5a; }
  .aside a { margin-left: 3mm; }
  .intro a, .aside a { color: #1f1f1f; text-underline-offset: 2pt; }
  .marks { color: #5a5a5a; }
  p, ul, ol { margin: 0 0 calc(var(--gap) * 6pt); }
  ul, ol { padding-left: 20pt; }
  ul { list-style: none; padding-left: 10pt; }
  li { margin-bottom: calc(var(--gap) * 4pt); }
  .katex-display { margin: calc(var(--gap) * 1em) 0; }
  .display { margin: calc(var(--gap) * 6pt) 0; break-inside: avoid; }
  .figure { margin: 6pt 0; text-align: center; break-inside: avoid; }
  .figure img { max-width: 100%; max-height: 90mm; }
  p:has(+ .display) { break-after: avoid; }
  .katex { font-size: 1.05em; }
  /* Lines with fractions don't touch: KaTeX's boxes are shorter than what they hold. */
  :is(p, li) > .katex .katex-base:has(.mfrac) { margin-block: .22em; }
  .page-break { break-after: page; }
  .tex-error { color: #c00; }
</style></head>
<body><table class="layout">
<thead><tr><td><div class="header"><a href="${SITE_URL}/">${escapeHtml(SITE_NAME)} - ${ADDRESS.city}</a><img src="${logo}" alt=""></div></td></tr></thead>
<tbody><tr><td>
${body}
</td></tr></tbody></table>
<script>
  // Statements or solutions that spill a few lines onto one more page are tightened until they fit;
  // if they still don't, they keep the normal spacing.
  // Measured on load, when the fonts are in and just before Chrome prints.
  addEventListener('load', () => {
    // A formula wider than the page shrinks to fit: otherwise Chrome shrinks the whole sheet.
    for (const katex of document.querySelectorAll('.katex')) {
      const room = katex.closest('p, li, .display, h3').clientWidth;
      const widths = [...katex.querySelectorAll(':scope > .katex-html > .katex-base')].map(base => base.getBoundingClientRect().width);
      const width = katex.closest('.display') ? widths.reduce((a, b) => a + b, 0) : Math.max(...widths);
      if (width > room) katex.style.fontSize = (parseFloat(getComputedStyle(katex).fontSize) * 0.99 * room / width) + 'px';
    }
    const mm = document.body.offsetWidth / 170;
    const room = (297 - 14 - 17) * mm - document.querySelector('.header').offsetHeight;
    for (const part of document.querySelectorAll('.part')) {
      // Page breaks waste up to 8 % of the room; less is assumed when that is asking too much.
      const pages = use => part.offsetHeight / (room * use);
      const natural = pages(0.92);
      if (natural < 1 || natural % 1 > 0.45) continue;
      const fits = [0.92, 0.95, 0.98].some(use => [0.85, 0.7, 0.55, 0.45].some(gap => {
        part.style.setProperty('--gap', gap);
        return pages(use) <= Math.floor(natural);
      }));
      if (!fits) part.style.removeProperty('--gap');
    }
  });
</script></body></html>`;
}

// The theory the sheet practises, on the site.
function theoryLinks(id) {
  const theory = theoryOf(id).map(slug => {
    const { title } = JSON.parse(fs.readFileSync(path.join(root, `src/content/topics/${slug}.json`), 'utf8'));
    return `<a href="${SITE_URL}/teoria/${slug}/">${escapeHtml(title)}</a>`;
  });
  return `${theory.length ? `<p>Teoría para repasar: ${theory.join(', ')}</p>` : ''}`;
}

// The statements and then, on a new page, the solutions, each exercise linked with its solution.
function sheetBody({ parts, exercises }, title, course, id, baseDir) {
  const head = (e, anchor, aside) => `<div class="head" id="${anchor}-${e.number}">
<h3>Ejercicio ${e.number}${e.title && ` - ${inlineToHtml(e.title, tex)}`}</h3><span class="aside">${aside}</span></div>`;
  // "a) (0,5p)": the marks are quieter than the letter.
  const html = md => toHtml(md, baseDir).replace(/<strong>([a-z]\)) (\([\d,]+p\))<\/strong>/g, '<strong>$1</strong> <span class="marks">$2</span>');
  const solved = exercises.filter(e => e.solution);
  const statements = parts.map(p => typeof p === 'string' ? html(p) : head(p, 'ejercicio',
    `${p.points ?? ''}${p.solution ? ` <a href="#solucion-${p.number}">Ver solución</a>` : ''}`) + html(p.statement));
  return `<div class="part"><h1>${escapeHtml(title)}</h1>
<div class="intro"><p class="course">${escapeHtml(course)}<a href="${SITE_URL}/ejercicios/${id}/">Ver esta hoja en la web</a></p>
${theoryLinks(id)}</div>
${statements.join('\n')}</div>${solved.length ? `<div class="page-break"></div>
<div class="part"><h2>Resolución</h2>
${solved.map(e => head(e, 'solucion', `<a href="#ejercicio-${e.number}">Volver al enunciado</a>`) + html(e.solution)).join('\n')}</div>` : ''}`;
}

// The name of the course a sheet belongs to ("2-bach/matrices/matrices-3", "fisica-y-quimica/2-eso/...").
function courseOf(id) {
  const [first, second] = id.split('/');
  const level = subjects.some(s => s.dir && s.dir === first) ? second : first;
  return levelTitleOverrides[level] ?? level;
}

function nextName(outDir, base) {
  const pdfs = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter(f => /-\d+\.pdf$/.test(f)) : [];
  if (!base) {
    const bases = [...new Set(pdfs.map(f => f.replace(/-\d+\.pdf$/, '')))];
    if (bases.length !== 1) fail(`Can't infer the base name from ${outDir} (found: ${bases.join(', ') || 'none'}). Pass --base.`);
    base = bases[0];
  }
  const nums = pdfs.filter(f => f.startsWith(base + '-')).map(f => Number(f.slice(base.length + 1, -4))).filter(Number.isInteger);
  return `${base}-${Math.max(0, ...nums) + 1}`;
}

const args = parseArgs(process.argv.slice(2));
if (!args.file || args.file === true) {
  console.log('Usage: render.mjs --file <md> --out <dir> [--base <name>] [--html]\n       render.mjs --file exercises-src/<level>/<topic>/<name>.md [--html]');
  process.exit(args.help ? 0 : 1);
}
const source = path.resolve(args.file);
if (!fs.existsSync(source)) fail('File not found: ' + args.file);
const markdown = fs.readFileSync(source, 'utf8');
if (!markdown.trim()) fail('The file is empty.');
const CHROME = findChrome();

// A kept source re-renders its own PDF; anything else becomes the next numbered sheet.
const rerender = source.startsWith(SOURCE_DIR + path.sep);
let outDir, name;
if (rerender) {
  outDir = path.join(PUBLIC_DIR, path.relative(SOURCE_DIR, path.dirname(source)));
  name = path.basename(source, '.md');
} else {
  if (!args.out || args.out === true) fail('--out is required for a new sheet.');
  outDir = path.resolve(args.out);
  if (!outDir.startsWith(PUBLIC_DIR + path.sep)) fail('--out must be inside public/ejercicios.');
  name = nextName(outDir, typeof args.base === 'string' ? args.base : undefined);
}
fs.mkdirSync(outDir, { recursive: true });
const pdfPath = path.join(outDir, name + '.pdf');

// Rendering a sheet again keeps the date it was created.
const loadPdf = () => PDFDocument.load(fs.readFileSync(pdfPath), { updateMetadata: false });
const created = (rerender && fs.existsSync(pdfPath) && (await loadPdf()).getCreationDate()) || new Date();
const id = path.relative(PUBLIC_DIR, pdfPath).replace(/\.pdf$/, '').split(path.sep).join('/');
const sheet = parseSheet(markdown);
// Also the PDF's title, which Google shows in search results: "Examen de matrices (3) - 2º Bachillerato".
const title = sheetTitle(sheet.heading, name), course = courseOf(id);
const body = sheetBody(sheet, title, course, id, path.dirname(source));
const html = page(`${title} - ${course}`, created, body);
const htmlPath = args.html ? path.join(outDir, name + '.html') : path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'agora-')), name + '.html');
fs.writeFileSync(htmlPath, html);

execFileSync(CHROME, [
  '--headless', '--disable-gpu', '--no-pdf-header-footer', '--generate-pdf-document-outline', '--allow-file-access-from-files',
  `--print-to-pdf=${pdfPath}`, pathToFileURL(htmlPath).href,
], { stdio: 'pipe' });
if (!fs.existsSync(pdfPath)) fail('Chrome did not produce the PDF.');
const pdf = await loadPdf();
pdf.setAuthor(SITE_NAME);
pdf.setLanguage('es');
pdf.setCreationDate(created);
fs.writeFileSync(pdfPath, await pdf.save());

const sourcePath = path.join(SOURCE_DIR, path.relative(PUBLIC_DIR, outDir), name + '.md');
if (!rerender) {
  fs.mkdirSync(path.dirname(sourcePath), { recursive: true });
  fs.writeFileSync(sourcePath, markdown);
  // Keep the images next to the kept source so re-renders still find them.
  for (const img of images) {
    const dest = path.resolve(path.dirname(sourcePath), img.rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (dest !== img.file) fs.copyFileSync(img.file, dest);
  }
}

console.log(JSON.stringify({
  name,
  pdfPath: path.relative(process.cwd(), pdfPath),
  sourcePath: path.relative(process.cwd(), sourcePath),
  htmlPath: args.html ? path.relative(process.cwd(), htmlPath) : undefined,
  failedEquations,
}, null, 2));
if (failedEquations.length) process.exit(2);
