import { BAL, ITEMS, RECIPES, STRUCT, KIND_ITEM, COOK_MAP, FLOAT_TABLE, FISH_TABLE, ISLAND_ORDER, ISLAND_DEF, WEATHER_NEXT, xpNeed } from './data.js';
import { MD, MT } from './i18n.js';
import { rng, hash, vnoise, clamp } from './gfx.js';
import { sfx, setRain } from './audio.js';

export const G = { ui: null, paused: true, started: false, input: { x: 0, y: 0, run: 0 }, quality: 1 };
export const settings = { lang: 'fa', music: .5, sfx: .7, ambient: .5, gfx: 1, lastSlot: 0 };
const key = (x, y) => x + ',' + y;
const TAU = Math.PI * 2;
export const t_ = (k, ...a) => G.ui ? G.ui.t(k, ...a) : k;
const note = (k, a, kind) => G.ui && G.ui.toast(k, a, kind);
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/* ---------- state ---------- */
export function resetState(seed, quick) {
  const R = BAL.startRaft, h = (R - 1) / 2;
  Object.assign(G, {
    seed: seed || (Math.random() * 1e9) | 0, scene: 'ocean', time: BAL.startHour, dayNo: 1, clock: 0, play: 0, walked: 0,
    weather: { type: 0, timer: 130, cloud: 0, rain: 0, wind: .2, dark: 0, flash: 0 },
    p: { x: 0, y: 0, hp: 100, hunger: 85, thirst: 80, stam: 100, xp: 0, lvl: 1, facing: 1, act: 0, actT: 0, dmgT: 0, dead: 0, swim: 0, moving: 0, run: 0, poison: 0, atkCd: 0, hitCd: 0 },
    inv: new Array(36).fill(null), quick: [null, null, null, null, null, null], qsel: 0,
    raft: new Map(), stats: {}, mi: 0, mbase: 0, mdone: 0, isl: {}, nextIsl: 0, travel: 0, nextIslAt: 42, tut: 0, tutOff: 0,
    flowAng: 4, anchored: 0, sharkT: BAL.sharkFirst, fl: [], islands: [], shark: null, hook: { st: 'idle', x: 0, y: 0, tx: 0, ty: 0, tgt: null, item: null, cd: 0 },
    fish: null, parts: [], pops: [], build: null, craftJob: null, hookMode: 0, hazT: 18, sleepFx: 0, islScene: null, power: 0, speed: 0, shake: 0, lastSave: 0, islandNear: null
  });
  for (let x = -h; x <= h; x++) for (let y = -h; y <= h; y++) setRaft(x, y, 1, BAL.floorHp);
  addItem('hook', 1, true); addItem('wood', 2, true); addItem('plastic', 1, true);
  G.stats = {}; G.quick[0] = 'hook'; G.mbase = 0;
}
export function setRaft(x, y, kind, hp) { const c = { x, y, kind, hp, obj: null }; G.raft.set(key(x, y), c); bounds(); return c; }
export function bounds() { let a = 99, b = -99, c = 99, d = -99; G.raft.forEach(t => { a = Math.min(a, t.x); b = Math.max(b, t.x); c = Math.min(c, t.y); d = Math.max(d, t.y); }); G.bd = { minx: a, maxx: b, miny: c, maxy: d, n: G.raft.size }; }
export const cellAt = (x, y) => G.raft.get(key(x, y));
export const cellNear = (x, y) => G.raft.get(key(Math.round(x), Math.round(y)));
export const maxHp = c => c.kind === 2 ? BAL.floor2Hp : BAL.floorHp;
export const objMax = () => BAL.objHp;

/* ---------- inventory ---------- */
export const stackOf = id => (ITEMS[id] || [0, 0, 0, 20])[3];
export function countItem(id) { let n = 0; for (const s of G.inv) if (s && s.id === id) n += s.n; return n; }
export function canAdd(id, n) { let room = 0; const m = stackOf(id); for (const s of G.inv) { if (!s) room += m; else if (s.id === id) room += m - s.n; } return room >= n; }
export function addItem(id, n, silent) {
  if (!ITEMS[id]) return n; const m = stackOf(id); let left = n;
  for (const s of G.inv) if (s && s.id === id && s.n < m && left > 0) { const a = Math.min(m - s.n, left); s.n += a; left -= a; }
  for (let i = 0; i < G.inv.length && left > 0; i++) if (!G.inv[i]) { const a = Math.min(m, left); G.inv[i] = { id, n: a }; left -= a; }
  const got = n - left;
  if (got > 0) { addStat('collect_' + id, got); if (!silent) { G.ui && G.ui.pop('+' + got + ' ' + G.ui.iname(id), id); } G.ui && G.ui.invChanged(); }
  if (left > 0 && !silent) note('invFull', 0, 'warn');
  return left;
}
export function removeItem(id, n) {
  if (countItem(id) < n) return false; let left = n;
  for (let i = G.inv.length - 1; i >= 0 && left > 0; i--) { const s = G.inv[i]; if (s && s.id === id) { const a = Math.min(s.n, left); s.n -= a; left -= a; if (s.n <= 0) G.inv[i] = null; } }
  G.ui && G.ui.invChanged(); return true;
}
export const hasTool = id => countItem(id) > 0;
export const bestTool = ids => ids.find(hasTool) || null;
export function tableNear() { for (const c of G.raft.values()) if (c.obj && c.obj.k === 'table' && dist(c.x, c.y, G.p.x, G.p.y) < 3.4) return true; return false; }
export const held = () => { const q = G.quick[G.qsel]; return q && ITEMS[q] && ITEMS[q][2] === 'tool' && hasTool(q) ? q : null; };

/* ---------- stats / xp / missions ---------- */
export function addStat(k, n) { G.stats[k] = (G.stats[k] || 0) + (n == null ? 1 : n); checkMission(); }
export function addXp(n) {
  const p = G.p; if (p.lvl >= BAL.maxLevel) return; p.xp += n;
  while (p.lvl < BAL.maxLevel && p.xp >= xpNeed(p.lvl)) { p.xp -= xpNeed(p.lvl); p.lvl++; sfx('level'); note('levelUp', [p.lvl], 'good'); G.ui && G.ui.levelUp(p.lvl); }
  if (p.lvl >= BAL.maxLevel) p.xp = 0; checkMission();
}
const ABS = ['craft', 'build', 'power', 'signal', 'mystery', 'mono'];
function mKey(d) { const t = d[0]; if (t === 'collect' || t === 'craft' || t === 'build') return t + '_' + d[1]; return d[1]; }
export function missionProgress(i) {
  const d = MD[i]; if (!d) return 0; if (d[3]) return d[0] === 'level' ? G.p.lvl : G.dayNo; return (G.stats[mKey(d)] || 0) - G.mbase;
}
export function checkMission() {
  if (G.mi >= MD.length || G.mchk) return; G.mchk = 1;
  try {
    let guard = 0;
    while (G.mi < MD.length && guard++ < 5) {
      const d = MD[G.mi]; if (missionProgress(G.mi) < d[2]) break;
      const done = G.mi; G.mi++; G.mbase = 0; if (G.mi < MD.length) { const nd = MD[G.mi]; G.mbase = nd[3] || ABS.includes(nd[0]) ? 0 : (G.stats[mKey(nd)] || 0); }
      sfx('mission'); note('missionDone', [MT[done][settings.lang === 'fa' ? 0 : 1]], 'good');
      for (const k in d[6]) addItem(d[6][k] ? k : k, d[6][k], true);
      addXp(d[4]); G.ui && G.ui.missionDone(done, G.mi < MD.length && MD[G.mi][5] !== d[5] ? MD[G.mi][5] : 0); save();
    }
  } finally { G.mchk = 0; }
}

/* ---------- weather & time ---------- */
export const darkness = h => { const t = h % 24; if (t >= 20.5 || t < 5) return 1; if (t >= 18.5) return (t - 18.5) / 2; if (t < 7) return 1 - (t - 5) / 2; return 0; };
export const period = h => { const t = h % 24; return t >= 20 || t < 5 ? 3 : t < 12 ? 0 : t < 17 ? 1 : 2; };
function updateTime(dt) {
  const prev = G.time; G.time += dt * 24 / (BAL.dayMinutes * 60);
  if (G.time >= 24) { G.time -= 24; G.dayNo++; addXp(10); checkMission(); }
  G.night = darkness(G.time);
}
const WT = { cloud: [0, .5, .8, .9, 1], rain: [0, 0, .7, .85, 1], wind: [.25, .45, .7, 1.1, 1.6], dark: [0, .12, .28, .45, .62] };
function updateWeather(dt) {
  const w = G.weather; w.timer -= dt;
  if (w.timer <= 0) { const row = WEATHER_NEXT[w.type], r = Math.random(); let a = 0, n = 0; for (let i = 0; i < row.length; i++) { a += row[i]; if (r <= a) { n = i; break; } } w.type = n; w.timer = BAL.weatherMin + Math.random() * (BAL.weatherMax - BAL.weatherMin); }
  const k = 1 - Math.exp(-dt * .35); for (const f in WT) w[f] += (WT[f][w.type] - w[f]) * k;
  if (w.type >= 3 && Math.random() < dt * .12) w.flash = 1; w.flash = Math.max(0, w.flash - dt * 3);
  setRain(w.rain);
}

/* ---------- survival ---------- */
function updateSurvival(dt) {
  const p = G.p; if (p.dead) { p.dead -= dt; if (p.dead <= 0) respawn(); return; }
  const grace = G.play < BAL.graceSeconds ? BAL.graceFactor : 1; G.play += dt;
  p.hunger = Math.max(0, p.hunger - BAL.hungerRate * grace * dt); p.thirst = Math.max(0, p.thirst - BAL.thirstRate * grace * dt);
  const mv = G.input.x * G.input.x + G.input.y * G.input.y > .01, running = mv && G.input.run && p.stam > 8 && !p.swim;
  p.moving = mv ? 1 : 0; p.run = running ? 1 : 0;
  if (running) p.stam -= BAL.runDrain * dt; else if (p.swim && mv) p.stam -= BAL.swimDrain * dt; else p.stam = Math.min(100, p.stam + BAL.staminaRegen * dt * (p.swim ? .3 : 1));
  if (p.stam < 0) p.stam = 0;
  let dmg = 0, heal = 0;
  if (p.hunger <= 0) dmg += BAL.starveDmg; if (p.thirst <= 0) dmg += BAL.thirstDmg; if (p.swim && p.stam <= 0) dmg += 5;
  if (p.poison > 0) { p.poison -= dt; dmg += 1.4; }
  if (!dmg && p.hunger > 45 && p.thirst > 45) heal = BAL.healthRegen;
  p.hp = clamp(p.hp - dmg * dt + heal * dt, 0, 100);
  G.warnT = (G.warnT || 0) - dt;
  if (G.warnT <= 0) { if (p.thirst < 18) { note('crit_thirst', 0, 'bad'); G.warnT = 25; } else if (p.hunger < 18) { note('crit_hunger', 0, 'bad'); G.warnT = 25; } else if (p.hp < 25) { note('crit_health', 0, 'bad'); G.warnT = 25; } }
  p.dmgT = Math.max(0, p.dmgT - dt); p.atkCd = Math.max(0, p.atkCd - dt); p.hitCd = Math.max(0, p.hitCd - dt); if (p.actT > 0) { p.actT -= dt; if (p.actT <= 0) p.act = 0; }
  if (p.hp <= 0) { p.dead = 3; p.act = 0; sfx('dmg'); }
}
export function hurt(n) { const p = G.p; p.hp = Math.max(0, p.hp - n); p.dmgT = .45; G.shake = .3; sfx('dmg'); }
function respawn() {
  const p = G.p; p.dead = 0; p.hp = 50; p.hunger = Math.max(p.hunger, 50); p.thirst = Math.max(p.thirst, 50); p.stam = 100; p.poison = 0;
  if (G.scene === 'island') leaveIsland(); p.x = 0; p.y = 0; G.shark = null; G.sharkT = 120; G.ui && G.ui.dialog && G.ui.dialog('respawn');
}
export function applyFood(id) {
  const it = ITEMS[id]; if (!it || !it[4]) return false; const e = it[4], p = G.p; if (G.p.dead) return false;
  if (e.h && p.hunger >= 99 && !e.t && !e.hp) { note('full', 0, 'warn'); return false; }
  if (!removeItem(id, 1)) return false;
  p.hunger = Math.min(100, p.hunger + e.h); p.thirst = Math.min(100, p.thirst + e.t); p.hp = Math.min(100, p.hp + e.hp);
  p.act = it[2] === 'water' || id === 'cwater' || id === 'coconut' && e.t > e.h ? 4 : 3; p.actT = .9; sfx(p.act === 4 ? 'drink' : 'eat');
  if (e.p && Math.random() < e.p) { p.poison = 6; p.hp = Math.max(1, p.hp - 6); p.thirst = Math.max(0, p.thirst - 6); note('poison', 0, 'bad'); sfx('dmg'); }
  if (it[2] === 'water' || id === 'cwater') { addStat('drink'); if (id === 'wclean' || id === 'cwater') addStat('drinkc'); } else addStat('eat');
  if (id === 'medkit') note('health_plus', [45], 'good'); G.ui && G.ui.invChanged(); return true;
}
export function useItem(id) {
  const it = ITEMS[id]; if (!it) return;
  if (it[4]) return applyFood(id);
  if (id === 'repair') { const c = nearestDamaged(); if (!c) return note('nothing', 0, 'warn'); removeItem('repair', 1); c.hp = Math.min(maxHp(c), c.hp + 60); G.p.act = 5; G.p.actT = .8; sfx('build'); addStat('repair'); addXp(8); return; }
  if (it[2] === 'build') { G.ui && G.ui.startBuild(id); return; }
  if (it[2] === 'tool') { const qi = G.quick.indexOf(id); if (qi >= 0) G.qsel = qi; else { G.quick[G.qsel] = id; } G.ui && G.ui.invChanged(); }
}
export function nearestDamaged() { let b = null, bd = 2.6; for (const c of G.raft.values()) { if (c.hp < maxHp(c) - 1) { const d = dist(c.x, c.y, G.p.x, G.p.y); if (d < bd) { bd = d; b = c; } } } return b; }

/* ---------- crafting ---------- */
export const unlocked = r => G.p.lvl >= r.lvl;
export function canCraft(r) {
  if (G.craftJob) return 'busy'; if (!unlocked(r)) return 'locked'; if (r.tbl && !tableNear()) return 'table';
  for (const k in r.ing) if (countItem(k) < r.ing[k]) return 'res'; return 'ok';
}
export function startCraft(r) {
  const c = canCraft(r); if (c !== 'ok') { sfx('err'); note(c === 'locked' ? 'locked' : c === 'table' ? 'needTable' : 'noRes', c === 'locked' ? [r.lvl] : 0, 'warn'); return false; }
  const free = G.inv.some(s => !s) || G.inv.some(s => s && s.id === r.out && s.n < stackOf(r.out)); if (!free) { sfx('err'); note('invFull', 0, 'warn'); return false; }
  for (const k in r.ing) removeItem(k, r.ing[k]);
  G.craftJob = { r, t: 0 }; G.p.act = 2; G.p.actT = r.time + .2; sfx('craft'); return true;
}
function updateCraft(dt) {
  const j = G.craftJob; if (!j) return; j.t += dt;
  if (j.t >= j.r.time) {
    G.craftJob = null; const left = addItem(j.r.out, j.r.n); if (left) spawnFloat(j.r.out, 1.2, 1.2);
    addStat('craft_' + j.r.out, j.r.n); addXp(6 + j.r.time); sfx('pickup'); G.p.act = 0; save(1);
  }
}

/* ---------- building ---------- */
export function canPlace(item, x, y) {
  const st = STRUCT[item]; if (!st) return false; const c = cellAt(x, y);
  if (st.floor) {
    if (c) return st.floor === 2 && c.kind === 1 && !c.obj;
    if (Math.abs(x) > 10 || Math.abs(y) > 10) return false; if (G.bd.maxx - G.bd.minx + 1 >= BAL.maxRaft && (x < G.bd.minx || x > G.bd.maxx)) return false; if (G.bd.maxy - G.bd.miny + 1 >= BAL.maxRaft && (y < G.bd.miny || y > G.bd.maxy)) return false;
    return !!(cellAt(x + 1, y) || cellAt(x - 1, y) || cellAt(x, y + 1) || cellAt(x, y - 1));
  }
  if (!c || c.obj) return false; if (G.p && Math.round(G.p.x) === x && Math.round(G.p.y) === y) return false;
  if (st.k === 'defnet') return !(cellAt(x + 1, y) && cellAt(x - 1, y) && cellAt(x, y + 1) && cellAt(x, y - 1));
  return true;
}
export function placeStruct(item, x, y, rot) {
  if (!hasTool('hammer') && !hasTool('bhammer')) { note('needHammer', 0, 'warn'); sfx('err'); return false; }
  if (!canPlace(item, x, y)) { note('invalid', 0, 'warn'); sfx('err'); return false; }
  if (countItem(item) < 1) return false; const st = STRUCT[item];
  removeItem(item, 1);
  if (st.floor) { let c = cellAt(x, y); if (c) { c.kind = 2; c.hp = BAL.floor2Hp; } else setRaft(x, y, st.floor, st.floor === 2 ? BAL.floor2Hp : BAL.floorHp); }
  else { const c = cellAt(x, y), d = {}; const k = st.k;
    if (k === 'purifier' || k === 'purifier2') Object.assign(d, { dirty: 0, clean: 0, p: 0 }); else if (k === 'purifier3') Object.assign(d, { clean: 0, p: 0 });
    else if (k === 'grill' || k === 'grill2') Object.assign(d, { q: [], out: {} }); else if (k === 'rain') d.w = 0; else if (k === 'box') d.inv = new Array(18).fill(null); else if (k === 'box2') d.inv = new Array(36).fill(null);
    else if (k === 'planter') Object.assign(d, { s: 0, t: 0 }); else if (k === 'motor' || k === 'engine') Object.assign(d, { fuel: 0, on: 0 }); else if (k === 'radio') d.on = 0;
    c.obj = { k, hp: BAL.objHp, rot: rot || 0, d }; }
  addStat('build_' + item); if (item === 'b_solar' || item === 'b_wind') addStat('power'); addXp(5); sfx('build'); G.p.act = 5; G.p.actT = .8; spawnParts(x, y, 0, 8, '#e0b070', 1); save(1);
  return true;
}
function connectedWithout(x, y) { // raft stays one piece if (x,y) removed
  const start = [...G.raft.values()].find(c => !(c.x === x && c.y === y)); if (!start) return false; const seen = new Set([key(start.x, start.y)]), q = [start];
  while (q.length) { const c = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = c.x + dx, ny = c.y + dy, k = key(nx, ny); if (nx === x && ny === y) continue; if (G.raft.has(k) && !seen.has(k)) { seen.add(k); q.push(G.raft.get(k)); } } }
  return seen.size === G.raft.size - 1;
}
export function salvage(x, y) {
  const c = cellAt(x, y); if (!c) return false;
  if (c.obj) { const it = KIND_ITEM[c.obj.k]; if (it && addItem(it, 1, true) === 0) { if (c.obj.d && c.obj.d.inv) c.obj.d.inv.forEach(s => s && addItem(s.id, s.n, true)); c.obj = null; sfx('build'); save(1); return true; } note('invFull', 0, 'warn'); return false; }
  if (G.raft.size <= 4) return false; if (!connectedWithout(x, y)) { note('invalid', 0, 'warn'); return false; }
  addItem(c.kind === 2 ? 'b_floor2' : 'b_floor', 1, true); G.raft.delete(key(x, y)); bounds(); sfx('build'); save(1); return true;
}
export function damageCell(c, n) {
  const k = c.obj && c.obj.k === 'defnet' ? .3 : 1; c.hp -= n * k * (c.kind === 2 ? .6 : 1);
  if (c.hp <= 0) { if (G.raft.size > 1) { G.raft.delete(key(c.x, c.y)); bounds(); note('tileLost', 0, 'bad'); spawnParts(c.x, c.y, 0, 14, '#c98a4a', 1); } else c.hp = 1; }
}

/* ---------- particles ---------- */
export function spawnParts(x, y, z, n, col, up) {
  const cap = G.quality === 0 ? 40 : G.quality === 1 ? 80 : 140; for (let i = 0; i < n && G.parts.length < cap; i++) G.parts.push({ x, y, z: z || 0, vx: (Math.random() - .5) * 1.4, vy: (Math.random() - .5) * 1.4, vz: 30 + Math.random() * 60 * (up || 1), life: .6 + Math.random() * .5, col, s: 2 + Math.random() * 2 });
}
function updateParticles(dt) { for (let i = G.parts.length - 1; i >= 0; i--) { const q = G.parts[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 160 * dt; if (q.life <= 0 || q.z < -4) G.parts.splice(i, 1); } for (let i = G.pops.length - 1; i >= 0; i--) { G.pops[i].t += dt; if (G.pops[i].t > 1.4) G.pops.splice(i, 1); } }

/* ---------- ocean: flow, floats, hook ---------- */
export function flowVec() { const a = G.flowAng * Math.PI / 4, sx = Math.cos(a), sy = Math.sin(a); let x = sx / 100 + sy / 58, y = sy / 58 - sx / 100; const l = Math.hypot(x, y); return [x / l, y / l]; }
function countObj(k) { let n = 0; G.raft.forEach(c => { if (c.obj && c.obj.k === k) n++; }); return n; }
function motorRun() { let m = 0; G.raft.forEach(c => { if (c.obj && (c.obj.k === 'motor' || c.obj.k === 'engine') && c.obj.d.on && c.obj.d.fuel > 0) m = Math.max(m, c.obj.k === 'engine' ? 1.6 : 1); }); return m; }
export function calcPower() { let p = 0; const dn = 1 - G.night; G.raft.forEach(c => { if (!c.obj) return; if (c.obj.k === 'solar') p += dn * (1 - G.weather.cloud * .55); else if (c.obj.k === 'wind') p += .7 + G.weather.wind * .6; }); G.power = p; return p; }
function updateFlow(dt) {
  const m = motorRun(), sails = Math.min(3, countObj('sail'));
  G.speed = G.anchored ? BAL.flowAnchor : BAL.flowBase + sails * BAL.flowSail + m * BAL.flowMotor; G.motor = m;
  G.travel += G.speed * dt; calcPower();
}
export function spawnFloat(id, x, y) { G.fl.push({ id, x, y, vx: 0, vy: 0, ph: Math.random() * 6, hooked: 0 }); }
function pickFloat() { let tot = 0; for (const f of FLOAT_TABLE) tot += f[1]; let r = Math.random() * tot; for (const f of FLOAT_TABLE) { r -= f[1]; if (r <= 0) return f[0]; } return 'wood'; }
let spawnT = 0;
function updateFloats(dt) {
  const [dx, dy] = flowVec(), sp = G.speed, maxN = BAL.maxFloat[G.quality]; spawnT -= dt;
  if (spawnT <= 0 && G.fl.length < maxN) { spawnT = BAL.spawnEvery * (.7 + Math.random() * .6); const lat = (Math.random() - .5) * 15, d = 9 + Math.random() * 1.5; G.fl.push({ id: pickFloat(), x: -dx * d - dy * lat, y: -dy * d + dx * lat, vx: 0, vy: 0, ph: Math.random() * 6, hooked: 0 }); }
  const b = G.bd;
  for (let i = G.fl.length - 1; i >= 0; i--) {
    const f = G.fl[i]; f.ph += dt; if (f.hooked) continue;
    f.x += (dx * sp * (.85 + Math.sin(f.ph * .7) * .1) + Math.sin(f.ph * 1.3) * .05) * dt; f.y += (dy * sp * (.85 + Math.sin(f.ph * .7) * .1) + Math.cos(f.ph * 1.1) * .05) * dt;
    // deflect around raft rectangle
    const m = .75; if (f.x > b.minx - m && f.x < b.maxx + m && f.y > b.miny - m && f.y < b.maxy + m) { const c = cellNear(f.x, f.y); if (c || true) { const px = Math.min(f.x - (b.minx - m), b.maxx + m - f.x), py = Math.min(f.y - (b.miny - m), b.maxy + m - f.y); if (px < py) f.x += (f.x < (b.minx + b.maxx) / 2 ? -1 : 1) * (px + .01); else f.y += (f.y < (b.miny + b.maxy) / 2 ? -1 : 1) * (py + .01); } }
    if (dx * f.x + dy * f.y > 15 || Math.abs(f.x) > 24 || Math.abs(f.y) > 24) G.fl.splice(i, 1);
  }
}
export function floatAt(x, y, r) { let best = null, bd = r; for (const f of G.fl) { if (f.hooked) continue; const d = dist(f.x, f.y, x, y); if (d < bd) { bd = d; best = f; } } return best; }
export function hookRange() { return BAL.hookRange[hasTool('hook2') ? 1 : 0]; }
export function castHook(tx, ty, tgt) {
  const h = G.hook; if (h.st !== 'idle' || G.p.dead) return; if (G.fish) return note('notnow', 0, 'warn');
  if (h.cd > 0) return; const p = G.p, R = hookRange(); let d = dist(p.x, p.y, tx, ty);
  if (tgt && dist(p.x, p.y, tgt.x, tgt.y) > R + .6) { note('far', 0, 'warn'); return; }
  if (!tgt && d > R) { tx = p.x + (tx - p.x) / d * R; ty = p.y + (ty - p.y) / d * R; }
  Object.assign(h, { st: 'fly', x: p.x, y: p.y, tx, ty, tgt: tgt || null, item: null, t: 0 }); p.facing = (tx - ty) > (p.x - p.y) ? 1 : -1; p.act = 1; p.actT = .45; sfx('cast'); addStat('cast');
}
function updateHook(dt) {
  const h = G.hook, p = G.p; h.cd = Math.max(0, h.cd - dt); if (h.st === 'idle') return;
  if (h.st === 'fly') {
    h.t += dt; if (h.tgt && !G.fl.includes(h.tgt)) h.tgt = null; if (h.tgt) { h.tx = h.tgt.x; h.ty = h.tgt.y; }
    const d = dist(h.x, h.y, h.tx, h.ty), s = BAL.hookSpeed * dt;
    if (d <= s + .12) { h.x = h.tx; h.y = h.ty; const f = h.tgt || floatAt(h.x, h.y, 1.0); G.parts.length < 90 && spawnParts(h.x, h.y, 0, 5, '#cfeeff', .6); sfx('splash'); if (f && !f.hooked) { f.hooked = 1; h.item = f; } h.st = 'back'; }
    else { h.x += (h.tx - h.x) / d * s; h.y += (h.ty - h.y) / d * s; }
  } else {
    const d = dist(h.x, h.y, p.x, p.y), s = BAL.hookReel * dt * (hasTool('hook2') ? 1.25 : 1);
    if (d <= s + .35) { if (h.item) collectFloat(h.item); h.st = 'idle'; h.item = null; h.cd = BAL.hookCooldown; }
    else { h.x += (p.x - h.x) / d * s; h.y += (p.y - h.y) / d * s; if (h.item) { h.item.x = h.x; h.item.y = h.y; } if (Math.random() < dt * 8) sfx('reel'); }
  }
}
export function collectFloat(f) {
  const i = G.fl.indexOf(f); if (i >= 0) G.fl.splice(i, 1); sfx('pickup'); spawnParts(f.x, f.y, 6, 6, '#fff', .8);
  if (f.id === 'barrel') {
    const n = 2 + (Math.random() * 3 | 0), tab = [['wood', 4], ['plastic', 4], ['scrap', 4], ['rope', 3], ['leaf', 2], ['coconut', 2], ['fuel', 1.2], ['mech', 1], ['circuit', .5], ['seeds', 1.4]]; let tot = 0; tab.forEach(t => tot += t[1]);
    for (let k = 0; k < n; k++) { let r = Math.random() * tot, id = 'wood'; for (const t of tab) { r -= t[1]; if (r <= 0) { id = t[0]; break; } } addItem(id, id === 'mech' || id === 'circuit' || id === 'fuel' ? 1 : 1 + (Math.random() * 2 | 0)); }
    addXp(6); return;
  }
  const n = f.id === 'wood' || f.id === 'plastic' ? 1 + (Math.random() < .3 ? 1 : 0) : 1;
  addItem(f.id, n); if (f.id === 'seaweed' && Math.random() < .25) addItem('seeds', 1); addXp(2);
}

/* ---------- fishing ---------- */
export function fishTier() { return hasTool('rod2') ? 3 : hasTool('rod') ? 1 : hasTool('net') ? 2 : 0; }
export function startFishing() {
  const p = G.p; if (G.fish) { return fishAction(); } if (G.scene !== 'ocean' || p.swim || G.hook.st !== 'idle') return note('notnow', 0, 'warn');
  let ax = p.x, ay = p.y; const b = G.bd, cx = (b.minx + b.maxx) / 2, cy = (b.miny + b.maxy) / 2; let vx = p.x - cx, vy = p.y - cy; const l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l;
  let bx = p.x, by = p.y, g = 0; while (cellNear(bx, by) && g++ < 30) { bx += vx * .5; by += vy * .5; } bx += vx * 1.3; by += vy * 1.3;
  if (dist(bx, by, p.x, p.y) > 7) return note('notnow', 0, 'warn');
  G.fish = { st: 'wait', t: BAL.fishWait[0] + Math.random() * (BAL.fishWait[1] - BAL.fishWait[0]), x: bx, y: by, tier: fishTier() }; p.facing = (bx - by) > (p.x - p.y) ? 1 : -1; p.act = 6; p.actT = 999; sfx('cast');
}
export function fishAction() {
  const f = G.fish; if (!f) return; const p = G.p;
  if (f.st === 'bite') {
    let tab = FISH_TABLE[f.tier], tot = 0; tab.forEach(t => tot += t[1]); let r = Math.random() * tot, id = tab[0][0]; for (const t of tab) { r -= t[1]; if (r <= 0) { id = t[0]; break; } }
    const n = f.tier === 2 ? 1 + (Math.random() * 2 | 0) : 1; const left = addItem(id, n, true); addStat('fish', n); addXp(8 + (f.tier === 3 ? 4 : 0)); sfx('pickup'); G.ui && G.ui.pop(t_('caught', G.ui.iname(id)), id); spawnParts(f.x, f.y, 0, 8, '#cfeeff', .8);
    if (left) note('invFull', 0, 'warn');
  } else { note('escaped', 0, 'warn'); }
  G.fish = null; p.act = 0; p.actT = 0;
}
function updateFishing(dt) {
  const f = G.fish; if (!f) return; const p = G.p; if (p.swim || p.dead || G.scene !== 'ocean') { G.fish = null; p.act = 0; return; }
  f.t -= dt; if (f.st === 'wait' && f.t <= 0) { f.st = 'bite'; f.t = BAL.fishWindow + (f.tier === 3 ? .4 : 0); sfx('bite'); }
  else if (f.st === 'bite' && f.t <= 0) { note('escaped', 0, 'warn'); G.fish = null; p.act = 0; p.actT = 0; }
}

/* ---------- shark ---------- */
function edgeTargets() { const r = []; G.raft.forEach(c => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cellAt(c.x + dx, c.y + dy)) { r.push({ c, x: c.x + dx * .95, y: c.y + dy * .95 }); } }); return r; }
function updateShark(dt) {
  if (G.scene !== 'ocean') return; const s = G.shark, p = G.p;
  if (!s) { G.sharkT -= dt; if (G.sharkT <= 0 && !p.dead) { const a = Math.random() * TAU; G.shark = { x: Math.cos(a) * 11, y: Math.sin(a) * 11, ang: 0, st: 'swim', t: 6 + Math.random() * 4, hp: BAL.sharkHp, bites: 0, hurt: 0, life: 0, a, tg: null, bt: 0 }; note('sharkWarn', 0, 'bad'); sfx('shark'); } return; }
  s.life += dt; const move = (tx, ty, sp) => { const d = dist(s.x, s.y, tx, ty); if (d > .05) { const ta = Math.atan2(ty - s.y, tx - s.x); let da = ta - s.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; s.ang += clamp(da, -3 * dt, 3 * dt); s.x += Math.cos(s.ang) * Math.min(sp * dt, d); s.y += Math.sin(s.ang) * Math.min(sp * dt, d); } return d; };
  const ps = p.swim && !p.dead;
  if (s.st === 'swim') { s.a += dt * .45; move(Math.cos(s.a) * 7.5, Math.sin(s.a) * 7.5, 2.2); s.t -= dt; if (s.t <= 0) s.st = 'search'; }
  else if (s.st === 'search') { if (ps) s.tg = { p: 1 }; else { const e = edgeTargets(); if (!e.length) { s.st = 'retreat'; s.t = 3; return; } const prefer = e.filter(q => !(q.c.obj && q.c.obj.k === 'defnet')); const arr = prefer.length && Math.random() < .8 ? prefer : e; s.tg = arr[(Math.random() * arr.length) | 0]; } s.st = 'approach'; s.t = 14; }
  else if (s.st === 'approach') { s.t -= dt; if (s.tg && s.tg.p) { if (!ps) { s.st = 'return'; return; } s.tg.x = p.x; s.tg.y = p.y; } const d = move(s.tg.x, s.tg.y, 3.4); if (d < .8) { s.st = 'attack'; s.bt = .6; } if (s.t <= 0) s.st = 'return'; }
  else if (s.st === 'attack') {
    s.bt -= dt; if (s.bt <= 0) {
      s.bt = 1.4; s.bites++; sfx('shark');
      if (s.tg.p) { if (ps && dist(s.x, s.y, p.x, p.y) < 1.5) hurt(BAL.sharkPlayerBite); } else if (s.tg.c && G.raft.has(key(s.tg.c.x, s.tg.c.y))) { damageCell(s.tg.c, BAL.sharkBite); G.shake = .25; spawnParts(s.tg.x, s.tg.y, 4, 6, '#fff', .8); }
      if (s.bites % 3 === 0) { s.st = 'retreat'; s.t = 4; }
    }
  }
  else if (s.st === 'retreat') { s.t -= dt; move(Math.cos(s.a) * 12, Math.sin(s.a) * 12, 4.5); if (s.t <= 0) s.st = s.bites >= 6 || s.life > 80 || s.hp <= 0 ? 'leave' : 'return'; }
  else if (s.st === 'return') { s.a = Math.atan2(s.y, s.x); s.st = 'swim'; s.t = 4 + Math.random() * 3; }
  else if (s.st === 'leave') { move(Math.cos(s.a) * 30, Math.sin(s.a) * 30, 4); if (Math.hypot(s.x, s.y) > 16) { if (s.hurt) { addStat('repel'); addXp(40); note('sharkGone', 0, 'good'); } G.shark = null; G.sharkT = BAL.sharkMin + Math.random() * (BAL.sharkMax - BAL.sharkMin); } }
  if (s.hp <= 0 && s.st !== 'leave' && s.st !== 'retreat') { s.st = 'retreat'; s.t = 2; }
}
export function attackShark() {
  const s = G.shark, p = G.p; if (p.atkCd > 0 || p.dead) return; p.atkCd = .55; p.act = 7; p.actT = .35; sfx('hit');
  if (!s || dist(s.x, s.y, p.x, p.y) > 2.8) return; const dmg = hasTool('spear2') ? 2.5 : hasTool('spear') ? 1.2 : .35;
  s.hp -= dmg; s.hurt = 1; spawnParts(s.x, s.y, 6, 8, '#ff9a9a', .8); G.pops.push({ x: s.x, y: s.y, t: 0, txt: t_('hit') });
  if (s.st === 'attack' || s.st === 'approach') { s.st = 'retreat'; s.t = 3; } if (s.hp <= 0) { s.st = 'retreat'; s.t = 2; }
}

/* ---------- stations ---------- */
function updateStations(dt) {
  G.raft.forEach(c => {
    const o = c.obj; if (!o) return; const d = o.d, k = o.k; o.work = 0;
    if (k === 'purifier' || k === 'purifier2') { if (d.dirty > 0 && d.clean < BAL.purifyCap) { o.work = 1; d.p += dt; if (d.p >= (k === 'purifier' ? BAL.purifyTime : BAL.purify2Time)) { d.p = 0; d.dirty--; d.clean++; } } }
    else if (k === 'purifier3') { if (G.power >= .5 && d.clean < 10) { o.work = 1; d.p += dt; if (d.p >= BAL.purify2Time) { d.p = 0; d.clean++; } } if (d.clean > 0) G.raft.forEach(b => { if (b.obj && b.obj.d.inv && d.clean > 0) { const left = putInBox(b.obj.d.inv, 'wclean', d.clean); d.clean = left; } }); o.pw = G.power >= .5; }
    else if (k === 'grill' || k === 'grill2') { const big = k === 'grill2'; if (d.q.length) { o.work = 1; const j = d.q[0]; j.t += dt; if (j.t >= (big ? BAL.grill2Time : BAL.grillTime)) { d.q.shift(); const out = COOK_MAP[j.id]; d.out[out] = (d.out[out] || 0) + 1; addXp(3); } } }
    else if (k === 'rain') d.w = Math.min(BAL.rainCap, d.w + BAL.rainCollect[G.weather.type] * dt * (.4 + G.weather.rain));
    else if (k === 'planter') { if (d.s) d.t += dt * (G.weather.rain > .4 ? 1.5 : 1); }
    else if (k === 'motor' || k === 'engine') { if (d.on && d.fuel > 0) { o.work = 1; d.fuel = Math.max(0, d.fuel - BAL.motorBurn * (k === 'engine' ? .6 : 1) * dt); if (d.fuel <= 0) d.on = 0; } }
    else if (k === 'radio') o.on = d.on && G.power >= .5;
    else if (k === 'wind') o.spin = .8 + G.weather.wind * 2;
  });
}
export function putInBox(inv, id, n) { const m = stackOf(id); for (const s of inv) if (s && s.id === id && s.n < m && n > 0) { const a = Math.min(m - s.n, n); s.n += a; n -= a; } for (let i = 0; i < inv.length && n > 0; i++) if (!inv[i]) { const a = Math.min(m, n); inv[i] = { id, n: a }; n -= a; } return n; }
export function nearestObj(maxd) { let b = null, bd = maxd || 1.55; for (const c of G.raft.values()) if (c.obj) { const d = dist(c.x, c.y, G.p.x, G.p.y); if (d < bd) { bd = d; b = c; } } return b; }
export function atEdge() { const p = G.p; if (p.swim) return false; const x = Math.round(p.x), y = Math.round(p.y); return !(cellAt(x + 1, y) && cellAt(x - 1, y) && cellAt(x, y + 1) && cellAt(x, y - 1)); }
export function interact() {
  const p = G.p; if (p.dead) return;
  if (G.fish) return fishAction();
  if (G.scene === 'island') return islandAct();
  if (p.swim) return note('nothing', 0, 'warn');
  const c = nearestObj(); if (c) { const o = c.obj, k = o.k;
    if (k === 'rain') { const n = Math.floor(o.d.w); if (n < 1) return note('nothing', 0, 'warn'); const left = addItem('wclean', n); o.d.w -= n - left; return; }
    if (k === 'planter') { const d = o.d; if (!d.s) { if (!removeItem('seeds', 1)) return note('needSeeds', 0, 'warn'); d.s = 1; d.t = 0; sfx('pickup'); return; } if (d.t >= BAL.plantTime) { d.s = 0; d.t = 0; addItem('veg', 2); if (Math.random() < .6) addItem('seeds', 1); addXp(10); p.act = 1; p.actT = .6; return; } return note('growing', 0, 'warn'); }
    if (k === 'bed') return sleep();
    if (k === 'anchor') { G.anchored = G.anchored ? 0 : 1; note(G.anchored ? 'anchorOn' : 'anchorOff', 0, 'good'); sfx('build'); return; }
    if (k === 'table') { G.ui && G.ui.open('craft'); return; } if (k === 'nav') { G.ui && G.ui.open('map'); return; }
    if (['purifier', 'purifier2', 'purifier3', 'grill', 'grill2', 'box', 'box2', 'helm', 'motor', 'engine', 'radio'].includes(k)) { G.ui && G.ui.station(c); return; }
  }
  if (atEdge() && hasTool('cup')) { return scoop(); }
  const d = nearestDamaged(); if (d && (hasTool('hammer') || hasTool('bhammer')) && countItem('wood') > 0) { removeItem('wood', 1); d.hp = Math.min(maxHp(d), d.hp + (hasTool('bhammer') ? 40 : 25)); p.act = 5; p.actT = .6; sfx('build'); addStat('repair'); addXp(3); return; }
  note('nothing', 0, 'warn');
}
function scoop() { const left = addItem('wdirty', 1); G.p.act = 4; G.p.actT = .6; sfx('splash'); if (!left) addXp(1); }
function sleep() { if (G.night < .55) return note('sleepNot', 0, 'warn'); const t = G.time % 24; const add = t >= 12 ? 24 - t + 6.5 : 6.5 - t; G.time += add; if (G.time >= 24) { G.time -= 24; G.dayNo++; }
  G.p.hp = Math.min(100, G.p.hp + 30); G.p.hunger = Math.max(8, G.p.hunger - 14); G.p.thirst = Math.max(8, G.p.thirst - 14); G.sleepFx = 1.6; addStat('sleep'); addXp(10); note('sleepOk', 0, 'good'); save(1); }

/* ---------- player movement ---------- */
function blockedCell(x, y) { const c = cellNear(x, y); return !!(c && c.obj && c.obj.k !== 'torch' && c.obj.k !== 'defnet'); }
function updatePlayerOcean(dt) {
  const p = G.p; if (p.dead) return; const ix = G.input.x, iy = G.input.y, mag = Math.min(1, Math.hypot(ix, iy));
  const cellUnder = cellNear(p.x, p.y); p.swim = cellUnder ? 0 : 1;
  if (G.fish && mag > .25) { G.fish = null; p.act = 0; p.actT = 0; }
  if (mag > .05) {
    // screen-space input -> world
    const sx = ix, sy = iy; let wx = sx / 100 + sy / 58, wy = sy / 58 - sx / 100; const l = Math.hypot(wx, wy); wx /= l; wy /= l;
    const sp = (p.swim ? BAL.swim : p.run ? BAL.run : BAL.walk) * (mag < .5 ? .6 : 1) * (p.stam <= 0 && !p.swim ? .7 : 1);
    const nx = p.x + wx * sp * dt, ny = p.y + wy * sp * dt;
    if (!blockedCell(nx, p.y)) { if (Math.hypot(nx, p.y) < 15) p.x = nx; } if (!blockedCell(p.x, ny)) { if (Math.hypot(p.x, ny) < 15) p.y = ny; }
    p.facing = sx >= 0 ? 1 : -1; G.walked += sp * dt;
    if (p.act === 6 || p.act === 0) { p.act = p.act === 6 ? 0 : p.act; }
  }
  if (p.swim) { // pick up items while swimming; slow drift
    const f = floatAt(p.x, p.y, .8); if (f && f.id !== 'barrel') collectFloat(f); else if (f) collectFloat(f);
    if (p.stam <= 0) { const b = G.bd, cx = (b.minx + b.maxx) / 2, cy = (b.miny + b.maxy) / 2, d = dist(p.x, p.y, cx, cy) || 1; p.x += (cx - p.x) / d * .8 * dt; p.y += (cy - p.y) / d * .8 * dt; }
  }
}
export function pickAnyTile() { return [...G.raft.values()][0]; }

/* ---------- islands ---------- */
export function islandType(n) { if (n < ISLAND_ORDER.length) return ISLAND_ORDER[n]; const r = hash(G.seed, n, 9), keys = ['tropS', 'tropL', 'rock', 'forest', 'rare', 'abandoned', 'mystery']; return keys[(r * 7) | 0]; }
export function genIsland(n) {
  const type = islandType(n), def = ISLAND_DEF[type], N = def.n, r = rng(hash(G.seed, n, 77) * 4294967295 | 0), c = (N - 1) / 2, R = N * .43, sd = (hash(G.seed, n, 5) * 1000) | 0;
  const tiles = new Uint8Array(N * N); let cnt = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = Math.hypot(i - c, j - c) / R, v = d + (vnoise(i * .5, j * .5, sd) - .5) * .55; let k = 0;
    if (v < .98) k = 1; if (v < .8) k = 2; if (v < .7) k = (vnoise(i * .8 + 5, j * .8, sd) > .5 ? 2 : 3); if (v < .56 && type === 'rock') k = 4; if (v < .7 && type === 'rock' && vnoise(i, j, sd + 9) > .45) k = 4;
    if (k === 2 && v > .72) k = 1 + (v > .76 ? 0 : 1); tiles[j * N + i] = k; if (k >= 1) cnt++;
  }
  // sand ring: land tiles adjacent to shallow/water become sand
  const ground = (i, j) => i < 0 || j < 0 || i >= N || j >= N ? 0 : tiles[j * N + i];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = tiles[j * N + i]; if (k >= 2 && (ground(i + 1, j) < 2 || ground(i - 1, j) < 2 || ground(i, j + 1) < 2 || ground(i, j - 1) < 2)) tiles[j * N + i] = 5; }
  // 1 shallow-walk; 2,3 grass; 4 rock ground; 5 sand ; kind 1 here means shallow
  let dock = null, bs = -1; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (tiles[j * N + i] === 5 && i + j > bs) { bs = i + j; dock = { i, j }; }
  if (!dock) dock = { i: c | 0, j: c | 0 };
  const land = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = tiles[j * N + i]; if (k >= 2) land.push({ i, j, k }); }
  const objs = []; let id = 0; const far = (x, y, m) => objs.every(o => Math.hypot(o.x - x, o.y - y) > m) && Math.hypot(x - dock.i, y - dock.j) > 2.2;
  const put = (k, count, filter, extra, md) => { let tries = 0, n = 0; while (n < count && tries++ < 300) { const t = land[(r() * land.length) | 0]; if (filter && !filter(t)) continue; const x = t.i + (r() - .5) * .5, y = t.j + (r() - .5) * .5; if (!far(x, y, md || 1.15)) continue; objs.push(Object.assign({ id: id++, k, x, y, hp: 3, mx: 3 }, extra && extra(n))); n++; } };
  const inland = t => t.k !== 5, coast = t => t.k === 5;
  let ci = 0; put('chest', def.chest, inland, () => ({ hp: 1, mx: 1, open: 0, radio: type === 'abandoned' && ci++ === 0 }), 1.6);
  const treeK = type === 'forest' ? 'pine' : 'palm';
  put(treeK, def.tree, inland, () => ({ hp: 3, mx: 3, nuts: type !== 'forest' && r() < .6 }), 1.3);
  put('rock', def.rock, t => t.k !== 5, () => ({ hp: 4, mx: 4 })); put('ore', def.ore, inland, () => ({ hp: 5, mx: 5 }));
  put('bush', def.bush, inland, () => ({ hp: 1, mx: 1, fruit: r() < .7 })); put('clay', def.clay, inland, () => ({ hp: 2, mx: 2 })); put('sand', def.sand, coast, () => ({ hp: 1, mx: 1 }), .9);
  put('wreck', def.wreck, inland, () => ({ hp: 5, mx: 5, glow: type === 'rare' || type === 'mystery' }), 2);
  if (def.hut) put('hut', def.hut, t => t.k !== 5 && Math.hypot(t.i - c, t.j - c) < N * .28, () => ({ hp: 99, mx: 99, solid: 1.1 }), 3);
  if (def.mono) { objs.push({ id: id++, k: 'mono', x: c, y: c - .5, hp: 99, mx: 99, on: 0, solid: .8 }); }
  put('crab', def.crab, coast, () => ({ hp: 2, mx: 2, wx: 0 }), .9); put('bird', def.bird || 0, inland, () => ({ hp: 2, mx: 2 }), 1.2);
  return { n, type, N, tiles, objs, dock, c, def };
}
export function spawnIsland() {
  const [dx, dy] = flowVec(), n = G.nextIsl++, lat = (hash(G.seed, n, 3) - .5) * 5, d = BAL.islandStartDist + 4;
  const x = -dx * d - dy * lat, y = -dy * d + dx * lat, type = islandType(n), N = ISLAND_DEF[type].n;
  G.islands.push({ n, type, N, x, y, rad: N * .21 });
  G.nextIslAt = G.travel + BAL.islandEvery * (.9 + hash(G.seed, n, 4) * .4);
}
function updateIslands(dt) {
  if (G.travel >= G.nextIslAt) spawnIsland();
  const [dx, dy] = flowVec(), sp = G.speed; G.islandNear = null;
  for (let i = G.islands.length - 1; i >= 0; i--) { const s = G.islands[i]; s.x += dx * sp * dt; s.y += dy * sp * dt; const d = Math.hypot(s.x - 0, s.y - 0); if (d < s.rad + 2.7 && !G.islandNear) G.islandNear = s; if (dx * s.x + dy * s.y > 28) G.islands.splice(i, 1); }
}
export function enterIsland(s, restore) {
  const isl = genIsland(s.n); const st = G.isl[s.n] || (G.isl[s.n] = { taken: {}, v: 0 });
  isl.objs = isl.objs.filter(o => !st.taken[o.id] || o.k === 'chest' || o.k === 'mono'); isl.objs.forEach(o => { if (st.taken[o.id]) { if (o.k === 'chest') o.open = 1; if (o.k === 'mono') o.on = 1; } });
  G.cur = isl; G.scene = 'island'; G.hook.st = 'idle'; G.fish = null; G.shark = null;
  const p = G.p; if (restore) { p.x = restore.px; p.y = restore.py; } else { p.x = isl.dock.i - .6; p.y = isl.dock.j - .6; }
  p.swim = 0; G.islVisit = s;
  if (!st.v) { st.v = 1; addStat('island'); addXp(40); if (isl.type === 'mystery') addStat('mystery'); }
  save(1);
}
export function leaveIsland() { if (G.scene !== 'island') return; const s = G.islVisit; G.scene = 'ocean'; G.cur = null; G.p.x = 0; G.p.y = 0; G.p.swim = 0; G.p.act = 0; if (s) { const [dx, dy] = flowVec(); s.x = -dx * (s.rad + 3.8) + 0; s.y = -dy * (s.rad + 3.8); } save(1); }
const walkIsland = (x, y) => { const c = G.cur; const i = Math.round(x), j = Math.round(y); if (i < 0 || j < 0 || i >= c.N || j >= c.N) return false; const k = c.tiles[j * c.N + i]; return k >= 1; };
export function updateIsland(dt) {
  const p = G.p, c = G.cur; if (!c) return; if (p.dead) return; const ix = G.input.x, iy = G.input.y, mag = Math.min(1, Math.hypot(ix, iy));
  if (mag > .05) {
    let wx = ix / 100 + iy / 58, wy = iy / 58 - ix / 100; const l = Math.hypot(wx, wy); wx /= l; wy /= l;
    const k = c.tiles[Math.round(p.y) * c.N + Math.round(p.x)], sp = (p.run ? BAL.islandRun : BAL.islandWalk) * (k === 1 ? .6 : 1) * (mag < .5 ? .6 : 1);
    const tryMove = (nx, ny) => { if (!walkIsland(nx, ny)) return false; for (const o of c.objs) { if (o.dead || o.k === 'crab' || o.k === 'bird' || o.k === 'chest' && false) continue; const r = o.k === 'palm' || o.k === 'pine' ? .28 : o.k === 'rock' || o.k === 'ore' ? .42 : o.solid || (o.k === 'wreck' ? .5 : o.k === 'chest' ? .35 : 0); if (r && Math.hypot(nx - o.x, ny - o.y) < r) return false; } return true; };
    const nx = p.x + wx * sp * dt, ny = p.y + wy * sp * dt; if (tryMove(nx, p.y)) p.x = nx; if (tryMove(p.x, ny)) p.y = ny; p.facing = ix >= 0 ? 1 : -1; G.walked += sp * dt;
  }
  for (const o of c.objs) if (o.k === 'crab' && !o.dead) { o.wx = (o.wx || 0) + dt; o.x += Math.sin(o.wx * .8 + o.id) * .35 * dt; if (!walkIsland(o.x, o.y)) o.x -= Math.sin(o.wx * .8 + o.id) * .35 * dt; }
}
export function islandNearestObj(maxd) { const c = G.cur, p = G.p; let b = null, bd = maxd || 1.5; for (const o of c.objs) { if (o.dead || o.k === 'stump') continue; const d = dist(o.x, o.y, p.x, p.y) - (o.k === 'hut' ? .8 : 0); if (d < bd) { bd = d; b = o; } } return b; }
export function nearDock() { const c = G.cur; return dist(G.p.x, G.p.y, c.dock.i, c.dock.j) < 2.3; }
function drop(list) { for (const [id, a, b, ch] of list) { if (ch == null || Math.random() < ch) { const n = a + (Math.random() * (b - a + 1) | 0); if (n > 0) addItem(id, n); } } }
export function islandAct(target) {
  const p = G.p, c = G.cur; if (p.hitCd > 0) return; const o = target || islandNearestObj(1.6);
  if (!o) { if (nearDock()) return leaveIsland(); return note('nothing', 0, 'warn'); }
  const type = c.type, st = G.isl[c.n]; p.facing = (o.x - o.y) > (p.x - p.y) ? 1 : -1; p.hitCd = .42; p.act = 8; p.actT = .38;
  const axe = hasTool('axe'), pw = k => k === 'tree' ? (axe ? 3 : hasTool('hammer') ? 1.5 : 1) : (axe ? 2 : hasTool('hammer') ? 1 : .5);
  const finish = () => { o.dead = 1; st.taken[o.id] = 1; };
  if (o.k === 'palm' || o.k === 'pine') { o.hp -= pw('tree'); sfx('chop'); spawnParts(o.x, o.y, 30, 5, '#8a5a2a', 1); if (o.hp <= 0) { drop([['wood', 2, 3 + (axe ? 1 : 0)], ['leaf', o.k === 'palm' ? 1 : 0, 2], ['coconut', 0, o.nuts ? 2 : 0], ['seeds', 1, 1, .25]]); addStat('chop'); addXp(4); finish(); G.cur.objs.push({ id: o.id + 1000, k: 'stump', x: o.x, y: o.y, hp: 1, mx: 1, dead: 0 }); } }
  else if (o.k === 'rock' || o.k === 'ore' || o.k === 'wreck') { o.hp -= pw('rock'); sfx('hit'); spawnParts(o.x, o.y, 18, 5, '#bbb', 1); if (o.hp <= 0) { if (o.k === 'rock') drop([['stone', 2, 3], ['scrap', 1, 1, .15], ['clay', 1, 1, .1]]); else if (o.k === 'ore') drop([['scrap', 2, 3], ['stone', 1, 2], ['mech', 1, 1, .3]]); else drop([['scrap', 3, 5], ['mech', 1, 2, .8], ['circuit', 1, 1, .4], ['fuel', 1, 1, .3]]); addStat('mine'); addXp(5); finish(); } }
  else if (o.k === 'bush') { sfx('pickup'); if (o.fruit) { o.fruit = 0; drop([['fruit', 1, 2], ['seeds', 1, 1, .35]]); addXp(2); st.taken[o.id] = 1; } else note('nothing', 0, 'warn'); }
  else if (o.k === 'clay' || o.k === 'sand') { o.hp -= 1; sfx('pickup'); if (o.hp <= 0) { drop([[o.k, 3, 4]]); addXp(2); finish(); } }
  else if (o.k === 'chest') { if (o.open) return note('nothing', 0, 'warn'); o.open = 1; st.taken[o.id] = 1; sfx('level'); addStat('chest'); addXp(30); const rare = type === 'rare' || type === 'abandoned' || type === 'mystery';
    if (o.radio) drop([['circuit', 3, 3], ['mech', 1, 2], ['scrap', 3, 5], ['rope', 2, 3]]);
    drop([['wood', 2, 4], ['plastic', 2, 4], ['rope', 1, 3], ['scrap', 2, 4], ['mech', 1, 1, rare ? .6 : .25], ['circuit', 1, 1, rare ? .5 : .12], ['fuel', 1, 2, .4], ['medkit', 1, 1, .3], ['seeds', 1, 2, .4]]); spawnParts(o.x, o.y, 12, 16, '#ffe27a', 1.4); }
  else if (o.k === 'crab' || o.k === 'bird') { const dmg = hasTool('spear2') ? 2.5 : hasTool('spear') ? 2 : 1; o.hp -= dmg; sfx('hit'); spawnParts(o.x, o.y, 8, 5, '#ff9a9a', 1); if (o.hp <= 0) { if (o.k === 'crab') drop([['meat', 1, 1], ['shell', 1, 2, .6]]); else drop([['feather', 1, 3], ['meat', 1, 1]]); addXp(5); finish(); } }
  else if (o.k === 'mono') { if (!o.on) { o.on = 1; st.taken[o.id] = 1; sfx('level'); addStat('mono'); addXp(120); G.ui && G.ui.story && G.ui.story('ending'); } }
  else if (o.k === 'hut') { if (nearDock()) leaveIsland(); }
}

/* ---------- main tick ---------- */
let secT = 0;
export function update(dt) {
  if (G.paused || !G.started) return; dt = Math.min(dt, .06);
  G.clock += dt; updateTime(dt); updateWeather(dt);
  if (G.scene === 'ocean') { updatePlayerOcean(dt); updateFlow(dt); updateFloats(dt); updateHook(dt); updateFishing(dt); updateShark(dt); updateIslands(dt); hazards(dt); } else updateIsland(dt);
  updateStations(dt); updateSurvival(dt); updateParticles(dt); updateCraft(dt); if (G.sleepFx > 0) G.sleepFx -= dt; if (G.shake > 0) G.shake -= dt;
  secT += dt; if (secT >= 1) { secT = 0; G.ui && G.ui.second(); checkMission(); }
  G.lastSave += dt; if (G.lastSave > BAL.autosave) save(1);
}
function hazards(dt) { if (G.weather.type < 4) return; G.hazT -= dt; if (G.hazT <= 0) { G.hazT = 16 + Math.random() * 10; const e = edgeTargets(); if (e.length) { const t = e[(Math.random() * e.length) | 0]; damageCell(t.c, 14); G.shake = .5; spawnParts(t.x, t.y, 6, 10, '#fff', 1); sfx('splash'); } } }

/* ---------- save / load ---------- */
const SK = n => 'ld.save.' + n;
export function loadSettings() { try { const s = JSON.parse(localStorage.getItem('ld.settings')); if (s && typeof s === 'object') Object.assign(settings, s); } catch (e) { } }
export function saveSettings() { try { localStorage.setItem('ld.settings', JSON.stringify(settings)); } catch (e) { } }
export function serialize() {
  const raft = []; G.raft.forEach(c => raft.push([c.x, c.y, c.kind, Math.round(c.hp), c.obj ? { k: c.obj.k, hp: c.obj.hp, rot: c.obj.rot, d: c.obj.d } : null]));
  return { v: 1, t: Date.now(), seed: G.seed, time: G.time, dayNo: G.dayNo, play: G.play, weather: { type: G.weather.type, timer: G.weather.timer }, p: { x: G.p.x, y: G.p.y, hp: G.p.hp, hunger: G.p.hunger, thirst: G.p.thirst, stam: G.p.stam, xp: G.p.xp, lvl: G.p.lvl },
    inv: G.inv, quick: G.quick, qsel: G.qsel, raft, stats: G.stats, mi: G.mi, mbase: G.mbase, isl: G.isl, nextIsl: G.nextIsl, travel: G.travel, nextIslAt: G.nextIslAt, tut: G.tut, tutOff: G.tutOff, flowAng: G.flowAng, anchored: G.anchored, sharkT: G.sharkT, walked: G.walked,
    scene: G.scene === 'island' ? { n: G.islVisit.n, px: G.p.x, py: G.p.y } : null };
}
export function save(quiet) {
  if (!G.started || G.slot == null || G.p.dead) return false; G.lastSave = 0;
  try { const k = SK(G.slot), old = localStorage.getItem(k); const js = JSON.stringify(serialize()); if (old) localStorage.setItem(k + '.bak', old); localStorage.setItem(k, js); settings.lastSave = G.slot; saveSettings(); if (!quiet) note('gameSaved', 0, 'good'); return true; } catch (e) { return false; }
}
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
export function validate(s) {
  if (!s || typeof s !== 'object' || s.v !== 1 || !s.p || !Array.isArray(s.inv) || !Array.isArray(s.raft) || !s.raft.length || !Array.isArray(s.quick)) return false;
  if (!isFinite(s.seed) || !isFinite(s.time)) return false; for (const r of s.raft) { if (!Array.isArray(r) || r.length < 5 || !isFinite(r[0]) || !isFinite(r[1])) return false; if (r[4] && !STRUCT[KIND_ITEM[r[4].k]]) return false; } return true;
}
export function readSlot(n) {
  const raw = localStorage.getItem(SK(n)); if (!raw) return { data: null }; let s = null; try { s = JSON.parse(raw); } catch (e) { }
  if (validate(s)) return { data: s }; const bk = localStorage.getItem(SK(n) + '.bak'); try { s = JSON.parse(bk); if (validate(s)) return { data: s, recovered: 1 }; } catch (e) { } return { data: null, bad: 1 };
}
export function slotInfo(n) { const r = readSlot(n); if (!r.data) return r.bad ? { bad: 1 } : null; const d = r.data; return { lvl: num(d.p.lvl, 1), day: num(d.dayNo, 1), t: d.t, mi: d.mi, recovered: r.recovered }; }
export function deleteSlot(n) { localStorage.removeItem(SK(n)); localStorage.removeItem(SK(n) + '.bak'); }
export function applySave(s, slot) {
  resetState(s.seed); G.slot = slot; const p = G.p;
  G.time = num(s.time, 7) % 24; G.dayNo = Math.max(1, num(s.dayNo, 1) | 0); G.play = num(s.play, 0); if (s.weather) { G.weather.type = clamp(num(s.weather.type, 0) | 0, 0, 4); G.weather.timer = num(s.weather.timer, 120); }
  p.x = num(s.p.x, 0); p.y = num(s.p.y, 0); p.hp = clamp(num(s.p.hp, 100), 1, 100); p.hunger = clamp(num(s.p.hunger, 80), 0, 100); p.thirst = clamp(num(s.p.thirst, 80), 0, 100); p.stam = clamp(num(s.p.stam, 100), 0, 100); p.xp = num(s.p.xp, 0); p.lvl = clamp(num(s.p.lvl, 1) | 0, 1, BAL.maxLevel);
  G.inv = new Array(36).fill(null); s.inv.slice(0, 36).forEach((it, i) => { if (it && ITEMS[it.id] && it.n > 0) G.inv[i] = { id: it.id, n: Math.min(stackOf(it.id), it.n | 0) }; });
  G.quick = s.quick.slice(0, 6).map(q => q && ITEMS[q] ? q : null); while (G.quick.length < 6) G.quick.push(null); G.qsel = clamp(num(s.qsel, 0) | 0, 0, 5);
  G.raft = new Map(); s.raft.forEach(r => { const c = setRaft(r[0] | 0, r[1] | 0, r[2] === 2 ? 2 : 1, num(r[3], 100)); if (r[4]) { c.obj = { k: r[4].k, hp: num(r[4].hp, 70), rot: r[4].rot | 0, d: r[4].d || {} }; } }); bounds();
  G.stats = s.stats || {}; G.mi = clamp(num(s.mi, 0) | 0, 0, MD.length); G.mbase = num(s.mbase, 0); G.isl = s.isl || {}; G.nextIsl = num(s.nextIsl, 0) | 0; G.travel = num(s.travel, 0); G.nextIslAt = num(s.nextIslAt, 42); G.tut = num(s.tut, 0) | 0; G.tutOff = s.tutOff ? 1 : 0;
  G.flowAng = num(s.flowAng, 4) | 0; G.anchored = s.anchored ? 1 : 0; G.sharkT = num(s.sharkT, 200); G.walked = num(s.walked, 0);
  G.started = true; G.paused = false; if (!cellNear(p.x, p.y) && !s.scene) { p.x = 0; p.y = 0; }
  if (s.scene && isFinite(s.scene.n)) { const ty = islandType(s.scene.n), N = ISLAND_DEF[ty].n; enterIsland({ n: s.scene.n, type: ty, N, x: 0, y: 0, rad: N * .21 }, { px: s.scene.px, py: s.scene.py }); }
  G.ui && G.ui.invChanged();
}
export function startNew(slot) { resetState(); G.slot = slot; G.started = true; G.paused = false; save(1); }
