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
// wait until every drop-in animation that has started is over, so layout checks see elements at rest
// (first wait until the hero's drop-in has started: right after load there are no animations yet to wait for)
const settled = async (pg) => {
  await pg.waitForFunction(() => !document.documentElement.classList.contains('js-drop') || document.querySelector('.hero .drop.in'), null, { timeout: 5000 });
  await pg.waitForFunction(() => document.getAnimations().every((a) => a.animationName !== 'drop-in' || a.playState === 'finished'), null, { timeout: 5000 });
};

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' ' + info}`); if (!ok) failed++; };

const browser = await chromium.launch();
const phone = await browser.newPage({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
await phone.goto(URL); await settled(phone);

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
await desk.goto(URL); await settled(desk);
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
await tab.goto(URL); await settled(tab);
for (const [label, pg] of [['phone', phone], ['tablet', tab], ['desktop', desk]]) {
  await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(200);
  check(`${label}: eleven platform bubbles`, (await pg.locator('.bubble').count()) === 11);
  const keep = [];
  for (const sel of ['.hero .role', '.hero .intro', '.hero .actions .btn']) for (const el of await pg.locator(sel).all()) keep.push(await el.boundingBox());
  const front = [];
  for (const el of await pg.locator('.bubble.front').all()) front.push(await el.boundingBox());
  const hits = front.filter((f) => keep.some((k) => overlaps(f, k)));
  check(`${label}: front bubbles never cover the role, intro or buttons`, hits.length === 0, JSON.stringify({ hits, keep }));
}
check('platform names available to screen readers', (await desk.locator('.hero [aria-label="Platforms I use"] li').count()) === 11);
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
  for (const sel of ['.hero .role', '.hero .intro', '.hero .actions .btn']) for (const el of await pg.locator(sel).all()) keep.push(await el.boundingBox());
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

// --- language box, Spanish version, rolling counters ---
check('no language box in the hero', (await desk.locator('.hero .langs').count()) === 0);
{
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await pg.goto(URL);
  const sw = pg.locator('a[hreflang="es"]').first();
  check('English page links to the Spanish version', (await sw.getAttribute('href')) === '/es/');
  await sw.click(); await pg.waitForLoadState();
  check('Spanish page has lang="es"', (await pg.getAttribute('html', 'lang')) === 'es');
  check('Spanish hero copy', (await pg.locator('.hero').innerText()).includes('Ver mi trabajo'));
  check('Spanish videos copy', (await pg.locator('#videos').innerText()).includes('más de 10 millones de vistas'));
  check('Spanish languages', (await pg.locator('#about').innerText()).includes('Neerlandés'));
  check('Spanish page has eleven bubbles', (await pg.locator('.bubble').count()) === 11);
  check('Spanish page links back to English', (await pg.locator('a[hreflang="en"]').first().getAttribute('href')) === '/');
  check('Spanish page declares alternates', (await pg.locator('link[rel="alternate"][hreflang="en"]').count()) === 1);
  const body = await pg.locator('body').innerText();
  const eng = ['See my work', 'Get in touch', 'About me', 'Want to talk?', 'What I did', 'Before this, I made videos'].filter((w) => body.includes(w));
  check('no English UI left on the Spanish page', eng.length === 0, eng.join(', '));
  const over = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  check('Spanish page: no horizontal scroll on phone', !over);
  const tall = await pg.$$eval('.dock a', (as) => as.filter((a) => { const r = document.createRange(); r.selectNodeContents(a); const tops = new Set([...r.getClientRects()].map((x) => Math.round(x.top))); return tops.size > 1; }).map((a) => a.textContent));
  const dock = await pg.locator('.dock').boundingBox();
  check('Spanish phone menu: every item on one line and inside the screen', tall.length === 0 && dock.x >= 0 && dock.x + dock.width <= 390, tall.join(',') + JSON.stringify(dock));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.waitForTimeout(300);
  const shown = () => pg.$$eval('#videos [data-counter]', (ns) => ns.map((n) => n.getAttribute('data-shown')));
  const start = await shown();
  check('counters start at 0 before you scroll to them', start.every((v) => v === '0'), start.join(','));
  const top = await pg.evaluate(() => document.getElementById('videos').getBoundingClientRect().top + scrollY);
  await pg.evaluate((y) => scrollTo(0, y - 700), top); await pg.waitForTimeout(1200);
  const partway = await shown();
  check('counters roll up partway as the section scrolls in', +partway[0] > 0 && +partway[0] < 18000, partway.join(','));
  await pg.evaluate((y) => scrollTo(0, y - 150), top); await pg.waitForTimeout(1200);
  const full = await shown();
  check('counters land on 18,000 and 10M+', full[0] === '18000' && full[1] === '10', full.join(','));
  const wheels = await pg.$$eval('#videos [data-counter]', (ns) => ns.map((n) => [...n.querySelectorAll('.strip')].map((s) => getComputedStyle(s).getPropertyValue('--pos').trim()).join('|')));
  check('every wheel rests exactly on its digit', wheels[0] === '1.000|8.000|0.000|0.000|0.000' && wheels[1] === '1.000|0.000', wheels.join(' / '));
  await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(1200);
  check('counters roll back down when you scroll up', (await shown()).every((v) => v === '0'));
  check('screen readers get the real numbers', (await pg.locator('#videos .figures').innerText()).includes('18,000'));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await pg.goto(URL); await pg.waitForTimeout(200);
  const v = await pg.$$eval('#videos [data-counter]', (ns) => ns.map((n) => n.getAttribute('data-shown')));
  check('reduced motion: counters show the final numbers', v[0] === '18000' && v[1] === '10', v.join(','));
  await pg.close();
}

{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.waitForTimeout(300);
  const order = await pg.$$eval('main > section', (s) => s.map((x) => x.id));
  check('Pricing then FAQ sit between About and Contact', order.indexOf('skills') === order.indexOf('about') + 1 && order.indexOf('pricing') === order.indexOf('skills') + 1 && order.indexOf('faq') === order.indexOf('pricing') + 1 && order.indexOf('contact') === order.indexOf('faq') + 1, order.join(','));
  check('FAQ has seven questions, all closed', (await pg.locator('#faq details').count()) === 7 && (await pg.locator('#faq details[open]').count()) === 0);
  const first = pg.locator('#faq summary').first();
  await first.evaluate((e) => e.scrollIntoView({ block: 'center' })); await pg.waitForTimeout(600); await settled(pg); const y0 = await pg.evaluate(() => scrollY);
  await first.click(); await pg.waitForTimeout(300);
  check('clicking a question opens its answer without scrolling the page', (await pg.locator('#faq details').first().getAttribute('open')) !== null && Math.abs((await pg.evaluate(() => scrollY)) - y0) < 2, `open=${await pg.locator('#faq details').first().getAttribute('open')} y0=${y0} y=${await pg.evaluate(() => scrollY)}`);
  check('the open answer is visible', await pg.locator('#faq details').first().locator('.a').isVisible());
  await pg.locator('#faq summary').nth(1).focus(); await pg.keyboard.press('Enter');
  check('FAQ opens with the keyboard', (await pg.locator('#faq details').nth(1).getAttribute('open')) !== null);
  const ld = await pg.$eval('#faq script[type="application/ld+json"]', (s) => s.textContent);
  let parsed = null; try { parsed = JSON.parse(ld); } catch {}
  check('FAQ JSON-LD parses and lists every question', parsed?.['@type'] === 'FAQPage' && parsed.mainEntity.length === 7 && parsed.mainEntity[0].acceptedAnswer.text.includes("I'll") && parsed.mainEntity[0].acceptedAnswer.text.includes('RD$17,999'));
  check('page never shows the private minimum price', !(await pg.locator('body').innerText()).match(/10,000|10\.000/));
  check('dock still has four sections and a language switch', (await pg.locator('.dock a').count()) === 5);
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await pg.goto(URL + 'es/'); await pg.waitForTimeout(300);
  check('Spanish FAQ heading', (await pg.locator('#faq-h').innerText()) === 'Preguntas frecuentes');
  await pg.$$eval('#faq details', (d) => d.forEach((x) => (x.open = true)));
  const over = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  check('FAQ: no horizontal scroll on phone with every answer open', !over);
  const short = await pg.$$eval('#faq summary', (s) => s.filter((x) => x.getBoundingClientRect().height < 44).length);
  check('FAQ questions are at least 44px tall on phone', short === 0);
  await pg.close();
}
{
  const pg = await browser.newPage({ javaScriptEnabled: false });
  await pg.goto(URL); await pg.locator('#faq summary').first().click();
  check('FAQ opens without JavaScript', (await pg.locator('#faq details').first().getAttribute('open')) !== null);
  await pg.close();
}

{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.waitForTimeout(150);
  check('drop-in: hero letters drop in one after another', await pg.$$eval('h1 .ch', (cs) => {
    const d = cs.map((c) => parseFloat(getComputedStyle(c).animationDelay));
    return cs.length === 6 && cs.every((c) => c.classList.contains('in')) && d.every((x, i) => i === 0 || x > d[i - 1]);
  }));
  check('drop-in: heading still reads "Yoskar"', (await pg.getAttribute('h1', 'aria-label')) === 'Yoskar');
  check('drop-in: content below the fold waits until you scroll to it', await pg.$eval('#contact-h', (h) => !h.classList.contains('in') && getComputedStyle(h).opacity === '0'));
  await settled(pg);
  check('drop-in: hero elements end fully visible and untransformed', await pg.$$eval('.hero .drop', (es) => es.every((e) => getComputedStyle(e).opacity === '1' && getComputedStyle(e).transform === 'none')));
  await pg.locator('#contact').scrollIntoViewIfNeeded(); await pg.waitForTimeout(300); await settled(pg);
  check('drop-in: scrolling reveals the contact section', await pg.$$eval('#contact .drop', (es) => es.length >= 9 && es.every((e) => e.classList.contains('in') && getComputedStyle(e).opacity === '1')));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await pg.goto(URL); await pg.waitForTimeout(200);
  check('drop-in: off with reduced motion, everything visible', await pg.$$eval('.drop', (es) => es.every((e) => getComputedStyle(e).opacity === '1' && getComputedStyle(e).animationName === 'none')));
  await pg.close();
}
{
  const pg = await browser.newPage({ javaScriptEnabled: false });
  await pg.goto(URL);
  check('drop-in: without JavaScript everything is visible', await pg.$$eval('.drop', (es) => es.every((e) => getComputedStyle(e).opacity === '1')));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.waitForTimeout(300);
  check('scrollbar: our handle replaces the native bar on desktop', (await pg.locator('.sbar .sthumb').count()) === 1 && (await pg.evaluate(() => document.documentElement.classList.contains('custom-sb'))));
  const box = () => pg.locator('.sthumb').boundingBox();
  check('scrollbar: handle starts at the top', (await box()).y <= 6);
  await pg.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await pg.waitForTimeout(900);
  const b = await box();
  check('scrollbar: handle reaches the bottom', Math.abs(b.y + b.height - 896) <= 3, JSON.stringify(b));
  const sy = () => pg.$eval('.sthumb', (t) => new DOMMatrix(getComputedStyle(t).transform).d);
  await pg.mouse.move(700, 450); await pg.mouse.wheel(0, 400);
  let squashed = 1; for (let i = 0; i < 12; i++) { await pg.waitForTimeout(15); squashed = Math.min(squashed, await sy()); }
  check('scrollbar: pushing past the bottom squishes the handle', squashed < 0.97, String(squashed));
  await pg.waitForTimeout(1500);
  check('scrollbar: the handle springs back to its shape', Math.abs((await sy()) - 1) < 0.01);
  const t = await box();
  await pg.mouse.move(t.x + t.width / 2, t.y + t.height / 2); await pg.mouse.down();
  await pg.mouse.move(t.x + t.width / 2, 450, { steps: 8 }); await pg.mouse.up(); await pg.waitForTimeout(200);
  const frac = await pg.evaluate(() => scrollY / (document.documentElement.scrollHeight - innerHeight));
  check('scrollbar: dragging the handle scrolls the page', frac > 0.3 && frac < 0.7, String(frac));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await pg.goto(URL); await pg.waitForTimeout(300);
  check('scrollbar: phones keep their native scrollbar', (await pg.locator('.sbar').count()) === 0);
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL + 'es/'); await pg.waitForTimeout(300);
  const total = () => pg.$eval('#pricing .sum-total', (o) => (o.querySelector('.sum-from').hidden ? '' : o.querySelector('.sum-from').textContent) + o.querySelector('.sum-n').textContent);
  check('calculator: Inicial is picked and the total starts at RD$17,999', (await total()).trim() === 'RD$17,999', await total());
  check('calculator: nine add-ons with the Spanish labels', (await pg.locator('#pricing .addon').count()) === 9 && (await pg.locator('#pricing .addon-name').first().innerText()) === 'Página extra');
  await pg.locator('#pricing .pkg').nth(1).click();
  await pg.locator('#pricing .addon', { hasText: 'Aceptar pagos en línea' }).click();
  await pg.locator('#pricing .addon', { hasText: 'Página extra' }).click();
  check('calculator: package plus add-ons adds up (24,999 + 2,249 + 2,999)', (await total()).trim() === 'RD$30,247', await total());
  await pg.locator('#pricing .addon', { hasText: 'Conectar mi web' }).click();
  check('calculator: a "desde" add-on turns the total into a starting price', (await total()).trim() === 'desde RD$33,246', await total());
  await pg.locator('#pricing .addon', { hasText: 'Página extra' }).click();
  check('calculator: unticking an add-on takes it off', (await total()).trim() === 'desde RD$30,247', await total());
  const href = decodeURIComponent(await pg.locator('#pricing [data-quote]').getAttribute('href'));
  check('calculator: the WhatsApp quote carries the package, add-ons and estimate', href.startsWith('https://wa.me/18299803707?text=') && href.includes('Negocio (RD$24,999)') && href.includes('Aceptar pagos en línea (RD$2,249)') && href.includes('desde RD$30,247') && !href.includes('Página extra'), href);
  await pg.locator('#pricing input[name="pkg"]').first().focus(); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(100);
  check('calculator: packages can be picked with the keyboard', (await pg.locator('#pricing input[name="pkg"]:checked').getAttribute('value')) === 'business');
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await pg.goto(URL); await pg.waitForTimeout(300);
  check('calculator: no horizontal scroll on phone', !(await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  const small = await pg.$$eval('#pricing .addon, #pricing .pkg', (es) => es.filter((e) => e.getBoundingClientRect().height < 44).length);
  check('calculator: rows are easy to tap on phone', small === 0);
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await pg.goto(URL + 'es/'); await pg.waitForTimeout(300);
  check('skills: six cards with Spanish titles', (await pg.locator('#skills .card').count()) === 6 && (await pg.locator('#skills-h').innerText()) === 'Lo que sé hacer');
  check('skills: no horizontal scroll on phone', !(await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  await pg.close();
}
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const pg = await browser.newPage({ viewport: { width: w, height: h } });
  await pg.goto(URL); await pg.waitForTimeout(200);
  const gaps = await pg.$$eval('main > header, main > section', (els) => els.slice(1).map((e, i) => [els[i].id || els[i].className, e.id, Math.round(e.getBoundingClientRect().top - els[i].getBoundingClientRect().bottom)]));
  const tight = gaps.filter(([, , g]) => g < 56);
  check(`spacing: every section has room above it (${w}px)`, tight.length === 0, JSON.stringify(tight));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await settled(pg);
  const lift = async (sel) => { const el = pg.locator(sel).first(); if (sel !== '.dock a') await el.evaluate((e) => e.scrollIntoView({ block: 'center' })); await pg.waitForTimeout(300); await settled(pg); await pg.mouse.move(0, 0); await pg.waitForTimeout(400);
    await el.hover(); await pg.waitForTimeout(450);
    const d = await el.evaluate((e) => -parseFloat((getComputedStyle(e).translate.split(' ')[1]) || '0'));
    await pg.mouse.move(0, 0); return d; };
  for (const sel of ['.hero .btn-solid', '.icons a', '.project .frame', '#pricing .pkg', '#skills .more', '#contact .details a', '.dock a']) {
    const d = await lift(sel);
    check(`hover: ${sel} lifts when hovered`, d >= 1.5, String(d));
  }
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await pg.goto(URL); await pg.waitForTimeout(200);
  const el = pg.locator('.hero .btn-solid'); const a = (await el.boundingBox()).y; await el.hover(); await pg.waitForTimeout(300);
  check('hover: no lift with reduced motion', (await el.boundingBox()).y === a);
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); const el = pg.locator('#pricing [data-quote]'); await el.scrollIntoViewIfNeeded(); await settled(pg);
  const b = await el.boundingBox();
  await pg.mouse.move(b.x + b.width / 2, b.y + b.height - 1);
  const samples = [];
  for (let i = 0; i < 10; i++) { await pg.waitForTimeout(40); samples.push(await el.evaluate((e) => [e.matches(':hover'), getComputedStyle(e).backgroundImage !== 'none'])); }
  check('hover: a solid button stays hovered and keeps its colour when the pointer is at its bottom edge', samples.every(([h, g]) => h && g), JSON.stringify(samples));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await settled(pg);
  const r = await pg.$eval('h1', (h) => { const b = h.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, z: getComputedStyle(h).zIndex }; });
  check('name: sits above the front bubbles', Number(r.z) > 3);
  check('name: only covers its letters, not the whole row', r.w < 900, String(r.w));
  const hits = [];
  for (const fx of [0.15, 0.4, 0.6, 0.85]) for (const fy of [0.3, 0.6]) hits.push(await pg.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.bubble'), [r.x + r.w * fx, r.y + r.h * fy]));
  check('name: no bubble can be grabbed through the name', hits.every((h) => !h), JSON.stringify(hits));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.waitForTimeout(300);
  const shown = () => pg.$eval('#pricing .odo', (o) => [...o.children].map((c) => c.classList.contains('wheel') ? Math.round(-new DOMMatrix(getComputedStyle(c.firstElementChild).transform).m42 / parseFloat(getComputedStyle(c).fontSize)) % 10 : c.textContent).join(''));
  check('total odometer: waits at 0 until you scroll to it', (await shown()) === 'RD$00,000', await shown());
  await pg.locator('#pricing .sum').evaluate((e) => e.scrollIntoView({ block: 'center' })); await pg.waitForTimeout(2000);
  check('total odometer: rolls up to the package price', (await shown()) === 'RD$17,999', await shown());
  await pg.locator('#pricing .addon').first().click(); await pg.waitForTimeout(300);
  const mid = await shown();
  await pg.waitForTimeout(1000);
  check('total odometer: rolls to the new total when an add-on is ticked', mid !== 'RD$20,998' && (await shown()) === 'RD$20,998', mid + ' -> ' + (await shown()));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL + 'es/'); await settled(pg);
  const btn = pg.locator('.hero .actions a', { hasText: 'Ver precios' });
  check('hero: "Ver precios" button sits between the other two', (await pg.locator('.hero .actions a').nth(1).innerText()) === 'Ver precios');
  await btn.click(); await pg.waitForTimeout(1800);
  const top = await pg.$eval('#pricing', (e) => e.getBoundingClientRect().top);
  check('hero: "Ver precios" takes you to the pricing section', top >= 0 && top < 140, String(top));
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL + 'es/'); await pg.waitForTimeout(300);
  const total = () => pg.$eval('#pricing .sum-total', (o) => (o.querySelector('.sum-from').hidden ? '' : o.querySelector('.sum-from').textContent) + o.querySelector('.sum-n').textContent);
  await pg.locator('#pricing .pkg').nth(2).click();
  check('Pro: the included add-ons hint shows', await pg.locator('#pricing .incl-hint').isVisible());
  for (const name of ['Página extra', 'Idioma extra', 'Redacción de textos', 'Formulario a la medida']) await pg.locator('#pricing .addon', { hasText: name }).click();
  // the three most expensive (3,999 + 2,999 + 2,499) are free; the form (1,999) is paid
  check('Pro: three add-ons are free, the cheapest extra one is paid', (await total()).trim() === 'RD$36,998', await total());
  check('Pro: the free add-ons are marked "Incluido"', (await pg.locator('#pricing .addon .free:visible').count()) === 3 && (await pg.locator('#pricing .addon.is-free').count()) === 3 && !(await pg.locator('#pricing .addon', { hasText: 'Formulario a la medida' }).evaluate((e) => e.classList.contains('is-free'))));
  const href = decodeURIComponent(await pg.locator('#pricing [data-quote]').getAttribute('href'));
  check('Pro: the WhatsApp quote marks included add-ons', href.includes('Idioma extra (incluido)') && href.includes('Formulario a la medida (RD$1,999)'), href);
  await pg.locator('#pricing .pkg').nth(1).click();
  check('Business: no add-ons are free', (await pg.locator('#pricing .addon .free:visible').count()) === 0 && (await pg.locator('#pricing .addon.is-free').count()) === 0 && (await total()).trim() === 'RD$36,495' && !(await pg.locator('#pricing .incl-hint').isVisible()), await total());
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(URL); await pg.locator('#contact').scrollIntoViewIfNeeded(); await pg.waitForTimeout(400);
  check('ambient: glows sit on both sides of the contact section', await pg.$$eval('#contact .glow', (gs) => {
    const xs = gs.map((g) => { const r = g.getBoundingClientRect(); return r.left + r.width / 2; });
    return gs.length === 3 && xs.some((x) => x < innerWidth * 0.3) && xs.some((x) => x > innerWidth * 0.7);
  }));
  check('ambient: never blocks clicks', await pg.$eval('#contact .ambient', (a) => getComputedStyle(a).pointerEvents === 'none'));
  check('ambient: no sideways scrolling', !(await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  const t0 = await pg.$eval('#contact .g1', (g) => getComputedStyle(g).transform); await pg.waitForTimeout(1200);
  check('ambient: the light drifts', (await pg.$eval('#contact .g1', (g) => getComputedStyle(g).transform)) !== t0);
  await pg.close();
}
{
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await pg.goto(URL); await pg.waitForTimeout(200);
  check('ambient: still with reduced motion', await pg.$eval('#contact .g1', (g) => getComputedStyle(g).animationName === 'none'));
  await pg.close();
}
await browser.close(); server.close();
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);
