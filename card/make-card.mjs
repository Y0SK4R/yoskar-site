// Builds card/out/: qr.svg, qr.png, yoskar-card.pdf (print, 85x55 mm + 3 mm bleed), front.png, back.png (previews)
import QRCode from 'qrcode';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { CARD_URL } from './config.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const out = resolve('card/out');
mkdirSync(out, { recursive: true });

const qrOpts = { errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } };
const qrSvg = await QRCode.toString(CARD_URL, { ...qrOpts, type: 'svg' });
writeFileSync(`${out}/qr.svg`, qrSvg);
await QRCode.toFile(`${out}/qr.png`, CARD_URL, { ...qrOpts, width: 600 });

const font = (pkg, file) => 'file://' + resolve('node_modules/@fontsource-variable', pkg, 'files', file);
const css = `
@font-face { font-family: 'Bricolage'; src: url('${font('bricolage-grotesque', 'bricolage-grotesque-latin-standard-normal.woff2')}') format('woff2'); font-weight: 200 800; font-stretch: 75% 100%; }
@font-face { font-family: 'Instrument'; src: url('${font('instrument-sans', 'instrument-sans-latin-standard-normal.woff2')}') format('woff2'); font-weight: 400 700; font-stretch: 75% 100%; }
@page { size: 91mm 61mm; margin: 0; }
* { margin: 0; box-sizing: border-box; }
body { font-family: 'Instrument'; color: #0d2233; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.side { width: 91mm; height: 61mm; position: relative; overflow: hidden; page-break-after: always; break-after: page; }
.side:last-child { page-break-after: auto; break-after: auto; }
/* safe area: 3 mm bleed + 5 mm margin inside trim */
.safe { position: absolute; inset: 8mm; }
.front { background: #edf2f1; }
.name { font-family: 'Bricolage'; font-weight: 800; font-stretch: 75%; font-size: 30pt; line-height: .85; letter-spacing: -0.02em; }
.role { font-family: 'Bricolage'; font-weight: 600; font-stretch: 85%; font-size: 9.5pt; color: #00706e; margin-top: 2.2mm; }
.domain { position: absolute; left: 0; bottom: 0; font-weight: 600; font-size: 11pt; color: #00504f; }
.sun { position: absolute; right: 0; bottom: 1.2mm; width: 9mm; height: 2.2mm; background: #ffd447; border-radius: 1mm; }
.back { background: #ffffff; }
.back .safe { display: flex; align-items: center; gap: 4mm; inset: 8mm 8mm 8mm 6mm; }
.qr { width: 27mm; height: 27mm; flex: none; } /* 27 mm incl. 4-module quiet zone = ~22 mm of code */
.qr svg { width: 100%; height: 100%; display: block; }
.lead { font-family: 'Bricolage'; font-weight: 700; font-stretch: 85%; font-size: 12pt; line-height: 1.1; }
.url { font-weight: 600; font-size: 9pt; margin-top: 1mm; color: #00504f; }
.small { font-size: 8pt; line-height: 1.45; color: #0d2233; margin-top: 3mm; }
`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<section class="side front"><div class="safe">
  <p class="name">Yoskar</p>
  <p class="role">Website builder &amp; marketer</p>
  <p class="domain">yoskar.com</p>
  <span class="sun" aria-hidden="true"></span>
</div></section>
<section class="side back"><div class="safe">
  <div class="qr">${qrSvg}</div>
  <div>
    <p class="lead">See my work</p>
    <p class="url">yoskar.com/card</p>
    <p class="small">yoskarvanderaa@gmail.com<br>+1 829 980 3707<br>@yos.rbx</p>
  </div>
</div></section>
</body></html>`;
writeFileSync(`${out}/card.html`, html);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('file://' + `${out}/card.html`);
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: `${out}/yoskar-card.pdf`, width: '91mm', height: '61mm', printBackground: true, preferCSSPageSize: true });
const prev = await browser.newPage({ viewport: { width: 344, height: 231 }, deviceScaleFactor: 4 });
await prev.goto('file://' + `${out}/card.html`);
await prev.evaluate(() => document.fonts.ready);
const sides = await prev.$$('.side');
await sides[0].screenshot({ path: `${out}/front.png` });
await sides[1].screenshot({ path: `${out}/back.png` });
await browser.close();
console.log('card built in card/out/');
