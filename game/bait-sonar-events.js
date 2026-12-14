'use strict';
// Lanternwater v4 systems: selectable bait, rotating lake events, sonar.
// These are pure weight/state helpers — rollFish multiplies baitWeight and
// eventWeight into every species weight, update() ticks events, and the HUD
// draws sonarBlips(). Nothing here draws or reads input.
//
// State contract (added to S by the orchestrator):
//   S.bait    index into BAITS of the selected bait (0 Crumb, 1 Glow worm,
//             2 Silver spoon)
//   S.baits   [counts] per bait; Crumb (index 0) is the free, unlimited
//             pantry staple and is never decremented, the other two count down
//   S.event   { name, t } with t = seconds remaining, or null between events
//   S.sonarOn boolean; sonarBlips() returns [] while it is false
// Functions provided: selectBait(i), baitWeight(sp), consumeBait(),
// buyBait(i?), eventTick(dt), eventWeight(sp), sonarBlips().

// ---------- bait ----------
// tierBias[tier] multiplies a species' roll weight (tiers 0 Common ..
// 4 Legendary): crumb feeds the little fish, a glow worm draws the rare
// night-biters, and a silver spoon is flashy enough to tempt the bosses.
const BAITS = [
  { id: 'crumb', name: 'Crumb',        desc: 'free staple — favours Common fish',
    price: 0,  pack: 0, color: '#e8d8ae', tierBias: [1.5, 1.05, 0.8, 0.65, 0.5] },
  { id: 'glow',  name: 'Glow worm',    desc: 'glows for Rare and Epic fish',
    price: 35, pack: 8, color: '#9fe8a8', tierBias: [0.75, 1.25, 1.7, 2.1, 1.8] },
  { id: 'spoon', name: 'Silver spoon', desc: 'flash that tempts Epic, Legendary and bosses',
    price: 70, pack: 6, color: '#dfe9f2', tierBias: [0.55, 0.85, 1.5, 2.1, 2.2] },
];

// Defensive defaults so a missing field can never crash a cast; the
// orchestrator still owns the real initial values in S.
function ensureBaitState() {
  if (!Array.isArray(S.baits)) S.baits = [Infinity, 8, 6];
  if (S.bait == null || !BAITS[S.bait]) S.bait = 0;
  if (S.sonarOn == null) S.sonarOn = true;
  if (S.event === undefined) S.event = null;
}

function selectBait(i) {
  ensureBaitState();
  const bait = BAITS[i];
  if (!bait) return false;
  if (i > 0 && !(S.baits[i] > 0)) {
    if (typeof sfx !== 'undefined' && sfx.deny) sfx.deny();
    say('No ' + bait.name + ' left — restock a pack of ' + bait.pack +
      ' for ' + bait.price + ' coin, or fish Crumb.');
    return false;
  }
  S.bait = i;
  say('Bait: ' + bait.name + ' — ' + bait.desc +
    (i === 0 ? ' (unlimited).' : ' (' + S.baits[i] + ' left).'));
  return true;
}

// Weight multiplier for one species from the selected bait. An empty paid
// bait reads as Crumb here too, matching consumeBait()'s fallback.
function baitWeight(sp) {
  ensureBaitState();
  const i = S.bait > 0 && !(S.baits[S.bait] > 0) ? 0 : S.bait;
  let w = BAITS[i].tierBias[sp.tier] || 1;
  if (i === 1 && S.dayT > 0.8) w *= 1.3;        // glow worm shines at dusk
  if (i === 2 && sp.home === 3) w *= 1.15;       // spoon dances in falls spray
  return w;
}

// Called by releaseCast() on every cast. Paid bait counts down by one; an
// empty paid bait falls back to Crumb with a message. Crumb never runs out.
// Returns the bait index actually fished.
function consumeBait() {
  ensureBaitState();
  if (S.bait === 0) return 0;
  if (S.baits[S.bait] > 0) {
    S.baits[S.bait]--;
    if (S.baits[S.bait] === 0)
      say('That was the last ' + BAITS[S.bait].name + ' — Crumb after this cast.');
    return S.bait;
  }
  say('Out of ' + BAITS[S.bait].name + ' — falling back to Crumb.');
  S.bait = 0;
  return 0;
}

// Restock one pack of bait i (default: the selected bait) for coins.
function buyBait(i) {
  ensureBaitState();
  if (i == null) i = S.bait;
  const bait = BAITS[i];
  if (!bait) return false;
  if (i === 0) { say('Crumb is free and never runs out — pick Glow worm or Silver spoon to restock.'); return false; }
  if (S.coins < bait.price) {
    if (typeof sfx !== 'undefined' && sfx.deny) sfx.deny();
    say('Not enough coin — a pack of ' + bait.name + ' costs ' + bait.price + '.');
    return false;
  }
  S.coins -= bait.price;
  S.baits[i] = (S.baits[i] > 0 ? S.baits[i] : 0) + bait.pack;
  if (typeof sfx !== 'undefined' && sfx.buy) sfx.buy();
  say('Bought ' + bait.pack + ' ' + bait.name + ' for ' + bait.price +
    ' coin (' + S.baits[i] + ' in the tin).');
  return true;
}

// ---------- lake events ----------
// One timed event at a time, then a quiet gap, then another. Each event
// reshapes the species weights (eventWeight) so the right water changes
// through the day: blooms feed the shallows' little fish, golden hour and
// still mirror bring the rare ones up, rain wakes the bottom-dwellers.
const LAKE_EVENTS = [
  { name: 'Plankton bloom', line: 'A plankton bloom clouds the water — little fish gather to feed.' },
  { name: 'Golden hour',    line: 'Golden hour — the light turns rare fish bold.' },
  { name: 'Rain squall',    line: 'A rain squall dimples the lake — bottom fish rise.' },
  { name: 'Still mirror',   line: 'Still mirror — the lake goes glassy and shy fish show themselves.' },
];
let nextEventT = 14;   // quiet seconds before the first / next event
let lastEventName = '';

function eventTick(dt) {
  ensureBaitState();
  if (S.paused || S.mode === 'dayend') return;
  if (S.event) {
    S.event.t -= dt;
    if (S.event.t > 0) return;
    const ended = S.event.name;
    S.event = null;
    nextEventT = rr(20, 35);
    if (S.mode === 'idle' || S.mode === 'charging' || S.mode === 'caught')
      say('The ' + ended.toLowerCase() + ' fades. The lake settles.');
    return;
  }
  nextEventT -= dt;
  if (nextEventT > 0) return;
  const pool = LAKE_EVENTS.filter(e => e.name !== lastEventName);
  const ev = pick(pool);
  lastEventName = ev.name;
  S.event = { name: ev.name, t: rr(45, 70) };
  say(ev.line);
}

// Weight multiplier for one species from the active lake event (1 = none).
function eventWeight(sp) {
  ensureBaitState();
  if (!S.event) return 1;
  switch (S.event.name) {
    case 'Plankton bloom':
      return [1.6, 1.35, 0.9, 0.75, 0.6][sp.tier] * (sp.home === 1 ? 1.2 : 1);
    case 'Golden hour':
      return [0.8, 1.0, 1.5, 1.9, 2.2][sp.tier] * (sp.shape === 'koi' ? 1.3 : 1);
    case 'Rain squall':
      return (sp.shape === 'cat' || sp.shape === 'eel' || sp.shape === 'long' ? 1.7 : 0.85)
        * [1.15, 1.1, 1.15, 1.0, 0.9][sp.tier];
    case 'Still mirror':
      return [0.65, 0.9, 1.5, 1.9, 2.1][sp.tier] * (sp.boss ? 1.4 : 1);
    default:
      return 1;
  }
}

// ---------- sonar ----------
// Echoes for the HUD depth strip: [{ depth (m), label, tier }], shallowest
// first. Ambient echoes sit at fixed fractions of the spot depth and breathe
// slowly with S.t (never random per frame, so the strip does not flicker);
// the approaching shadow and the hooked fish report their real depth/tier.
function sonarBlips() {
  ensureBaitState();
  if (!S.sonarOn) return [];
  const spot = SPOTS[S.spot] || SPOTS[0];
  const depth = Math.max(spot.depth, 1);
  const blips = [];
  const ambient = [
    { f: 0.22, label: 'small', tier: 0 },
    { f: 0.48, label: 'steady', tier: 1 },
    { f: 0.78, label: 'deep', tier: 2 },
  ];
  ambient.forEach((a, i) => {
    const wobble = Math.sin(S.t * 0.7 + i * 2.1) * depth * 0.03;
    blips.push({ depth: Math.round(clamp(depth * a.f + wobble, 0.2, depth) * 10) / 10,
      label: a.label, tier: a.tier });
  });
  if (S.fishShadow && (S.mode === 'waiting' || S.mode === 'bite')) {
    // shadow y sits below the bobber; map that offset onto the spot depth
    const f = S.bobber ? clamp((S.fishShadow.y - S.bobber.y) / 90, 0.15, 0.85) : 0.4;
    blips.push({ depth: Math.round(depth * f * 10) / 10,
      label: S.mode === 'bite' ? 'at bobber!' : 'approaching',
      tier: S.mode === 'bite' ? 2 : 1 });
  }
  if (S.fight && S.fight.fish) {
    const f = S.fight;
    const frac = clamp(0.3 + (f.dist / 118) * 0.55 + f.fish.sp.tier * 0.03, 0.1, 0.98);
    blips.push({ depth: Math.round(depth * frac * 10) / 10,
      label: f.fish.sp.name, tier: f.fish.sp.tier });
  }
  return blips.sort((a, b) => a.depth - b.depth);
}
