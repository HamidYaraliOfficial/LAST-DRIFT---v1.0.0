import { S, MT, MD } from './i18n.js';
import { G, settings, saveSettings, t_ , countItem, addItem, removeItem, stackOf, useItem, canCraft, startCraft, unlocked, tableNear, canPlace, placeStruct, salvage, putInBox, startNew, applySave, readSlot, slotInfo, deleteSlot, save, missionProgress, interact, castHook, startFishing, attackShark, islandNearestObj, nearDock, leaveIsland, enterIsland, nearestObj, atEdge, held, dist, calcPower, cellAt, hurt, bounds, addStat, addXp } from './game.js';
import { ITEMS, RECIPES, CATS, STRUCT, KIND_ITEM, COOK_MAP, BAL, xpNeed, ISLAND_DEF } from './data.js';
import { iconURL, mkCanvas, drawGlyph } from './gfx.js';
import { sfx, setVolumes, initAudio } from './audio.js';
import { resize, dropIslandSprites } from './render.js';

const $ = (s, r) => (r || document).querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const FA = '۰۱۲۳۴۵۶۷۸۹';
export const lang = () => settings.lang === 'fa' ? 0 : 1;
export const N = v => { const s = String(v); return settings.lang === 'fa' ? s.replace(/[0-9]/g, d => FA[d]) : s; };
export function t(k, ...a) { const e = S[k]; if (!e) return k; let s = e[lang()]; const args = Array.isArray(a[0]) ? a[0] : a; return s.replace(/\{(\d)\}/g, (m, i) => args[i] != null ? N(args[i]) : ''); }
export const iname = id => S['n_' + id] ? S['n_' + id][lang()] : (ITEMS[id] ? NAMES[id][lang()] : id);
const NAMES = {
  wood: ['چوب', 'Wood'], plastic: ['پلاستیک', 'Plastic'], rope: ['طناب', 'Rope'], leaf: ['برگ نخل', 'Palm Leaf'], scrap: ['قراضهٔ فلزی', 'Scrap Metal'], stone: ['سنگ', 'Stone'], sand: ['شن', 'Sand'], clay: ['خاک رس', 'Clay'], seaweed: ['جلبک', 'Seaweed'], feather: ['پر', 'Feather'], shell: ['صدف', 'Shell'], seeds: ['بذر', 'Seeds'],
  mech: ['قطعهٔ مکانیکی کمیاب', 'Rare Mech. Part'], circuit: ['برد الکترونیکی', 'Circuit Board'], fuel: ['سوخت', 'Fuel'], coconut: ['نارگیل', 'Coconut'],
  f_small: ['ماهی کوچک', 'Small Fish'], f_sardine: ['ساردین', 'Sardine'], f_tuna: ['ماهی تن', 'Tuna'], f_trop: ['ماهی گرمسیری', 'Tropical Fish'], f_rare: ['ماهی کمیاب', 'Rare Fish'], f_big: ['ماهی بزرگ اقیانوس', 'Large Ocean Fish'],
  c_small: ['ماهی کوچک کبابی', 'Grilled Small Fish'], c_sardine: ['ساردین کبابی', 'Grilled Sardine'], c_tuna: ['ماهی تن کبابی', 'Grilled Tuna'], c_trop: ['ماهی گرمسیری کبابی', 'Grilled Tropical Fish'], c_rare: ['ماهی کمیاب کبابی', 'Grilled Rare Fish'], c_big: ['ماهی بزرگ کبابی', 'Grilled Ocean Fish'],
  meat: ['گوشت خام', 'Raw Meat'], cmeat: ['گوشت کبابی', 'Cooked Meat'], fruit: ['میوهٔ گرمسیری', 'Tropical Fruit'], veg: ['سبزیجات', 'Vegetables'], vegc: ['خوراک آماده', 'Prepared Meal'], cwater: ['آب نارگیل', 'Coconut Water'], wdirty: ['آب ناسالم', 'Dirty Water'], wclean: ['آب تمیز', 'Clean Water'],
  hook: ['قلاب ساده', 'Basic Hook'], hook2: ['قلاب پیشرفته', 'Advanced Hook'], spear: ['نیزهٔ چوبی', 'Wooden Spear'], spear2: ['نیزهٔ فلزی', 'Metal Spear'], axe: ['تبر سنگی', 'Stone Axe'], hammer: ['چکش', 'Hammer'], bhammer: ['چکش ساخت‌وساز', 'Building Hammer'], cup: ['لیوان آب‌خوری', 'Drinking Cup'],
  rod: ['چوب ماهیگیری', 'Fishing Rod'], rod2: ['چوب ماهیگیری پیشرفته', 'Advanced Rod'], net: ['تور ماهیگیری', 'Fishing Net'], repair: ['جعبهٔ تعمیر', 'Repair Kit'], medkit: ['کیت پزشکی', 'Medkit'],
  b_floor: ['پایهٔ چوبی', 'Wooden Foundation'], b_floor2: ['پایهٔ تقویت‌شده', 'Reinforced Foundation'], b_purifier: ['تصفیه‌کنندهٔ آب', 'Water Purifier'], b_purifier2: ['تصفیه‌کنندهٔ پیشرفته', 'Advanced Purifier'], b_purifier3: ['سامانهٔ خودکار تولید آب', 'Auto Water System'],
  b_grill: ['منقل کوچک', 'Small Grill'], b_grill2: ['ایستگاه آشپزی', 'Cooking Station'], b_rain: ['جمع‌کنندهٔ باران', 'Rain Collector'], b_box: ['صندوق ذخیره', 'Storage Box'], b_box2: ['صندوق پیشرفته', 'Advanced Storage'], b_planter: ['گلدان کاشت', 'Small Planter'],
  b_bed: ['تخت ساده', 'Simple Bed'], b_table: ['میز ساخت', 'Crafting Table'], b_sail: ['بادبان', 'Sail'], b_anchor: ['لنگر', 'Anchor'], b_helm: ['سکان', 'Steering'], b_nav: ['تجهیزات ناوبری', 'Navigation Table'], b_motor: ['موتور', 'Motor'], b_engine: ['موتور پیشرفته', 'Advanced Engine'],
  b_radio: ['گیرندهٔ رادیویی', 'Radio Receiver'], b_antenna: ['آنتن سیگنال', 'Signal Antenna'], b_solar: ['پنل خورشیدی', 'Solar Panel'], b_wind: ['توربین بادی', 'Wind Generator'], b_torch: ['مشعل', 'Torch'], b_defnet: ['تور دفاعی', 'Defensive Net']
};
function idesc(id) {
  const it = ITEMS[id]; const k = it[2]; let s = '';
  if (id === 'hook' || id === 'hook2') s = t('d_hook'); else if (id.startsWith('spear')) s = t('d_spear'); else if (id === 'axe') s = t('d_axe'); else if (id === 'hammer' || id === 'bhammer') s = t('d_hammer'); else if (id.startsWith('rod') || id === 'net') s = t('d_rod'); else if (id === 'repair') s = t('d_repair'); else if (id === 'medkit') s = t('d_medkit'); else if (id === 'cup') s = t('d_cup');
  else s = t('d_' + k);
  if (it[4]) { const e = it[4], b = []; if (e.h) b.push(t('hunger_plus', e.h)); if (e.t) b.push(t('thirst_plus', e.t)); if (e.hp) b.push(t('health_plus', e.hp)); if (e.p) b.push(t('dirtyInfo')); s += '\n' + b.join(' · '); }
  return s;
}

/* ---------- icons ---------- */
const uiIc = {};
export function uic(name) {
  if (uiIc[name]) return uiIc[name]; const c = mkCanvas(64, 64), x = c.getContext('2d'); x.translate(32, 32); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = x.fillStyle = '#fff';
  const P = {
    bag() { x.beginPath(); x.moveTo(-14, -8); x.quadraticCurveTo(0, -24, 14, -8); x.lineTo(16, 20); x.quadraticCurveTo(0, 26, -16, 20); x.closePath(); x.fill(); x.fillStyle = '#1b5a80'; x.fillRect(-9, 4, 18, 11); x.fillStyle = '#fff'; x.fillRect(-9, -4, 18, 3); },
    hammer() { x.save(); x.rotate(.7); x.fillRect(-4, -4, 8, 30); x.fillRect(-18, -20, 36, 16); x.restore(); },
    plank() { x.save(); x.scale(1, .62); x.rotate(Math.PI / 4); x.fillRect(-18, -18, 36, 36); x.fillStyle = '#1b5a80'; x.fillRect(-18, -6, 36, 4); x.fillRect(-18, 6, 36, 4); x.restore(); },
    scroll() { x.fillRect(-14, -20, 28, 40); x.fillStyle = '#1b5a80'; x.fillRect(-8, -12, 16, 4); x.fillRect(-8, -3, 16, 4); x.fillRect(-8, 6, 10, 4); },
    compass() { x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 22, 0, 6.3); x.stroke(); x.fillStyle = '#ff6a5a'; x.beginPath(); x.moveTo(12, -12); x.lineTo(-3, -3); x.lineTo(3, 3); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-12, 12); x.lineTo(-3, -3); x.lineTo(3, 3); x.closePath(); x.fill(); },
    pause() { x.fillRect(-14, -16, 10, 32); x.fillRect(4, -16, 10, 32); },
    hook() { x.beginPath(); x.moveTo(0, -22); x.lineTo(0, 10); x.arc(-10, 10, 10, 0, Math.PI * .95); x.stroke(); x.beginPath(); x.arc(0, -22, 4, 0, 6.3); x.stroke(); },
    fish() { x.beginPath(); x.ellipse(-3, 0, 18, 10, 0, 0, 6.3); x.fill(); x.beginPath(); x.moveTo(12, 0); x.lineTo(24, -10); x.lineTo(24, 10); x.closePath(); x.fill(); x.fillStyle = '#1b5a80'; x.beginPath(); x.arc(-12, -2, 2.5, 0, 6.3); x.fill(); },
    hand() { x.beginPath(); x.arc(0, 0, 18, 0, 6.3); x.stroke(); x.beginPath(); x.moveTo(-8, 0); x.lineTo(-2, 7); x.lineTo(10, -8); x.stroke(); },
    spear() { x.save(); x.rotate(.8); x.beginPath(); x.moveTo(0, 26); x.lineTo(0, -10); x.stroke(); x.beginPath(); x.moveTo(0, -26); x.lineTo(8, -8); x.lineTo(-8, -8); x.closePath(); x.fill(); x.restore(); },
    heart() { x.fillStyle = '#ff5a6a'; x.beginPath(); x.moveTo(0, 20); x.bezierCurveTo(-34, -2, -14, -24, 0, -8); x.bezierCurveTo(14, -24, 34, -2, 0, 20); x.fill(); },
    food() { x.fillStyle = '#ffb02e'; x.beginPath(); x.arc(0, 4, 18, 0, 6.3); x.fill(); x.fillStyle = '#4caf50'; x.beginPath(); x.moveTo(0, -12); x.quadraticCurveTo(14, -26, 18, -14); x.quadraticCurveTo(6, -6, 0, -12); x.fill(); },
    drop() { x.fillStyle = '#4fc3ff'; x.beginPath(); x.moveTo(0, -24); x.bezierCurveTo(26, 4, 16, 22, 0, 22); x.bezierCurveTo(-16, 22, -26, 4, 0, -24); x.fill(); },
    bolt() { x.fillStyle = '#6be07a'; x.beginPath(); x.moveTo(6, -24); x.lineTo(-14, 4); x.lineTo(-2, 4); x.lineTo(-8, 24); x.lineTo(14, -6); x.lineTo(2, -6); x.closePath(); x.fill(); },
    check() { x.lineWidth = 8; x.beginPath(); x.moveTo(-16, 2); x.lineTo(-4, 14); x.lineTo(16, -12); x.stroke(); },
    close() { x.lineWidth = 7; x.beginPath(); x.moveTo(-14, -14); x.lineTo(14, 14); x.moveTo(14, -14); x.lineTo(-14, 14); x.stroke(); },
    rot() { x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 16, .4, 5); x.stroke(); x.beginPath(); x.moveTo(16, -12); x.lineTo(20, 2); x.lineTo(6, -2); x.closePath(); x.fill(); },
    trash() { x.fillRect(-14, -10, 28, 6); x.fillRect(-10, -4, 20, 26); x.fillRect(-4, -16, 8, 5); },
    land() { x.fillStyle = '#f4e5a8'; x.beginPath(); x.ellipse(0, 12, 26, 10, 0, 0, 6.3); x.fill(); x.fillStyle = '#6a4a22'; x.fillRect(-2, -18, 4, 30); x.fillStyle = '#4caf50'; for (let i = 0; i < 3; i++) { x.save(); x.translate(0, -18); x.rotate(i * 1.1 - 1.1); x.beginPath(); x.ellipse(10, 0, 12, 4, 0, 0, 6.3); x.fill(); x.restore(); } },
    sun() { x.fillStyle = '#ffd35a'; x.beginPath(); x.arc(0, 0, 11, 0, 6.3); x.fill(); x.strokeStyle = '#ffd35a'; x.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i * .785; x.beginPath(); x.moveTo(Math.cos(a) * 16, Math.sin(a) * 16); x.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); x.stroke(); } },
    moon() { x.fillStyle = '#e8ecff'; x.beginPath(); x.arc(0, 0, 18, 0, 6.3); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(9, -5, 15, 0, 6.3); x.fill(); },
    cloud() { x.fillStyle = '#e0e8f0'; x.beginPath(); x.arc(-8, 4, 11, 0, 6.3); x.arc(6, -2, 14, 0, 6.3); x.arc(14, 8, 9, 0, 6.3); x.fill(); x.fillRect(-8, 4, 22, 13); },
    rain() { P.cloud(); x.strokeStyle = '#6ac8ff'; x.lineWidth = 4; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(i * 10, 14); x.lineTo(i * 10 - 4, 24); x.stroke(); } },
    storm() { P.cloud(); x.fillStyle = '#ffd35a'; x.beginPath(); x.moveTo(4, 8); x.lineTo(-6, 20); x.lineTo(0, 20); x.lineTo(-4, 28); x.lineTo(8, 14); x.lineTo(2, 14); x.fill(); }
  };
  (P[name] || P.check)(); return uiIc[name] = c.toDataURL();
}
const ico = (n, c) => '<img class="ic ' + (c || '') + '" src="' + uic(n) + '">';
const itemImg = id => '<img src="' + iconURL(id, ITEMS) + '">';

/* ---------- state ---------- */
const U = { panel: null, sel: null, sto: null, cat: 'tool', rsel: null, flags: {}, toastT: 0, hud: {}, tutMsgT: 0 };
let root, hudEl, panelEl, toastEl;
export const UI = {
  t, iname, N,
  toast(k, a, kind) { const msg = S[k] ? t(k, a || []) : k; const e = h('div', 'toast ' + (kind || ''), msg); toastEl.appendChild(e); while (toastEl.children.length > 3) toastEl.removeChild(toastEl.firstChild); setTimeout(() => e.remove(), 2600); },
  pop(txt, id) { G.pops.push({ x: G.p.x, y: G.p.y, t: 0, txt }); },
  invChanged() { refreshQuick(); if (U.panel === 'inv' || U.panel === 'craft' || U.panel === 'build') renderPanel(); },
  levelUp(l) { },
  missionDone(idx, newCh) { if (newCh) { setTimeout(() => this.dialog('chapter', newCh), 600); } },
  story(k) { UI.dialog('story', k); },
  open(name, arg) { openPanel(name, arg); },
  station(c) { U.st = c; openPanel('station'); },
  startBuild, second, dialog
};
export function initUI() {
  G.ui = UI; root = $('#app'); hudEl = h('div', 'hud hidden'); hudEl.dir = 'ltr'; panelEl = h('div', 'panelwrap hidden'); toastEl = h('div', 'toasts'); const menu = h('div', 'menu hidden'); menu.id = 'menu';
  root.append(hudEl, panelEl, toastEl, menu, h('div', 'vig')); $('.vig').id = 'vig';
  buildHud(); applyLang(); fit(); window.addEventListener('resize', fit);
}
export function fit() { const f = Math.max(11, Math.min(window.innerHeight / 24.5, window.innerWidth / 48)); document.documentElement.style.fontSize = f + 'px'; resize(); }
export function applyLang() { document.documentElement.lang = settings.lang; document.documentElement.dir = settings.lang === 'fa' ? 'rtl' : 'ltr'; document.title = t('title'); if (U.panel) renderPanel(); refreshHud(); if (!G.started) showMenu(); }

/* ---------- HUD ---------- */
function bar(cls, icon) { return '<div class="stat ' + cls + '"><img src="' + uic(icon) + '"><div class="bar"><i></i></div><b></b></div>'; }
function buildHud() {
  hudEl.innerHTML = '<div class="tl"><div class="stats">' + bar('hp', 'heart') + bar('hu', 'food') + bar('th', 'drop') + bar('st', 'bolt') + '</div><div class="lvl"><span id="lvTxt"></span><div class="bar xp"><i></i></div></div><div class="clock"><img id="clkIc"><span id="clkTxt"></span></div></div>' +
    '<div class="tr">' + [['bInv', 'bag'], ['bCraft', 'hammer'], ['bBuild', 'plank'], ['bMis', 'scroll'], ['bMap', 'compass'], ['bPause', 'pause']].map(a => '<button class="rb" id="' + a[0] + '">' + '<img src="' + uic(a[1]) + '"></button>').join('') + '</div>' +
    '<div class="trk" id="trk"></div><div class="tut hidden" id="tut"><div id="tutTxt"></div><div class="tb"><button id="tutNext" class="sm"></button><button id="tutSkip" class="sm ghost"></button></div></div>' +
    '<div class="bl"><div class="joy hidden" id="joy"><i></i></div></div>' +
    '<div class="bc"><div class="quick" id="quick"></div><div class="craftbar hidden" id="cbar"><span></span><div class="bar"><i></i></div></div></div>' +
    '<div class="br"><button class="ab sm2 hidden" id="bAtk"><img src="' + uic('spear') + '"><em></em></button><button class="ab sm2" id="bFish"><img src="' + uic('fish') + '"><em></em></button><button class="ab sm2" id="bHook"><img src="' + uic('hook') + '"><em></em></button><button class="ab big" id="bAct"><img src="' + uic('hand') + '"><em></em></button></div>' +
    '<button class="land hidden" id="bLand"><img src="' + uic('land') + '"><span></span></button><button class="land back hidden" id="bLeave"><img src="' + uic('land') + '"><span></span></button>' +
    '<div class="bbar hidden" id="bbar"><span id="bbName"></span><button class="rb" id="bbRot"><img src="' + uic('rot') + '"></button><button class="rb" id="bbRem"><img src="' + uic('trash') + '"></button><button class="rb ok" id="bbOk"><img src="' + uic('check') + '"></button><button class="rb no" id="bbNo"><img src="' + uic('close') + '"></button></div>';
  $('#bInv').onclick = () => { U.flags.inv = 1; togglePanel('inv'); }; $('#bCraft').onclick = () => togglePanel('craft'); $('#bBuild').onclick = () => togglePanel('build'); $('#bMis').onclick = () => togglePanel('mis'); $('#bMap').onclick = () => togglePanel('map'); $('#bPause').onclick = () => openPanel('pause');
  $('#bAct').onclick = () => { initAudio(); interact(); }; $('#bFish').onclick = () => startFishing(); $('#bAtk').onclick = () => attackShark();
  $('#bHook').onclick = () => { G.hookMode = G.hookMode ? 0 : 1; sfx('click'); };
  $('#bLand').onclick = () => { if (G.islandNear) { dropIslandSprites; enterIsland(G.islandNear); } }; $('#bLeave').onclick = () => leaveIsland();
  $('#bbNo').onclick = () => cancelBuild(); $('#bbOk').onclick = () => confirmBuild(); $('#bbRot').onclick = () => { if (G.build) { G.build.rot++; sfx('click'); } };
  $('#bbRem').onclick = () => { if (G.build) { G.build.remove = !G.build.remove; if (G.build.remove) { G.build.cell = null; } else autoGhost(); refreshHud(); } };
  $('#tutSkip').onclick = () => { G.tutOff = 1; refreshTut(); }; $('#tutNext').onclick = () => { G.tut++; refreshTut(); }; sfxAll();
}
function sfxAll() { hudEl.addEventListener('click', e => { if (e.target.closest('button')) sfx('click'); }); }
export function showHud(on) { hudEl.classList.toggle('hidden', !on); }
function refreshQuick() {
  const q = $('#quick'); if (!q) return; q.innerHTML = '';
  G.quick.forEach((id, i) => { const n = id ? countItem(id) : 0, d = h('div', 'qs' + (i === G.qsel ? ' sel' : '') + (id && !n ? ' gone' : ''), (id ? itemImg(id) + (stackOf(id) > 1 || ITEMS[id][2] !== 'tool' ? '<b>' + N(n) + '</b>' : '') : '') + '<u>' + N(i + 1) + '</u>');
    d.onclick = () => { initAudio(); G.qsel = i; if (id && n) useItem(id); refreshQuick(); sfx('click'); }; q.appendChild(d); });
}
const WIC = ['sun', 'cloud', 'rain', 'storm', 'storm'];
function refreshHud() {
  if (!G.started) return; const p = G.p; $('#lvTxt').textContent = t('lvl') + ' ' + N(p.lvl); refreshQuick(); refreshTut(); refreshTrk();
  const per = (G.time % 24 >= 20 || G.time % 24 < 5) ? 3 : G.time % 24 < 12 ? 0 : G.time % 24 < 17 ? 1 : 2; $('#clkIc').src = uic(per === 3 ? 'moon' : WIC[G.weather.type]);
  $('#bbar').classList.toggle('hidden', !G.build); if (G.build) $('#bbName').textContent = G.build.remove ? t('remove') : iname(G.build.item);
  if (G.build) { $('#bbRem').classList.toggle('on', !!G.build.remove); $('#bbRot').style.display = G.build.remove ? 'none' : ''; $('#bbOk').style.display = G.build.remove ? 'none' : ''; }
}
function refreshTrk() {
  const e = $('#trk'); if (!e) return; if (G.mi >= MD.length) { e.textContent = ''; return; } const d = MD[G.mi], pr = Math.min(d[2], Math.floor(missionProgress(G.mi)));
  e.innerHTML = '<b>' + MT[G.mi][lang()] + '</b> <span>' + N(pr) + '/' + N(d[2]) + '</span>';
}
let hudAcc = 0, hudKey = '';
export function hudTick(dt) {
  if (!G.started) return; const p = G.p; hudAcc += dt; if (hudAcc < .08) return; hudAcc = 0;
  const hk = [G.tutOff, G.tut, !!G.build, G.mi].join(); if (hk !== hudKey) { hudKey = hk; refreshHud(); }
  const set = (c, v, mx) => { const e = $('.stat.' + c); e.querySelector('i').style.width = Math.max(0, v / mx * 100) + '%'; e.querySelector('b').textContent = N(Math.ceil(v)); e.classList.toggle('low', v / mx < .25); };
  set('hp', p.hp, 100); set('hu', p.hunger, 100); set('th', p.thirst, 100); set('st', p.stam, 100);
  $('.xp i').style.width = (p.lvl >= BAL.maxLevel ? 100 : p.xp / xpNeed(p.lvl) * 100) + '%';
  const hh = Math.floor(G.time % 24), mm = Math.floor((G.time % 1) * 60); const per = (G.time % 24 >= 20 || G.time % 24 < 5) ? 3 : G.time % 24 < 12 ? 0 : G.time % 24 < 17 ? 1 : 2;
  $('#clkTxt').textContent = t('day') + ' ' + N(G.dayNo) + ' · ' + N(String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0')) + ' · ' + t('p' + per) + ' · ' + t('w' + G.weather.type); $('#clkIc').src = uic(per === 3 ? 'moon' : WIC[G.weather.type]);
  const low = Math.min(p.hp, p.hunger, p.thirst) < 20 ? 1 : 0; $('#vig').style.opacity = low ? .35 + Math.sin(G.clock * 4) * .12 : p.dmgT > 0 ? .5 : 0;
  const oc = G.scene === 'ocean';
  $('#bHook').style.display = oc ? '' : 'none'; $('#bFish').style.display = oc ? '' : 'none'; $('#bHook').classList.toggle('on', !!G.hookMode); $('#bFish').classList.toggle('on', !!G.fish); $('#bAtk').classList.toggle('hidden', !(oc && G.shark));
  $('#bLand').classList.toggle('hidden', !(oc && G.islandNear && !G.build)); if (G.islandNear) $('#bLand span').textContent = t('land') + ' · ' + t('i_' + G.islandNear.type);
  const lv = !oc && G.cur && nearDock(); $('#bLeave').classList.toggle('hidden', !lv); if (lv) $('#bLeave span').textContent = t('leave');
  $('#bBuild').style.display = oc ? '' : 'none';
  let lbl = t('interact'), ic = 'hand'; if (G.fish) { lbl = G.fish.st === 'bite' ? t('fish') + '!' : t('cancel'); ic = 'fish'; } else if (!oc && G.cur) { const o = islandNearestObj(1.6); G.nearObj = o; lbl = o ? t('o_' + (o.k === 'palm' || o.k === 'pine' ? 'tree' : o.k === 'ore' ? 'rock' : o.k === 'mono' ? 'mono' : o.k)) : (nearDock() ? t('leave') : t('interact')); } else if (oc) { const c = nearestObj(); lbl = c ? iname(KIND_ITEM[c.obj.k]) : atEdge() && countItem('cup') ? t('scoop') : t('interact'); }
  $('#bAct em').textContent = lbl; $('#bAct img').src = uic(ic); $('#bFish em').textContent = t('fish'); $('#bHook em').textContent = t('hook'); $('#bAtk em').textContent = t('attack');
  $('#bAct').classList.toggle('pulse', !!(G.fish && G.fish.st === 'bite'));
  const j = G.craftJob, cb = $('#cbar'); cb.classList.toggle('hidden', !j); if (j) { cb.querySelector('i').style.width = j.t / j.r.time * 100 + '%'; cb.querySelector('span').textContent = iname(j.r.out); }
  if (U.panel === 'station') updateStation(); if (U.panel === 'craft' && U.craftDirty !== G.craftJob) { U.craftDirty = G.craftJob; renderPanel(); }
  const joy = G.joy; $('#joy').classList.toggle('hidden', !joy); if (joy) { const e = $('#joy'); e.style.left = joy.cx + 'px'; e.style.top = joy.cy + 'px'; const k = e.querySelector('i'); k.style.transform = 'translate(' + joy.dx + 'px,' + joy.dy + 'px)'; }
}
export function second() { tutorialTick(); refreshTrk(); }

/* ---------- tutorial ---------- */
const TUT = [() => 0, () => G.walked >= 3, () => (G.stats.cast || 0) >= 1, () => (G.stats.collect_wood || 0) >= 6 && (G.stats.collect_plastic || 0) >= 6, () => U.flags.inv, () => (G.stats.craft_hammer || 0) >= 1, () => (G.stats.build_b_floor || 0) >= 1, () => (G.stats.build_b_purifier || 0) >= 1, () => (G.stats.drinkc || 0) >= 1, () => (G.stats.build_b_grill || 0) >= 1, () => (G.stats.cook || 0) >= 1, () => (G.stats.build_b_box || 0) >= 1, () => 0];
const TUT_HL = [[], ['#joy'], ['#bHook'], [], ['#bInv'], ['#bCraft'], ['#bBuild'], ['#bBuild'], ['#bAct'], ['#bCraft'], ['#bAct'], ['#bBuild'], []];
function tutorialTick() { if (!G.started || G.tutOff || G.tut >= 13) return; if (G.tut > 0 && G.tut < 12 && TUT[G.tut]()) { G.tut++; sfx('pickup'); refreshTut(); } if (G.tut === 12 && G.stats.island) { G.tut = 13; refreshTut(); } }
function refreshTut() {
  const e = $('#tut'); document.querySelectorAll('.hl').forEach(x => x.classList.remove('hl')); if (!e) return; const on = G.started && !G.tutOff && G.tut < 13 && !U.panelBlock; e.classList.toggle('hidden', !on); if (!on) { if (G.started && !G.tutOff && G.tut === 13 && !G.tutDone) { G.tutDone = 1; UI.toast('tuDone', 0, 'good'); } return; }
  $('#tutTxt').textContent = N(G.tut + 1) + '/' + N(13) + ' · ' + t('tu' + (G.tut + 1)); const nx = $('#tutNext'); nx.style.display = G.tut === 0 || G.tut === 12 ? '' : 'none'; nx.textContent = t('next'); $('#tutSkip').textContent = t('skip');
  (TUT_HL[G.tut] || []).forEach(s => { const x = $(s); x && x.classList.add('hl'); });
  if (G.tut === 5 || G.tut === 7 || G.tut === 9) { $('#bCraft').classList.add('hl'); }
  if (G.tut === 6 || G.tut === 7 || G.tut === 9 || G.tut === 11) $('#bBuild').classList.add('hl');
}

/* ---------- panels ---------- */
function togglePanel(n) { if (U.panel === n) closePanel(); else openPanel(n); }
export function closePanel() { U.panel = null; U.sel = null; U.sto = null; U.st = null; panelEl.classList.add('hidden'); panelEl.innerHTML = ''; if (G.started) G.paused = false; refreshTut(); }
function openPanel(name, arg) {
  if (name === 'inv' && arg) U.sto = arg; if (name !== 'inv' && name !== 'station') U.sto = null; if (name === 'build') { U.bsel = null; }
  U.panel = name; if (name === 'pause' || name === 'set') G.paused = true; panelEl.classList.remove('hidden'); G.build && name !== 'build' && null; renderPanel(); sfx('click'); refreshTut();
}
function frame(title, body, extra) {
  const f = h('div', 'pbox' + (extra ? ' ' + extra : '')); f.dir = settings.lang === 'fa' ? 'rtl' : 'ltr';
  f.innerHTML = '<div class="phead"><h2>' + title + '</h2><button class="rb" id="pClose"><img src="' + uic('close') + '"></button></div><div class="pbody"></div>'; $('.pbody', f).appendChild(body); return f;
}
function renderPanel() {
  if (!U.panel) return; panelEl.innerHTML = ''; let f;
  switch (U.panel) { case 'inv': f = panelInv(); break; case 'craft': f = panelCraft(); break; case 'build': f = panelBuild(); break; case 'mis': f = panelMis(); break; case 'map': f = panelMap(); break; case 'pause': f = panelPause(); break; case 'set': f = panelSettings(); break; case 'station': f = panelStation(); break; case 'credits': f = panelCredits(); break; default: return; }
  panelEl.appendChild(f); const c = $('#pClose', f); if (c) c.onclick = () => { if (U.panel === 'set' && !G.started) { closePanel(); showMenu(); return; } if (U.panel === 'credits' && !G.started) { closePanel(); showMenu(); return; } closePanel(); sfx('click'); };
}
/* inventory */
function slotEl(arr, i, where) {
  const s = arr[i], d = h('div', 'slot' + (s ? '' : ' empty') + (U.sel && U.sel.w === where && U.sel.i === i ? ' sel' : ''), s ? itemImg(s.id) + (s.n > 1 ? '<b>' + N(s.n) + '</b>' : '') : ''); d.dataset.w = where; d.dataset.i = i;
  if (s) { d.onpointerdown = e => dragStart(e, arr, i, where, d); } return d;
}
let drag = null;
function dragStart(e, arr, i, where, el) {
  drag = { arr, i, where, x: e.clientX, y: e.clientY, moved: 0, ghost: null }; const mv = ev => {
    if (!drag) return; if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 10 && !drag.ghost) { drag.moved = 1; const g = el.cloneNode(true); g.classList.add('ghost'); document.body.appendChild(g); drag.ghost = g; } if (drag.ghost) { drag.ghost.style.left = ev.clientX + 'px'; drag.ghost.style.top = ev.clientY + 'px'; } };
  const up = ev => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); const d = drag; drag = null; if (!d) return; if (d.ghost) d.ghost.remove();
    if (d.moved) { const t = document.elementFromPoint(ev.clientX, ev.clientY), se = t && t.closest('.slot'); if (se) { const dw = se.dataset.w, di = +se.dataset.i, dst = dw === 'inv' ? G.inv : U.sto.obj.d.inv; moveSlot(d.arr, d.i, dst, di); } renderPanel(); refreshQuick(); }
    else slotTap(d.arr, d.i, d.where); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
}
function moveSlot(a, i, b, j) { if (a === b && i === j) return; const s = a[i], t = b[j]; if (!s) return; if (!t) { b[j] = s; a[i] = null; } else if (t.id === s.id) { const m = stackOf(s.id), mv = Math.min(m - t.n, s.n); t.n += mv; s.n -= mv; if (s.n <= 0) a[i] = null; } else { a[i] = t; b[j] = s; } }
function slotTap(arr, i, where) {
  const s = arr[i]; if (!s) return; sfx('click');
  if (U.sto) { if (where === 'inv') { const left = putInBox(U.sto.obj.d.inv, s.id, s.n); if (left === s.n) return UI.toast('noSpace', 0, 'warn'); s.n = left; if (!left) arr[i] = null; } else { const left = addItem(s.id, s.n, true); s.n = left; if (!left) arr[i] = null; } renderPanel(); refreshQuick(); return; }
  U.sel = { w: where, i }; renderPanel();
}
function panelInv() {
  const body = h('div', 'invwrap'); const left = h('div', 'invgrid'); G.inv.forEach((_, i) => left.appendChild(slotEl(G.inv, i, 'inv'))); const right = h('div', 'invside');
  if (U.sto) { const box = U.sto.obj.d.inv, g = h('div', 'invgrid sto'); box.forEach((_, i) => g.appendChild(slotEl(box, i, 'box'))); right.append(h('div', 'cap', t('storage')), g); }
  else { const s = U.sel && G.inv[U.sel.i]; if (!s) right.innerHTML = '<div class="hint">' + t('inventory') + '</div>'; else {
    const id = s.id, it = ITEMS[id]; right.innerHTML = '<div class="det"><div class="dh">' + itemImg(id) + '<div><h3>' + iname(id) + '</h3><small>' + t('k_' + it[2]) + ' · ' + t('qty') + ' ' + N(s.n) + '</small></div></div><p>' + idesc(id).replace(/\n/g, '<br>') + '</p></div>';
    const bt = h('div', 'btns'); const mk = (txt, fn, cls) => { const b = h('button', 'sm ' + (cls || ''), txt); b.onclick = () => { fn(); sfx('click'); }; bt.appendChild(b); };
    if (it[4]) mk(it[2] === 'water' || id === 'cwater' ? t('drink') : t('eat'), () => { useItem(id); }); else if (it[2] === 'build') mk(t('place'), () => { closePanel(); startBuild(id); }); else if (id === 'repair') mk(t('use'), () => { useItem(id); }); else if (it[2] === 'tool') mk(t('use'), () => { useItem(id); renderPanel(); });
    if (s.n > 1) mk(t('split'), () => { const half = s.n >> 1, e = G.inv.findIndex(x => !x); if (e >= 0) { s.n -= half; G.inv[e] = { id, n: half }; renderPanel(); } }, 'ghost'); mk(t('discard') + ' ×1', () => { removeItem(id, 1); if (!G.inv[U.sel.i]) U.sel = null; renderPanel(); }, 'ghost'); if (s.n > 1) mk(t('discard') + ' ' + t('all'), () => { G.inv[U.sel.i] = null; U.sel = null; renderPanel(); refreshQuick(); }, 'ghost');
    right.appendChild(bt); const q = h('div', 'qrow', '<span>' + t('assign') + '</span>'); for (let k = 0; k < 6; k++) { const b = h('button', 'qb' + (G.quick[k] === id ? ' on' : ''), N(k + 1)); b.onclick = () => { G.quick[k] = G.quick[k] === id ? null : id; renderPanel(); refreshQuick(); }; q.appendChild(b); } right.appendChild(q); } }
  body.append(left, right); return frame(U.sto ? t('storage') : t('inventory'), body, 'wide');
}
/* crafting */
function panelCraft() {
  const body = h('div', 'craftwrap'), tabs = h('div', 'tabs'); CATS.forEach(c => { const b = h('button', 'tab' + (U.cat === c ? ' on' : ''), t('c_' + c)); b.onclick = () => { U.cat = c; U.rsel = null; renderPanel(); sfx('click'); }; tabs.appendChild(b); });
  const list = RECIPES.filter(r => r.cat === U.cat), grid = h('div', 'rgrid'); list.forEach(r => { const st = canCraft(r), lock = !unlocked(r), d = h('div', 'rc' + (U.rsel === r ? ' sel' : '') + (lock ? ' lock' : st === 'ok' ? ' ok' : ''), itemImg(r.out) + (lock ? '<u>' + t('lvl') + ' ' + N(r.lvl) + '</u>' : '') + (r.n > 1 ? '<b>×' + N(r.n) + '</b>' : '')); d.onclick = () => { U.rsel = r; renderPanel(); sfx('click'); }; grid.appendChild(d); });
  const det = h('div', 'rdet'); const r = U.rsel && U.rsel.cat === U.cat ? U.rsel : null;
  if (!r) det.innerHTML = '<div class="hint">' + t('crafting') + '</div>'; else {
    const st = canCraft(r); let ing = ''; for (const k in r.ing) { const have = countItem(k); ing += '<div class="ing' + (have >= r.ing[k] ? ' ok' : ' no') + '">' + itemImg(k) + '<span>' + iname(k) + '</span><b>' + N(have) + '/' + N(r.ing[k]) + '</b></div>'; }
    det.innerHTML = '<div class="dh">' + itemImg(r.out) + '<div><h3>' + iname(r.out) + (r.n > 1 ? ' ×' + N(r.n) : '') + '</h3><small>' + t('c_' + r.cat) + ' · ' + t('time') + ' ' + N(r.time) + 's' + (r.tbl ? ' · ' + iname('b_table') : '') + '</small></div></div><p>' + idesc(r.out).replace(/\n/g, '<br>') + '</p><div class="ings"><small>' + t('req') + '</small>' + ing + '</div>';
    const b = h('button', 'big ' + (st === 'ok' ? '' : 'dis'), !unlocked(r) ? t('locked', r.lvl) : st === 'table' ? t('needTable') : st === 'busy' ? t('progress') : t('craft')); b.onclick = () => { if (startCraft(r)) { renderPanel(); } }; det.appendChild(b);
    if (ITEMS[r.out][2] !== 'res' && countItem(r.out)) det.insertAdjacentHTML('beforeend', '<small class="own">' + t('owned') + ': ' + N(countItem(r.out)) + '</small>');
  }
  const mid = h('div', 'cmid'); mid.append(tabs, grid); body.append(mid, det); return frame(t('crafting'), body, 'wide');
}
/* build */
function panelBuild() {
  const body = h('div', 'buildwrap'), grid = h('div', 'rgrid'); const items = Object.keys(ITEMS).filter(id => ITEMS[id][2] === 'build' && countItem(id) > 0);
  items.forEach(id => { const d = h('div', 'rc ok', itemImg(id) + '<b>×' + N(countItem(id)) + '</b>'); d.onclick = () => { closePanel(); startBuild(id); }; const w = h('div', 'bcell'); w.append(d, h('small', '', iname(id))); grid.appendChild(w); });
  if (!items.length) grid.innerHTML = '<div class="hint">' + t('d_build') + '<br>' + t('crafting') + ' → ' + t('c_build') + '</div>';
  const rem = h('button', 'big ghost', t('remove')); rem.onclick = () => { closePanel(); startBuild(null, true); }; body.append(grid, rem); return frame(t('build'), body);
}
export function startBuild(item, remove) {
  if (G.scene !== 'ocean') return UI.toast('notnow', 0, 'warn'); if (!countItem('hammer') && !countItem('bhammer')) { UI.toast('needHammer', 0, 'warn'); sfx('err'); return; }
  const st = item && STRUCT[item]; G.build = { item, k: st && st.k, fl: st && st.floor, rot: 0, cell: null, ok: false, remove: !!remove }; if (!remove) autoGhost(); G.hookMode = 0; refreshHud(); sfx('click');
}
export function autoGhost() { const b = G.build; if (!b || b.remove) return; const px = Math.round(G.p.x), py = Math.round(G.p.y); let best = null, bd = 1e9; for (let x = -11; x <= 11; x++) for (let y = -11; y <= 11; y++) { if (!canPlace(b.item, x, y)) continue; const d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = { x, y }; } } b.cell = best || { x: px, y: py }; b.ok = canPlace(b.item, b.cell.x, b.cell.y); }
export function setGhost(x, y) { const b = G.build; if (!b) return; if (b.remove) { const c = cellAt(x, y); if (c) { salvage(x, y); bounds(); refreshQuick(); } return; } b.cell = { x, y }; b.ok = canPlace(b.item, x, y); }
function confirmBuild() { const b = G.build; if (!b || !b.cell || b.remove) return; if (placeStruct(b.item, b.cell.x, b.cell.y, b.rot)) { if (countItem(b.item) > 0) autoGhost(); else cancelBuild(); refreshQuick(); } }
export function cancelBuild() { G.build = null; refreshHud(); }
/* missions */
function panelMis() {
  const body = h('div', 'miswrap'); let ch = 0;
  MD.forEach((d, i) => { if (d[5] !== ch) { ch = d[5]; body.appendChild(h('h4', '', t('chapter', ch) + ' — ' + t('ch' + ch))); }
    const done = i < G.mi, cur = i === G.mi, pr = done ? d[2] : cur ? Math.min(d[2], Math.floor(missionProgress(i))) : 0;
    let goal = d[0] === 'level' || d[0] === 'day' ? t('g_' + d[0], '', d[2]) : d[0] === 'mystery' ? t('g_mystery') : d[0] === 'mono' ? t('g_mono') : (S['g_' + d[0]] ? t('g_' + d[0], d[0] === 'collect' || d[0] === 'craft' || d[0] === 'build' ? iname(d[1]) : '', d[2]) : '');
    if (d[0] === 'craft') goal = t('g_craft', iname(d[1])); if (d[0] === 'collect' || d[0] === 'build') goal = t('g_' + d[0], iname(d[1]), d[2]);
    const rw = Object.keys(d[6]).map(k => N(d[6][k]) + '× ' + iname(k)).concat([N(d[4]) + ' XP']).join(' · ');
    const row = h('div', 'mi' + (done ? ' done' : cur ? ' cur' : ' lock'), '<div class="mh"><b>' + N(i + 1) + '. ' + MT[i][lang()] + '</b>' + (done ? '<img src="' + uic('check') + '">' : '') + '</div><div class="mg">' + goal + '</div>' + (cur ? '<div class="bar"><i style="width:' + (pr / d[2] * 100) + '%"></i></div><small>' + N(pr) + '/' + N(d[2]) + '</small>' : '') + '<small class="rw">' + t('reward') + ': ' + rw + '</small>'); body.appendChild(row); });
  if (G.mi >= MD.length) body.appendChild(h('div', 'hint', t('giveup'))); return frame(t('missions'), body);
}
/* map */
function panelMap() {
  const body = h('div', 'mapwrap'), cv = h('canvas', 'mapcv'); cv.width = 520; cv.height = 300; body.append(cv, h('small', '', t('mapHint')));
  setTimeout(() => { const x = cv.getContext('2d'); let nav = 0; G.raft.forEach(c => { if (c.obj && c.obj.k === 'nav') nav = 1; }); const R = nav ? 40 : 16; x.fillStyle = '#0b3a66'; x.fillRect(0, 0, 520, 300); x.strokeStyle = 'rgba(120,200,255,.25)'; for (let r = 1; r <= 3; r++) { x.beginPath(); x.ellipse(260, 150, 240 * r / 3, 135 * r / 3, 0, 0, 6.3); x.stroke(); }
    x.fillStyle = '#fff'; x.font = 'bold 14px Vazirmatn,sans-serif'; x.textAlign = 'center'; x.fillText(t('you'), 260, 144); x.fillStyle = '#d3924f'; x.fillRect(254, 150, 12, 8);
    G.islands.forEach(s => { const d = Math.hypot(s.x, s.y); if (d > R) return; const px = 260 + s.x / R * 240, py = 150 + s.y / R * 135; x.fillStyle = '#f4e5a8'; x.beginPath(); x.arc(px, py, 7 + s.N * .4, 0, 6.3); x.fill(); x.fillStyle = '#fff'; x.fillText((nav ? t('i_' + s.type) + ' · ' : '') + N(Math.round(d)) + 'm', px, py - 12); });
    const fv = [Math.cos(G.flowAng * Math.PI / 4), Math.sin(G.flowAng * Math.PI / 4)]; x.strokeStyle = '#6ae0ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(260, 150); x.lineTo(260 + fv[0] * 40, 150 + fv[1] * 40); x.stroke(); }, 0);
  return frame(t('map'), body);
}
/* pause + settings */
function panelPause() {
  const b = h('div', 'menucol'); const add = (txt, fn, c) => { const e = h('button', 'big ' + (c || ''), txt); e.onclick = () => { sfx('click'); fn(); }; b.appendChild(e); };
  add(t('resume'), closePanel); add(t('saveNow'), () => { save(); }); add(t('settings'), () => openPanel('set')); add(t('mainMenu'), () => { save(1); closePanel(); G.started = false; G.paused = true; showHud(false); showMenu(); }, 'ghost'); return frame(t('pause'), b, 'narrow');
}
function panelSettings() {
  const b = h('div', 'setwrap'), row = (label, el) => { const r = h('div', 'srow', '<span>' + label + '</span>'); r.appendChild(el); b.appendChild(r); };
  const lg = h('div', 'seg'); ['fa', 'en'].forEach(l => { const e = h('button', 'segb' + (settings.lang === l ? ' on' : ''), t(l)); e.onclick = () => { settings.lang = l; saveSettings(); applyLang(); }; lg.appendChild(e); }); row(t('language'), lg);
  [['music', 'music'], ['sfx', 'sfx'], ['ambient', 'ambient']].forEach(([k, lb]) => { const s = h('input'); s.type = 'range'; s.min = 0; s.max = 100; s.value = settings[k] * 100; s.oninput = () => { settings[k] = s.value / 100; setVolumes(settings); saveSettings(); }; row(t(lb), s); });
  const gs = h('div', 'seg'); ['low', 'med', 'high'].forEach((l, i) => { const e = h('button', 'segb' + (settings.gfx === i ? ' on' : ''), t(l)); e.onclick = () => { settings.gfx = i; G.quality = i; saveSettings(); resize(); renderPanel(); }; gs.appendChild(e); }); row(t('graphics'), gs);
  if (G.started) { const tt = h('button', 'sm ' + (G.tutOff ? 'ghost' : ''), G.tutOff ? t('yes') : t('no')); tt.textContent = (G.tutOff ? '✗ ' : '✓ ') + t('tutorialOff'); tt.onclick = () => { G.tutOff = G.tutOff ? 0 : 1; if (!G.tutOff && G.tut >= 13) G.tut = 0; renderPanel(); refreshTut(); }; row(t('tutorialOff'), tt); }
  b.appendChild(h('small', '', t('gfxNote'))); return frame(t('settings'), b, 'narrow');
}
function panelCredits() { const b = h('div', 'cred', t('creditsText').replace(/\n/g, '<br>')); return frame(t('credits'), b, 'narrow'); }
/* stations */
function panelStation() { const c = U.st; if (!c || !c.obj) return frame('', h('div'), 'narrow'); const o = c.obj, d = o.d, k = o.k, body = h('div', 'stwrap'); body.id = 'stbody'; U.stBody = body; fillStation(body, c); return frame(iname(KIND_ITEM[k]), body, 'narrow'); }
function updateStation() { const c = U.st; if (!c || !c.obj || !U.stBody) return; U.stTick = (U.stTick || 0) + 1; if (U.stTick % 4 === 0) { const sc = U.stBody.scrollTop; U.stBody.innerHTML = ''; fillStation(U.stBody, c); U.stBody.scrollTop = sc; } }
function fillStation(body, c) {
  const o = c.obj, d = o.d, k = o.k, add = (html, cls) => { const e = h('div', cls || 'strow', html); body.appendChild(e); return e; }, btn = (txt, fn, cls) => { const b = h('button', 'big ' + (cls || ''), txt); b.onclick = () => { sfx('click'); fn(); }; body.appendChild(b); return b; };
  const prog = (v, mx) => '<div class="bar"><i style="width:' + Math.min(100, v / mx * 100) + '%"></i></div>';
  if (k === 'purifier' || k === 'purifier2') {
    const T = k === 'purifier' ? BAL.purifyTime : BAL.purify2Time; add(itemImg('wdirty') + '<span>' + t('inputWater') + '</span><b>' + N(d.dirty) + '/' + N(BAL.purifyCap) + '</b>'); add(prog(d.p, T)); add(itemImg('wclean') + '<span>' + t('output') + '</span><b>' + N(d.clean) + '</b>');
    btn(t('inputWater') + ' (' + N(countItem('wdirty')) + ')', () => { const n = Math.min(countItem('wdirty'), BAL.purifyCap - d.dirty); if (n > 0) { removeItem('wdirty', n); d.dirty += n; } else UI.toast(countItem('wdirty') ? 'full' : 'needCup', 0, 'warn'); }); btn(t('collect'), () => { if (d.clean > 0) { const left = addItem('wclean', d.clean); d.clean = left; } });
  } else if (k === 'purifier3') { add(itemImg('wclean') + '<span>' + t('output') + '</span><b>' + N(d.clean) + '</b>'); add('<span>' + t('power') + ': ' + (G.power >= .5 ? 'OK' : t('noPower')) + '</span>'); btn(t('collect'), () => { if (d.clean > 0) d.clean = addItem('wclean', d.clean); }); }
  else if (k === 'grill' || k === 'grill2') {
    const cap = k === 'grill' ? BAL.grillCap : BAL.grill2Cap, T = k === 'grill' ? BAL.grillTime : BAL.grill2Time; add('<span>' + t('cook') + '</span><b>' + N(d.q.length) + '/' + N(cap) + '</b>'); if (d.q.length) add(itemImg(d.q[0].id) + prog(d.q[0].t, T));
    Object.keys(COOK_MAP).forEach(id => { const n = countItem(id); if (!n) return; const r = h('div', 'strow', itemImg(id) + '<span>' + iname(id) + '</span><b>' + N(n) + '</b>'); const b = h('button', 'sm', t('cook')); b.onclick = () => { if (d.q.length >= cap) return UI.toast('full', 0, 'warn'); removeItem(id, 1); d.q.push({ id, t: 0 }); sfx('click'); }; r.appendChild(b); body.appendChild(r); });
    let any = 0; for (const id in d.out) if (d.out[id]) { any = 1; add(itemImg(id) + '<span>' + iname(id) + '</span><b>×' + N(d.out[id]) + '</b>'); } btn(t('collect'), () => { for (const id in d.out) { const left = addItem(id, d.out[id]); const got = d.out[id] - left; d.out[id] = left; if (got > 0) { addStat2('cook', got); } } });
  } else if (k === 'box' || k === 'box2') { closePanel(); U.sto = c; U.panel = 'inv'; panelEl.classList.remove('hidden'); renderPanel(); return; }
  else if (k === 'helm') { add('<span>' + t('heading') + '</span><b>' + N(G.flowAng * 45) + '°</b>'); add('<span>' + t('speed') + '</span><b>' + N(G.speed.toFixed(1)) + '</b>'); const r = h('div', 'btns'); [-1, 1].forEach(s => { const b = h('button', 'big', s < 0 ? '⟲' : '⟳'); b.onclick = () => { G.flowAng = (G.flowAng + s + 8) % 8; sfx('build'); }; r.appendChild(b); }); body.appendChild(r); btn(G.anchored ? t('anchorOff') : t('anchorOn'), () => { G.anchored = G.anchored ? 0 : 1; }); }
  else if (k === 'motor' || k === 'engine') { add(itemImg('fuel') + '<span>' + t('addFuel') + '</span><b>' + N(Math.floor(d.fuel)) + '/' + N(BAL.motorFuel) + '</b>'); add(prog(d.fuel, BAL.motorFuel)); btn(t('addFuel') + ' (' + N(countItem('fuel')) + ')', () => { const n = Math.min(countItem('fuel'), Math.floor(BAL.motorFuel - d.fuel) / 8 | 0 || 1); if (countItem('fuel') > 0 && d.fuel < BAL.motorFuel) { removeItem('fuel', 1); d.fuel = Math.min(BAL.motorFuel, d.fuel + 10); } else UI.toast('noFuel', 0, 'warn'); }); btn(d.on ? 'OFF' : 'ON', () => { if (d.fuel <= 0) return UI.toast('noFuel', 0, 'warn'); d.on = d.on ? 0 : 1; }, d.on ? 'ghost' : ''); }
  else if (k === 'radio') { let ant = 0; G.raft.forEach(q => { if (q.obj && q.obj.k === 'antenna') ant = 1; }); add('<span>' + t('power') + ': ' + (G.power >= .5 ? 'OK' : '✗') + ' · ' + iname('b_antenna') + ': ' + (ant ? 'OK' : '✗') + '</span>'); btn(t('radio'), () => { if (!ant || G.power < .5) { sfx('err'); return UI.toast('needRadio', 0, 'warn'); } d.on = 1; sfx('radio'); UI.toast('signalSent', 0, 'good'); addStat('signal'); addXp(60); save(1); }); }
}
function addStat2(k, n) { addStat(k, n); }
/* ---------- dialogs ---------- */
export function dialog(kind, arg) {
  const wrap = h('div', 'dlgwrap'), box = h('div', 'dlg'); box.dir = settings.lang === 'fa' ? 'rtl' : 'ltr'; wrap.appendChild(box); let title = '', body = '', btns = [];
  if (kind === 'chapter') { title = t('chapter', arg) + ' — ' + t('ch' + arg); body = t('story' + arg); btns = [[t('ok'), 1]]; sfx('mission'); }
  else if (kind === 'story') { title = t('title'); body = t(arg); btns = [[t('ok'), 1]]; }
  else if (kind === 'respawn') { title = t('health'); body = t('sleepOk'); btns = [[t('ok'), 1]]; }
  else if (kind === 'confirm') { title = t('sure'); body = ''; btns = [[t('yes'), 1, 'warn'], [t('no'), 0, 'ghost']]; }
  box.innerHTML = '<h3>' + title + '</h3><p>' + body.replace(/\n/g, '<br>') + '</p>'; const row = h('div', 'btns'); btns.forEach(b => { const e = h('button', 'big ' + (b[2] || ''), b[0]); e.onclick = () => { wrap.remove(); G.paused = U.wasPaused; if (arg && arg.fn && b[1]) arg.fn(); sfx('click'); }; row.appendChild(e); }); box.appendChild(row);
  U.wasPaused = G.paused; if (kind !== 'respawn') G.paused = true; root.appendChild(wrap);
}
/* ---------- main menu ---------- */
let menuView = 'main';
export function showMenu(view) {
  menuView = view || 'main'; const m = $('#menu'); m.classList.remove('hidden'); m.dir = settings.lang === 'fa' ? 'rtl' : 'ltr'; showHud(false); closePanel(); G.paused = true; m.innerHTML = '';
  const add = (txt, fn, cls) => { const b = h('button', 'big ' + (cls || ''), txt); b.onclick = () => { initAudio(); sfx('click'); fn(); }; col.appendChild(b); return b; }; const col = h('div', 'menucol');
  const head = h('div', 'mhead', '<img class="mlogo" src="logo.png"><h1>' + t('title') + '</h1><div class="sub">' + t('sub') + '</div><div class="dev">Hamid Yarali · حمید یارعلی</div>'); m.appendChild(head);
  const any = [0, 1, 2].map(i => slotInfo(i));
  if (menuView === 'main') {
    const last = settings.lastSave; if (any[last] && !any[last].bad) add(t('cont'), () => loadSlot(last)); add(t('newGame'), () => showMenu('new')); add(t('loadGame'), () => showMenu('load')); add(t('settings'), () => { m.classList.add('hidden'); openPanel('set'); });
    const lg = add(t('language') + ': ' + (settings.lang === 'fa' ? 'English' : 'فارسی'), () => { settings.lang = settings.lang === 'fa' ? 'en' : 'fa'; saveSettings(); applyLang(); }, 'ghost'); add(t('credits'), () => { m.classList.add('hidden'); openPanel('credits'); }, 'ghost'); add(t('exit'), () => { try { if (window.AndroidBridge && window.AndroidBridge.exit) window.AndroidBridge.exit(); else window.close(); } catch (e) { } }, 'ghost');
  } else { const slots = h('div', 'slots'); for (let i = 0; i < 3; i++) { const s = any[i], d = h('div', 'sl' + (s && !s.bad ? ' used' : ''), '<b>' + t('slot') + ' ' + N(i + 1) + '</b>' + (s ? (s.bad ? '<small>⚠ ' + t('corruptFail') + '</small>' : '<small>' + t('lvl') + ' ' + N(s.lvl) + ' · ' + t('day') + ' ' + N(s.day) + '</small><small>' + new Date(s.t).toLocaleString(settings.lang === 'fa' ? 'fa-IR' : 'en-GB') + '</small>') : '<small>' + t('empty') + '</small>'));
      const bt = h('div', 'btns'); if (menuView === 'new') { const b = h('button', 'sm', t('newGame')); b.onclick = () => { const go = () => { newGame(i); }; if (s) dialog('confirm', { fn: go }); else go(); }; bt.appendChild(b); } else if (s && !s.bad) { const b = h('button', 'sm', t('load')); b.onclick = () => loadSlot(i); bt.appendChild(b); }
      if (s) { const dl = h('button', 'sm ghost', t('del')); dl.onclick = () => dialog('confirm', { fn: () => { deleteSlot(i); showMenu(menuView); } }); bt.appendChild(dl); } d.appendChild(bt); slots.appendChild(d); } col.appendChild(slots); add(t('back'), () => showMenu(), 'ghost'); }
  m.appendChild(col);
}
function newGame(i) { startNew(i); $('#menu').classList.add('hidden'); showHud(true); refreshHud(); G.camInit = 0; setVolumes(settings); }
function loadSlot(i) { const r = readSlot(i); if (!r.data) { UI.toast('corruptFail', 0, 'bad'); return; } applySave(r.data, i); $('#menu').classList.add('hidden'); showHud(true); refreshHud(); G.camInit = 0; if (r.recovered) UI.toast('corrupt', 0, 'warn'); setVolumes(settings); }
export function backPressed() {
  if (document.querySelector('.dlgwrap')) { document.querySelector('.dlgwrap').remove(); G.paused = U.wasPaused; return 'busy'; }
  if (!G.started) { if (U.panel) { if (U.panel === 'set' || U.panel === 'credits') { closePanel(); showMenu(); } return 'menu'; } if (menuView !== 'main') { showMenu(); return 'menu'; } return 'exit'; }
  if (G.build) { cancelBuild(); return 'menu'; } if (U.panel === 'pause') { closePanel(); return 'game'; } if (U.panel === 'set') { openPanel('pause'); return 'menu'; } if (U.panel) { closePanel(); return 'menu'; } openPanel('pause'); return 'game';
}
export function pauseApp() { if (G.started) save(1); }
