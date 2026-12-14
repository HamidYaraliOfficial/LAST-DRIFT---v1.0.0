// Renders Cafe Bazaar / store screenshots (1600x900) from the real game running in headless Chromium (simulated phone UI).
import { launch } from '../tests/harness.mjs'; import fs from 'fs'; import path from 'path';
const out = process.argv[2] || path.resolve('../Screenshots'); fs.mkdirSync(out, { recursive: true });
const langs = process.argv[3] ? [process.argv[3]] : ['fa', 'en'];
for (const lang of langs) {
  const t = await launch({ lang, w: 800, h: 450, dpr: 2 }); const p = t.page; const shot = async n => { await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); }); await p.waitForTimeout(350); await p.screenshot({ path: path.join(out, `${String(n[0]).padStart(2, '0')}_${n[1]}_${lang}.png`) }); };
  await shot([1, 'menu']);
  await p.click('.menucol .big >> nth=0'); await p.waitForTimeout(150); await p.click('.sl >> nth=0 >> .sm >> nth=0'); await p.waitForTimeout(500);
  const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { const G = __game.G, A = __game.api; G.tutOff = 1; G.sharkT = 1e9; G.weather.timer = 1e9; G.p.lvl = 9; G.play = 1e5; for (const [id, n] of [['wood', 24], ['plastic', 18], ['scrap', 12], ['rope', 6], ['leaf', 9], ['stone', 5], ['coconut', 3], ['c_tuna', 2], ['wclean', 3], ['hammer', 1], ['cup', 1], ['rod', 1], ['spear', 1], ['axe', 1], ['medkit', 1], ['seeds', 2], ['b_floor', 4], ['b_torch', 3]]) A.addItem(id, n, true); G.quick = ['hook', 'hammer', 'wclean', 'c_tuna', 'spear', 'rod']; __game.UI.invChanged(); G.fl.length = 0; });
  // 2 hook
  await ev(() => { const G = __game.G, A = __game.api; G.speed = 0; A.spawnFloat('wood', 3.2, 0.2); A.spawnFloat('barrel', 4.5, -2.4); A.spawnFloat('plastic', 2.2, 3.0); A.spawnFloat('leaf', 0.5, -4); A.spawnFloat('scrap', -3.6, 3.5); G.hookMode = 1; G.p.x = 0.8; G.p.y = 0.2; G.p.facing = 1; const f = G.fl[0]; G.hook.cd = 0; A.castHook(f.x, f.y, f); });
  await p.waitForTimeout(260); await ev(() => { const G = __game.G; G.speed = 0; G.hookMode = 0; G.paused = true; }); await shot([2, 'hook']); await ev(() => { __game.G.paused = false; });
  // 3 big base
  await ev(() => { const G = __game.G, A = __game.api; G.hook.st = 'idle'; G.fl.length = 0; G.hookMode = 0;
    for (let x = -3; x <= 3; x++) for (let y = -2; y <= 3; y++) if (!A.cellAt(x, y) && !(x === 3 && y === 3) && !(x === -3 && y === 3)) A.setRaft(x, y, (x + y) % 5 === 0 ? 2 : 1, 100);
    const put = (x, y, k) => { const c = A.cellAt(x, y); if (!c) return; const d = {}; if (k === 'box') d.inv = new Array(18).fill(null); if (k === 'grill') { d.q = [{ id: 'f_tuna', t: 3 }]; d.out = { c_sardine: 2 }; } if (k === 'purifier') Object.assign(d, { dirty: 2, clean: 3, p: 5 }); if (k === 'planter') Object.assign(d, { s: 1, t: 100 }); if (k === 'rain') d.w = 5; if (k === 'motor') Object.assign(d, { fuel: 10, on: 1 }); if (k === 'radio') d.on = 1; c.obj = { k, hp: 70, rot: 0, d, work: 1 }; };
    put(-3, -2, 'sail'); put(3, -2, 'torch'); put(-1, -2, 'table'); put(1, -2, 'nav'); put(-3, 0, 'grill'); put(-2, 3, 'bed'); put(0, -1, 'purifier'); put(2, -1, 'box'); put(3, 1, 'rain'); put(-3, 2, 'planter'); put(2, 3, 'radio'); put(3, 0, 'antenna'); put(-1, 3, 'solar'); put(1, 3, 'wind'); put(0, 2, 'torch'); put(-2, -1, 'anchor'); put(2, -2, 'defnet');
    G.p.x = 0; G.p.y = 1; G.p.facing = 1; G.p.lvl = 9; A.calcPower(); G.time = 10.5; G.weather.type = 0; G.weather.cloud = 0; G.weather.rain = 0; G.weather.dark = 0; G.paused = true; });
  await ev(() => { const o = __game.api; for (let i = 0; i < 3; i++) o.update(0); });
  await shot([3, 'base']); await ev(() => { __game.G.paused = false; });
  // 4 build mode
  await ev(() => { const A = __game.api, G = __game.G; G.paused = false; __game.UI.startBuild('b_floor'); const b = G.build; b.cell = { x: 4, y: 0 }; b.ok = A.canPlace('b_floor', 4, 0); G.paused = true; }); await shot([4, 'build']); await ev(() => { const G = __game.G; G.paused = false; __game.UI.open && 0; G.build = null; });
  // 5 crafting panel
  await p.click('#bCraft'); await p.waitForTimeout(250); await p.click('.tab >> nth=3'); await p.waitForTimeout(150); await p.click('.rc >> nth=0'); await shot([5, 'crafting']); await p.click('#pClose');
  // 6 fishing bite
  await ev(() => { const G = __game.G, A = __game.api; G.p.x = 3; G.p.y = -1; G.p.swim = 0; G.hook.st = 'idle'; G.paused = false; A.startFishing(); G.fish.st = 'bite'; G.fish.t = 99; G.paused = true; });
  await shot([6, 'fishing']); await ev(() => { const G = __game.G; G.fish = null; G.p.act = 0; G.paused = false; });
  // 7 shark
  await ev(() => { const G = __game.G, A = __game.api; G.p.x = -2; G.p.y = 1; G.p.act = 7; G.p.actT = 5; G.shark = { x: -4.6, y: 2.4, ang: .5, st: 'attack', t: 5, hp: 4, bites: 1, hurt: 1, life: 10, a: 3, tg: null, bt: 1 }; G.sharkT = 1e9; G.pops.push({ x: -4, y: 2, t: .3, txt: __game.UI.t('hit') }); G.paused = true; });
  await shot([7, 'shark']); await ev(() => { const G = __game.G; G.shark = null; G.p.act = 0; G.paused = false; });
  // 8 island
  await ev(() => { const A = __game.api, G = __game.G; G.paused = false; const s = { n: 2, type: 'tropL', N: 15, x: 0, y: 0, rad: 3 }; A.enterIsland(s); const tr = G.cur.objs.filter(o => o.k === 'palm'); const q = tr[2] || tr[0]; G.p.x = q.x - .9; G.p.y = q.y + .2; G.p.act = 8; G.p.actT = 9; G.p.facing = 1; G.time = 12; G.weather.type = 0; G.weather.cloud = 0; G.paused = true; });
  await ev(() => { __game.G.camInit = 0; }); await shot([8, 'island']); await ev(() => { const A = __game.api, G = __game.G; G.paused = false; A.leaveIsland(); G.camInit = 0; });
  // 9 night + storm
  await ev(() => { const G = __game.G; G.time = 21.7; G.weather.type = 3; G.weather.rain = .9; G.weather.cloud = .9; G.weather.dark = .45; G.weather.wind = 1.1; G.weather.timer = 1e9; G.p.x = 0; G.p.y = 1; G.night = __game.api.darkness(21.7); G.paused = true; });
  await shot([9, 'night_storm']); await ev(() => { __game.G.paused = false; });
  console.log(lang, 'errors:', t.errors); await t.close();
}
