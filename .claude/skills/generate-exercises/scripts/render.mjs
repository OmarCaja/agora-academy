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
import { levelTitleOverrides, subjects } from '../../../../src/data/exercises.ts';
import { spaceRows } from '../../../../src/utils/math.ts';
import { sheetTitle, sheetToHtml } from '../../../../src/utils/sheet.ts';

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

// Recreates the Google Docs "Plantilla": A4, Arial 11pt, header with the
// academy link on the left and the logo on the right, repeated on every page
// (a <thead> repeats on each printed page in Chrome). Footer: creation date
// (dd/mm/yyyy) on the left, page number on the right.
function page(title, created, body) {
  const date = created.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const katexCss = pathToFileURL(path.join(root, 'node_modules/katex/dist/katex.min.css')).href;
  const logo = pathToFileURL(path.join(root, 'public/favicon/logo.png')).href;
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${katexCss}">
<style>
  @page { size: A4; margin: 14mm 20mm 17mm;
    @bottom-left { content: "${date}"; font: 10pt Arial, Helvetica, sans-serif; }
    @bottom-right { content: counter(page); font: 10pt Arial, Helvetica, sans-serif; } }
  /* --gap scales the space between blocks and exercises: see the script below. */
  body { --gap: 1; margin: 0; width: 170mm; font: 11pt/1.15 Arial, Helvetica, sans-serif; color: #000; }
  table.layout { width: 100%; border-collapse: collapse; }
  table.layout > * > tr > td { padding: 0; }
  .header { padding-left: 4pt; display: flex; justify-content: space-between; align-items: center; padding-bottom: 6mm; }
  .header a { color: inherit; }
  .header img { width: 36px; height: 36px; }
  h1 { font-size: 24pt; margin: 6pt 0 2pt; }
  .course { font-size: 13pt; margin: 0 0 12pt; }
  h2 { font-size: 15pt; margin: 0 0 12pt; }
  * + h2 { margin-top: calc(var(--gap) * 18pt); }
  h3 { font-size: 14pt; margin: calc(var(--gap) * 16pt) 0 calc(var(--gap) * 8pt); break-after: avoid; }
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
  const mm = document.body.offsetWidth / 170;
  const room = (297 - 14 - 17) * mm - document.querySelector('.header').offsetHeight;
  for (const part of document.querySelectorAll('.part')) {
    const pages = () => part.offsetHeight / (room * 0.98); // 2 %: what page breaks waste
    const natural = pages();
    if (natural < 1 || natural % 1 > 0.35) continue;
    const fits = [0.85, 0.7, 0.55, 0.45].some(gap => {
      part.style.setProperty('--gap', gap);
      return pages() <= Math.floor(natural);
    });
    if (!fits) part.style.removeProperty('--gap');
  }
</script></body></html>`;
}

// The PDF's title (Chrome takes it from <title>; Google shows it in search
// results): "<first # heading> (<n>) - <course>", e.g.
// "Examen de matrices (3) - 2º Bachillerato". The first page prints both parts.
// `rel` is the sheet's folder relative to public/ejercicios.
function titleParts(markdown, rel, name) {
  const parts = rel.split(path.sep);
  const level = subjects.some(s => s.dir && s.dir === parts[0]) ? parts[1] : parts[0];
  return [sheetTitle(markdown.match(/^# (.+)$/m)?.[1].trim() ?? name, name), levelTitleOverrides[level] ?? level];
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
const [title, course] = titleParts(markdown, path.relative(PUBLIC_DIR, outDir), name);
// The statements and the solutions, which start on a new page.
const body = toHtml(markdown, path.dirname(source))
  .replace(/<h1>.*?<\/h1>/, `<h1>${escapeHtml(title)}</h1>\n<p class="course">${escapeHtml(course)}</p>`)
  .split('<div class="page-break"></div>')
  .map(part => `<div class="part">${part}</div>`)
  .join('<div class="page-break"></div>');
const html = page(`${title} - ${course}`, created, body);
const htmlPath = args.html ? path.join(outDir, name + '.html') : path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'agora-')), name + '.html');
fs.writeFileSync(htmlPath, html);

execFileSync(CHROME, [
  '--headless', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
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
