// Shared Playwright helper: serves dist/www from https://appassets.androidplatform.net/ (same origin as the Android shell)
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'dist', 'www');
const MIME = { html: 'text/html', js: 'application/javascript', css: 'text/css', woff2: 'font/woff2', png: 'image/png', json: 'application/json', txt: 'text/plain' };
export async function launch({ w = 851, h = 393, dpr = 1, lang, init, mobile = true, mutate } = {}) {
  const exe = fs.readdirSync('/opt/pw-browsers').filter(d => d.startsWith('chromium-'))[0];
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: mobile, isMobile: mobile, userAgent: 'Mozilla/5.0 (Linux; Android 11; Pixel 4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' });
  const page = await ctx.newPage(); const errors = [], external = [];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.route('**/*', async route => {
    const u = new URL(route.request().url());
    if (u.host !== 'appassets.androidplatform.net') { external.push(u.href); return route.abort(); }
    let p = u.pathname === '/' ? '/index.html' : u.pathname; const f = path.join(root, p);
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
    let body = fs.readFileSync(f); if (mutate && p === '/game.js') body = Buffer.from(mutate(body.toString()));
    route.fulfill({ status: 200, contentType: MIME[p.split('.').pop()] || 'application/octet-stream', body });
  });
  if (lang) await page.addInitScript(l => { try { if (!localStorage.getItem('ld.settings')) localStorage.setItem('ld.settings', JSON.stringify({ lang: l, music: .5, sfx: .7, ambient: .5, gfx: 1 })); } catch (e) { } }, lang);
  if (init) await page.addInitScript(init);
  await page.goto('https://appassets.androidplatform.net/index.html'); await page.waitForTimeout(600);
  return { browser, page, errors, external, close: () => browser.close() };
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
