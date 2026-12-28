#!/usr/bin/env node
/**
 * Draws the share image (public/og/agora-og.png, 1200x630) and the app icons
 * (public/favicon/, public/favicon.ico) with headless Chrome, using the site's own
 * fonts and colours (see DESIGN.md).
 *
 *   node scripts/generate-brand-images.mjs
 *
 * public/favicon/logo.png is not touched. The book and exam PDFs print favicon.svg.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fail, findChrome } from './pdf.mjs';
import { ADDRESS, LEVELS, SHORT_NAME, SITE_URL } from '../src/data/site.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = file => path.join(root, 'public', file);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agora-brand-'));

const INK = '#1f1f1f', PAPER = '#f4f4f4', MUTED = '#3a3a3a', GRID = '#e2e2e2';
// The logo outline of GlobalNav.astro.
const LOGO = 'M5.64-14.22L9.38-14.22L14.95 0L0.16 0ZM7.52-10.30L4.74-2.64L10.36-2.64Z';
const LOGO_BOX = { x: 0.16, y: -14.22, w: 14.79, h: 14.22 };

function chrome(html, ...args) {
  const page = path.join(tmp, 'page.html');
  fs.writeFileSync(page, `<!doctype html><meta charset="utf-8">${html}`);
  return execFileSync(findChrome(), [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--virtual-time-budget=3000',
    `--user-data-dir=${path.join(tmp, 'profile')}`, ...args, pathToFileURL(page).href,
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 });
}

// ---- Icons ----
// Pure black and white, like logo.png, not the site's softer ink and paper.
const ICON_BG = '#000000', ICON_LOGO = '#ffffff';
// The logo centred on a black square; `scale` is its width relative to the square.
const logoAt = (size, scale) => {
  const k = (size * scale) / LOGO_BOX.w;
  return [k, (size - LOGO_BOX.w * k) / 2 - LOGO_BOX.x * k, (size - LOGO_BOX.h * k) / 2 - LOGO_BOX.y * k].map(n => +n.toFixed(4));
};
// iOS and Android cut the corners themselves, so those icons are full squares;
// 0.52 keeps the logo inside Android's maskable safe zone.
const icons = [
  { file: 'favicon/apple-touch-icon.png', size: 180, scale: 0.6, radius: 0 },
  { file: 'favicon/web-app-manifest-192x192.png', size: 192, scale: 0.52, radius: 0 },
  { file: 'favicon/web-app-manifest-512x512.png', size: 512, scale: 0.52, radius: 0 },
  { file: 'favicon/favicon-96x96.png', size: 96, scale: 0.68, radius: 0.2 },
  ...[16, 32, 48].map(size => ({ size, scale: 0.72, radius: 0.2 })),
].map(i => ({ ...i, at: logoAt(i.size, i.scale) }));

const dom = chrome(`<body><script>
  document.body.textContent = ${JSON.stringify(icons)}.map(({ size, radius, at: [k, x, y] }) => {
    const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
    const g = c.getContext('2d');
    g.fillStyle = '${ICON_BG}'; g.beginPath(); g.roundRect(0, 0, size, size, size * radius); g.fill();
    g.setTransform(k, 0, 0, k, x, y); g.fillStyle = '${ICON_LOGO}'; g.fill(new Path2D('${LOGO}'), 'evenodd');
    return c.toDataURL().split(',')[1];
  }).join(' ');
</script>`, '--dump-dom');
const pngs = dom.match(/iVBOR[\w+/=]+/g)?.map(b => Buffer.from(b, 'base64')) ?? [];
if (pngs.length !== icons.length) fail('Chrome did not draw the icons.');
icons.forEach((icon, i) => icon.file && fs.writeFileSync(pub(icon.file), pngs[i]));

// An .ico is a header, one 16-byte entry per image and the PNGs one after another.
const small = icons.map((icon, i) => ({ size: icon.size, png: pngs[i], file: icon.file })).filter(i => !i.file);
const head = Buffer.alloc(6 + 16 * small.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(small.length, 4);
let offset = head.length;
small.forEach(({ size, png }, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(png.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += png.length;
});
const ico = Buffer.concat([head, ...small.map(i => i.png)]);
fs.writeFileSync(pub('favicon.ico'), ico);
fs.writeFileSync(pub('favicon/favicon.ico'), ico);

const [k, x, y] = logoAt(100, 0.68);
fs.writeFileSync(pub('favicon/favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="${ICON_BG}"/>` +
  `<path fill="${ICON_LOGO}" fill-rule="evenodd" transform="matrix(${k} 0 0 ${k} ${x} ${y})" d="${LOGO}"/></svg>\n`);

// ---- Share image: the home page hero, with its cubic and tangent lines ----
const font = (name, file) => `@font-face { font-family: ${name}; font-weight: 200 900; src: url("${
  pathToFileURL(path.join(root, 'node_modules/@fontsource-variable', file)).href}"); }`;
const f = t => t ** 3 / 8 - (3 * t) / 2;
const df = t => (3 * t * t) / 8 - 3 / 2;
const tangent = (a, attrs) => {
  const at = t => (-(f(a) + df(a) * (t - a))).toFixed(3);
  return `<line x1="-30" y1="${at(-30)}" x2="30" y2="${at(30)}" ${attrs}/>`;
};
const curve = Array.from({ length: 101 }, (_, i) => -4.2 + i * 0.084).map(t => `${t.toFixed(3)},${(-f(t)).toFixed(3)}`).join(' ');
const og = pub('og/agora-og.png');
chrome(`<style>
  ${font('Gabarito', 'gabarito/files/gabarito-latin-wght-normal.woff2')}
  ${font('Atkinson', 'atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2')}
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${PAPER}; color: ${INK}; }
  .fig { position: absolute; inset: 0; }
  .fig * { vector-effect: non-scaling-stroke; }
  .text { position: absolute; inset: 64px auto 64px 72px; display: flex; flex-direction: column; font-family: Atkinson; }
  .brand { display: flex; align-items: center; gap: 16px; font: 800 44px/1 Gabarito; }
  h1 { margin: auto 0; font: 800 88px/0.98 Gabarito; letter-spacing: -0.025em; }
  p { font-size: 24px; line-height: 1.4; color: ${MUTED}; }
  strong { color: ${INK}; }
</style>
<svg class="fig" width="1200" height="630" viewBox="-11.3 -3.9375 15 7.875" fill="none" stroke="${INK}">
  <defs>
    <pattern id="g" width=".5" height=".5" patternUnits="userSpaceOnUse"><path d="M.5 0H0V.5" stroke="${GRID}"/></pattern>
    <clipPath id="c"><rect x="-3.55" y="-10" width="20" height="20"/></clipPath>
  </defs>
  <rect x="-12" y="-4" width="17" height="8" fill="url(#g)" stroke="none"/>
  <g clip-path="url(#c)">
    <path d="M-4 0H9M0-9V9" opacity=".55" stroke-width="1.25"/>
    ${Array.from({ length: 41 }, (_, i) => tangent(-4 + i * 0.2, 'opacity=".3"')).join('')}
    <polyline points="${curve}" stroke-width="6" stroke-linejoin="round"/>
    ${tangent(-2.7, 'stroke-width="3"')}
    <circle cx="-2.7" cy="${-f(-2.7)}" r=".14" fill="${INK}" stroke="${PAPER}" stroke-width="4"/>
  </g>
  <path d="M-3.55-9V9" stroke-width="2"/>
</svg>
<div class="text">
  <div class="brand"><svg width="46" height="44" viewBox="${Object.values(LOGO_BOX).join(' ')}"><path fill="${INK}" fill-rule="evenodd" d="${LOGO}"/></svg>${SHORT_NAME.toUpperCase()}</div>
  <h1>Academia de<br>matemáticas<br>en ${ADDRESS.city}</h1>
  <p><strong>${LEVELS}</strong><br>${new URL(SITE_URL).host.replace('www.', '')}</p>
</div>`, '--window-size=1200,630', `--screenshot=${og}`);

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Share image and ${icons.length} icon sizes written to public/.`);
