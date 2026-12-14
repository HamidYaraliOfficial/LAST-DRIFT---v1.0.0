// Central balance + item / recipe / structure data. Names live in i18n.js
export const BAL = {
  dayMinutes: 15, startHour: 7, graceSeconds: 600, graceFactor: 0.5,
  hungerRate: 0.12, thirstRate: 0.16, staminaRegen: 9, runDrain: 9, swimDrain: 6, healthRegen: 0.35, starveDmg: 0.9, thirstDmg: 1.1,
  walk: 2.3, run: 3.5, swim: 1.5, islandWalk: 2.6, islandRun: 4.0,
  spawnEvery: 1.5, maxFloat: [10, 14, 18], hookRange: [6.8, 9.5], hookSpeed: 11, hookReel: 8, hookCooldown: 0.3,
  flowBase: 0.5, flowAnchor: 0.1, flowSail: 0.55, flowMotor: 1.3, islandEvery: 55, islandStartDist: 20,
  sharkFirst: 330, sharkMin: 200, sharkMax: 340, sharkHp: 5, sharkBite: 16, sharkPlayerBite: 14,
  floorHp: 100, floor2Hp: 260, objHp: 70, maxRaft: 21, startRaft: 3,
  weatherMin: 90, weatherMax: 200, rainCollect: [0.01, 0.015, 0.11, 0.16, 0.2], rainCap: 8,
  purifyTime: 14, purifyCap: 6, purify2Time: 9, grillTime: 12, grillCap: 4, grill2Time: 6, grill2Cap: 6, plantTime: 140,
  motorFuel: 40, motorBurn: 0.35, fishWait: [2.5, 6], fishWindow: 1.1, xpBase: 60, xpLin: 30, xpSq: 3, maxLevel: 30,
  autosave: 20
};
export const xpNeed = L => Math.round(BAL.xpBase + BAL.xpLin * L + BAL.xpSq * L * L);

// id: [glyph, color, kind, stack, effect]
// effect for food: {h,t,hp,p(poison chance)}
const F = (h, t, hp, p) => ({ h, t: t || 0, hp: hp || 0, p: p || 0 });
export const ITEMS = {
  wood: ['plank', '#b9783c', 'res', 50], plastic: ['shard', '#9fd8ff', 'res', 50], rope: ['coil', '#d8b878', 'res', 50], leaf: ['leaf', '#4caf50', 'res', 50],
  scrap: ['scrap', '#9aa4ad', 'res', 50], stone: ['rock', '#8d9199', 'res', 50], sand: ['pile', '#e8d08a', 'res', 50], clay: ['pile', '#b4673c', 'res', 50],
  seaweed: ['weed', '#2e9e6a', 'res', 50], feather: ['feather', '#f3f3f3', 'res', 50], shell: ['shell', '#f5c9c0', 'res', 50], seeds: ['seeds', '#c8a24a', 'res', 50],
  mech: ['gear', '#d0a030', 'res', 30], circuit: ['chip', '#3fb27f', 'res', 30], fuel: ['can', '#d6402a', 'res', 30],
  coconut: ['coconut', '#7a4a26', 'food', 20, F(8, 10)],
  f_small: ['fish', '#8fb4c9', 'food', 20, F(8, 0, 0, .25)], f_sardine: ['fish', '#b8c6d4', 'food', 20, F(10, 0, 0, .25)], f_tuna: ['fish', '#4f6f9a', 'food', 20, F(16, 0, 0, .2)],
  f_trop: ['fish', '#f0a030', 'food', 20, F(14, 0, 0, .2)], f_rare: ['fish', '#c060e0', 'food', 20, F(22, 0, 0, .15)], f_big: ['fish', '#3a8a8a', 'food', 20, F(26, 0, 0, .2)],
  c_small: ['cfish', '#d89a5a', 'food', 20, F(20, 0, 2)], c_sardine: ['cfish', '#d0a070', 'food', 20, F(24, 0, 2)], c_tuna: ['cfish', '#c06a48', 'food', 20, F(40, 0, 4)],
  c_trop: ['cfish', '#e0883a', 'food', 20, F(34, 0, 3)], c_rare: ['cfish', '#d07090', 'food', 20, F(55, 0, 8)], c_big: ['cfish', '#b8764a', 'food', 20, F(62, 0, 6)],
  meat: ['meat', '#d85a5a', 'food', 20, F(10, 0, 0, .35)], cmeat: ['meat', '#8a4a2a', 'food', 20, F(35, 0, 3)], fruit: ['fruit', '#ffb02e', 'food', 20, F(10, 6)],
  veg: ['veg', '#7bc043', 'food', 20, F(8)], vegc: ['plate', '#e8b86a', 'food', 20, F(30, 0, 5)], cwater: ['cocow', '#9fe8ff', 'water', 10, F(2, 24)],
  wdirty: ['bottle', '#a58a5a', 'water', 10, F(0, 12, 0, .5)], wclean: ['bottle', '#58c8ff', 'water', 10, F(0, 35)],
  hook: ['hook', '#cfd6dd', 'tool', 1], hook2: ['hook', '#ffd35a', 'tool', 1], spear: ['spear', '#b9783c', 'tool', 1], spear2: ['spear', '#cfd6dd', 'tool', 1],
  axe: ['axe', '#8d9199', 'tool', 1], hammer: ['hammer', '#e05a3a', 'tool', 1], bhammer: ['hammer', '#3a8ae0', 'tool', 1], cup: ['cup', '#f0f4f8', 'tool', 1],
  rod: ['rod', '#b9783c', 'tool', 1], rod2: ['rod', '#40c0a0', 'tool', 1], net: ['net', '#d8b878', 'tool', 1], repair: ['kit', '#e8c040', 'tool', 10], medkit: ['med', '#ff5a6a', 'food', 10, F(0, 0, 45)],
  b_floor: ['tile', '#c98a4a', 'build', 30], b_floor2: ['tile', '#8a6a4a', 'build', 30], b_purifier: ['purif', '#58c8ff', 'build', 10], b_purifier2: ['purif', '#40e0c0', 'build', 10], b_purifier3: ['purif', '#ffd35a', 'build', 10],
  b_grill: ['grill', '#e05a3a', 'build', 10], b_grill2: ['grill', '#ffd35a', 'build', 10], b_rain: ['rain', '#7ab8e0', 'build', 10], b_box: ['box', '#b9783c', 'build', 10], b_box2: ['box', '#8d9199', 'build', 10],
  b_planter: ['planter', '#7bc043', 'build', 10], b_bed: ['bed', '#4caf50', 'build', 10], b_table: ['table', '#b9783c', 'build', 10], b_sail: ['sail', '#f5ead0', 'build', 10], b_anchor: ['anchor', '#8d9199', 'build', 10],
  b_helm: ['helm', '#b9783c', 'build', 10], b_nav: ['navt', '#d8c890', 'build', 10], b_motor: ['motor', '#d6402a', 'build', 10], b_engine: ['motor', '#ffd35a', 'build', 10], b_radio: ['radio', '#4caf70', 'build', 10],
  b_antenna: ['antenna', '#cfd6dd', 'build', 10], b_solar: ['solar', '#3a6ab0', 'build', 10], b_wind: ['wind', '#f0f4f8', 'build', 10], b_torch: ['torch', '#ffb02e', 'build', 20], b_defnet: ['net', '#e0c890', 'build', 10]
};
export const FISH_ID = ['f_small', 'f_sardine', 'f_tuna', 'f_trop', 'f_rare', 'f_big'];
export const COOK_MAP = { f_small: 'c_small', f_sardine: 'c_sardine', f_tuna: 'c_tuna', f_trop: 'c_trop', f_rare: 'c_rare', f_big: 'c_big', meat: 'cmeat', veg: 'vegc' };
// build item -> structure kind
export const STRUCT = {
  b_floor: { floor: 1 }, b_floor2: { floor: 2 }, b_purifier: { k: 'purifier' }, b_purifier2: { k: 'purifier2' }, b_purifier3: { k: 'purifier3' }, b_grill: { k: 'grill' }, b_grill2: { k: 'grill2' },
  b_rain: { k: 'rain' }, b_box: { k: 'box' }, b_box2: { k: 'box2' }, b_planter: { k: 'planter' }, b_bed: { k: 'bed' }, b_table: { k: 'table' }, b_sail: { k: 'sail' }, b_anchor: { k: 'anchor' },
  b_helm: { k: 'helm' }, b_nav: { k: 'nav' }, b_motor: { k: 'motor' }, b_engine: { k: 'engine' }, b_radio: { k: 'radio' }, b_antenna: { k: 'antenna' }, b_solar: { k: 'solar' }, b_wind: { k: 'wind' },
  b_torch: { k: 'torch' }, b_defnet: { k: 'defnet' }
};
export const KIND_ITEM = {}; Object.keys(STRUCT).forEach(i => { if (STRUCT[i].k) KIND_ITEM[STRUCT[i].k] = i; });
export const CATS = ['tool', 'fish', 'surv', 'cook', 'water', 'build', 'store', 'weap', 'nav', 'tech'];
// out, n, cat, lvl, ingredients, seconds, needTable
export const RECIPES = [
  ['hammer', 1, 'tool', 1, { wood: 3, plastic: 2 }, 3], ['cup', 1, 'tool', 1, { plastic: 2 }, 2], ['rope', 1, 'tool', 1, { leaf: 2 }, 1], ['hook', 1, 'tool', 1, { plastic: 2, wood: 1, rope: 1 }, 2],
  ['axe', 1, 'tool', 2, { wood: 2, stone: 2, rope: 1 }, 3], ['bhammer', 1, 'tool', 4, { wood: 3, scrap: 3, rope: 1 }, 4],
  ['rod', 1, 'fish', 2, { wood: 2, plastic: 1, rope: 1 }, 3], ['net', 1, 'fish', 5, { rope: 4, plastic: 2 }, 4], ['hook2', 1, 'fish', 8, { scrap: 4, rope: 2, wood: 1 }, 4, 1], ['rod2', 1, 'fish', 10, { scrap: 3, mech: 1, rope: 2 }, 5, 1],
  ['b_torch', 2, 'surv', 2, { wood: 2, leaf: 1 }, 2], ['repair', 1, 'surv', 3, { plastic: 2, scrap: 1, wood: 1 }, 3], ['medkit', 1, 'surv', 4, { plastic: 2, seaweed: 3, leaf: 2 }, 4], ['b_bed', 1, 'surv', 5, { leaf: 4, wood: 3, rope: 2 }, 5],
  ['b_grill', 1, 'cook', 3, { scrap: 3, wood: 3 }, 4], ['cwater', 1, 'cook', 2, { coconut: 1 }, 2], ['b_grill2', 1, 'cook', 9, { scrap: 6, stone: 4, wood: 4, rope: 2 }, 6, 1],
  ['b_rain', 1, 'water', 2, { plastic: 3, wood: 2, rope: 1 }, 4], ['b_purifier', 1, 'water', 2, { plastic: 4, scrap: 2, wood: 2, rope: 1 }, 5], ['b_purifier2', 1, 'water', 8, { scrap: 6, plastic: 4, mech: 1, rope: 1 }, 6, 1], ['b_purifier3', 1, 'water', 16, { scrap: 8, circuit: 2, mech: 2, plastic: 6 }, 8, 1],
  ['b_floor', 1, 'build', 1, { wood: 2, plastic: 1 }, 1], ['b_floor2', 1, 'build', 6, { wood: 3, scrap: 3, rope: 1 }, 3], ['b_table', 1, 'build', 3, { wood: 5, scrap: 2, plastic: 2 }, 5],
  ['b_box', 1, 'store', 3, { wood: 4, plastic: 2 }, 4], ['b_box2', 1, 'store', 9, { scrap: 6, wood: 6, rope: 2 }, 6, 1], ['b_planter', 1, 'store', 4, { wood: 3, plastic: 1, leaf: 2 }, 4],
  ['spear', 1, 'weap', 2, { wood: 3, rope: 1, scrap: 1 }, 3], ['spear2', 1, 'weap', 9, { scrap: 5, wood: 2, rope: 1 }, 5, 1], ['b_defnet', 1, 'weap', 7, { rope: 5, plastic: 3 }, 5],
  ['b_sail', 1, 'nav', 4, { leaf: 6, wood: 4, rope: 3 }, 6], ['b_anchor', 1, 'nav', 4, { scrap: 5, rope: 3, wood: 2 }, 5], ['b_helm', 1, 'nav', 10, { wood: 6, scrap: 3, rope: 2 }, 6, 1],
  ['b_nav', 1, 'nav', 12, { wood: 4, scrap: 4, mech: 1, circuit: 1 }, 7, 1], ['b_motor', 1, 'nav', 14, { scrap: 8, mech: 3, plastic: 2 }, 8, 1], ['b_engine', 1, 'nav', 22, { scrap: 14, mech: 5, circuit: 3 }, 10, 1],
  ['b_solar', 1, 'tech', 13, { circuit: 2, scrap: 4, plastic: 6 }, 7, 1], ['b_wind', 1, 'tech', 13, { scrap: 6, mech: 2, plastic: 4, rope: 2 }, 7, 1],
  ['b_radio', 1, 'tech', 15, { circuit: 3, mech: 2, scrap: 4 }, 8, 1], ['b_antenna', 1, 'tech', 15, { scrap: 6, rope: 3, mech: 1 }, 7, 1]
].map(r => ({ out: r[0], n: r[1], cat: r[2], lvl: r[3], ing: r[4], time: r[5], tbl: !!r[6] }));
// floating spawn weights
export const FLOAT_TABLE = [['wood', 30], ['plastic', 24], ['leaf', 15], ['scrap', 10], ['barrel', 6], ['seaweed', 8], ['coconut', 7], ['rope', 3], ['shell', 2], ['feather', 1]];
// fishing tables by rod tier (0 hand/spear,1 rod,2 net,3 rod2)
export const FISH_TABLE = {
  0: [['f_small', 70], ['f_sardine', 30]], 1: [['f_small', 34], ['f_sardine', 30], ['f_tuna', 16], ['f_trop', 12], ['f_rare', 3], ['f_big', 5]],
  2: [['f_small', 40], ['f_sardine', 40], ['f_trop', 12], ['f_tuna', 8]], 3: [['f_small', 12], ['f_sardine', 14], ['f_tuna', 24], ['f_trop', 22], ['f_rare', 12], ['f_big', 16]]
};
export const ISLAND_ORDER = ['tropS', 'rock', 'tropL', 'abandoned', 'forest', 'rare', 'tropL', 'mystery'];
export const ISLAND_DEF = {
  tropS: { n: 11, pal: 0, tree: 6, rock: 3, bush: 3, chest: 1, crab: 2, sand: 2, clay: 0, ore: 0, wreck: 0 },
  tropL: { n: 15, pal: 0, tree: 12, rock: 6, bush: 6, chest: 1, crab: 3, sand: 3, clay: 3, ore: 1, wreck: 0 },
  rock: { n: 13, pal: 1, tree: 2, rock: 14, bush: 1, chest: 1, crab: 1, sand: 1, clay: 1, ore: 5, wreck: 0 },
  forest: { n: 15, pal: 2, tree: 18, rock: 4, bush: 7, chest: 1, crab: 0, sand: 0, clay: 2, ore: 0, wreck: 0, bird: 4 },
  rare: { n: 12, pal: 3, tree: 3, rock: 5, bush: 1, chest: 2, crab: 1, sand: 1, clay: 0, ore: 6, wreck: 4 },
  abandoned: { n: 13, pal: 1, tree: 4, rock: 3, bush: 2, chest: 3, crab: 1, sand: 1, clay: 0, ore: 1, wreck: 2, hut: 1 },
  mystery: { n: 13, pal: 4, tree: 5, rock: 5, bush: 2, chest: 2, crab: 0, sand: 0, clay: 0, ore: 2, wreck: 1, mono: 1, bird: 2 }
};
export const WEATHER_NEXT = [[0.5, 0.35, 0.1, 0.05, 0], [0.25, 0.4, 0.25, 0.1, 0], [0.15, 0.3, 0.3, 0.2, 0.05], [0.1, 0.25, 0.35, 0.2, 0.1], [0.05, 0.15, 0.4, 0.3, 0.1]];
