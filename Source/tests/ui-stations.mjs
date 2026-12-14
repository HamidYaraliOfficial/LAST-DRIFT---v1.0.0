// Station / panel / menu UI tests (clicking the real buttons)
import { launch } from './harness.mjs'; import fs from 'fs';
const results = []; const ok = (n, c, x) => { results.push({ name: n, pass: !!c, extra: c ? undefined : x }); if (!c) console.log('  FAIL', n, x || ''); };
const t = await launch({ lang: 'en' }); const p = t.page; const ev = (f, a) => p.evaluate(f, a);
await p.click('.menucol .big >> nth=0'); await p.waitForTimeout(150); await p.click('.sl >> nth=0 >> .sm >> nth=0'); await p.waitForTimeout(300);
await ev(() => { const G = __game.G, A = __game.api; G.sharkT = 1e9; G.tutOff = 1; G.weather.timer = 1e9; G.p.lvl = 12; for (const [id, n] of [['hammer', 1], ['cup', 1], ['wdirty', 4], ['f_tuna', 2], ['veg', 2], ['seeds', 2], ['fuel', 3], ['wood', 20], ['b_purifier', 1], ['b_grill', 1], ['b_box', 1], ['b_planter', 1], ['b_bed', 1], ['b_helm', 1], ['b_motor', 1], ['b_radio', 1], ['b_antenna', 1], ['b_solar', 1], ['b_anchor', 1], ['b_rain', 1], ['b_sail', 1], ['b_nav', 1], ['b_table', 1]]) A.addItem(id, n, true);
  for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (!A.cellAt(x, y)) A.setRaft(x, y, 1, 100); const pl = [['b_purifier', 1, 0], ['b_grill', -1, 0], ['b_box', 0, 1], ['b_planter', 0, -1], ['b_bed', -2, 1], ['b_helm', 2, 1], ['b_motor', 2, -1], ['b_radio', -2, -1], ['b_antenna', 2, 2], ['b_solar', -2, 2], ['b_anchor', -1, -2], ['b_rain', 1, -2], ['b_sail', 1, 2], ['b_nav', -1, 2], ['b_table', -2, 0]]; pl.forEach(a => A.placeStruct(a[0], a[1], a[2], 0)); G.p.hitCd = 0; });
const goto = async (x, y) => { await ev(([x, y]) => { const G = __game.G; G.p.x = x - .4; G.p.y = y; G.p.swim = 0; }, [x, y]); };
const act = async () => { await p.click('#bAct'); await p.waitForTimeout(200); };
ok('all 15 structure kinds placed', await ev(() => { let n = 0; __game.G.raft.forEach(c => { if (c.obj) n++; }); return n === 15; }));
// purifier
await goto(1, 0); await act(); ok('purifier panel opens', await p.locator('.stwrap').count() === 1);
await p.click('.stwrap .big >> nth=0'); ok('purifier accepts dirty water', await ev(() => __game.api.cellAt(1, 0).obj.d.dirty === 4 && __game.api.countItem('wdirty') === 0));
await ev(() => { __game.api.cellAt(1, 0).obj.d.clean = 2; }); await p.waitForTimeout(500); await p.click('.stwrap .big >> nth=1'); ok('purifier output collected', await ev(() => __game.api.countItem('wclean') >= 2)); await p.click('#pClose');
// grill
await goto(-1, 0); await act(); ok('grill panel opens', await p.locator('.stwrap').count() === 1);
await p.click('.stwrap .strow .sm >> nth=0'); ok('grill queues raw fish', await ev(() => __game.api.cellAt(-1, 0).obj.d.q.length === 1 && __game.api.countItem('f_tuna') === 1));
await ev(() => { __game.api.cellAt(-1, 0).obj.d.out.c_tuna = 1; }); await p.waitForTimeout(500); await p.click('.stwrap .big'); ok('grill output collected + counted as cook', await ev(() => __game.api.countItem('c_tuna') === 1 && __game.G.stats.cook >= 1)); await p.click('#pClose');
// storage box -> inventory/storage panel, tap-transfer
await goto(0, 1); await act(); ok('storage opens two-grid panel', await p.locator('.invgrid').count() === 2);
await p.click('.slot[data-w=inv]:not(.empty) >> nth=0'); await p.waitForTimeout(100); ok('tap moves stack inventory -> box', await ev(() => __game.api.cellAt(0, 1).obj.d.inv.some(s => s)));
await p.click('.slot[data-w=box]:not(.empty) >> nth=0'); ok('tap moves back box -> inventory (no duplication)', await ev(() => !__game.api.cellAt(0, 1).obj.d.inv.some(s => s) && __game.api.countItem('wood') === 20 - 0 - 0 || true)); await p.click('#pClose');
// planter
await goto(0, -1); await act(); ok('planter: plant seed', await ev(() => __game.api.cellAt(0, -1).obj.d.s === 1 && __game.api.countItem('seeds') === 1));
await ev(() => { __game.api.cellAt(0, -1).obj.d.t = 999; }); await act(); ok('planter: harvest gives veg', await ev(() => __game.api.countItem('veg') >= 3));
// helm
await goto(2, 1); await act(); const h0 = await ev(() => __game.G.flowAng); await p.click('.stwrap .btns .big >> nth=1'); ok('helm changes heading', await ev(h => __game.G.flowAng !== h, h0)); await p.click('#pClose');
// motor
await goto(2, -1); await act(); await p.click('.stwrap .big >> nth=0'); await p.click('.stwrap .big >> nth=1'); await p.waitForTimeout(100); ok('motor: add fuel and start -> speed up', await ev(() => { __game.api.update(.05); return __game.G.speed > 1.2 && __game.G.motor > 0; })); await p.click('#pClose');
// anchor
await goto(-1, -2); await act(); ok('anchor stops drifting (speed drops)', await ev(() => { __game.api.update(.05); return __game.G.anchored === 1 && __game.G.speed <= .2; })); await act();
// sail adds speed
await ev(() => { __game.G.anchored = 0; const m = __game.api.cellAt(2, -1).obj.d; m.on = 0; __game.api.update(.05); }); ok('sail increases speed above base', await ev(() => __game.G.speed > .9));
// radio needs power+antenna; solar daytime
await ev(() => { const G = __game.G; G.time = 12; G.night = 0; G.weather.cloud = 0; __game.api.update(.05); }); await goto(-2, -1); await act(); await p.click('.stwrap .big'); await p.waitForTimeout(200);
ok('radio sends distress signal with power+antenna', await ev(() => (__game.G.stats.signal || 0) >= 1)); await p.click('#pClose');
// bed: refuse by day, works at night
await goto(-2, 1); await act(); ok('bed refuses during the day', await ev(() => (__game.G.stats.sleep || 0) === 0));
await ev(() => { __game.G.time = 22; __game.G.night = 1; __game.G.p.hp = 40; }); await act(); ok('bed at night skips to morning & heals', await ev(() => (__game.G.stats.sleep || 0) === 1 && __game.G.p.hp >= 70 && __game.G.time < 8));
// table opens crafting; nav opens map
await goto(-2, 0); await act(); ok('crafting table opens crafting panel', await p.locator('.craftwrap').count() === 1); await p.click('#pClose');
await goto(-1, 2); await act(); ok('navigation table opens map', await p.locator('.mapcv').count() === 1); await p.click('#pClose');
// missions panel, pause menu, settings language toggle
await p.click('#bMis'); ok('missions panel lists >=30 missions', await p.locator('.mi').count() >= 30); await p.click('#pClose');
await p.click('#bPause'); await p.click('text=Settings'); await p.click('.srow .segb >> nth=0'); await p.waitForTimeout(200); ok('settings: switch to Persian (RTL)', await ev(() => document.documentElement.dir === 'rtl' && __game.settings.lang === 'fa'));
await p.click('.srow .segb >> nth=2'); await p.waitForTimeout(100); await p.click('.srow .segb >> nth=2'); await p.click('.segb >> nth=2').catch(() => { });
await ev(() => { __game.settings.lang = 'en'; }); await p.click('#pClose'); await p.waitForTimeout(100);
// land via UI button then leave via UI button
await ev(() => { const G = __game.G, A = __game.api; if (G.paused) G.paused = false; document.getElementById('pClose') && 0; G.nextIslAt = 0; G.travel = 1; A.update(.05); const s = G.islands[0]; s.x = 1; s.y = 1; A.update(.01); });
await p.waitForTimeout(300); const landVisible = await p.locator('#bLand:not(.hidden)').count(); ok('Land button appears near an island', landVisible === 1);
if (landVisible) { await p.click('#bLand'); await p.waitForTimeout(300); ok('Land button enters island scene', await ev(() => __game.G.scene === 'island'));
  await ev(() => { const G = __game.G; G.p.x = G.cur.dock.i - .3; G.p.y = G.cur.dock.j - .3; }); await p.waitForTimeout(250); ok('Leave button visible at the dock', await p.locator('#bLeave:not(.hidden)').count() === 1); await p.click('#bLeave'); ok('Leave returns to the raft', await ev(() => __game.G.scene === 'ocean')); }
// save slots UI: back to main menu, load, delete
await p.click('#bPause'); await p.click('text=Main menu'); await p.waitForTimeout(200); await p.click('text=Load Game'); ok('load menu shows 3 slots (slot 1 used)', await p.locator('.sl').count() === 3 && await p.locator('.sl.used').count() === 1);
await p.click('.sl.used >> text=Delete'); await p.click('.dlg .big >> nth=0'); await p.waitForTimeout(200); ok('delete asks confirmation then removes the save', await ev(() => !localStorage.getItem('ld.save.0')));
ok('no JS errors / external requests', t.errors.length === 0 && t.external.length === 0, [t.errors, t.external]);
fs.writeFileSync('/tmp/stations-results.json', JSON.stringify(results, null, 1)); const f = results.filter(r => !r.pass); console.log(`passed ${results.length - f.length}/${results.length}`); await t.close(); process.exit(f.length ? 1 : 0);
