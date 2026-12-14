// All art is procedural (original). Iso projection: tile = 100 x 58
export const TW = 100, TH = 58, HW = 50, HH = 29;
export const iso = (x, y) => [(x - y) * HW, (x + y) * HH];
const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export function sh(c, a) { // lighten (a>0) / darken (a<0) a #rrggbb colour
  let r, g, b; if (c.charAt(0) === '#') { const n = parseInt(c.slice(1), 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255; } else { const m = c.match(/[\d.]+/g) || [0, 0, 0]; r = +m[0]; g = +m[1]; b = +m[2]; }
  const f = v => Math.round(clamp(a >= 0 ? v + (255 - v) * a : v * (1 + a), 0, 255));
  return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
}
export function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function hash(a, b, c) { let h = (a * 374761393 + b * 668265263 + (c || 0) * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function vnoise(x, y, seed) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed); return lerp(lerp(a, b, u), lerp(c, d, u), v); }
export { vnoise };

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function poly(ctx, pts, fill, stroke) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); } }
function circ(ctx, x, y, r, fill, stroke) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); } }
function ell(ctx, x, y, rx, ry, fill, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
export function shadow(ctx, x, y, rx, ry, a) { ctx.save(); ctx.globalAlpha = a == null ? .28 : a; ell(ctx, x, y, rx, ry, '#06243a'); ctx.restore(); }
// iso box centred on tile coords (u,v in tiles, relative to local origin), h in px
export function box(ctx, u, v, w, d, h, top, left, right, z0) {
  z0 = z0 || 0; const x0 = u - w / 2, x1 = u + w / 2, y0 = v - d / 2, y1 = v + d / 2;
  const P = (x, y, z) => { const p = iso(x, y); return [p[0], p[1] - z]; };
  const A = P(x0, y0, z0 + h), B = P(x1, y0, z0 + h), C = P(x1, y1, z0 + h), D = P(x0, y1, z0 + h);
  const Cb = P(x1, y1, z0), Bb = P(x1, y0, z0), Db = P(x0, y1, z0);
  const ol = 'rgba(20,20,30,.28)';
  poly(ctx, [D, C, Cb, Db], left, ol); poly(ctx, [C, B, Bb, Cb], right, ol); poly(ctx, [A, B, C, D], top, ol);
}
export function cyl(ctx, u, v, r, h, top, side, z0) {
  z0 = z0 || 0; const p = iso(u, v), x = p[0], y = p[1] - z0, ry = r * .56;
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r, y - h); ctx.ellipse(x, y - h, r, ry, 0, Math.PI, 0, true); ctx.lineTo(x + r, y); ctx.ellipse(x, y, r, ry, 0, 0, Math.PI, false); ctx.closePath();
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, sh(side, .2)); g.addColorStop(.5, side); g.addColorStop(1, sh(side, -.3)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(20,20,30,.28)'; ctx.lineWidth = 1.2; ctx.stroke();
  ell(ctx, x, y - h, r, ry, top); ctx.strokeStyle = 'rgba(20,20,30,.28)'; ctx.stroke();
}

/* ---------------- glyphs (icons + floating objects). origin centre, size s ---------------- */
const G = {
  plank(c, s, col) { c.rotate(-.5); for (let i = 0; i < 2; i++) { const y = -s * .2 + i * s * .26; rr(c, -s * .42, y - s * .1, s * .84, s * .22, 3); c.fillStyle = i ? sh(col, -.12) : col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-s * .38, y - s * .05); c.lineTo(s * .3, y - s * .05); c.stroke(); } },
  shard(c, s, col) { poly(c, [[-s * .4, s * .1], [-s * .1, -s * .38], [s * .35, -s * .2], [s * .25, s * .3], [-s * .2, s * .38]], col, 'rgba(20,60,100,.6)'); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-s * .1, -s * .2, s * .22, s * .08); },
  coil(c, s, col) { for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, s * .12 - i * s * .1, s * .36, s * .2, 0, 0, TAU); c.strokeStyle = i % 2 ? sh(col, -.2) : col; c.lineWidth = s * .13; c.stroke(); } },
  leaf(c, s, col) { c.rotate(-.7); c.beginPath(); c.moveTo(-s * .45, 0); c.quadraticCurveTo(0, -s * .5, s * .45, 0); c.quadraticCurveTo(0, s * .42, -s * .45, 0); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,50,0,.5)'; c.lineWidth = 1.3; c.stroke(); c.beginPath(); c.moveTo(-s * .45, 0); c.lineTo(s * .4, 0); c.stroke(); },
  scrap(c, s, col) { poly(c, [[-s * .4, -s * .1], [-s * .1, -s * .38], [s * .4, -s * .25], [s * .3, s * .3], [-s * .3, s * .35]], col, 'rgba(0,0,0,.45)'); circ(c, -s * .12, 0, s * .08, '#555'); circ(c, s * .15, s * .1, s * .06, '#555'); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-s * .3, -s * .2, s * .3, s * .06); },
  rock(c, s, col) { poly(c, [[-s * .42, s * .25], [-s * .3, -s * .2], [0, -s * .38], [s * .32, -s * .15], [s * .42, s * .25]], col, 'rgba(0,0,0,.45)'); poly(c, [[-s * .3, -s * .2], [0, -s * .38], [s * .1, -s * .1], [-s * .15, 0]], 'rgba(255,255,255,.28)'); },
  pile(c, s, col) { c.beginPath(); c.moveTo(-s * .45, s * .3); c.quadraticCurveTo(0, -s * .55, s * .45, s * .3); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-s * .12, -s * .05, s * .12, s * .06); },
  weed(c, s, col) { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = s * .1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * s * .1, s * .35); c.quadraticCurveTo(i * s * .22 + s * .12, 0, i * s * .15, -s * .35); c.stroke(); } },
  feather(c, s, col) { c.rotate(-.8); c.beginPath(); c.moveTo(-s * .45, 0); c.quadraticCurveTo(0, -s * .3, s * .45, 0); c.quadraticCurveTo(0, s * .25, -s * .45, 0); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.2; c.stroke(); },
  shell(c, s, col) { c.beginPath(); c.moveTo(-s * .4, s * .25); c.quadraticCurveTo(-s * .45, -s * .4, 0, -s * .38); c.quadraticCurveTo(s * .45, -s * .4, s * .4, s * .25); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(160,80,80,.6)'; c.lineWidth = 1.3; c.stroke(); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(0, s * .25); c.lineTo(i * s * .25, -s * .3); c.stroke(); } },
  seeds(c, s, col) { for (let i = 0; i < 5; i++) { const a = i * 1.3; ell(c, Math.cos(a) * s * .2, Math.sin(a) * s * .18, s * .12, s * .07, i % 2 ? col : sh(col, -.25), a); } },
  gear(c, s, col) { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? s * .32 : s * .43; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.4; c.stroke(); circ(c, 0, 0, s * .13, '#2a2a2a'); },
  chip(c, s, col) { rr(c, -s * .32, -s * .32, s * .64, s * .64, 4); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.3; c.stroke(); c.fillStyle = '#d8d8d8'; for (let i = -2; i <= 2; i++) { c.fillRect(i * s * .12 - 1, -s * .42, 2.5, s * .1); c.fillRect(i * s * .12 - 1, s * .32, 2.5, s * .1); } rr(c, -s * .14, -s * .14, s * .28, s * .28, 2); c.fillStyle = '#12382a'; c.fill(); },
  can(c, s, col) { rr(c, -s * .3, -s * .35, s * .6, s * .7, 5); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#ffd35a'; c.fillRect(-s * .3, -s * .08, s * .6, s * .16); rr(c, -s * .12, -s * .46, s * .24, s * .12, 2); c.fillStyle = '#222'; c.fill(); },
  coconut(c, s, col) { circ(c, 0, 0, s * .36, col, 'rgba(0,0,0,.5)'); circ(c, -s * .1, -s * .08, s * .04, '#2a1608'); circ(c, s * .06, -s * .12, s * .04, '#2a1608'); circ(c, -s * .02, s * .02, s * .04, '#2a1608'); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-s * .24, -s * .22, s * .1, s * .06); },
  fish(c, s, col) { ell(c, 0, 0, s * .38, s * .2, col); poly(c, [[s * .3, 0], [s * .5, -s * .2], [s * .5, s * .2]], sh(col, -.2)); circ(c, -s * .24, -s * .04, s * .04, '#111'); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-s * .2, -s * .12, s * .4, s * .05); },
  cfish(c, s, col) { G.fish(c, s, col); c.strokeStyle = 'rgba(70,30,10,.6)'; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * s * .12 - 3, -s * .14); c.lineTo(i * s * .12 + 3, s * .14); c.stroke(); } },
  meat(c, s, col) { c.beginPath(); c.ellipse(0, 0, s * .38, s * .27, -.4, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.3; c.stroke(); circ(c, s * .3, -s * .25, s * .1, '#f2e8d8', 'rgba(0,0,0,.4)'); },
  fruit(c, s, col) { circ(c, 0, s * .05, s * .33, col, 'rgba(0,0,0,.4)'); c.fillStyle = '#3a9a3a'; poly(c, [[0, -s * .3], [s * .2, -s * .45], [s * .1, -s * .22]], '#3a9a3a'); },
  veg(c, s, col) { c.beginPath(); c.moveTo(0, s * .38); c.quadraticCurveTo(-s * .35, 0, 0, -s * .2); c.quadraticCurveTo(s * .35, 0, 0, s * .38); c.fillStyle = '#e8803a'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(0, -s * .2); c.lineTo(i * s * .15, -s * .42); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); } },
  plate(c, s, col) { ell(c, 0, s * .1, s * .42, s * .24, '#eee'); ell(c, 0, s * .05, s * .3, s * .16, col); c.fillStyle = '#7bc043'; circ(c, -s * .1, 0, s * .06, '#7bc043'); circ(c, s * .1, s * .03, s * .05, '#e8803a'); },
  cocow(c, s, col) { G.coconut(c, s * .9, '#7a4a26'); ell(c, 0, -s * .12, s * .2, s * .09, col); },
  bottle(c, s, col) { rr(c, -s * .22, -s * .15, s * .44, s * .55, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.4; c.stroke(); rr(c, -s * .2, s * .02, s * .4, s * .36, 6); c.fillStyle = col; c.fill(); rr(c, -s * .1, -s * .35, s * .2, s * .22, 3); c.fillStyle = '#e8e8e8'; c.fill(); c.stroke(); },
  hook(c, s, col) { c.strokeStyle = col; c.lineWidth = s * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -s * .4); c.lineTo(0, s * .1); c.arc(-s * .2, s * .1, s * .2, 0, Math.PI * .95); c.stroke(); c.beginPath(); c.arc(0, -s * .4, s * .07, 0, TAU); c.stroke(); },
  spear(c, s, col) { c.rotate(.8); c.strokeStyle = '#8a5a2a'; c.lineWidth = s * .09; c.beginPath(); c.moveTo(0, s * .45); c.lineTo(0, -s * .25); c.stroke(); poly(c, [[0, -s * .5], [s * .14, -s * .22], [-s * .14, -s * .22]], col, 'rgba(0,0,0,.5)'); },
  axe(c, s, col) { c.rotate(.6); c.strokeStyle = '#8a5a2a'; c.lineWidth = s * .1; c.beginPath(); c.moveTo(0, s * .45); c.lineTo(0, -s * .35); c.stroke(); poly(c, [[0, -s * .38], [s * .36, -s * .3], [s * .3, -s * .02], [0, -s * .1]], col, 'rgba(0,0,0,.5)'); },
  hammer(c, s, col) { c.rotate(.6); c.strokeStyle = '#8a5a2a'; c.lineWidth = s * .1; c.beginPath(); c.moveTo(0, s * .45); c.lineTo(0, -s * .2); c.stroke(); rr(c, -s * .3, -s * .42, s * .6, s * .24, 3); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.3; c.stroke(); },
  cup(c, s, col) { poly(c, [[-s * .28, -s * .3], [s * .28, -s * .3], [s * .2, s * .32], [-s * .2, s * .32]], col, 'rgba(0,0,0,.4)'); ell(c, 0, -s * .3, s * .28, s * .07, '#9ad8ff'); },
  rod(c, s, col) { c.rotate(.7); c.strokeStyle = col; c.lineWidth = s * .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * .2, s * .45); c.quadraticCurveTo(0, 0, s * .1, -s * .45); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(s * .1, -s * .45); c.lineTo(s * .3, s * .1); c.stroke(); circ(c, s * .3, s * .15, s * .06, '#e03a3a'); },
  net(c, s, col) { c.strokeStyle = col; c.lineWidth = 1.8; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * s * .13, -s * .4); c.lineTo(i * s * .13, s * .4); c.moveTo(-s * .4, i * s * .13); c.lineTo(s * .4, i * s * .13); c.stroke(); } c.strokeStyle = '#8a5a2a'; c.lineWidth = 3; c.strokeRect(-s * .4, -s * .4, s * .8, s * .8); },
  kit(c, s, col) { rr(c, -s * .38, -s * .26, s * .76, s * .56, 5); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#fff'; c.fillRect(-s * .06, -s * .18, s * .12, s * .4); c.fillRect(-s * .18, -s * .04, s * .36, s * .12); rr(c, -s * .12, -s * .38, s * .24, s * .14, 3); c.strokeStyle = '#333'; c.stroke(); },
  med(c, s, col) { rr(c, -s * .36, -s * .3, s * .72, s * .6, 6); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = col; c.fillRect(-s * .08, -s * .2, s * .16, s * .4); c.fillRect(-s * .2, -s * .08, s * .4, s * .16); },
  tile(c, s, col) { c.save(); c.scale(1, .6); c.rotate(Math.PI / 4); for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? sh(col, -.1) : col; c.fillRect(-s * .35, -s * .35 + i * s * .24, s * .7, s * .21); } c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; c.strokeRect(-s * .35, -s * .35, s * .7, s * .7); c.restore(); },
  purif(c, s, col) { rr(c, -s * .3, -s * .1, s * .6, s * .5, 4); c.fillStyle = '#b9783c'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.3; c.stroke(); ell(c, 0, -s * .12, s * .3, s * .14, '#fff'); ell(c, 0, -s * .12, s * .22, s * .09, col); c.strokeStyle = '#d8b878'; c.lineWidth = 3; c.beginPath(); c.moveTo(-s * .3, s * .1); c.lineTo(s * .3, s * .1); c.stroke(); },
  grill(c, s, col) { cyl(c, 0, 0, s * .28, s * .45, '#2b2b2b', col, -s * .12 + 0); c.fillStyle = '#ffb02e'; ell(c, 0, -s * .13, s * .18, s * .08, '#ff8a1e'); },
  rain(c, s, col) { poly(c, [[-s * .4, -s * .3], [s * .4, -s * .3], [s * .12, s * .05], [-s * .12, s * .05]], '#d8e4ec', 'rgba(0,0,0,.4)'); rr(c, -s * .18, s * .02, s * .36, s * .38, 4); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); },
  box(c, s, col) { rr(c, -s * .38, -s * .28, s * .76, s * .6, 4); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = 'rgba(0,0,0,.3)'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-s * .38, i * s * .17); c.lineTo(s * .38, i * s * .17); c.stroke(); } c.fillStyle = '#e8c040'; c.fillRect(-s * .06, -s * .06, s * .12, s * .16); },
  planter(c, s, col) { poly(c, [[-s * .4, -s * .05], [s * .4, -s * .05], [s * .32, s * .35], [-s * .32, s * .35]], '#8a5a2a', 'rgba(0,0,0,.4)'); ell(c, 0, -s * .05, s * .4, s * .1, '#4a3320'); c.strokeStyle = col; c.lineWidth = 3; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * s * .2, -s * .05); c.quadraticCurveTo(i * s * .2, -s * .3, i * s * .3, -s * .42); c.stroke(); } },
  bed(c, s, col) { poly(c, [[-s * .42, s * .25], [0, -s * .38], [s * .42, s * .25]], col, 'rgba(0,0,0,.4)'); poly(c, [[-s * .2, s * .25], [0, -s * .1], [s * .2, s * .25]], '#f5ead0'); },
  table(c, s, col) { rr(c, -s * .42, -s * .15, s * .84, s * .2, 3); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#8a5a2a'; c.fillRect(-s * .36, s * .05, s * .1, s * .32); c.fillRect(s * .26, s * .05, s * .1, s * .32); c.fillStyle = '#efe6c8'; c.fillRect(-s * .2, -s * .27, s * .3, s * .14); },
  sail(c, s, col) { c.fillStyle = '#8a5a2a'; c.fillRect(-s * .04, -s * .45, s * .08, s * .85); poly(c, [[s * .04, -s * .42], [s * .44, s * .2], [s * .04, s * .2]], col, 'rgba(0,0,0,.4)'); },
  anchor(c, s, col) { c.strokeStyle = col; c.lineWidth = s * .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(0, s * .32); c.moveTo(-s * .2, -s * .1); c.lineTo(s * .2, -s * .1); c.arc(0, s * .1, s * .3, 0, Math.PI); c.stroke(); circ(c, 0, -s * .38, s * .07, null, col); },
  helm(c, s, col) { c.strokeStyle = col; c.lineWidth = s * .09; c.beginPath(); c.arc(0, 0, s * .3, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * 1.57) * s * .44, Math.sin(i * 1.57) * s * .44); c.stroke(); } circ(c, 0, 0, s * .08, '#e8c040'); },
  navt(c, s, col) { G.table(c, s, '#b9783c'); c.fillStyle = col; c.fillRect(-s * .22, -s * .3, s * .34, s * .16); circ(c, s * .25, -s * .3, s * .08, '#cfd6dd'); },
  motor(c, s, col) { rr(c, -s * .34, -s * .22, s * .68, s * .46, 5); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#333'; c.fillRect(-s * .46, -s * .06, s * .12, s * .12); c.fillRect(-s * .2, -s * .34, s * .4, s * .12); },
  radio(c, s, col) { rr(c, -s * .38, -s * .2, s * .76, s * .52, 5); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.4; c.stroke(); circ(c, -s * .15, s * .05, s * .13, '#222'); c.fillStyle = '#d8f0d0'; c.fillRect(s * .05, -s * .08, s * .24, s * .1); c.strokeStyle = '#ccc'; c.lineWidth = 2; c.beginPath(); c.moveTo(s * .25, -s * .2); c.lineTo(s * .38, -s * .46); c.stroke(); },
  antenna(c, s, col) { c.strokeStyle = col; c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, s * .42); c.lineTo(0, -s * .35); c.moveTo(-s * .25, -s * .1); c.lineTo(s * .25, -s * .1); c.moveTo(-s * .18, -s * .25); c.lineTo(s * .18, -s * .25); c.stroke(); circ(c, 0, -s * .4, s * .06, '#e03a3a'); },
  solar(c, s, col) { poly(c, [[-s * .42, s * .2], [-s * .2, -s * .3], [s * .42, -s * .3], [s * .2, s * .2]], col, 'rgba(0,0,0,.5)'); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-s * .42 + i * s * .21, s * .2); c.lineTo(-s * .2 + i * s * .15, -s * .3); c.stroke(); } },
  wind(c, s, col) { c.strokeStyle = '#cfd6dd'; c.lineWidth = s * .06; c.beginPath(); c.moveTo(0, s * .45); c.lineTo(0, -s * .1); c.stroke(); c.fillStyle = col; for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -s * .1); c.rotate(i * 2.09); poly(c, [[0, 0], [s * .08, -s * .38], [-s * .08, -s * .38]], '#f0f4f8', 'rgba(0,0,0,.4)'); c.restore(); } circ(c, 0, -s * .1, s * .06, '#e03a3a'); },
  torch(c, s, col) { c.strokeStyle = '#8a5a2a'; c.lineWidth = s * .1; c.beginPath(); c.moveTo(0, s * .45); c.lineTo(0, -s * .1); c.stroke(); c.beginPath(); c.moveTo(0, -s * .45); c.quadraticCurveTo(s * .25, -s * .15, 0, -s * .05); c.quadraticCurveTo(-s * .25, -s * .15, 0, -s * .45); c.fillStyle = col; c.fill(); },
  barrel(c, s, col) { cyl(c, 0, 0, s * .3, s * .5, '#8a5a2a', col || '#a8683a', -s * .12); c.strokeStyle = 'rgba(30,20,10,.7)'; c.lineWidth = 2; ell(c, 0, -s * .0, s * .3, s * .17, 'rgba(0,0,0,0)'); }
};
export function drawGlyph(ctx, name, s, col) { ctx.save(); ctx.lineJoin = 'round'; (G[name] || G.box)(ctx, s, col); ctx.restore(); }
const iconCache = {};
export function iconURL(id, ITEMS) {
  if (iconCache[id]) return iconCache[id];
  const it = ITEMS[id], c = mkCanvas(64, 64), x = c.getContext('2d');
  const base = it ? it[1] : '#888', kind = it ? it[2] : 'res';
  const bg = kind === 'food' ? '#7a4a2a' : kind === 'tool' ? '#3b5a7a' : kind === 'build' ? '#5a4a7a' : kind === 'water' ? '#2a6a8a' : '#4a5a4a';
  rr(x, 2, 2, 60, 60, 12); const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, sh(bg, .25)); g.addColorStop(1, sh(bg, -.15)); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; x.stroke();
  x.translate(32, 33); drawGlyph(x, it ? it[0] : 'box', 44, base);
  return iconCache[id] = c.toDataURL();
}
const floatCache = {};
export function floatSprite(id, ITEMS) {
  if (floatCache[id]) return floatCache[id];
  const c = mkCanvas(72, 72), x = c.getContext('2d'); x.translate(36, 36);
  if (id === 'barrel') drawGlyph(x, 'barrel', 56, '#a8683a'); else { const it = ITEMS[id]; drawGlyph(x, it[0], 52, it[1]); }
  return floatCache[id] = c;
}

/* ---------------- raft floor tiles ---------------- */
const tileCache = {};
export function tileSprite(orient, dmg, kind) {
  const key = orient + '_' + dmg + '_' + kind; if (tileCache[key]) return tileCache[key];
  const W = 108, H = 84, c = mkCanvas(W, H), x = c.getContext('2d'), ox = 54, oy = 28, T = 13;
  const P = (u, v) => [ox + (u - v) * HW, oy + (u + v) * HH];
  const base = kind === 2 ? '#8a6a46' : '#d3924f';
  const A = P(-.5, -.5), B = P(.5, -.5), C = P(.5, .5), D = P(-.5, .5);
  const dn = p => [p[0], p[1] + T];
  poly(x, [D, C, dn(C), dn(D)], sh(base, -.45), 'rgba(30,15,5,.5)'); poly(x, [C, B, dn(B), dn(C)], sh(base, -.55), 'rgba(30,15,5,.5)');
  x.fillStyle = 'rgba(255,255,255,.14)'; poly(x, [D, C, [C[0], C[1] + 3], [D[0], D[1] + 3]], 'rgba(255,255,255,.1)');
  poly(x, [A, B, C, D], sh(base, -.3), 'rgba(30,15,5,.55)');
  const r = rng(orient * 7 + dmg * 13 + kind * 29 + 5);
  for (let i = 0; i < 3; i++) {
    const a = -.5 + i / 3 + .016, b = -.5 + (i + 1) / 3 - .016, miss = dmg >= 2 && i === 1;
    if (miss) continue;
    const q = orient ? [P(a, -.47), P(b, -.47), P(b, .47), P(a, .47)] : [P(-.47, a), P(.47, a), P(.47, b), P(-.47, b)];
    const col = sh(base, (r() - .5) * .22 - dmg * .1);
    const gr = x.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); gr.addColorStop(0, sh(col, .12)); gr.addColorStop(1, sh(col, -.1));
    poly(x, q, gr, 'rgba(60,30,10,.6)');
    // grain
    x.strokeStyle = 'rgba(80,40,10,.22)'; x.lineWidth = 1;
    for (let k = 0; k < 3; k++) { const t = .2 + r() * .6, s0 = orient ? P((a + b) / 2 + (r() - .5) * .08, -.47 + t * .94 * .1) : P(-.47 + t * .94 * .1, (a + b) / 2 + (r() - .5) * .08), s1 = orient ? [s0[0] + (HW) * -.18 * 0 + 14, s0[1] + 8] : [s0[0] + 14, s0[1] - 8]; x.beginPath(); x.moveTo(s0[0], s0[1]); x.lineTo(s1[0] - 2, s1[1]); x.stroke(); }
    // nails
    const n1 = orient ? P((a + b) / 2, -.4) : P(-.4, (a + b) / 2), n2 = orient ? P((a + b) / 2, .4) : P(.4, (a + b) / 2);
    circ(x, n1[0], n1[1], 1.5, 'rgba(40,25,15,.7)'); circ(x, n2[0], n2[1], 1.5, 'rgba(40,25,15,.7)');
    // bevel highlight along upper edge
    x.strokeStyle = 'rgba(255,230,180,.38)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(q[0][0], q[0][1] + .5); x.lineTo(q[1][0], q[1][1] + .5); x.stroke();
  }
  if (kind === 2) { x.strokeStyle = '#6b7480'; x.lineWidth = 3; for (const p of [A, B, C, D]) { circ(x, p[0] + (ox - p[0]) * .12, p[1] + (oy + HH - p[1]) * .12, 3, '#9aa4ad', '#555'); } }
  if (dmg >= 1) { x.strokeStyle = 'rgba(30,15,5,.65)'; x.lineWidth = 1.6; for (let i = 0; i < 3 + dmg * 2; i++) { const p = P(r() - .5, r() - .5); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + (r() - .5) * 22, p[1] + (r() - .5) * 10); x.lineTo(p[0] + (r() - .5) * 30, p[1] + (r() - .5) * 14); x.stroke(); } }
  return tileCache[key] = c;
}
export const TILE_OX = 54, TILE_OY = 28;

/* ---------------- ocean caustics ---------------- */
let causticTex = null;
export function getCaustics() {
  if (causticTex) return causticTex;
  const N = 192, c = mkCanvas(N, N), x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N * TAU, v = j / N * TAU;
    const a = Math.sin(u * 3 + Math.sin(v * 2) * 1.6) + Math.sin(v * 3 + Math.sin(u * 2 + 1) * 1.6) + Math.sin((u + v) * 2 + Math.sin(u - v) * 1.2);
    let k = 1 - Math.abs(Math.sin(a * 1.3)); k = Math.pow(k, 5);
    const o = (j * N + i) * 4; d[o] = 190; d[o + 1] = 245; d[o + 2] = 255; d[o + 3] = Math.round(k * 190);
  }
  x.putImageData(im, 0, 0); return causticTex = c;
}
let foamTex = null;
export function getFoam() { if (foamTex) return foamTex; const c = mkCanvas(64, 40), x = c.getContext('2d'); const g = x.createRadialGradient(32, 20, 4, 32, 20, 30); g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(.55, 'rgba(255,255,255,.0)'); g.addColorStop(.8, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 40); return foamTex = c; }

/* ---------------- structures (drawn live at tile centre) ---------------- */
const WOOD = '#c98a4a', WOODD = '#a56d36', WOODL = '#e0a766';
export function drawStruct(ctx, k, t, st, flip) {
  st = st || {}; ctx.save(); if (flip) ctx.scale(-1, 1); ctx.lineJoin = 'round';
  const wob = Math.sin(t * 3 + 1) * .6;
  switch (k) {
    case 'purifier': case 'purifier2': case 'purifier3': {
      const col = k === 'purifier' ? '#58c8ff' : k === 'purifier2' ? '#40e0c0' : '#ffd35a';
      shadow(ctx, 0, 6, 28, 12); box(ctx, 0, 0, .5, .5, 26, WOODL, WOOD, WOODD);
      cyl(ctx, 0, 0, 20, 12, '#f4fbff', '#dfeaf2', 26); const p = iso(0, 0); ell(ctx, p[0], p[1] - 38, 15, 8.4, col);
      ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 14, 22, 11, 0, 0, Math.PI); ctx.stroke();
      if (st.work) { ctx.fillStyle = 'rgba(255,255,255,.7)'; circ(ctx, p[0] + Math.sin(t * 5) * 6, p[1] - 38, 2, 'rgba(255,255,255,.8)'); }
      if (k === 'purifier3') { box(ctx, .28, -.18, .14, .14, 36, '#555', '#333', '#222'); circ(ctx, 14 + 4, -34, 2.5, st.power ? '#4cff7a' : '#f33'); }
      if (st.out) { circ(ctx, 0, -62, 9, '#ffd35a', '#a07010'); ctx.fillStyle = '#222'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.out, 0, -58); } break; }
    case 'grill': case 'grill2': {
      shadow(ctx, 0, 6, 26, 11); const big = k === 'grill2';
      cyl(ctx, 0, 0, 22, 34, '#2c2c2c', big ? '#d8a020' : '#c83a2a', 0); const p = iso(0, 0);
      const ef = st.work ? 1 : .35; ell(ctx, p[0], p[1] - 34, 17, 9.5, st.work ? '#ff8a1e' : '#4a2a1a');
      if (st.work) { ctx.fillStyle = 'rgba(255,210,80,.9)'; for (let i = 0; i < 3; i++) { const fx = p[0] + (i - 1) * 7, fh = 10 + Math.sin(t * 9 + i * 2) * 4; poly(ctx, [[fx - 4, p[1] - 34], [fx, p[1] - 34 - fh], [fx + 4, p[1] - 34]], i % 2 ? '#ffd23a' : '#ff7a1e'); } ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; }
      ctx.strokeStyle = '#999'; ctx.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(p[0] + i * 6, p[1] - 38); ctx.lineTo(p[0] + i * 6 + 3, p[1] - 30); ctx.stroke(); }
      if (big) { box(ctx, .3, -.2, .16, .16, 18, '#ddd', '#bbb', '#999', 0); }
      if (st.out) { circ(ctx, 0, -68, 9, '#ffd35a', '#a07010'); ctx.fillStyle = '#222'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.out, 0, -64); } break; }
    case 'box': case 'box2': {
      shadow(ctx, 0, 5, 30, 12); const m = k === 'box2';
      box(ctx, 0, 0, .66, .5, 28, m ? '#a9b2bb' : WOODL, m ? '#8a939c' : WOOD, m ? '#6c757e' : WOODD);
      ctx.strokeStyle = 'rgba(60,30,10,.5)'; ctx.lineWidth = 1.5; const a = iso(-.33, .25), b = iso(.33, .25); ctx.beginPath(); ctx.moveTo(a[0], a[1] - 14); ctx.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14); ctx.stroke();
      ctx.fillStyle = '#e8c040'; ctx.fillRect(-4, 2, 8, 9); break; }
    case 'rain': { shadow(ctx, 0, 5, 26, 11); cyl(ctx, 0, 0, 15, 36, '#9ad8ff', '#4a90c0', 0); const p = iso(0, 0);
      poly(ctx, [[p[0] - 30, p[1] - 56], [p[0] + 30, p[1] - 56], [p[0] + 14, p[1] - 38], [p[0] - 14, p[1] - 38]], 'rgba(235,245,250,.95)', 'rgba(20,20,30,.3)');
      ctx.fillStyle = 'rgba(70,160,230,.9)'; ctx.fillRect(p[0] - 10, p[1] - 4 - (st.lvl || 0) * 26, 20, 4 + (st.lvl || 0) * 26); break; }
    case 'planter': { shadow(ctx, 0, 5, 28, 11); box(ctx, 0, 0, .66, .55, 14, '#4a3320', '#a56d36', '#8a5a2a'); const g = st.grow || 0;
      if (st.seed) { ctx.strokeStyle = g >= 1 ? '#7bc043' : '#5ea03a'; ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { const h = 6 + g * 20; ctx.beginPath(); ctx.moveTo(i * 9, -10); ctx.quadraticCurveTo(i * 9 + Math.sin(t * 2 + i) * 2, -10 - h / 2, i * 9 + 4, -10 - h); ctx.stroke(); if (g >= 1) { circ(ctx, i * 9 + 4, -12 - h, 4, '#e8803a'); } } } break; }
    case 'bed': { shadow(ctx, 0, 6, 36, 14); const p = iso(0, 0);
      poly(ctx, [[p[0] - 38, p[1] + 4], [p[0], p[1] - 52], [p[0] + 38, p[1] + 4]], '#3f9a3f', 'rgba(20,50,20,.5)'); poly(ctx, [[p[0] - 24, p[1] + 4], [p[0], p[1] - 34], [p[0] + 24, p[1] + 4]], '#2a7a2c');
      for (let i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(90,200,90,.5)'; ctx.beginPath(); ctx.moveTo(p[0] - 30 + i * 9, p[1] + 2); ctx.lineTo(p[0] - 4 + i * 3, p[1] - 40 + i * 4); ctx.stroke(); }
      ell(ctx, p[0] + 6, p[1] + 8, 18, 7, '#f5ead0'); break; }
    case 'table': { shadow(ctx, 0, 6, 34, 13); box(ctx, 0, 0, .76, .56, 24, '#e8c58a', WOOD, WOODD); const p = iso(0, 0);
      poly(ctx, [[p[0] - 12, p[1] - 28], [p[0] + 8, p[1] - 33], [p[0] + 20, p[1] - 26], [p[0], p[1] - 21]], '#efe6c8', 'rgba(20,20,30,.3)');
      ctx.fillStyle = '#e05a3a'; ctx.fillRect(p[0] - 22, p[1] - 28, 12, 4); ctx.fillStyle = '#3a8ae0'; ctx.fillRect(p[0] + 14, p[1] - 22, 10, 3); break; }
    case 'sail': { shadow(ctx, 0, 6, 20, 9); box(ctx, 0, 0, .22, .22, 8, WOODL, WOOD, WOODD); const p = iso(0, 0), sw = Math.sin(t * 1.6) * 3;
      ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 4); ctx.lineTo(p[0], p[1] - 118); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0], p[1] - 112); ctx.quadraticCurveTo(p[0] + 52 + sw, p[1] - 70, p[0] + 46 + sw * 2, p[1] - 22); ctx.lineTo(p[0], p[1] - 22); ctx.closePath(); ctx.fillStyle = '#f5ead0'; ctx.fill(); ctx.strokeStyle = 'rgba(80,60,30,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(120,90,50,.3)'; ctx.beginPath(); ctx.moveTo(p[0] + 2, p[1] - 70); ctx.quadraticCurveTo(p[0] + 24, p[1] - 60, p[0] + 38 + sw, p[1] - 54); ctx.stroke(); break; }
    case 'anchor': { shadow(ctx, 0, 6, 24, 10); const p = iso(0, 0); ctx.strokeStyle = '#6a737c'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0] - 14, p[1] - 10); ctx.lineTo(p[0] + 14, p[1] - 14); ctx.moveTo(p[0] - 10, p[1] - 22); ctx.lineTo(p[0] + 18, p[1] - 4); ctx.stroke();
      ctx.beginPath(); ctx.arc(p[0], p[1] - 4, 14, .2, 2.9); ctx.stroke(); ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0] - 16, p[1] - 12, 6, 0, TAU); ctx.stroke(); if (st.down) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.setLineDash([3, 3]); ctx.strokeRect(p[0] - 30, p[1] - 26, 60, 30); } break; }
    case 'helm': { shadow(ctx, 0, 6, 22, 9); box(ctx, 0, 0, .2, .2, 30, WOODL, WOOD, WOODD); const p = iso(0, 0); ctx.save(); ctx.translate(p[0], p[1] - 40); ctx.scale(1, .9); ctx.rotate(st.rot || 0); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 1.57) * 22, Math.sin(i * 1.57) * 22); ctx.stroke(); } circ(ctx, 0, 0, 4, '#e8c040'); ctx.restore(); break; }
    case 'nav': { shadow(ctx, 0, 6, 34, 13); box(ctx, 0, 0, .72, .54, 24, '#e8c58a', WOOD, WOODD); const p = iso(0, 0); poly(ctx, [[p[0] - 16, p[1] - 28], [p[0] + 6, p[1] - 34], [p[0] + 22, p[1] - 26], [p[0], p[1] - 20]], '#f0e2b0', 'rgba(20,20,30,.3)'); circ(ctx, p[0] + 2, p[1] - 28, 4, '#c03a3a');
      ctx.fillStyle = '#cfd6dd'; ctx.fillRect(p[0] + 14, p[1] - 52, 14, 8); ctx.fillStyle = '#555'; ctx.fillRect(p[0] + 18, p[1] - 44, 4, 18); break; }
    case 'motor': case 'engine': { shadow(ctx, 0, 6, 30, 12); const c = k === 'engine' ? '#ffd35a' : '#d6402a'; box(ctx, 0, 0, .6, .5, 26, sh(c, .2), c, sh(c, -.3)); box(ctx, -.34, 0, .16, .16, 14, '#555', '#444', '#333');
      const p = iso(-.34, 0), r = t * (st.work ? 22 : 0); ctx.save(); ctx.translate(p[0] - 8, p[1] - 10); ctx.rotate(r); ctx.fillStyle = '#ccc'; ctx.fillRect(-14, -2, 28, 4); ctx.fillRect(-2, -14, 4, 28); ctx.restore();
      if (st.work) { ctx.fillStyle = 'rgba(200,200,200,.35)'; circ(ctx, p[0] - 16, p[1] - 40 - ((t * 20) % 16), 5, 'rgba(210,210,210,.4)'); } break; }
    case 'radio': { shadow(ctx, 0, 6, 30, 12); box(ctx, 0, .05, .5, .4, 14, WOODL, WOOD, WOODD); const p = iso(0, 0);
      box(ctx, 0, -.02, .42, .26, 16, '#6fc08a', '#4caf70', '#2f8a50', 14); circ(ctx, p[0] - 6, p[1] - 14, 4, '#1c2a20'); ctx.fillStyle = st.on ? '#d8ffd0' : '#9ab8a0'; ctx.fillRect(p[0] + 2, p[1] - 22, 10, 5);
      ctx.strokeStyle = '#ccc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0] + 12, p[1] - 30); ctx.lineTo(p[0] + 20, p[1] - 56); ctx.stroke(); if (st.on) { ctx.strokeStyle = 'rgba(180,255,200,' + (.4 + Math.sin(t * 6) * .3) + ')'; ctx.beginPath(); ctx.arc(p[0] + 20, p[1] - 56, 6 + (t * 12) % 10, 0, TAU); ctx.stroke(); } break; }
    case 'antenna': { shadow(ctx, 0, 6, 22, 9); box(ctx, 0, 0, .3, .3, 10, '#999', '#777', '#555'); const p = iso(0, 0); ctx.strokeStyle = '#cfd6dd'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 8); ctx.lineTo(p[0], p[1] - 112); ctx.moveTo(p[0] - 22, p[1] - 84); ctx.lineTo(p[0] + 22, p[1] - 84); ctx.moveTo(p[0] - 15, p[1] - 100); ctx.lineTo(p[0] + 15, p[1] - 100); ctx.stroke(); circ(ctx, p[0], p[1] - 114, 4, Math.sin(t * 4) > 0 ? '#ff4040' : '#802020'); break; }
    case 'solar': { shadow(ctx, 0, 6, 32, 13); box(ctx, 0, 0, .18, .18, 14, '#777', '#666', '#555'); const p = iso(0, 0); poly(ctx, [[p[0] - 34, p[1] - 14], [p[0] - 8, p[1] - 44], [p[0] + 38, p[1] - 34], [p[0] + 12, p[1] - 6]], '#2f5aa8', 'rgba(20,20,30,.45)');
      ctx.strokeStyle = 'rgba(180,220,255,.5)'; ctx.lineWidth = 1; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(p[0] - 34 + i * 11.5, p[1] - 14 - i * 2.5); ctx.lineTo(p[0] - 8 + i * 11.5, p[1] - 44 - i * 2.5 + 0); ctx.stroke(); } break; }
    case 'wind': { shadow(ctx, 0, 6, 20, 8); box(ctx, 0, 0, .2, .2, 8, '#999', '#777', '#555'); const p = iso(0, 0); ctx.strokeStyle = '#d0d6dc'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 4); ctx.lineTo(p[0], p[1] - 96); ctx.stroke();
      ctx.save(); ctx.translate(p[0], p[1] - 98); ctx.rotate(t * (st.spin || 1.5)); for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * 2.094); poly(ctx, [[0, 0], [7, -38], [-7, -38]], '#f4f8fb', 'rgba(20,20,30,.35)'); ctx.restore(); } circ(ctx, 0, 0, 4, '#e03a3a'); ctx.restore(); break; }
    case 'torch': { shadow(ctx, 0, 5, 14, 6); const p = iso(0, 0); ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 2); ctx.lineTo(p[0], p[1] - 44); ctx.stroke();
      const f = 12 + Math.sin(t * 11) * 3; poly(ctx, [[p[0] - 7, p[1] - 44], [p[0], p[1] - 44 - f - 6], [p[0] + 7, p[1] - 44]], '#ff9a1e'); poly(ctx, [[p[0] - 4, p[1] - 44], [p[0], p[1] - 44 - f], [p[0] + 4, p[1] - 44]], '#ffe27a'); break; }
    case 'defnet': { const p = iso(0, 0); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p[0] - 36, p[1] + 2); ctx.lineTo(p[0] - 36, p[1] - 34); ctx.moveTo(p[0] + 36, p[1] + 2); ctx.lineTo(p[0] + 36, p[1] - 34); ctx.stroke();
      ctx.strokeStyle = 'rgba(235,215,160,.85)'; ctx.lineWidth = 1.3; for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(p[0] - 36 + i * 9, p[1] - 34 + Math.abs(i - 4) * -0); ctx.lineTo(p[0] - 36 + i * 9, p[1] + 2); ctx.stroke(); } for (let j = 0; j <= 4; j++) { ctx.beginPath(); ctx.moveTo(p[0] - 36, p[1] - 34 + j * 9); ctx.lineTo(p[0] + 36, p[1] - 34 + j * 9); ctx.stroke(); } break; }
  }
  ctx.restore();
}

/* ---------------- characters / animals ---------------- */
export function drawPlayer(ctx, st) {
  // st: {t, moving, run, swim, action(0 none/1 collect/2 craft/3 eat/4 drink/5 build/6 fish/7 hit/8 chop), facing(+1 right / -1 left), dmg, dead, tool, hook}
  const t = st.t, f = st.facing || 1, mv = st.moving ? 1 : 0, sp = st.run ? 14 : 9, sw = Math.sin(t * sp) * mv;
  ctx.save(); if (st.dead) ctx.globalAlpha = .55;
  if (st.swim) { shadow(ctx, 0, 6, 16, 6, .2); for (let i = 0; i < 2; i++) { ctx.strokeStyle = 'rgba(255,255,255,' + (.5 - i * .22) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 4, 18 + i * 8 + Math.sin(t * 4) * 2, 8 + i * 3, 0, 0, TAU); ctx.stroke(); } }
  else { shadow(ctx, 0, 2, 14, 6, .3); ctx.strokeStyle = 'rgba(70,235,90,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 1, 17, 8, 0, 0, TAU); ctx.stroke(); }
  const by = st.swim ? 10 : 0 - Math.abs(Math.sin(t * sp)) * 2 * mv;
  ctx.translate(0, by); ctx.scale(f, 1);
  if (st.dead) ctx.rotate(1.2);
  const hit = st.dmg > 0 ? Math.sin(t * 40) > 0 : false;
  const skin = hit ? '#ffb0a0' : '#f2c49b', shirt = hit ? '#ffd0d0' : '#f4f1ea';
  if (!st.swim) { // legs
    ctx.fillStyle = '#3a4a6a'; rr(ctx, -7 + sw * 4, -14, 6, 14, 3); ctx.fill(); rr(ctx, 1 - sw * 4, -14, 6, 14, 3); ctx.fill(); ctx.fillStyle = '#6a4a2a'; rr(ctx, -8 + sw * 4, -3, 8, 4, 2); ctx.fill(); rr(ctx, 0 - sw * 4, -3, 8, 4, 2); ctx.fill();
  }
  // backpack
  rr(ctx, -15, -38, 9, 20, 4); ctx.fillStyle = '#8a5a2a'; ctx.fill(); ctx.strokeStyle = 'rgba(30,15,5,.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  // body (striped)
  rr(ctx, -10, -42, 20, 26, 7); ctx.fillStyle = shirt; ctx.fill(); ctx.strokeStyle = 'rgba(30,30,50,.35)'; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = hit ? '#e07080' : '#2f7fc0'; for (let i = 0; i < 5; i++) ctx.fillRect(-12, -40 + i * 7, 26, 3); ctx.restore();
  // arms
  const act = st.action || 0, ph = (t * 9) % TAU, swing = act === 1 || act === 7 || act === 8 ? Math.sin(ph) : 0, armAng = act === 3 || act === 4 ? -1.9 : act === 6 ? -.9 + Math.sin(t * 3) * .1 : act === 2 || act === 5 ? Math.sin(t * 12) * .5 - .4 : sw * .6;
  ctx.save(); ctx.translate(8, -36); ctx.rotate(armAng + swing * 1.1 * (act === 8 ? 1.4 : 1)); ctx.fillStyle = skin; rr(ctx, -3, 0, 6, 15, 3); ctx.fill(); ctx.strokeStyle = 'rgba(30,30,50,.35)'; ctx.stroke();
  if (st.tool) { ctx.translate(0, 14); ctx.rotate(-.5); drawGlyph(ctx, st.tool[0], 26, st.tool[1]); }
  ctx.restore();
  ctx.save(); ctx.translate(-8, -36); ctx.rotate(-sw * .6); ctx.fillStyle = skin; rr(ctx, -3, 0, 6, 14, 3); ctx.fill(); ctx.stroke(); ctx.restore();
  // head
  const hy = -50 + (act === 3 ? Math.sin(t * 12) * 1 : 0);
  circ(ctx, 0, hy, 11.5, skin, 'rgba(30,30,50,.4)'); circ(ctx, 4, hy + 1, 1.8, '#222'); circ(ctx, -3, hy + 1, 1.8, '#222');
  ctx.strokeStyle = '#6a3a1a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(1, hy + 5, 5, .2, 2.9); ctx.stroke(); // beard hint
  ctx.fillStyle = '#6a3a1a'; ctx.beginPath(); ctx.arc(1, hy + 2, 9.5, .15, Math.PI - .15); ctx.fill();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(2, hy - 1, 8, 7, 0, 0, TAU); ctx.fill(); circ(ctx, 4, hy, 1.7, '#222'); circ(ctx, -2, hy, 1.7, '#222');
  // yellow cap
  ctx.beginPath(); ctx.arc(0, hy - 3, 12.5, Math.PI, 0); ctx.closePath(); ctx.fillStyle = hit ? '#ffd0d0' : '#f4c430'; ctx.fill(); ctx.strokeStyle = 'rgba(30,30,50,.4)'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(10, hy - 3, 8, 3.2, 0, 0, TAU); ctx.fillStyle = '#d9a216'; ctx.fill(); ctx.stroke(); circ(ctx, 0, hy - 11, 2.4, '#e8503a');
  ctx.restore();
}
export function drawShark(ctx, t, ang, st) {
  ctx.save(); ctx.rotate(0); const wag = Math.sin(t * 5) * .25, L = 78;
  ctx.globalAlpha = st && st.surf ? 1 : .82; ctx.rotate(ang); ctx.scale(1, .56);
  const g = ctx.createLinearGradient(-L, 0, L, 0); g.addColorStop(0, '#2d4f66'); g.addColorStop(.5, '#4a7794'); g.addColorStop(1, '#6c97b0');
  ctx.beginPath(); ctx.moveTo(L, 0); ctx.quadraticCurveTo(L * .3, -26, -L * .6, -10 + wag * 14); ctx.lineTo(-L, -22 + wag * 26); ctx.lineTo(-L * .88, wag * 20); ctx.lineTo(-L, 22 + wag * 26); ctx.lineTo(-L * .6, 10 + wag * 14); ctx.quadraticCurveTo(L * .3, 26, L, 0); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = 'rgba(235,245,250,.7)'; ctx.beginPath(); ctx.ellipse(L * .15, 8, L * .5, 8, 0, 0, TAU); ctx.fill();
  poly(ctx, [[10, -16], [-14, -42], [-22, -14]], '#3a627c'); poly(ctx, [[-4, 14], [-30, 40], [-34, 12]], '#3a627c'); circ(ctx, L * .72, -6, 3.5, '#101820');
  ctx.restore();
}
export function drawFin(ctx, t, ang) { ctx.save(); ctx.rotate(ang * .0); poly(ctx, [[0, 0], [-12, -30], [14, 0]], '#35566e', 'rgba(10,20,30,.5)'); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 3, 22 + Math.sin(t * 6) * 2, 7, 0, 0, TAU); ctx.stroke(); ctx.restore(); }

/* ---------------- island sprites ---------------- */
const PAL = {
  tropS: { sand: '#f2dc96', g1: '#6cc04a', g2: '#58ae3c', rock: '#9aa0a8', side: '#a8863c', sh: '#4fd8d0' }, tropL: { sand: '#f2dc96', g1: '#62b946', g2: '#52a63a', rock: '#9aa0a8', side: '#a8863c', sh: '#4fd8d0' },
  rock: { sand: '#c8c0b0', g1: '#8a9099', g2: '#7a808a', rock: '#6a707a', side: '#5a5f68', sh: '#5ac0c8' }, forest: { sand: '#c8b878', g1: '#3f8f46', g2: '#357e3c', rock: '#8a9098', side: '#5a4a2a', sh: '#4ab8b0' },
  rare: { sand: '#e0c8e8', g1: '#7a58b8', g2: '#6a4aa8', rock: '#8a78a8', side: '#4a3a6a', sh: '#6ac8e0' }, abandoned: { sand: '#d8c890', g1: '#8aa05a', g2: '#7a9050', rock: '#8a8a88', side: '#6a5a3a', sh: '#5ac0b0' },
  mystery: { sand: '#a8d8d0', g1: '#2f8f86', g2: '#287a74', rock: '#5a7078', side: '#244a4a', sh: '#4ae0d0' }
};
export const palOf = type => PAL[type];
const landTile = {};
export function landSprite(type, kind) { // kind: 0 shallow,1 sand,2 grass,3 grass2,4 rock-ground
  const key = type + kind; if (landTile[key]) return landTile[key];
  const p = PAL[type], c = mkCanvas(104, 84), x = c.getContext('2d'); const ox = 52, oy = 20, T = kind === 0 ? 0 : 16;
  const P = (u, v) => [ox + (u - v) * HW, oy + (u + v) * HH];
  const col = kind === 0 ? p.sh : kind === 1 ? p.sand : kind === 2 ? p.g1 : kind === 3 ? p.g2 : p.rock;
  const A = P(-.5, -.5), B = P(.5, -.5), C = P(.5, .5), D = P(-.5, .5), dn = q => [q[0], q[1] + T];
  if (T) { poly(x, [D, C, dn(C), dn(D)], sh(p.side, -.1)); poly(x, [C, B, dn(B), dn(C)], sh(p.side, -.3)); }
  const g = x.createLinearGradient(A[0], A[1], C[0], C[1]); g.addColorStop(0, sh(col, .1)); g.addColorStop(1, sh(col, -.08));
  poly(x, [A, B, C, D], g, kind === 0 ? 'rgba(255,255,255,.18)' : null);
  const r = rng(kind * 31 + type.length * 7);
  for (let i = 0; i < 9; i++) { const q = P(r() - .5, r() - .5); x.fillStyle = kind === 1 ? 'rgba(160,120,50,.2)' : kind === 0 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.12)'; x.fillRect(q[0], q[1], 2.5, 1.5); if (kind >= 2 && i < 5) { x.strokeStyle = sh(col, -.25); x.lineWidth = 1.3; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] - 1, q[1] - 5); x.moveTo(q[0] + 2, q[1]); x.lineTo(q[0] + 3, q[1] - 4); x.stroke(); } }
  return landTile[key] = c;
}
export const LT_OX = 52, LT_OY = 20;

export function drawObj(ctx, o, t, type) { // island objects, origin at tile point
  const p = PAL[type]; ctx.save(); ctx.lineJoin = 'round';
  const sway = Math.sin(t * 1.5 + o.x * 3) * 2.5;
  switch (o.k) {
    case 'palm': { shadow(ctx, 0, 0, 24, 9, .25); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -40, 6 + sway, -84); ctx.stroke(); ctx.strokeStyle = '#a97440'; ctx.lineWidth = 3; ctx.setLineDash([2, 8]); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 7; i++) { const a = i * .9 - .2 + sway * .02; ctx.save(); ctx.translate(6 + sway, -84); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(24, -26, 52, 6); ctx.quadraticCurveTo(26, -8, 0, 4); ctx.fillStyle = i % 2 ? '#3f9a3a' : '#4fb046'; ctx.fill(); ctx.strokeStyle = 'rgba(0,50,0,.35)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
      if (o.nuts) { circ(ctx, 4 + sway, -80, 5, '#7a4a26', 'rgba(0,0,0,.4)'); circ(ctx, 12 + sway, -78, 5, '#7a4a26', 'rgba(0,0,0,.4)'); } break; }
    case 'pine': { shadow(ctx, 0, 0, 22, 8, .3); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-4, -18, 8, 18); for (let i = 0; i < 4; i++) { const w = 30 - i * 6, y = -14 - i * 20; poly(ctx, [[-w, y], [w, y], [sway * .3, y - 34]], i % 2 ? '#2f7f3e' : '#3b9448', 'rgba(0,40,0,.4)'); } break; }
    case 'bush': { shadow(ctx, 0, 0, 18, 7, .25); for (let i = 0; i < 3; i++) circ(ctx, (i - 1) * 11, -10 - (i === 1 ? 6 : 0), 13, i === 1 ? '#4fb046' : '#3f9a3a', 'rgba(0,50,0,.4)'); if (o.fruit) for (let i = 0; i < 4; i++) circ(ctx, -10 + i * 7, -10 - (i % 2) * 8, 3.5, '#ff6a3a'); break; }
    case 'rock': { shadow(ctx, 0, 0, 24, 9, .3); poly(ctx, [[-26, 0], [-20, -22], [-2, -34], [20, -24], [28, 0]], p.rock, 'rgba(0,0,0,.4)'); poly(ctx, [[-20, -22], [-2, -34], [8, -18], [-10, -10]], 'rgba(255,255,255,.28)'); poly(ctx, [[8, -18], [20, -24], [28, 0], [14, 0]], 'rgba(0,0,0,.2)'); break; }
    case 'ore': { shadow(ctx, 0, 0, 24, 9, .3); poly(ctx, [[-24, 0], [-18, -24], [0, -32], [20, -22], [26, 0]], '#6a717a', 'rgba(0,0,0,.45)'); ctx.fillStyle = '#d0a030'; for (const q of [[-8, -16], [6, -22], [10, -8], [-14, -6]]) ctx.fillRect(q[0], q[1], 5, 4); ctx.fillStyle = '#9fd0ff'; ctx.fillRect(0, -12, 4, 4); break; }
    case 'clay': { shadow(ctx, 0, 0, 20, 8, .25); ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, -36, 22, 0); ctx.fillStyle = '#b4673c'; ctx.fill(); ctx.strokeStyle = 'rgba(60,20,10,.5)'; ctx.stroke(); break; }
    case 'sand': { ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(0, -22, 20, 0); ctx.fillStyle = '#ecd48a'; ctx.fill(); ctx.strokeStyle = 'rgba(120,90,30,.4)'; ctx.stroke(); break; }
    case 'chest': { shadow(ctx, 0, 0, 22, 8, .3); const open = o.open; box(ctx, 0, 0, .5, .36, 18, '#c98a4a', '#a56d36', '#80521f'); if (!open) { ctx.fillStyle = '#e8c040'; ctx.fillRect(-4, -10, 8, 8); } else { ctx.fillStyle = 'rgba(255,230,120,.9)'; circ(ctx, 0, -26, 8 + Math.sin(t * 6) * 1.5, 'rgba(255,230,120,.5)'); } if (!open) { ctx.strokeStyle = 'rgba(255,230,120,' + (.35 + Math.sin(t * 4) * .3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -8, 24, 14, 0, 0, TAU); ctx.stroke(); } break; }
    case 'crab': { const w = Math.sin(t * 8 + o.x) * 3; ctx.translate(0, -6); ell(ctx, 0, 0, 11, 7, '#e0583a'); circ(ctx, -8, -8 + w, 4, '#e0583a'); circ(ctx, 8, -8 - w, 4, '#e0583a'); circ(ctx, -3, -6, 1.6, '#111'); circ(ctx, 3, -6, 1.6, '#111'); ctx.strokeStyle = '#c0432a'; ctx.lineWidth = 2; for (let i = -1; i <= 1; i += 2) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(i * 8, j * 3 - 2); ctx.lineTo(i * 15, j * 3 + 4 + w * .3 * i); ctx.stroke(); } break; }
    case 'bird': { ctx.translate(0, -16); shadow(ctx, 0, 16, 10, 4, .25); ell(ctx, 0, 0, 10, 8, '#f4f4f4'); circ(ctx, 8, -6, 5, '#f4f4f4'); poly(ctx, [[12, -6], [18, -5], [12, -3]], '#f4a030'); circ(ctx, 9, -7, 1.3, '#111'); poly(ctx, [[-10, 0], [-20, -4], [-18, 6]], '#c8c8c8'); break; }
    case 'wreck': { shadow(ctx, 0, 0, 28, 10, .3); box(ctx, 0, 0, .56, .42, 16, '#9a6a4a', '#7a4a32', '#5a3422'); box(ctx, .14, -.1, .24, .24, 14, '#8a8f98', '#6a7078', '#4a5058', 16); ctx.strokeStyle = '#7a4a32'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(-28, -38); ctx.stroke(); if (o.glow) { ctx.fillStyle = 'rgba(120,240,255,' + (.4 + Math.sin(t * 4) * .3) + ')'; circ(ctx, 4, -34, 5, 'rgba(120,240,255,.8)'); } break; }
    case 'hut': { shadow(ctx, 0, 6, 54, 20, .3); box(ctx, 0, 0, 1.4, 1.1, 34, '#8a6a46', '#6a4a30', '#503822'); const q = iso(0, 0); poly(ctx, [[q[0] - 62, q[1] - 32], [q[0], q[1] - 78], [q[0] + 62, q[1] - 32], [q[0], q[1] + 10]], '#a8884a', 'rgba(30,20,10,.4)'); ctx.fillStyle = '#2a1a10'; ctx.fillRect(q[0] - 10, q[1] - 12, 16, 20); break; }
    case 'mono': { shadow(ctx, 0, 0, 28, 10, .35); poly(ctx, [[-16, 0], [-12, -92], [0, -108], [12, -92], [16, 0]], '#3a4a54', 'rgba(0,0,0,.5)'); poly(ctx, [[0, -108], [12, -92], [16, 0], [4, 0]], 'rgba(0,0,0,.25)'); const gl = .55 + Math.sin(t * 2.4) * .3; ctx.strokeStyle = 'rgba(90,255,240,' + gl + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -64, 8, 0, TAU); ctx.moveTo(-8, -40); ctx.lineTo(8, -40); ctx.moveTo(0, -56); ctx.lineTo(0, -30); ctx.moveTo(-6, -84); ctx.lineTo(6, -90); ctx.stroke(); if (o.on) { ctx.fillStyle = 'rgba(90,255,240,.18)'; circ(ctx, 0, -64, 46 + Math.sin(t * 3) * 4, 'rgba(90,255,240,.18)'); } break; }
    case 'stump': { ctx.fillStyle = '#7a5a34'; ell(ctx, 0, -4, 9, 5, '#9a7444'); ctx.fillRect(-9, -4, 18, 6); break; }
  }
  ctx.restore();
}
export function drawMiniRaft(ctx) { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = iso(i - 1, j - .5); ctx.save(); ctx.translate(p[0] - 54, p[1] - 28); ctx.drawImage(tileSprite((i + j) & 1, 0, 1), 0, 0); ctx.restore(); } }
