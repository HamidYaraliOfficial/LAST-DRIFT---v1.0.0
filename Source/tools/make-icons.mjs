// Draws the app logo (globe + raft + palm + shark fin + hook) procedurally and exports all Android icon sizes.
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const drawSrc = `
function drawLogo(c, S, withBg) {
  const T = Math.PI * 2; c.save();
  if (withBg) { const g = c.createRadialGradient(S*.5, S*.42, S*.05, S*.5, S*.5, S*.75); g.addColorStop(0, '#27b6ea'); g.addColorStop(.55, '#0e7cc0'); g.addColorStop(1, '#06345f'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = S*.012; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(S*.5, S*.5, S*(.2 + i*.07), 0, T); c.stroke(); } }
  const cx = S*.5, cy = S*.40, R = S*.31;
  // atmosphere glow
  let g = c.createRadialGradient(cx, cy, R*.9, cx, cy, R*1.35); g.addColorStop(0, 'rgba(120,230,255,.55)'); g.addColorStop(1, 'rgba(120,230,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R*1.35, 0, T); c.fill();
  // globe
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, T); c.clip();
  g = c.createRadialGradient(cx - R*.35, cy - R*.4, R*.1, cx, cy, R*1.05); g.addColorStop(0, '#5fd4ff'); g.addColorStop(.5, '#1b8fd8'); g.addColorStop(1, '#0a4a92'); c.fillStyle = g; c.fillRect(cx-R, cy-R, R*2, R*2);
  const land = (pts, col) => { c.beginPath(); pts.forEach((p, i) => { const x = cx + p[0]*R, y = cy + p[1]*R; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,60,20,.5)'; c.lineWidth = S*.006; c.stroke(); };
  const sm = (pts) => { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i+1)%pts.length]; o.push(a, [(a[0]*.7+b[0]*.3)+.02*Math.sin(i*3), (a[1]*.7+b[1]*.3)+.02*Math.cos(i*2)], [(a[0]*.3+b[0]*.7), (a[1]*.3+b[1]*.7)]); } return o; };
  land(sm([[-.75,-.45],[-.5,-.72],[-.15,-.62],[-.1,-.35],[-.3,-.1],[-.4,.2],[-.62,.05],[-.8,-.15]]), '#7be05a');
  land(sm([[-.2,.1],[.05,.0],[.2,.25],[.12,.6],[-.05,.78],[-.22,.5]]), '#69d44c');
  land(sm([[.15,-.7],[.55,-.65],[.8,-.35],[.7,0],[.45,.05],[.25,-.2],[.1,-.4]]), '#8ae862');
  land(sm([[.45,.3],[.7,.22],[.78,.5],[.55,.62]]), '#a6f070');
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = S*.005; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(cx, cy, R*Math.abs(Math.cos(i*.4)), R, 0, 0, T); c.stroke(); } for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(cx, cy + i*R*.4, R*Math.sqrt(1-(i*.4)**2), R*.12, 0, 0, T); c.stroke(); }
  g = c.createRadialGradient(cx + R*.4, cy + R*.4, R*.3, cx + R*.3, cy + R*.3, R*1.2); g.addColorStop(0, 'rgba(0,10,60,0)'); g.addColorStop(1, 'rgba(0,10,60,.28)'); c.fillStyle = g; c.fillRect(cx-R, cy-R, R*2, R*2);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(cx - R*.4, cy - R*.5, R*.3, R*.14, -.6, 0, T); c.fill();
  c.restore(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = S*.008; c.beginPath(); c.arc(cx, cy, R, 0, T); c.stroke();
  // waves in front
  const wave = (y, a, col) => { c.beginPath(); c.moveTo(0, S); c.lineTo(0, y); for (let x = 0; x <= S; x += S/40) c.lineTo(x, y + Math.sin(x/S*T*3 + a)*S*.012); c.lineTo(S, S); c.closePath(); c.fillStyle = col; c.fill(); };
  // raft (iso planks) bottom
  const rx = S*.5, ry = S*.775, tw = S*.088, th = S*.05; const P = (u, v) => [rx + (u - v)*tw, ry + (u + v)*th];
  for (let s = 0; s <= 4; s++) for (let u = 0; u < 3; u++) { const v = s - u; if (v < 0 || v > 2) continue; const a = P(u-1.5, v-1.5), b = P(u-.5, v-1.5), d = P(u-.5, v-.5), e = P(u-1.5, v-.5); const dn = p => [p[0], p[1] + S*.03];
    c.fillStyle = '#7a4a22'; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(d[0], d[1]); c.lineTo(dn(d)[0], dn(d)[1]); c.lineTo(dn(e)[0], dn(e)[1]); c.fill(); c.fillStyle = '#5e3818'; c.beginPath(); c.moveTo(d[0], d[1]); c.lineTo(b[0], b[1]); c.lineTo(dn(b)[0], dn(b)[1]); c.lineTo(dn(d)[0], dn(d)[1]); c.fill();
    for (let k = 0; k < 3; k++) { const f = k/3, f2 = (k+1)/3 - .02; const q = (u+v)%2 ? [P(u-1.5+f, v-1.5), P(u-1.5+f2, v-1.5), P(u-1.5+f2, v-.5), P(u-1.5+f, v-.5)] : [P(u-1.5, v-1.5+f), P(u-.5, v-1.5+f), P(u-.5, v-1.5+f2), P(u-1.5, v-1.5+f2)]; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = ['#d9954f','#cf8a45','#e2a05a'][(k + u*2 + v) % 3]; c.fill(); c.strokeStyle = 'rgba(70,35,10,.65)'; c.lineWidth = S*.004; c.stroke(); } }
  // palm tree on raft
  const px = S*.555, py = S*.745; c.strokeStyle = '#7a4a22'; c.lineWidth = S*.022; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + S*.04, py - S*.12, px + S*.015, py - S*.25); c.stroke();
  for (let i = 0; i < 6; i++) { c.save(); c.translate(px + S*.015, py - S*.25); c.rotate(i*1.05 - 1.6); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(S*.07, -S*.07, S*.15, S*.02); c.quadraticCurveTo(S*.07, -S*.02, 0, S*.012); c.fillStyle = i % 2 ? '#2f9a3a' : '#43b64a'; c.fill(); c.strokeStyle = 'rgba(0,60,0,.5)'; c.lineWidth = S*.004; c.stroke(); c.restore(); }
  c.fillStyle = '#7a4a26'; [[-.01,-.24],[.02,-.235]].forEach(q => { c.beginPath(); c.arc(px + q[0]*S + S*.015, py + q[1]*S, S*.012, 0, T); c.fill(); });
  // sail / mast
  c.strokeStyle = '#6a3f1a'; c.lineWidth = S*.014; c.beginPath(); c.moveTo(S*.43, S*.79); c.lineTo(S*.43, S*.57); c.stroke(); c.beginPath(); c.moveTo(S*.44, S*.58); c.quadraticCurveTo(S*.52, S*.66, S*.5, S*.76); c.lineTo(S*.44, S*.76); c.closePath(); c.fillStyle = '#fff4d8'; c.fill(); c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = S*.004; c.stroke();
  // shark fin + foam
  const fx = S*.17, fy = S*.86; c.fillStyle = '#35566e'; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + S*.02, fy - S*.1, fx + S*.07, fy - S*.13); c.quadraticCurveTo(fx + S*.07, fy - S*.04, fx + S*.13, fy); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,20,40,.6)'; c.lineWidth = S*.005; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = S*.008; for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(fx + S*.065, fy + S*.005, S*(.1 + i*.04), S*(.022 + i*.01), 0, 0, T); c.stroke(); }
  // hook with line + floating item (right)
  const hx = S*.84, hy = S*.66; c.strokeStyle = '#f4f0dc'; c.lineWidth = S*.007; c.beginPath(); c.moveTo(S*.6, S*.7); c.quadraticCurveTo(S*.75, S*.74, hx, hy); c.stroke();
  c.strokeStyle = '#e8edf2'; c.lineWidth = S*.014; c.beginPath(); c.moveTo(hx, hy - S*.02); c.lineTo(hx, hy + S*.035); c.arc(hx - S*.022, hy + S*.035, S*.022, 0, Math.PI*.95); c.stroke();
  c.save(); c.translate(S*.86, S*.8); c.rotate(-.3); c.fillStyle = '#c98a4a'; c.fillRect(-S*.07, -S*.02, S*.14, S*.04); c.fillStyle = '#b57638'; c.fillRect(-S*.07, S*.025, S*.14, S*.03); c.strokeStyle = 'rgba(60,30,10,.7)'; c.lineWidth = S*.004; c.strokeRect(-S*.07, -S*.02, S*.14, S*.04); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = S*.007; c.beginPath(); c.ellipse(S*.86, S*.82, S*.1, S*.03, 0, 0, T); c.stroke();
  c.restore();
}`;
const html = `<canvas id=c></canvas><script>${drawSrc}</script>`;
const exe = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'; const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] }); const page = await browser.newPage(); await page.setContent(html);
const render = async (S, mode) => page.evaluate(({ S, mode }) => { const c = document.getElementById('c'); c.width = S; c.height = S; const x = c.getContext('2d'); x.clearRect(0, 0, S, S);
  if (mode === 'full') { drawLogo(x, S, true); }
  else if (mode === 'round') { x.save(); x.beginPath(); x.arc(S/2, S/2, S/2, 0, 6.2832); x.clip(); drawLogo(x, S, true); x.restore(); }
  else if (mode === 'fg') { x.save(); const k = .74; x.translate(S*(1-k)/2, S*(1-k)/2 - S*.015); x.scale(k, k); drawLogo(x, S, false); x.restore(); }
  else if (mode === 'rounded') { x.save(); const r = S*.2; x.beginPath(); x.moveTo(r,0); x.arcTo(S,0,S,S,r); x.arcTo(S,S,0,S,r); x.arcTo(0,S,0,0,r); x.arcTo(0,0,S,0,r); x.closePath(); x.clip(); drawLogo(x, S, true); x.restore(); }
  return c.toDataURL('image/png').split(',')[1]; }, { S, mode });
const out = (f, b64) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(b64, 'base64')); };
const res = path.join(root, 'android/apktool-template/res');
const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(dens)) { out(`${res}/mipmap-${d}/ic_launcher.png`, await render(Math.round(48*k), 'rounded')); out(`${res}/mipmap-${d}/ic_launcher_round.png`, await render(Math.round(48*k), 'round')); out(`${res}/mipmap-${d}/ic_launcher_foreground.png`, await render(Math.round(108*k), 'fg')); }
out(path.join(root, '../Store/icon-512.png'), await render(512, 'rounded')); out(path.join(root, 'art/logo-1024.png'), await render(1024, 'full')); out(path.join(root, 'art/logo-foreground-432.png'), await render(432, 'fg'));
await browser.close(); console.log('icons written');
