import { G, cellAt, held, maxHp, flowVec, genIsland, hasTool } from './game.js';
import { ITEMS, BAL } from './data.js';
import { iso, mkCanvas, tileSprite, TILE_OX, TILE_OY, getCaustics, drawStruct, drawPlayer, drawShark, drawFin, floatSprite, landSprite, LT_OX, LT_OY, drawObj, palOf, drawMiniRaft, drawGlyph, sh } from './gfx.js';

const TAU = Math.PI * 2;
export const V = { W: 800, H: 400, dpr: 1, scale: 1, camX: 0, camY: 0, zoom: 1 };
let cv, ctx, nightC, nctx, rainDrops = [];
export function initRender(canvas) { cv = canvas; ctx = cv.getContext('2d'); nightC = mkCanvas(2, 2); nctx = nightC.getContext('2d'); for (let i = 0; i < 140; i++) rainDrops.push([Math.random(), Math.random(), .6 + Math.random() * .6]); }
export function resize() {
  const dprCap = [1, 1.5, 2][G.quality] || 1.5; V.dpr = Math.min(window.devicePixelRatio || 1, dprCap); V.W = window.innerWidth; V.H = window.innerHeight;
  cv.width = Math.round(V.W * V.dpr); cv.height = Math.round(V.H * V.dpr); cv.style.width = V.W + 'px'; cv.style.height = V.H + 'px'; V.scale = V.H / 520 * V.zoom;
  nightC.width = Math.ceil(V.W / 2); nightC.height = Math.ceil(V.H / 2);
}
export function screenToWorld(px, py) { const sx = (px - V.W / 2) / V.scale + V.camX, sy = (py - V.H / 2) / V.scale + V.camY; return [sx / 100 + sy / 58, sy / 58 - sx / 100]; }
export function worldToScreen(x, y, z) { const p = iso(x, y); return [(p[0] - V.camX) * V.scale + V.W / 2, (p[1] - (z || 0) - V.camY) * V.scale + V.H / 2]; }
const bobOf = (x, y) => Math.sin(G.clock * 1.7 + (x + y) * .6) * (1.4 + G.weather.wind * 1.2) + (G.weather.type >= 3 ? Math.sin(G.clock * 3.1 + x) * 1.5 : 0);

/* island sprite cache */
const islSprites = {};
function islandSprite(n) {
  if (islSprites[n]) return islSprites[n]; const isl = genIsland(n), N = isl.N, k = .5, w = Math.ceil(N * 100 * k + 140), h = Math.ceil(N * 58 * k + 200), c = mkCanvas(w, h), x = c.getContext('2d');
  const ox = w / 2, oy = 130; x.translate(ox, oy); x.scale(k, k); const MAP = { 1: 0, 5: 1, 2: 2, 3: 3, 4: 4 };
  const items = [];
  for (let s = 0; s <= 2 * (N - 1); s++) for (let j = 0; j < N; j++) { const i = s - j; if (i < 0 || i >= N) continue; const t = isl.tiles[j * N + i]; if (!t) continue; const p = iso(i, j); x.drawImage(landSprite(isl.type, MAP[t]), p[0] - LT_OX, p[1] - LT_OY); }
  const objs = isl.objs.filter(o => ['palm', 'pine', 'rock', 'ore', 'bush', 'wreck', 'hut', 'mono', 'clay'].includes(o.k)).sort((a, b) => a.x + a.y - b.x - b.y);
  for (const o of objs) { const p = iso(o.x, o.y); x.save(); x.translate(p[0], p[1]); drawObj(x, o, 0, isl.type); x.restore(); }
  const cc = iso(isl.c, isl.c); return islSprites[n] = { c, cx: ox + cc[0] * k, cy: oy + cc[1] * k, k };
}
export function dropIslandSprites() { for (const k in islSprites) delete islSprites[k]; }

function drawWater(t) {
  const W = V.W, H = V.H; ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  const wt = G.weather, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f6fb5'); g.addColorStop(.5, '#1590c9'); g.addColorStop(1, '#1fb0d8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const tex = getCaustics(), fv = flowVec(), sp = G.scene === 'ocean' ? G.speed : .1, sx = (fv[0] - fv[1]) * 50, sy = (fv[0] + fv[1]) * 29, nl = Math.hypot(sx, sy) || 1;
  const off = G.travel * 36; // world-anchored scroll
  const layer = (sc, a, ox, oy) => { const sz = 192 * sc * V.scale, offx = (((-V.camX * V.scale * .5 + ox) % sz) + sz) % sz - sz, offy = (((-V.camY * V.scale * .5 + oy) % sz) + sz) % sz - sz; ctx.globalAlpha = a; for (let x = offx; x < W; x += sz) for (let y = offy; y < H; y += sz) ctx.drawImage(tex, x, y, sz + 1, sz + 1); };
  const mx = sx / nl * off * V.scale * .35, my = sy / nl * off * V.scale * .35;
  layer(1.5, .34 * (1 - wt.dark * .6), mx, my + Math.sin(t * .4) * 6); if (G.quality > 0) layer(.95, .22 * (1 - wt.dark * .6), -mx * 1.5 + t * 6, -my * 1.5);
  ctx.globalAlpha = 1;
  // gentle swells
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.6; const n = G.quality === 0 ? 6 : 14;
  for (let i = 0; i < n; i++) { const px = ((i * 197 + t * 8 * (1 + wt.wind)) % (W + 120)) - 60, py = (i * 83 % H) + Math.sin(t * .8 + i) * 4, wd = 30 + (i % 4) * 14; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + wd / 2, py - 4 - wt.wind * 3, px + wd, py); ctx.stroke(); }
}
function playerState(t) {
  const p = G.p, h = held(), tool = G.fish ? (hasTool('rod2') ? ITEMS.rod2 : ITEMS.rod) : p.act === 7 ? (hasTool('spear2') ? ITEMS.spear2 : ITEMS.spear) : p.act === 8 ? (hasTool('axe') ? ITEMS.axe : null) : h ? ITEMS[h] : null;
  return { t, moving: p.moving, run: p.run, swim: p.swim, action: p.act, facing: p.facing, dmg: p.dmgT, dead: p.dead > 0, tool };
}
function stFor(o) {
  const d = o.d || {}, st = { work: o.work };
  if (o.k.startsWith('purifier')) { st.out = d.clean > 0 ? d.clean : ''; st.power = o.pw; } else if (o.k === 'grill' || o.k === 'grill2') { let n = 0; for (const k in d.out) n += d.out[k]; st.out = n || ''; }
  else if (o.k === 'rain') st.lvl = Math.min(1, d.w / BAL.rainCap); else if (o.k === 'planter') { st.seed = d.s; st.grow = Math.min(1, d.t / BAL.plantTime); } else if (o.k === 'anchor') st.down = G.anchored;
  else if (o.k === 'radio') st.on = o.on; else if (o.k === 'wind') st.spin = o.spin; else if (o.k === 'helm') st.rot = G.flowAng * Math.PI / 4; return st;
}
function sharkAngle(s) { const ca = Math.cos(s.ang), sa = Math.sin(s.ang); return Math.atan2((ca + sa) * 29, (ca - sa) * 50); }

export function draw(t) {
  const W = V.W, H = V.H, p = G.p; ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  // camera
  const pp = iso(p.x, p.y); let tx, ty;
  if (G.scene === 'ocean') { const b = G.bd, cc = iso((b.minx + b.maxx) / 2, (b.miny + b.maxy) / 2); tx = cc[0] * .55 + pp[0] * .45; ty = cc[1] * .55 + pp[1] * .45 - 20; } else { tx = pp[0]; ty = pp[1] - 30; }
  const k = G.camInit ? .12 : 1; G.camInit = 1; V.camX += (tx - V.camX) * k; V.camY += (ty - V.camY) * k;
  let shx = 0, shy = 0; if (G.shake > 0) { shx = (Math.random() - .5) * 8 * G.shake; shy = (Math.random() - .5) * 8 * G.shake; }
  drawWater(t);
  const sc = V.scale * V.dpr; ctx.setTransform(sc, 0, 0, sc, (W / 2 - V.camX * V.scale + shx) * V.dpr, (H / 2 - V.camY * V.scale + shy) * V.dpr);
  const lights = [];
  if (G.scene === 'ocean') drawOcean(t, lights); else drawIsland(t, lights);
  // particles & pops
  for (const q of G.parts) { const s = iso(q.x, q.y); ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 2)); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(s[0], s[1] - q.z, q.s, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; for (const o of G.pops) { const s = iso(o.x == null ? p.x : o.x, o.y == null ? p.y : o.y); ctx.globalAlpha = 1 - o.t / 1.4; ctx.font = 'bold 17px Vazirmatn, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,30,50,.8)'; ctx.fillStyle = '#fff'; const yy = s[1] - 78 - o.t * 30; ctx.strokeText(o.txt, s[0], yy); ctx.fillText(o.txt, s[0], yy); } ctx.globalAlpha = 1;
  overlays(t, lights);
}
function drawOcean(t, lights) {
  const p = G.p, bd = G.bd, wt = G.weather;
  // islands
  for (const s of G.islands) { const sp = islandSprite(s.n), q = iso(s.x, s.y); ctx.save(); ctx.translate(q[0], q[1]); ctx.globalAlpha = .28; ctx.fillStyle = '#7fe8ff'; ctx.beginPath(); ctx.ellipse(0, 0, s.N * 21, s.N * 12, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; const f = .42 / sp.k; ctx.scale(f, f); ctx.drawImage(sp.c, -sp.cx, -sp.cy); ctx.restore(); }
  // shark underwater
  const s = G.shark; if (s) { const q = iso(s.x, s.y); ctx.save(); ctx.translate(q[0], q[1]); const surf = s.st === 'attack' || s.st === 'approach'; ctx.globalAlpha = .75; drawShark(ctx, t, sharkAngle(s), { surf }); ctx.restore(); }
  // floats
  const fl = G.fl.slice().sort((a, b) => a.x + a.y - b.x - b.y);
  for (const f of fl) { const q = iso(f.x, f.y), bob = Math.sin(f.ph * 2) * 2 + (wt.type >= 3 ? Math.sin(f.ph * 5) * 2 : 0), sp = floatSprite(f.id, ITEMS); ctx.save(); ctx.translate(q[0], q[1] + bob); ctx.globalAlpha = .5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 6, 26 + Math.sin(f.ph * 3) * 2, 11, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; ctx.rotate(Math.sin(f.ph * 1.3) * .25); ctx.scale(1.25, 1.25); ctx.drawImage(sp, -36, -42); ctx.restore(); if (f.hooked === 0 && G.hookMode) { ctx.strokeStyle = 'rgba(255,255,160,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(q[0], q[1] + 6, 32, 15, 0, 0, TAU); ctx.stroke(); } }
  // raft
  const cells = [...G.raft.values()].sort((a, b) => a.x + a.y - b.x - b.y);
  for (const c of cells) { const q = iso(c.x, c.y), b = bobOf(c.x, c.y); ctx.save(); ctx.translate(q[0], q[1] + b); ctx.globalAlpha = .4; ctx.fillStyle = '#9ff0ff'; ctx.beginPath(); ctx.moveTo(0, -33); ctx.lineTo(56, 0); ctx.lineTo(0, 33); ctx.lineTo(-56, 0); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; const r = c.hp / maxHp(c); ctx.drawImage(tileSprite((c.x + c.y) & 1, r < .3 ? 2 : r < .65 ? 1 : 0, c.kind), -TILE_OX, -TILE_OY); ctx.restore(); }
  // build ghost under objects
  const bl = G.build; const list = [];
  for (const c of cells) if (c.obj) list.push({ d: c.x + c.y, fn: () => { const q = iso(c.x, c.y), b = bobOf(c.x, c.y); ctx.save(); ctx.translate(q[0], q[1] + b); drawStruct(ctx, c.obj.k, t, stFor(c.obj), c.obj.rot & 1); ctx.restore(); if (c.obj.k === 'torch' || (c.obj.work && c.obj.k.startsWith('grill'))) lights.push([q[0], q[1] - 40, 150]); } });
  list.push({ d: p.x + p.y + .01, fn: () => { const c = G.p, q = iso(c.x, c.y), b = bobOf(c.x, c.y) * (c.swim ? .6 : 1); ctx.save(); ctx.translate(q[0], q[1] + b); drawPlayer(ctx, playerState(t)); ctx.restore(); } });
  list.sort((a, b) => a.d - b.d); for (const e of list) e.fn();
  // fishing line / bobber
  if (G.fish) { const f = G.fish, a = iso(p.x, p.y), b = iso(f.x, f.y); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a[0] + p.facing * 22, a[1] - 62); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 60, b[0], b[1] - 4); ctx.stroke(); const dip = f.st === 'bite' ? 5 + Math.sin(t * 30) * 2 : Math.sin(t * 3) * 1.5; ctx.fillStyle = '#e03a3a'; ctx.beginPath(); ctx.arc(b[0], b[1] + dip, 5, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b[0], b[1] + dip, 5, 0, Math.PI); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(b[0], b[1] + 3, 12 + (t * 14) % 14, 6, 0, 0, TAU); ctx.stroke(); if (f.st === 'bite') { ctx.fillStyle = '#ffd23a'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = '#7a3a00'; ctx.lineWidth = 4; ctx.strokeText('!', b[0], b[1] - 26); ctx.fillText('!', b[0], b[1] - 26); } }
  // hook line
  const h = G.hook; if (h.st !== 'idle') { const a = iso(p.x, p.y), b = iso(h.x, h.y), ax = a[0] + p.facing * 14, ay = a[1] - 40; ctx.strokeStyle = 'rgba(245,240,220,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + b[0]) / 2, (ay + b[1]) / 2 + 22, b[0], b[1] - 4); ctx.stroke(); ctx.save(); ctx.translate(b[0], b[1] - 6); drawGlyph(ctx, 'hook', 22, '#e6edf3'); ctx.restore(); if (h.item) { const sp = floatSprite(h.item.id, ITEMS); ctx.drawImage(sp, b[0] - 36, b[1] - 38); } }
  if (G.hookMode && h.st === 'idle') { const q = iso(p.x, p.y), R = (hasTool('hook2') ? BAL.hookRange[1] : BAL.hookRange[0]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q[0], q[1], R * 70.7, R * 41, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  // shark fin
  if (s && s.st !== 'attack' || s && s.st === 'attack') { const q = iso(s.x, s.y); ctx.save(); ctx.translate(q[0], q[1]); drawFin(ctx, t, 0); ctx.restore(); }
  // build ghost
  if (bl && bl.cell) { const ok = bl.ok, q = iso(bl.cell.x, bl.cell.y); ctx.save(); ctx.translate(q[0], q[1] + bobOf(bl.cell.x, bl.cell.y)); ctx.globalAlpha = .55; if (bl.fl) ctx.drawImage(tileSprite(0, 0, bl.fl), -TILE_OX, -TILE_OY); else if (bl.k) drawStruct(ctx, bl.k, t, {}, bl.rot & 1); ctx.globalAlpha = .5; ctx.fillStyle = ok ? '#38e060' : '#ff3a3a'; ctx.beginPath(); ctx.moveTo(0, -29); ctx.lineTo(50, 0); ctx.lineTo(0, 29); ctx.lineTo(-50, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ok ? '#b8ffc8' : '#ffc0c0'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); }
  if (bl && bl.remove) { for (const c of cells) { const q = iso(c.x, c.y); ctx.strokeStyle = 'rgba(255,200,80,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q[0], q[1] - 29); ctx.lineTo(q[0] + 50, q[1]); ctx.lineTo(q[0], q[1] + 29); ctx.lineTo(q[0] - 50, q[1]); ctx.closePath(); ctx.stroke(); } }
  lights.push([iso(p.x, p.y)[0], iso(p.x, p.y)[1] - 30, 90]);
}
function drawIsland(t, lights) {
  const c = G.cur, p = G.p; if (!c) return; const N = c.N, MAP = { 1: 0, 5: 1, 2: 2, 3: 3, 4: 4 };
  // shallow ring glow
  for (let s = 0; s <= 2 * (N - 1); s++) for (let j = 0; j < N; j++) { const i = s - j; if (i < 0 || i >= N) continue; const k = c.tiles[j * N + i]; if (!k) continue; const q = iso(i, j); ctx.drawImage(landSprite(c.type, MAP[k]), q[0] - LT_OX, q[1] - LT_OY); }
  // dock + raft
  const dq = iso(c.dock.i + 1.5, c.dock.j + 1.5); ctx.save(); ctx.translate(dq[0], dq[1]); ctx.globalAlpha = .4; ctx.fillStyle = '#9ff0ff'; ctx.beginPath(); ctx.ellipse(0, 0, 150, 78, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.translate(0, Math.sin(t * 1.7) * 2); drawMiniRaft(ctx); ctx.restore();
  const list = []; for (const o of c.objs) { if (o.dead) continue; list.push({ d: o.x + o.y, fn: () => { const q = iso(o.x, o.y); ctx.save(); ctx.translate(q[0], q[1]); drawObj(ctx, o, t, c.type); ctx.restore(); } }); }
  list.push({ d: p.x + p.y + .01, fn: () => { const q = iso(p.x, p.y); ctx.save(); ctx.translate(q[0], q[1]); drawPlayer(ctx, playerState(t)); ctx.restore(); } });
  list.sort((a, b) => a.d - b.d); for (const e of list) e.fn();
  // highlight nearest interactable
  const pq = iso(p.x, p.y); lights.push([pq[0], pq[1] - 30, 110]);
  if (G.nearObj) { const q = iso(G.nearObj.x, G.nearObj.y); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(q[0], q[1], 30, 15, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
}
function overlays(t, lights) {
  const W = V.W, H = V.H, wt = G.weather; ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  if (G.quality > 0 && wt.cloud > .1) { ctx.globalAlpha = wt.cloud * .1; ctx.fillStyle = '#021a30'; for (let i = 0; i < 3; i++) { const cx = ((t * 14 + i * 400) % (W + 600)) - 300, cy = (i * 170 + 80) % H; ctx.beginPath(); ctx.ellipse(cx, cy, 260, 120, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
  if (wt.rain > .05) { const n = Math.floor(rainDrops.length * wt.rain * (G.quality === 0 ? .5 : 1)); ctx.strokeStyle = 'rgba(210,230,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < n; i++) { const d = rainDrops[i], x = ((d[0] + t * .2 * d[2] * (1 + wt.wind * .3)) % 1) * (W + 60) - 30, y = ((d[1] + t * 1.4 * d[2]) % 1) * H; ctx.moveTo(x, y); ctx.lineTo(x - 5 - wt.wind * 4, y + 14); } ctx.stroke(); }
  const a = Math.min(.82, Math.max(G.night * .74, wt.dark * .7));
  if (a > .02) {
    const nw = nightC.width, nh = nightC.height; nctx.setTransform(1, 0, 0, 1, 0, 0); nctx.globalCompositeOperation = 'source-over'; nctx.clearRect(0, 0, nw, nh); nctx.fillStyle = 'rgba(6,14,50,' + a + ')'; nctx.fillRect(0, 0, nw, nh); nctx.globalCompositeOperation = 'destination-out';
    for (const l of lights) { const sx = ((l[0] - V.camX) * V.scale + W / 2) / 2, sy = ((l[1] - V.camY) * V.scale + H / 2) / 2, r = l[2] * V.scale / 2; const g = nctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); nctx.fillStyle = g; nctx.fillRect(sx - r, sy - r, r * 2, r * 2); }
    ctx.drawImage(nightC, 0, 0, W, H);
    if (G.night > .3) { ctx.globalCompositeOperation = 'lighter'; for (const l of lights) { if (l[2] < 100) continue; const sx = (l[0] - V.camX) * V.scale + W / 2, sy = (l[1] - V.camY) * V.scale + H / 2, r = l[2] * V.scale * .8; const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, 'rgba(255,170,60,' + .22 * G.night + ')'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2); } ctx.globalCompositeOperation = 'source-over'; }
  }
  if (wt.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + wt.flash * .5 + ')'; ctx.fillRect(0, 0, W, H); }
  if (G.sleepFx > 0) { ctx.fillStyle = 'rgba(0,0,20,' + Math.min(1, G.sleepFx) + ')'; ctx.fillRect(0, 0, W, H); }
}
