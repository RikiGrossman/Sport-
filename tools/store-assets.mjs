// Store graphics: phone screenshots (1080x1920) and the feature graphic (1024x500), with made-up demo data.
// Usage: node tools/store-assets.mjs   (needs playwright with chromium)
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'store/graphics');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((q, r) => {
  const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html'));
  readFile(f).then(d => { r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }, () => { r.writeHead(404); r.end(); });
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, locale: 'he-IL', serviceWorkers: 'block' });
// no account or sync in screenshots; fonts come from Google
await ctx.route('**/*', r => /^(http:\/\/127\.0\.0\.1|https:\/\/fonts\.(googleapis|gstatic)\.com)/.test(r.request().url()) ? r.continue() : r.abort());
await ctx.addInitScript(() => {
  localStorage.setItem('shortWorkoutTerms', '1');
  const day = 86400000, now = Date.now();
  localStorage.setItem('shortWorkout', JSON.stringify({ start: now - 14 * day, pref: {}, have: {}, prep: [], log:
    [[13, 'A'], [11, 'B'], [8, 'C'], [6, 'G'], [2, 'D'], [1, 'E']].map(([d, c]) => ({ t: now - d * day, c, ex: 8, min: 10 })) }));
});
const page = await ctx.newPage();
await page.goto(base, { waitUntil: 'networkidle' });
const shot = async name => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600); await page.screenshot({ path: `${out}/${name}.png` }); };
await shot('phone-1-home');
await page.click('#start'); await page.waitForTimeout(6500); await shot('phone-2-run');
await page.click('#stop'); await page.click('#again');
await page.click('#tabP'); await shot('phone-3-plan');
await page.click('#tabS'); await shot('phone-4-settings');
await page.click('#tabF'); await page.evaluate(() => document.getElementById('f3').scrollIntoView()); await shot('phone-5-recipes');

const banner = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await banner.goto(base + 'privacy.html');
const icon = (await readFile(path.join(root, 'icon-512.png'))).toString('base64');
await banner.setContent(`<html dir="rtl"><head><link href="https://fonts.googleapis.com/css2?family=Heebo:wght@500&family=Rubik:wght@700&display=swap" rel="stylesheet"></head>
<body style="margin:0;width:1024px;height:500px;display:flex;align-items:center;justify-content:center;gap:64px;background:linear-gradient(135deg,#17406b,#0b0e13);color:#eef2f7">
<img src="data:image/png;base64,${icon}" style="width:260px;height:260px;border-radius:56px">
<div><div style="font:700 92px Rubik,sans-serif">אימון קצר</div><div style="font:500 36px Heebo,sans-serif;color:#9fc8ff">אימונים בבית, 5 עד 20 דקות</div></div></body></html>`, { waitUntil: 'networkidle' });
await banner.evaluate(() => document.fonts.ready);
await banner.screenshot({ path: `${out}/feature-1024x500.png` });
await browser.close(); server.close();
