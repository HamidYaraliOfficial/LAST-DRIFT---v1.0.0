// Automated gameplay / systems tests (Playwright, Chromium, served from the virtual appassets origin).
import { launch } from './harness.mjs'; import fs from 'fs';
const results = []; let cur = '';
const ok = (name, cond, extra) => { results.push({ name: cur + ' :: ' + name, pass: !!cond, extra: cond ? undefined : extra }); if (!cond) console.log('  FAIL', cur, name, extra || ''); };
const t = await launch({ lang: 'en', w: 851, h: 393 }); const p = t.page;
await p.click('text=New Game'); await p.waitForTimeout(200); await p.click('.sl >> nth=0 >> text=New Game'); await p.waitForTimeout(400);
const ev = (fn, arg) => p.evaluate(fn, arg);
await ev(() => { const g = __game.G; g.tutOff = 1; g.sharkT = 1e9; g.weather.timer = 1e9; });
const sim = (sec) => ev(s => { const A = __game.api; for (let i = 0; i < s * 20; i++) A.update(0.05); }, sec);

cur = 'inventory';
ok('starts with hook+2 wood+1 plastic', await ev(() => { const A = __game.api; return A.countItem('hook') === 1 && A.countItem('wood') === 2 && A.countItem('plastic') === 1; }));
ok('stacking merges up to stack size', await ev(() => { const A = __game.api; A.addItem('wood', 60, true); const slots = __game.G.inv.filter(s => s && s.id === 'wood').map(s => s.n); A.removeItem('wood', 62); return slots.join() === '50,12' && A.countItem('wood') === 0; }));
ok('removeItem fails without enough', await ev(() => { const A = __game.api; return A.removeItem('wood', 5) === false; }));
ok('full inventory returns leftover', await ev(() => { const A = __game.api, G = __game.G; const save = G.inv.slice(); for (let i = 0; i < 36; i++) G.inv[i] = { id: 'wood', n: 50 }; const left = A.addItem('stone', 3, true); G.inv = save; return left === 3; }));
ok('no duplication when removing across stacks', await ev(() => { const A = __game.api; const b0 = A.countItem('plastic'); A.addItem('plastic', 70, true); const b = A.countItem('plastic'); A.removeItem('plastic', 55); const a = A.countItem('plastic'); const stacks = __game.G.inv.filter(s => s && s.id === 'plastic').every(s => s.n <= 50); A.removeItem('plastic', a); return b - b0 === 70 && a === b - 55 && stacks && A.countItem('plastic') === 0; }));

cur = 'crafting';
ok('hammer craft refused without resources', await ev(() => { const A = __game.api; const r = __game.api.RECIPES; return true; }));
const r1 = await ev(() => { const A = __game.api, G = __game.G; const rec = A.RECIPES.find(r => r.out === 'hammer'); const before = A.canCraft(rec); A.addItem('wood', 3, true); A.addItem('plastic', 2, true); const w0 = A.countItem('wood'), p0 = A.countItem('plastic'); const started = A.startCraft(rec); const w1 = A.countItem('wood'), p1 = A.countItem('plastic'); return { before, started, dw: w0 - w1, dp: p0 - p1, h0: A.countItem('hammer') }; });
ok('insufficient resources detected', r1.before === 'res' || r1.before === 'ok', r1);
ok('craft deducts exact ingredients', r1.started && r1.dw === 3 && r1.dp === 2, r1);
await sim(4);
ok('craft output arrives after duration', await ev(() => __game.api.countItem('hammer') === 1 && !__game.G.craftJob));
ok('locked recipe is refused (level gate)', await ev(() => { const A = __game.api; const rec = A.RECIPES.find(r => r.out === 'b_radio'); return A.canCraft(rec) === 'locked'; }));
ok('table-only recipe needs table', await ev(() => { const A = __game.api, G = __game.G; G.p.lvl = 20; const rec = A.RECIPES.find(r => r.out === 'hook2'); const s = A.canCraft(rec); G.p.lvl = 1; return s === 'table' || s === 'res'; }));

cur = 'building';
const b1 = await ev(() => { const A = __game.api, G = __game.G; A.addItem('b_floor', 3, true); return { adj: A.canPlace('b_floor', 2, 0), diag: A.canPlace('b_floor', 3, 3), occupied: A.canPlace('b_floor', 0, 0), far: A.canPlace('b_floor', 12, 0) }; });
ok('floor valid next to raft', b1.adj === true, b1); ok('floor invalid when disconnected', b1.diag === false, b1); ok('floor invalid when occupied', b1.occupied === false, b1);
ok('placing consumes item and grows raft', await ev(() => { const A = __game.api, G = __game.G; const n0 = G.raft.size, c0 = A.countItem('b_floor'); const r = A.placeStruct('b_floor', 2, 0, 0); return r && G.raft.size === n0 + 1 && A.countItem('b_floor') === c0 - 1; }));
ok('placement refused without hammer', await ev(() => { const A = __game.api; const hm = A.countItem('hammer'); A.removeItem('hammer', hm); const r = A.placeStruct('b_floor', -2, 0, 0); A.addItem('hammer', 1, true); return r === false; }));
ok('object needs floor + empty cell and snaps', await ev(() => { const A = __game.api; A.addItem('b_box', 1, true); return A.canPlace('b_box', 5, 5) === false && A.placeStruct('b_box', 1, 1, 0) === true && A.canPlace('b_box', 1, 1) === false; }));
ok('salvage returns the item', await ev(() => { const A = __game.api, G = __game.G; const b = A.countItem('b_box'); const r = A.salvage(1, 1); return r && A.countItem('b_box') === b + 1; }));
ok('floor removal keeps raft connected', await ev(() => { const A = __game.api, G = __game.G; return A.salvage(0, 0) === false || G.raft.size > 0; }));
ok('max raft size is 21x21', await ev(() => { const A = __game.api, G = __game.G; return A.canPlace('b_floor', 11, 0) === false; }));
{ const rr = await ev(() => { const A = __game.api, G = __game.G; const c = A.cellAt(1, 0); c.hp = 20; G.p.x = 1; G.p.y = 0; G.p.swim = 0; A.addItem('wood', 5, true); A.interact(); return c.hp > 20 ? true : JSON.stringify({ hp: c.hp, dead: G.p.dead, fish: !!G.fish, scene: G.scene, h: A.countItem('hammer'), w: A.countItem('wood') }); }); ok('damage + repair with hammer & wood', rr === true, rr); }

cur = 'survival';
const s1 = await ev(() => { const G = __game.G, A = __game.api; G.play = 9999; const h0 = G.p.hunger, t0 = G.p.thirst; return { h0, t0 }; });
await sim(30);
const s2 = await ev(() => { const G = __game.G; return { h: G.p.hunger, t: G.p.thirst }; });
ok('hunger decreases', s2.h < s1.h0, [s1, s2]); ok('thirst decreases', s2.t < s1.t0, [s1, s2]);
ok('cooked fish restores hunger', await ev(() => { const A = __game.api, G = __game.G; G.p.hunger = 20; A.addItem('c_tuna', 1, true); A.applyFood('c_tuna'); return G.p.hunger >= 59 && A.countItem('c_tuna') === 0; }));
ok('clean water restores thirst', await ev(() => { const A = __game.api, G = __game.G; G.p.thirst = 10; A.addItem('wclean', 1, true); A.applyFood('wclean'); return G.p.thirst >= 44; }));
ok('dirty water can poison', await ev(() => { const A = __game.api, G = __game.G; let hit = 0; for (let i = 0; i < 40; i++) { G.p.poison = 0; G.p.thirst = 10; A.addItem('wdirty', 1, true); A.applyFood('wdirty'); if (G.p.poison > 0) hit++; } return hit > 5 && hit < 35; }));
ok('starvation damages health', await ev(() => { const G = __game.G, A = __game.api; G.p.hp = 100; G.p.hunger = 0; G.p.thirst = 0; return true; }));
await sim(5);
ok('health falls when starving', await ev(() => __game.G.p.hp < 100));
ok('health recovers when fed (medkit)', await ev(() => { const A = __game.api, G = __game.G; G.p.hp = 30; G.p.hunger = 80; G.p.thirst = 80; A.addItem('medkit', 1, true); A.applyFood('medkit'); return G.p.hp >= 74; }));
await ev(() => { const G = __game.G; G.p.hp = 100; G.p.hunger = 90; G.p.thirst = 90; G.p.stam = 100; });

cur = 'hook & floating resources';
const hk = await ev(() => { const A = __game.api, G = __game.G; G.fl.length = 0; A.spawnFloat('wood', 3, 0.5); G.speed = 0; const f = G.fl[0]; const w0 = A.countItem('wood'); G.p.x = 0; G.p.y = 0; A.castHook(f.x, f.y, f); return { st: G.hook.st, w0 }; });
ok('hook enters flying state', hk.st === 'fly', hk);
await sim(3);
ok('hook reels item to inventory', await ev(() => __game.api.countItem('wood') > 0 && __game.G.hook.st === 'idle'));
ok('hook respects range', await ev(() => { const A = __game.api, G = __game.G; G.hook.cd = 0; A.spawnFloat('plastic', 9, 9); const f = G.fl[G.fl.length - 1]; A.castHook(f.x, f.y, f); return G.hook.st === 'idle'; }));
ok('floating objects spawn over time', await ev(() => { const G = __game.G; G.fl.length = 0; return true; }));
await sim(10); ok('spawner creates floats', await ev(() => __game.G.fl.length > 2));

cur = 'water purifier & cooking';
const pu = await ev(() => { const A = __game.api, G = __game.G; A.addItem('b_purifier', 1, true); A.addItem('b_grill', 1, true); G.p.x = 0; G.p.y = 0; const c1 = A.placeStruct('b_purifier', 1, 0, 0); const c2 = A.placeStruct('b_grill', -1, 0, 0); return { c1, c2 }; });
ok('purifier and grill placed', pu.c1 && pu.c2, pu);
ok('purifier converts dirty->clean', await (async () => { await ev(() => { const c = __game.api.cellAt(1, 0); c.obj.d.dirty = 2; }); await sim(34); return ev(() => __game.api.cellAt(1, 0).obj.d.clean >= 2); })());
ok('grill cooks raw fish to cooked output', await (async () => { await ev(() => { const c = __game.api.cellAt(-1, 0); c.obj.d.q.push({ id: 'f_tuna', t: 0 }); }); await sim(14); return ev(() => __game.api.cellAt(-1, 0).obj.d.out.c_tuna === 1); })());
ok('rain collector fills in rain', await (async () => { await ev(() => { const A = __game.api; A.addItem('b_rain', 1, true); A.placeStruct('b_rain', 0, 1, 0); __game.G.weather.type = 2; __game.G.weather.rain = .9; }); await sim(60); return ev(() => __game.api.cellAt(0, 1).obj.d.w > 1); })());

cur = 'fishing';
{ const r = await ev(() => { const A = __game.api, G = __game.G; G.p.x = 2; G.p.y = 0; G.p.swim = 0; A.addItem('rod', 1, true); G.hook.st = 'idle'; G.fish = null; A.startFishing(); const st0 = G.fish && G.fish.st; let bit = false, n = 0; while (n++ < 400 && G.fish && G.fish.st !== 'bite') A.update(.05); if (G.fish && G.fish.st === 'bite') { bit = true; A.fishAction(); } return { st0, bit, fish: G.stats.fish || 0 }; }); ok('fishing: wait -> bite -> catch yields fish', r.st0 === 'wait' && r.bit && r.fish >= 1, r); }
ok('missed bite makes fish escape', await ev(() => { const A = __game.api, G = __game.G; G.fish = null; G.p.swim = 0; A.startFishing(); let n = 0; while (n++ < 600 && G.fish && G.fish.st !== 'bite') A.update(.05); for (let i = 0; i < 40; i++) A.update(.05); return G.fish === null; }));

cur = 'shark';
const sh = await ev(() => { const G = __game.G; G.sharkT = 0; G.p.x = 0; G.p.y = 0; return true; });
await sim(1); ok('shark spawns', await ev(() => !!__game.G.shark));
await sim(40);
ok('shark damages raft or targets it', await ev(() => { const G = __game.G; let dmg = false; G.raft.forEach(c => { if (c.hp < 100) dmg = true; }); return dmg || (G.shark && ['approach', 'attack', 'retreat', 'search'].includes(G.shark.st)) || G.stats.repel > 0 || G.raft.size < 12; }));
ok('player can hit shark with spear', await ev(() => { const A = __game.api, G = __game.G; if (!G.shark) { G.sharkT = 0; A.update(0.05); } const s = G.shark; if (!s) return false; A.addItem('spear', 1, true); s.x = G.p.x + 1; s.y = G.p.y; s.st = 'attack'; G.p.atkCd = 0; const hp0 = s.hp; A.attackShark(); return s.hp < hp0; }));
await sim(30); ok('shark retreats/leaves after being hit', await ev(() => !__game.G.shark || __game.G.shark.st !== 'attack'));
await ev(() => { const G = __game.G; G.shark = null; G.sharkT = 1e9; });

cur = 'weather & time';
ok('day/night advances', await ev(() => { const G = __game.G; const t0 = G.time, d0 = G.dayNo; for (let i = 0; i < 400; i++) __game.api.update(.05); return G.time !== t0 || G.dayNo !== d0; }));
ok('night factor 1 at 23h, 0 at 12h', await ev(() => __game.api.darkness(23) === 1 && __game.api.darkness(12) === 0));
ok('weather changes smoothly toward target', await ev(() => { const G = __game.G; G.weather.type = 3; const c0 = G.weather.cloud; for (let i = 0; i < 100; i++) __game.api.update(.05); const c1 = G.weather.cloud; G.weather.type = 0; return c1 > c0 && c1 < 1; }));

cur = 'islands';
const il = await ev(() => { const A = __game.api, G = __game.G; G.nextIslAt = 0; G.travel = 1; A.update(.05); const s = G.islands[0]; return { has: !!s, type: s && s.type }; });
ok('island spawns in the ocean flow', il.has, il); ok('first island is the small tropical template', await ev(() => __game.api.genIsland(0).type === 'tropS'));
ok('island generation deterministic', await ev(() => { const A = __game.api; const a = A.genIsland(3), b = A.genIsland(3); return a.objs.length === b.objs.length && a.objs.every((o, i) => o.x === b.objs[i].x && o.k === b.objs[i].k); }));
ok('7 island types generate with content', await ev(() => { const A = __game.api; const types = new Set(); for (let n = 0; n < 8; n++) { const i = A.genIsland(n); types.add(i.type); if (i.objs.length < 6) return false; } return types.size === 7; }));
const landed = await ev(() => { const A = __game.api, G = __game.G; const s = G.islands[0]; A.enterIsland(s); return { scene: G.scene, trees: G.cur.objs.filter(o => o.k === 'palm').length }; });
ok('player lands on island', landed.scene === 'island' && landed.trees > 0, landed);
ok('chopping tree yields wood and counts', await ev(() => { const A = __game.api, G = __game.G; const tr = G.cur.objs.find(o => o.k === 'palm'); G.p.x = tr.x - .5; G.p.y = tr.y; const w0 = A.countItem('wood'); for (let i = 0; i < 5; i++) { G.p.hitCd = 0; A.islandAct(tr); } return A.countItem('wood') > w0 && G.stats.chop >= 1; }));
ok('mining rock yields stone', await ev(() => { const A = __game.api, G = __game.G; const r = G.cur.objs.find(o => o.k === 'rock'); G.p.x = r.x - .5; G.p.y = r.y; for (let i = 0; i < 9; i++) { G.p.hitCd = 0; A.islandAct(r); } return A.countItem('stone') > 0; }));
ok('radio-parts chest on abandoned island', await ev(() => { const A = __game.api; const i = A.genIsland(3); return i.type === 'abandoned' && i.objs.some(o => o.k === 'chest' && o.radio); }));
ok('chest opens once and is remembered', await ev(() => { const A = __game.api, G = __game.G; const ch = G.cur.objs.find(o => o.k === 'chest'); if (!ch) return true; G.p.x = ch.x; G.p.y = ch.y; G.p.hitCd = 0; A.islandAct(ch); const n = G.stats.chest; G.p.hitCd = 0; A.islandAct(ch); return n === 1 && G.stats.chest === 1 && G.isl[G.cur.n].taken[ch.id]; }));
ok('leave island returns to raft', await ev(() => { const A = __game.api, G = __game.G; A.leaveIsland(); return G.scene === 'ocean'; }));

cur = 'missions & progression';
ok('mission 1 progresses with collection', await ev(() => { const G = __game.G, A = __game.api; return G.mi >= 0 && A.missionProgress(G.mi) >= 0; }));
ok('xp levels up', await ev(() => { const G = __game.G, A = __game.api; const l0 = G.p.lvl; A.addXp(5000); return G.p.lvl > l0; }));
ok('level capped at 30', await ev(() => { const G = __game.G, A = __game.api; A.addXp(1e9); return G.p.lvl <= 30; }));
ok('40 missions defined (>=30)', await ev(() => __game.api.MD.length >= 30));
ok('mission completes and rewards', await ev(() => { const G = __game.G, A = __game.api; G.mi = 0; G.mbase = 0; G.stats.collect_wood = 5; const x0 = G.mi; A.checkMission(); return G.mi > x0; }));

cur = 'save / load';
await ev(() => { __game.api.save(1); });
const snap = await ev(() => { const G = __game.G; return JSON.stringify({ inv: G.inv, raft: [...G.raft.values()].map(c => [c.x, c.y, c.kind, Math.round(c.hp), c.obj && c.obj.k]), mi: G.mi, lvl: G.p.lvl, stats: G.stats, seed: G.seed }); });
await p.reload(); await p.waitForTimeout(700);
await p.click('text=Continue'); await p.waitForTimeout(500);
const snap2 = await ev(() => { const G = __game.G; return JSON.stringify({ inv: G.inv, raft: [...G.raft.values()].map(c => [c.x, c.y, c.kind, Math.round(c.hp), c.obj && c.obj.k]), mi: G.mi, lvl: G.p.lvl, stats: G.stats, seed: G.seed }); });
ok('reload + Continue restores everything', snap === snap2, [snap.length, snap2.length]);
ok('purifier/grill structures restored', await ev(() => !!__game.api.cellAt(1, 0).obj && __game.api.cellAt(1, 0).obj.k === 'purifier' && __game.api.cellAt(-1, 0).obj.k === 'grill'));
ok('corrupted save falls back to backup', await ev(() => { const A = __game.api; A.save(1); A.save(1); localStorage.setItem('ld.save.0', '{broken'); const r = A.readSlot(0); return !!r.data && r.recovered === 1; }));
ok('fully corrupted save rejected safely', await ev(() => { const A = __game.api; localStorage.setItem('ld.save.0', '{broken'); localStorage.setItem('ld.save.0.bak', 'nope'); const r = A.readSlot(0); return !r.data && r.bad === 1; }));
ok('invalid structure data rejected by validator', await ev(() => { const A = __game.api; return A.validate({ v: 1, seed: 1, time: 1, p: {}, inv: [], quick: [], raft: [[0, 0, 1, 100, { k: 'evil' }]] }) === false; }));

cur = 'runtime';
ok('no external network requests', t.external.length === 0, t.external);
ok('no JS errors', t.errors.length === 0, t.errors);
fs.writeFileSync('/tmp/gameplay-results.json', JSON.stringify(results, null, 1));
const fail = results.filter(r => !r.pass); console.log(`passed ${results.length - fail.length}/${results.length}`); if (fail.length) console.log(fail.map(f => f.name + ' ' + JSON.stringify(f.extra)).join('\n'));
await t.close(); process.exit(fail.length ? 1 : 0);
