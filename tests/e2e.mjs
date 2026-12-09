// Run: npm run build && node tests/e2e.mjs   (serves dist/ on a local port)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join('dist', p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end('nf'); }
}).listen(4399);
const URL = 'http://localhost:4399/';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' ' + info}`); if (!ok) failed++; };

const browser = await chromium.launch();
const phone = await browser.newPage({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
await phone.goto(URL);

check('h1 is Yoskar', (await phone.locator('h1').innerText()).trim() === 'Yoskar');
const see = phone.getByRole('link', { name: 'See my work' });
check('See my work links to #work', (await see.getAttribute('href')) === '#work');
check('See my work visible without scrolling', (await see.boundingBox()).y + 44 < 740);
const shot = phone.locator('#work img').first();
const sb = await shot.boundingBox();
check('featured screenshot starts on first phone screen', sb && sb.y < 740, JSON.stringify(sb));
check('featured screenshot is at least 70% of width', sb && sb.width >= 252, JSON.stringify(sb));
check('mailto link present', (await phone.locator('a[href="mailto:yoskarvanderaa@gmail.com"]').count()) > 0);
check('tel link present', (await phone.locator('a[href="tel:+18299803707"]').count()) > 0);
check('WhatsApp link present', (await phone.locator('a[href="https://wa.me/18299803707"]').count()) > 0);
check('GitHub profile button', (await phone.getByRole('link', { name: /GitHub/ }).count()) > 0);
check('no YouTube link', (await phone.locator('a[href*="youtube.com"]').count()) === 0);
check('Concept label on Serservis', (await phone.locator('[data-slug="serservis-greenline"]').innerText()).includes('Concept'));
check('milestones attributed to YouTube', /YouTube/.test(await phone.locator('#videos').innerText()) && /over 10 million views/.test(await phone.locator('#videos').innerText()));

const ext = await phone.$$eval('a[href^="http"]', (as) => as.filter((a) => a.target !== '_blank' || !/noopener/.test(a.rel)).map((a) => a.href));
check('external links open safely in new tab', ext.length === 0, ext.join(','));
const tooSmall = await phone.$$eval('nav a, .btn', (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.height < 44; }).map((e) => e.textContent.trim()));
check('touch targets >= 44px', tooSmall.length === 0, tooSmall.join(','));

await phone.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await phone.waitForTimeout(300);
const navTop = (await phone.locator('nav.dock').boundingBox()).y;
const lastLink = await phone.locator('#contact a').last().boundingBox();
check('contact links clear the floating nav at page bottom', lastLink.y + lastLink.height <= navTop, `${lastLink.y + lastLink.height} > ${navTop}`);

await phone.keyboard.press('Tab');
check('first Tab focuses skip link', (await phone.evaluate(() => document.activeElement.textContent.trim())) === 'Skip to my work');

const css = (await Promise.all((await phone.$$eval('link[rel=stylesheet]', (l) => l.map((x) => x.href))).map((h) => fetch(h).then((r) => r.text())))).join('') + (await phone.$$eval('style', (s) => s.map((x) => x.textContent).join('')));
check('reduced-transparency fallback', css.includes('prefers-reduced-transparency'));
check('no-backdrop-filter fallback', /@supports not \(\(?backdrop-filter/.test(css));
check('reduced-motion rule', css.includes('prefers-reduced-motion'));

const nojs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } });
await nojs.goto(URL);
check('content renders without JS', (await nojs.locator('body').innerText()).includes('Castillo Mundo King'));

const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desk.goto(URL);
const overflow = await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
check('no horizontal scroll on phone', !overflow);
const fb = await desk.locator('#work img').first().boundingBox();
check('desktop featured shot within first screen', fb.y < 900);

await desk.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } });
await desk.waitForTimeout(500);
const broken2 = await desk.$$eval('img', (imgs) => imgs.filter((i) => i.naturalWidth === 0).map((i) => i.src));
check('all images load after scroll', broken2.length === 0, broken2.join(','));

// --- bubbles and languages ---
const overlaps = (a, b) => a && b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const tab = await browser.newPage({ viewport: { width: 820, height: 1180 } });
await tab.goto(URL);
for (const [label, pg] of [['phone', phone], ['tablet', tab], ['desktop', desk]]) {
  await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(200);
  check(`${label}: fifteen platform bubbles`, (await pg.locator('.bubble').count()) === 15);
  const keep = [];
  for (const sel of ['.hero .role', '.hero .intro', '.hero .actions .btn', '.hero .langs']) for (const el of await pg.locator(sel).all()) keep.push(await el.boundingBox());
  const front = [];
  for (const el of await pg.locator('.bubble.front').all()) front.push(await el.boundingBox());
  const hits = front.filter((f) => keep.some((k) => overlaps(f, k)));
  check(`${label}: front bubbles never cover the role, intro, buttons or languages`, hits.length === 0, JSON.stringify(hits));
}
check('platform names available to screen readers', (await desk.locator('.hero [aria-label="Platforms I use"] li').count()) === 15);
const about = await desk.locator('#about').innerText();
check('languages listed in About', ['Dutch', 'English', 'Spanish'].every((l) => about.includes(l)));
check('Dutch flag labelled', (await desk.locator('[aria-label="Flag of the Netherlands"]').count()) > 0);
check('Dominican flag labelled', (await desk.locator('[aria-label="Flag of the Dominican Republic"]').count()) > 0);
const calm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await calm.goto(URL);
check('bubbles stay still with reduced motion', (await calm.locator('.bubble').first().evaluate((e) => getComputedStyle(e).animationName)) === 'none');
const deskOverflow = await desk.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
check('no horizontal scroll on desktop', !deskOverflow);

// --- bubble physics ---
const centres = (pg) => pg.$$eval('.bubble', (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }));
const inside = async (pg) => pg.evaluate(() => {
  const s = document.querySelector('.stage').getBoundingClientRect();
  return [...document.querySelectorAll('.bubble')].filter((b) => { const r = b.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1; }).length;
});
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.waitForTimeout(400);
  const a = await centres(pg); await pg.waitForTimeout(1500); const b = await centres(pg);
  check('bubbles drift on their own', a.some((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) > 4));
  // sweep the mouse through the stage
  const st = await pg.locator('.stage').boundingBox();
  for (let x = st.x; x < st.x + st.width; x += 40) await pg.mouse.move(x, st.y + st.height / 2, { steps: 2 });
  // grab the first front bubble and throw it hard toward the bottom-right
  const fb = await pg.locator('.bubble.front').first().boundingBox();
  const cx = fb.x + fb.width / 2, cy = fb.y + fb.height / 2;
  await pg.mouse.move(cx, cy); await pg.mouse.down();
  await pg.mouse.move(cx + 120, cy + 40, { steps: 6 });
  const held = await pg.locator('.bubble.front').first().boundingBox();
  check('a grabbed bubble follows the mouse', Math.hypot(held.x + held.width / 2 - (cx + 120), held.y + held.height / 2 - (cy + 40)) < 30, JSON.stringify(held));
  await pg.mouse.move(cx + 900, cy + 600, { steps: 3 }); await pg.mouse.up();
  let squished = false;
  for (let t = 0; t < 40 && !squished; t++) {
    await pg.waitForTimeout(25);
    squished = await pg.$$eval('.bubble', (bs) => bs.some((b) => { const m = /scale\(([\d.]+), ([\d.]+)\)/.exec(b.style.transform); return m && Math.abs(+m[1] - +m[2]) > 0.06; }));
  }
  check('a thrown bubble squishes on impact', squished);
  for (let t = 0; t < 8; t++) { await pg.waitForTimeout(250); }
  check('bubbles stay inside the invisible barrier', (await inside(pg)) === 0);
  const keep = [];
  for (const sel of ['.hero .role', '.hero .intro', '.hero .actions .btn', '.hero .langs']) for (const el of await pg.locator(sel).all()) keep.push(await el.boundingBox());
  const front = []; for (const el of await pg.locator('.bubble.front').all()) front.push(await el.boundingBox());
  const hits = front.filter((f) => keep.some((k) => overlaps(f, k)));
  check('after drifting and throwing, front bubbles still keep off the text', hits.length === 0, JSON.stringify(hits));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await pg.goto(URL); await pg.waitForTimeout(3000);
  check('phone: bubbles stay inside the barrier', (await inside(pg)) === 0);
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await pg.goto(URL); await pg.waitForTimeout(300);
  const a = await centres(pg); await pg.waitForTimeout(1200); const b = await centres(pg);
  check('reduced motion: bubbles do not move', a.every((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) < 0.5));
  await pg.close();
}

// --- smooth scrolling ---
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.waitForTimeout(300);
  await pg.mouse.move(700, 450);
  await pg.mouse.wheel(0, 500);
  await pg.waitForTimeout(60);
  const early = await pg.evaluate(() => scrollY);
  await pg.waitForTimeout(1800);
  const settled = await pg.evaluate(() => scrollY);
  check('wheel scroll glides instead of jumping', early > 0 && early < settled * 0.8, `early ${early}, settled ${settled}`);
  check('one wheel step scrolls less than the native 500px', settled > 200 && settled < 450, `settled ${settled}`);
  await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(300);
  await pg.locator('.dock a[href="#about"]').click();
  await pg.waitForTimeout(150);
  const mid = await pg.evaluate(() => document.getElementById('about').getBoundingClientRect().top);
  await pg.waitForTimeout(2200);
  const end = await pg.evaluate(() => document.getElementById('about').getBoundingClientRect().top);
  check('menu link glides to its section', mid > 200 && Math.abs(end - 88) < 12, `mid ${mid}, end ${end}`);
  check('menu link updates the address bar', (await pg.evaluate(() => location.hash)) === '#about');
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await pg.goto(URL); await pg.waitForTimeout(300);
  await pg.mouse.move(700, 450); await pg.mouse.wheel(0, 500); await pg.waitForTimeout(400);
  check('reduced motion: native scrolling', (await pg.evaluate(() => scrollY)) >= 490);
  await pg.close();
}

await browser.close(); server.close();
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);
