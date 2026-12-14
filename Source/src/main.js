import { G, settings, loadSettings, saveSettings, update, castHook, floatAt, interact, cellNear, islandNearestObj, islandAct, attackShark, startFishing, fishAction, dist, save, resetState } from './game.js';
import { initRender, draw, resize, screenToWorld } from './render.js';
import { initUI, showMenu, hudTick, backPressed, pauseApp, setGhost, startBuild, closePanel, UI, fit, showHud } from './ui.js';
import * as GM from './game.js';
import { RECIPES } from './data.js';
import { MD } from './i18n.js';
import { initAudio, setVolumes, suspendAudio } from './audio.js';

const cv = document.getElementById('cv'); let last = 0, hidden = false, joy = null, taps = {};
function boot() {
  loadSettings(); G.quality = settings.gfx; resetState(1); G.started = false; G.paused = true;
  initRender(cv); initUI(); setVolumes(settings); showMenu(); bindInput(); requestAnimationFrame(loop);
  const ld = document.getElementById('loading'); if (ld) ld.remove(); if (window.__bootDone) window.__bootDone();
}
function loop(ts) {
  const dt = Math.min(.1, (ts - last) / 1000 || .016); last = ts; if (!hidden) { update(dt); draw(ts / 1000); hudTick(dt); } requestAnimationFrame(loop);
}
function bindInput() {
  const mapKeys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }; const down = {};
  const kb = () => { let x = 0, y = 0; for (const k in down) if (down[k] && mapKeys[k]) { x += mapKeys[k][0]; y += mapKeys[k][1]; } if (!joy) { G.input.x = x; G.input.y = y; G.input.run = down.Shift ? 1 : 0; } };
  window.addEventListener('keydown', e => { down[e.key] = 1; kb(); if (e.key === ' ' || e.key === 'e') { initAudio(); interact(); e.preventDefault(); } if (e.key === 'f') startFishing(); if (e.key === 'h') G.hookMode = G.hookMode ? 0 : 1; if (e.key === 'q') attackShark(); if (e.key === 'Escape') backPressed(); });
  window.addEventListener('keyup', e => { down[e.key] = 0; kb(); });
  const R = 46;
  cv.addEventListener('pointerdown', e => {
    initAudio(); if (!G.started || G.paused) return; const pid = e.pointerId; cv.setPointerCapture && cv.setPointerCapture(pid);
    const inJoy = e.clientX < window.innerWidth * .42 && e.clientY > window.innerHeight * .3 && !joy && !G.build;
    taps[pid] = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, joy: inJoy };
    if (inJoy) { joy = { id: pid, cx: e.clientX, cy: e.clientY, dx: 0, dy: 0 }; G.joy = joy; }
    else if (G.build) buildAt(e.clientX, e.clientY);
  });
  cv.addEventListener('pointermove', e => {
    const tp = taps[e.pointerId]; if (!tp) return; if (Math.hypot(e.clientX - tp.x, e.clientY - tp.y) > 12) tp.moved = 1;
    if (joy && joy.id === e.pointerId) { let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const l = Math.hypot(dx, dy); if (l > R) { dx = dx / l * R; dy = dy / l * R; } joy.dx = dx; joy.dy = dy; G.input.x = dx / R; G.input.y = dy / R; G.input.run = l > R * .95 ? 1 : 0; }
    else if (G.build && tp.moved) buildAt(e.clientX, e.clientY);
  });
  const up = e => {
    const tp = taps[e.pointerId]; delete taps[e.pointerId]; if (!tp) return;
    if (joy && joy.id === e.pointerId) { joy = null; G.joy = null; G.input.x = 0; G.input.y = 0; G.input.run = 0; }
    if (!tp.moved && performance.now() - tp.t < 450) tapAt(e.clientX, e.clientY);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('contextmenu', e => e.preventDefault());
}
function buildAt(px, py) { const [wx, wy] = screenToWorld(px, py); setGhost(Math.round(wx), Math.round(wy)); }
function tapAt(px, py) {
  if (!G.started || G.paused || G.p.dead) return; const [wx, wy] = screenToWorld(px, py);
  if (G.build) return buildAt(px, py);
  if (G.fish) { if (G.fish.st === 'bite') fishAction(); return; }
  if (G.scene === 'island') { let best = null, bd = 1.2; for (const o of G.cur.objs) { if (o.dead || o.k === 'stump') continue; const d = dist(o.x, o.y, wx, wy) - (o.k === 'palm' || o.k === 'pine' ? .5 : 0); if (d < bd) { bd = d; best = o; } } if (best) { if (dist(best.x, best.y, G.p.x, G.p.y) < 1.9) islandAct(best); else UI.toast('far', 0, 'warn'); } return; }
  const f = floatAt(wx, wy, .95); if (f) { castHook(f.x, f.y, f); return; }
  const c = cellNear(wx, wy); if (c && c.obj && dist(c.x, c.y, G.p.x, G.p.y) < 2) { interact(); return; }
  if (G.hookMode) castHook(wx, wy, null);
}
window.__ic = {
  back: () => backPressed(), pause: () => { hidden = true; pauseApp(); suspendAudio(true); }, resume: () => { hidden = false; suspendAudio(false); last = performance.now(); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) window.__ic.pause(); else window.__ic.resume(); });
window.addEventListener('pagehide', () => pauseApp());
window.__game = { G, settings, UI, api: Object.assign({}, GM, { RECIPES, MD }) };
boot();
