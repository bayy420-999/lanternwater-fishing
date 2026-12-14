'use strict';
// Lanternwater data: 24 species, rarity tiers, fishing spots, tackle shop.

// ---------- species ----------
const RARITY = [
  { name: 'Common',    color: '#9db8a4', mult: 1 },
  { name: 'Uncommon',  color: '#6fc3df', mult: 1.8 },
  { name: 'Rare',      color: '#b493e8', mult: 3.4 },
  { name: 'Epic',      color: '#f0a35e', mult: 6 },
  { name: 'Legendary', color: '#ffd75e', mult: 12 },
];
// home: 0 Lantern Dock, 1 Reed Shallows, 2 Deep Trench, 3 Lantern Falls, -1 anywhere.
// shape/pattern drive the silhouette in drawFishShape and the almanac.
const SPECIES = [
  { name: 'Silver Minnow',   tier: 0, home: 0,  kg: [0.05, 0.3],  base: 3,   body: '#c8d6d2', fin: '#8fa8a2', stripe: '#7d9791', shape: 'slim',  pattern: 'bands' },
  { name: 'Reed Perch',      tier: 0, home: 1,  kg: [0.2, 0.9],   base: 6,   body: '#a9bd7a', fin: '#71864a', stripe: '#5d7038', shape: 'round', pattern: 'bands' },
  { name: 'Copper Dace',     tier: 0, home: 0,  kg: [0.15, 0.7],  base: 7,   body: '#d9a06b', fin: '#a96f3e', stripe: '#8c5a2e', shape: 'slim',  pattern: 'spots' },
  { name: 'Mud Catfish',     tier: 0, home: -1, kg: [0.8, 3.2],   base: 11,  body: '#6e6257', fin: '#4c4238', stripe: '#574c40', shape: 'cat',   pattern: 'spots' },
  { name: 'Dawn Sunfish',    tier: 0, home: 1,  kg: [0.15, 0.8],  base: 8,   body: '#f0a35e', fin: '#c96f3d', stripe: '#3d7d8c', shape: 'round', pattern: 'bands' },
  { name: 'Stone Loach',     tier: 0, home: 2,  kg: [0.1, 0.6],   base: 9,   body: '#8a7a63', fin: '#5d5040', stripe: '#d8c9a8', shape: 'eel',   pattern: 'spots' },
  { name: 'Bluegill',        tier: 1, home: 1,  kg: [0.3, 1.1],   base: 14,  body: '#5e8fb8', fin: '#3c6185', stripe: '#2f4e6d', shape: 'round', pattern: 'bands' },
  { name: 'Rainbow Trout',   tier: 1, home: 0,  kg: [0.5, 2.4],   base: 20,  body: '#b8c9c2', fin: '#d97b8c', stripe: '#e08a5a', shape: 'slim',  pattern: 'spots' },
  { name: 'Golden Carp',     tier: 1, home: 1,  kg: [1.2, 4.5],   base: 26,  body: '#e3b959', fin: '#b98a2e', stripe: '#9c7324', shape: 'round', pattern: 'bands' },
  { name: 'Velvet Tench',    tier: 1, home: 1,  kg: [0.6, 2.8],   base: 24,  body: '#3f6b4f', fin: '#2c4a37', stripe: '#d9c27a', shape: 'round', pattern: 'spots' },
  { name: 'Pike',            tier: 2, home: 1,  kg: [1.5, 6.0],   base: 42,  body: '#7a9a5e', fin: '#4e6b38', stripe: '#d8e2b8', shape: 'long',  pattern: 'spots' },
  { name: 'Moon Bass',       tier: 2, home: 0,  kg: [1.0, 4.2],   base: 55,  body: '#8fa3c7', fin: '#5a6f99', stripe: '#e8eef7', shape: 'slim',  pattern: 'bands' },
  { name: 'Ember Koi',       tier: 2, home: 1,  kg: [0.8, 3.0],   base: 68,  body: '#f2e3c9', fin: '#e4572e', stripe: '#e4572e', shape: 'koi',   pattern: 'spots' },
  { name: 'Opal Char',       tier: 2, home: 0,  kg: [0.7, 3.4],   base: 62,  body: '#c9b8e8', fin: '#7a5fa8', stripe: '#f2a7c3', shape: 'slim',  pattern: 'spots' },
  { name: 'Abyss Ling',      tier: 2, home: 2,  kg: [2.0, 8.0],   base: 74,  body: '#4a4468', fin: '#2e2a47', stripe: '#9fd8c9', shape: 'long',  pattern: 'spots' },
  { name: 'Sturgeon',        tier: 3, home: 2,  kg: [4, 14],      base: 120, body: '#7d8791', fin: '#525b63', stripe: '#aeb8bf', shape: 'long',  pattern: 'bands' },
  { name: 'Aurora Salmon',   tier: 3, home: 0,  kg: [2.5, 8],     base: 150, body: '#9fd8c9', fin: '#4fae97', stripe: '#e88bb0', shape: 'slim',  pattern: 'bands' },
  { name: 'Glass Eel',       tier: 3, home: 2,  kg: [0.4, 1.6],   base: 170, body: '#cfe8ef', fin: '#8fc3d4', stripe: '#ffffff', shape: 'eel',   pattern: 'bands' },
  { name: 'Lantern Koi',     tier: 4, home: 0,  kg: [2, 7],       base: 420, body: '#ffe9a8', fin: '#f5a623', stripe: '#ff7b3d', shape: 'koi',   pattern: 'spots' },
  { name: 'Old Lantern',     tier: 4, home: 2,  kg: [9, 17],      base: 950, body: '#2e7d86', fin: '#c9962a', stripe: '#ffd75e', shape: 'boss',  pattern: 'spots', boss: true },
  // Lantern Falls (home 3): spray-bright fish that live under the waterfall,
  // ending in the falls' own Legendary boss, Mother of Falls.
  { name: 'Mist Darter',     tier: 1, home: 3,  kg: [0.3, 1.4],   base: 28,  body: '#bfe3e0', fin: '#4fa3a5', stripe: '#eafcff', shape: 'slim',  pattern: 'bands' },
  { name: 'Spray Trout',     tier: 2, home: 3,  kg: [1.0, 4.2],   base: 66,  body: '#7fc8bc', fin: '#e86a92', stripe: '#fff3b0', shape: 'long',  pattern: 'spots' },
  { name: 'Prism Veilfin',   tier: 3, home: 3,  kg: [1.8, 6.5],   base: 185, body: '#a8d8ff', fin: '#b493e8', stripe: '#ffd75e', shape: 'koi',   pattern: 'bands' },
  { name: 'Mother of Falls', tier: 4, home: 3,  kg: [8, 16],      base: 980, body: '#3a5f8a', fin: '#ffd75e', stripe: '#bfefff', shape: 'boss',  pattern: 'bands', boss: true },
];

// ---------- fishing spots / biomes ----------
const SPOTS = [
  { id: 'dock',     name: 'Lantern Dock',  key: 'Q', depth: 3,  sizeMult: 1.0,  blurb: 'balanced water under the lamp' },
  { id: 'shallows', name: 'Reed Shallows', key: 'W', depth: 1.2, sizeMult: 0.92, blurb: 'perch, pike and koi among the reeds' },
  { id: 'trench',   name: 'Deep Trench',   key: 'E', depth: 28, sizeMult: 1.28, blurb: 'dark, heavy fish — Old Lantern at dusk' },
  { id: 'falls',    name: 'Lantern Falls', key: 'F', depth: 9,  sizeMult: 1.15, blurb: 'spray and prism fish — Mother of Falls in morning mist' },
];

// ---------- shop ----------
const SHOP = [
  { id: 'rod',     name: 'Rod',     desc: 'Reel faster, calmer tension', levels: ['Willow switch', 'Split cane', 'Graphite', 'Masterwork'] },
  { id: 'line',    name: 'Line',    desc: 'Higher snap threshold',       levels: ['Twine', 'Braided', 'Fluoro', 'Spider silk'] },
  { id: 'lure',    name: 'Lure',    desc: 'Rarer fish · slower bite ring',    levels: ['Bread ball', 'Copper spoon', 'Glow jig', 'Lantern fly'] },
  { id: 'lantern', name: 'Lantern', desc: 'Bites come sooner at dusk',   levels: ['Candle jar', 'Oil lamp', 'Brass lantern', 'Moon lantern'] },
];
const PRICE = [0, 60, 160, 380];
