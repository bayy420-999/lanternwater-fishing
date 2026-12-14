'use strict';
// Lanternwater staged scenes: deterministic ?shot= setups for screenshots.

// ---------- staged screenshot scenes ----------
function stageCatch(spIdx, kg, value, time, spot) {
  const sp = SPECIES[spIdx];
  return { name: sp.name, tier: sp.tier, kg, value, time, sp, spot: spot || 0 };
}
function stageLedger() {
  S.catches = [
    stageCatch(14, 6.84, 188, '18:42', 2), stageCatch(12, 2.41, 96, '18:05', 1),
    stageCatch(10, 4.15, 83, '17:31', 1), stageCatch(16, 5.62, 214, '16:58', 0),
    stageCatch(8, 3.62, 41, '16:12', 1), stageCatch(11, 2.96, 78, '15:47', 0),
    stageCatch(7, 1.87, 34, '15:20', 0), stageCatch(4, 0.72, 11, '14:36', 1),
  ];
  S.earned = 905; S.coins = 486; S.streak = 5; S.bestStreak = 6; S.perfects = 3;
  S.gear = { rod: 2, line: 2, lure: 2, lantern: 1 };
  // 15 of 20 species discovered; the trench epics and both legendaries remain
  S.almanac = {};
  const found = [[0, 0.24, 9], [1, 0.81, 7], [2, 0.58, 5], [3, 2.74, 4], [4, 0.72, 6],
    [5, 0.44, 3], [6, 0.94, 5], [7, 1.87, 4], [8, 3.62, 3], [9, 2.18, 2],
    [10, 4.15, 2], [11, 2.96, 2], [12, 2.41, 1], [14, 6.84, 1], [16, 5.62, 1]];
  for (const [i, best, count] of found) S.almanac[SPECIES[i].name] = { best, count };
  S.contracts = [
    { id: 'perfect2', label: 'Land 2 PERFECT HOOK fish', target: 2, reward: 150, unit: '', progress: 1, done: false },
    { id: 'weight18', label: 'Land 18 kg total', target: 18, reward: 120, unit: ' kg', progress: 18, done: true },
    { id: 'pike', label: 'Catch a Pike in Reed Shallows', target: 1, reward: 160, unit: '', progress: 1, done: true },
  ];
}
function applyShot(name) {
  seed = 424242;
  if (name === 'cover') {
    // dusk trench boss fight, mid-leap and oversized so it reads at thumbnail
    // size; one banner only, no message ribbon, no stacked floaters
    stageLedger();
    S.dayT = 0.93; S.weather = 'clear'; S.spot = 2; S.wind = 0.7;
    const sp = SPECIES[19];
    S.mode = 'fight';
    S.fight = { fish: { sp, kg: 14.62, value: 1480, size01: 0.95 }, dist: 41, tension: 108,
      runT: 2, running: true, tell: 'shake', jumpT: 0.46, jumpAt: 3, x: 652, y: 388,
      angle: -0.46, reelClickT: 0, displayScale: 1.45,
      perfect: true, stamina: 96, staminaMax: 252, secondWind: true, tired: false };
    S.bobber = { x: 652, y: 520, dist01: 0.9, dip: 0 };
    S.rodBend = 1;
    S.banner = '★ PERFECT HOOK — OLD LANTERN ★';
    S.bannerT = 3;
    S.message = ''; S.messageT = 0;
    S.jumpers = [];
    for (let i = 0; i < 26; i++) ripple(652 + rr(-100, 100), WATER_Y + rr(24, 66), false);
    burst(652, WATER_Y + 30, 64, '#eafcff', 260, 1.3);
    burst(652, 430, 36, '#ffd75e', 180, 1.2, 240);
    burst(520, WATER_Y + 58, 22, '#8fe8d8', 140, 1.0);
  } else if (name === 'bite') {
    // morning in the reed shallows: the bite ring crossing the gold ring
    stageLedger();
    S.dayT = 0.30; S.weather = 'clear'; S.spot = 1; S.wind = -0.55;
    S.mode = 'bite';
    S.bobber = { x: 628, y: WATER_Y + 72, dist01: 0.62, dip: 6 };
    S.biteWindow = biteWindowMax() * 0.52; // ring just outside PERFECT_R: NOW!
    S.fishShadow = { x: 724, y: WATER_Y + 104, sp: null };
    S.jumpers = [{ x: 500, y: WATER_Y + 96, t: 0.5, sp: SPECIES[12], dir: 1 }];
    for (let i = 0; i < 12; i++) ripple(628 + rr(-46, 46), WATER_Y + rr(58, 92), false);
    burst(628, WATER_Y + 70, 20, '#eafcff', 120, 0.8);
    say('A bite! Tap SPACE as the ring crosses the gold ring!');
  } else if (name === 'almanac' || name === 'fight') {
    // almanac grid over a morning in the reed shallows
    stageLedger();
    S.dayT = 0.30; S.weather = 'clear'; S.spot = 1;
    S.mode = 'idle'; S.almanacOpen = true;
    S.bobber = { x: 640, y: WATER_Y + 66, dist01: 0.6, dip: 0 };
    S.jumpers = [{ x: 700, y: WATER_Y + 80, t: 0.5, sp: SPECIES[10], dir: 1 }];
  } else if (name === 'catch') {
    stageLedger();
    S.dayT = 0.90; S.spot = 2; S.mode = 'caught';
    S.almanac[SPECIES[19].name] = { best: 14.62, count: 1 };
    S.lastCatch = { sp: SPECIES[19], kg: 14.62, value: 1480, total: 2072, bonus: 370,
      perfectBonus: 222, perfect: true, isNew: true, streak: 6, size01: 0.88, spotName: 'Deep Trench' };
    S.catches.unshift(stageCatch(19, 14.62, 2072, '19:04', 2));
    S.streak = 6; S.coins = 2828; S.earned = 3247;
    S.contracts[0].progress = 2; S.contracts[0].done = true;
    burst(442, 330, 60, '#ffd75e', 260, 1.4, 220);
    burst(442, 330, 30, '#8fe8d8', 190, 1.2, 200);
    say('Old Lantern landed! The trench gives up its boss.');
  } else if (name === 'shop') {
    stageLedger();
    S.dayT = 0.55; S.spot = 1; S.shopOpen = true; S.mode = 'idle'; S.wind = 0.3;
    S.coins = 300; S.gear = { rod: 2, line: 1, lure: 2, lantern: 0 };
    S.bobber = { x: 640, y: WATER_Y + 66, dist01: 0.6, dip: 0 };
    S.jumpers = [{ x: 730, y: WATER_Y + 92, t: 0.45, sp: SPECIES[12], dir: -1 }];
  } else if (name === 'dawn') {
    S.dayT = 0.05; S.mode = 'waiting';
    S.bobber = { x: 652, y: WATER_Y + 58, dist01: 0.62, dip: 0 };
    S.fishShadow = { x: 716, y: WATER_Y + 92, sp: null };
    say('First light. The bobber settles — watch the water…');
  }
}
