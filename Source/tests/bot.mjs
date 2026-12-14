// "Bot" playthrough of the first ~15 in-game minutes (tutorial path) through the real game systems.
import { launch } from './harness.mjs'; import fs from 'fs';
const t = await launch({ lang: 'en' }); const p = t.page;
await p.click('.menucol .big >> nth=0'); await p.waitForTimeout(150); await p.click('.sl >> nth=0 >> .sm >> nth=0'); await p.waitForTimeout(300);
const res = await p.evaluate(() => { const U_flags = () => {};
  const G = __game.G, A = __game.api, log = []; G.sharkT = 1e9; G.weather.timer = 1e9; G.hookMode = 1; G.p.x = 0; G.p.y = 0;
  const R = id => A.RECIPES.find(r => r.out === id); const has = id => A.countItem(id);
  const tryCraft = id => { const r = R(id); if (A.canCraft(r) === 'ok') { return A.startCraft(r); } return false; };
  const place = id => { for (let d = 0; d < 12; d++) for (let x = -d; x <= d; x++) for (let y = -d; y <= d; y++) if (Math.max(Math.abs(x), Math.abs(y)) === d && A.canPlace(id, x, y)) { return A.placeStruct(id, x, y, 0); } return false; };
  let t = 0, step = 0, stepAt = {}; const mark = n => { if (!stepAt[n]) { stepAt[n] = Math.round(t); } };
  G.p.lvl = 1; G.tut = 1; G.walked = 5; document.getElementById('bInv').click(); document.getElementById('pClose').click();
  while (t < 1500) { if (!G.__inv) { G.__inv = 1; }
    t += .05; A.update(.05); if (Math.round(t*20)%20===0) __game.UI.second(); G.p.hunger = Math.max(G.p.hunger, 60); G.p.thirst = Math.max(G.p.thirst, 60);
    // hooking
    if (G.hook.st === 'idle' && G.hook.cd <= 0 && !G.craftJob) { const f = A.floatAt(G.p.x, G.p.y, A.hookRange() - .3); if (f) A.castHook(f.x, f.y, f); }
    if (Math.round(t * 20) % 20 !== 0 || G.craftJob) continue;
    if (!has('hammer') && !G.craftJob) { tryCraft('hammer'); }
    else if (has('hammer')) {
      mark('hammer');
      if (!G.stats.build_b_floor) { if (has('b_floor')) { if (place('b_floor')) mark('floor'); } else tryCraft('b_floor'); }
      else if (!has('cup') && !G.stats.craft_cup) tryCraft('cup');
      else if (!G.stats.build_b_purifier) { if (has('b_purifier')) { if (place('b_purifier')) mark('purifier'); } else { if (has('leaf') >= 2 && has('rope') < 1) tryCraft('rope'); else tryCraft('b_purifier'); } }
      else if (!G.stats.drinkc) { let pu = null; G.raft.forEach(c => { if (c.obj && c.obj.k === 'purifier') pu = c; }); if (pu) { if (has('wdirty') && pu.obj.d.dirty < 3) { A.removeItem('wdirty', 1); pu.obj.d.dirty++; } else if (pu.obj.d.clean > 0) { A.addItem('wclean', pu.obj.d.clean, true); pu.obj.d.clean = 0; A.applyFood('wclean'); mark('drink'); } else if (has('wdirty') < 1 && pu.obj.d.dirty < 1 && has('cup')) { A.addItem('wdirty', 1, true); } } }
      else if (!G.stats.build_b_grill) { if (has('b_grill')) { if (place('b_grill')) mark('grill'); } else tryCraft('b_grill'); }
      else if (!G.stats.craft_rod) { if (!tryCraft('rod') && has('leaf') >= 2 && has('rope') < 1) tryCraft('rope'); }
      else if (!G.stats.cook) { let gr = null; G.raft.forEach(c => { if (c.obj && c.obj.k === 'grill') gr = c; });
        if (gr) { if (!G.fish && has('f_small') + has('f_sardine') + has('f_tuna') + has('f_trop') < 1 && gr.obj.d.q.length < 1) { G.p.x = 1; G.p.y = 0; G.p.swim = 0; A.startFishing(); } else if (G.fish && G.fish.st === 'bite') { A.fishAction(); mark('fish'); } else { for (const id of ['f_small', 'f_sardine', 'f_tuna', 'f_trop']) if (has(id) && gr.obj.d.q.length < 1) { A.removeItem(id, 1); gr.obj.d.q.push({ id, t: 0 }); } const o = gr.obj.d.out; for (const k in o) if (o[k]) { A.addItem(k, o[k], true); A.addStat('cook', o[k]); o[k] = 0; mark('cook'); } } } }
      else if (!G.stats.build_b_box) { if (has('b_box')) { if (place('b_box')) mark('box'); } else tryCraft('b_box'); }
      else { mark('done'); break; }
    }
    if (G.fish && G.fish.st === 'bite') { A.fishAction(); mark('fish'); }
  }
  return { t: Math.round(t), stepAt, tut: G.tut, stats: { wood: G.stats.collect_wood, plastic: G.stats.collect_plastic, scrap: G.stats.collect_scrap, leaf: G.stats.collect_leaf }, lvl: G.p.lvl, mi: G.mi, raft: G.raft.size };
});
console.log(JSON.stringify(res)); const ok = res.stepAt.done && res.tut >= 11 && res.t < 900; console.log(ok ? 'BOT PASS: tutorial path completed in ' + res.t + ' game-seconds' : 'BOT FAIL'); fs.writeFileSync('/tmp/bot-result.json', JSON.stringify(res)); await t.close(); process.exit(ok ? 0 : 1);
