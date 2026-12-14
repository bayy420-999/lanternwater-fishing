'use strict';
// Lanternwater state: the S game object, clock, almanac, daily contracts.

// ---------- state ----------
const S = {
  mode: 'idle',            // idle | charging | casting | waiting | bite | fight | caught | dayend
  t: 0, dayT: 0.04,        // dayT 0..1 dawn..dusk
  coins: 24, earned: 0, catches: [], streak: 0, bestStreak: 0,
  gear: { rod: 0, line: 0, lure: 0, lantern: 0 },
  aim: 0.55, power: 0, chargeDir: 1,
  bobber: null, fishShadow: null, biteAt: 0, biteWindow: 0,
  fight: null, lastCatch: null, message: '', messageT: 0,
  shopOpen: false, logOpen: false, helpOpen: false, paused: false, muted: false,
  weather: 'clear', weatherT: 40, particles: [], ripples: [], floaters: [],
  wind: 0.35, windT: 22,   // -1..1; pushes the cast sideways, shown in the clock pill
  rodBend: 0, castAnim: 0, splashT: 0,
  spot: 0, almanacOpen: false, almanac: {}, contracts: [],
  perfects: 0, banner: '', bannerT: 0, jumpers: [], jumperT: 3,
  bait: 0, baits: [12, 8, 6], event: null, eventT: 26, sonarOn: true,
};
const ANGLER = { x: 238, y: DOCK_Y };
const ROD_TIP = { x: 356, y: 356 };

function say(msg) { S.message = msg; S.messageT = 3.2; statusEl.textContent = msg; }
function fmtKg(kg) { return kg < 1 ? Math.round(kg * 1000) + ' g' : kg.toFixed(2) + ' kg'; }
function clockText() {
  const mins = 330 + S.dayT * 840; // 05:30 .. 19:30
  const h = Math.floor(mins / 60), m = Math.floor(mins % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
function dayPhase() {
  if (S.dayT < 0.14) return 'Dawn';
  if (S.dayT < 0.42) return 'Morning';
  if (S.dayT < 0.62) return 'Midday';
  if (S.dayT < 0.86) return 'Afternoon';
  return 'Dusk';
}

// ---------- species almanac (persists across days) ----------
function almanacCount() { return Object.keys(S.almanac).length; }
function recordAlmanac(sp, kg) {
  const rec = S.almanac[sp.name];
  if (!rec) { S.almanac[sp.name] = { count: 1, best: kg }; return true; }
  rec.count++; rec.best = Math.max(rec.best, kg);
  return false;
}

// ---------- daily contracts (3 per day, paid in coin on completion) ----------
const CONTRACT_POOL = [
  { id: 'rare3',    label: 'Land 3 Rare+ fish',              target: 3,  reward: 140, unit: '' },
  { id: 'weight18', label: 'Land 18 kg total',               target: 18, reward: 120, unit: ' kg' },
  { id: 'pike',     label: 'Catch a Pike in Reed Shallows',  target: 1,  reward: 160, unit: '' },
  { id: 'perfect2', label: 'Land 2 PERFECT HOOK fish',       target: 2,  reward: 150, unit: '' },
  { id: 'variety5', label: 'Catch 5 different species',      target: 5,  reward: 130, unit: '' },
  { id: 'trench3',  label: 'Land 3 fish in the Deep Trench', target: 3,  reward: 170, unit: '' },
  { id: 'streak4',  label: 'Reach a ×4 streak',              target: 4,  reward: 110, unit: '' },
  { id: 'epic1',    label: 'Land 1 Epic+ fish',              target: 1,  reward: 220, unit: '' },
];
function genContracts() {
  const pool = CONTRACT_POOL.slice();
  const out = [];
  while (out.length < 3 && pool.length) {
    const c = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    out.push({ ...c, progress: 0, done: false });
  }
  return out;
}
function contractProgress(c, entry, perfect) {
  switch (c.id) {
    case 'rare3': return entry.tier >= 2 ? 1 : 0;
    case 'weight18': return entry.kg;
    case 'pike': return (entry.name === 'Pike' && entry.spot === 1) ? 1 : 0;
    case 'perfect2': return perfect ? 1 : 0;
    case 'variety5': return new Set(S.catches.map(x => x.name)).size - c.progress > 0
      ? new Set(S.catches.map(x => x.name)).size - c.progress : 0;
    case 'trench3': return entry.spot === 2 ? 1 : 0;
    case 'streak4': return Math.max(0, S.bestStreak - c.progress);
    case 'epic1': return entry.tier >= 3 ? 1 : 0;
    default: return 0;
  }
}
// Returns labels of contracts completed by this catch; pays their rewards.
function updateContracts(entry, perfect) {
  const completed = [];
  for (const c of S.contracts) {
    if (c.done) continue;
    c.progress = Math.min(c.target, c.progress + contractProgress(c, entry, perfect));
    if (c.progress >= c.target) {
      c.done = true;
      S.coins += c.reward; S.earned += c.reward;
      completed.push(c);
      floater(442, 210, 'CONTRACT DONE  +' + c.reward + ' coin', '#ffd75e');
    }
  }
  return completed;
}
function fmtProgress(c) {
  const p = c.unit === ' kg' ? c.progress.toFixed(1) : String(Math.floor(c.progress));
  return p + '/' + c.target + c.unit;
}
