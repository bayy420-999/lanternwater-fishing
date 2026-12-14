'use strict';
// Lanternwater play: cast, bite ring, hook, tension/stamina fight, simulation.

// ---------- fish rolling ----------
function rollFish(distance01) {
  const luck = S.gear.lure * 0.9 + distance01 * 1.6 + (S.dayT > 0.85 ? 0.8 : 0) + S.streak * 0.12;
  const weights = SPECIES.map(sp => {
    const base = [30, 13, 5.2, 1.7, 0.32][sp.tier];
    // biome affinity: home water triples the odds, foreign water thins them
    let biome = sp.home === -1 ? 1 : sp.home === S.spot ? 3.4 : 0.4;
    // Bosses only rise in their home water: Old Lantern in the trench,
    // mostly at dusk; Mother of Falls under Lantern Falls, boldest in
    // morning mist. Everywhere else their weight is zero.
    if (sp.boss) {
      if (sp.home === 2) biome = S.spot === 2 ? (S.dayT > 0.82 ? 14 : 2.2) : 0;
      else if (sp.home === 3) biome = S.spot === 3
        ? ((S.dayT < 0.42 && S.weather === 'mist') ? 10
          : (S.dayT < 0.42 || S.weather === 'mist') ? 7 : 1.6) : 0;
      else biome = sp.home === S.spot ? 6 : 0;
    }
    return base * Math.pow(1 + luck * 0.55, sp.tier) * biome
      * baitWeight(sp) * eventWeight(sp);
  });
  let total = weights.reduce((a, b) => a + b, 0), roll = rnd() * total, sp = SPECIES[0];
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) { sp = SPECIES[i]; break; } }
  const kg = rr(sp.kg[0], sp.kg[1]) * rr(0.85, 1.3) * SPOTS[S.spot].sizeMult;
  const size01 = clamp((kg - sp.kg[0]) / (sp.kg[1] - sp.kg[0]), 0, 1);
  const value = Math.max(1, Math.round(sp.base * (0.55 + size01 * 1.15) * RARITY[sp.tier].mult / [1, 1.8, 3.4, 6, 12][sp.tier] * (1 + sp.tier * 0.35)));
  return { sp, kg, value, size01 };
}

// ---------- particles & ripples ----------
function burst(x, y, n, color, speed, life, grav) {
  for (let i = 0; i < n; i++) {
    const a = rr(0, Math.PI * 2), v = rr(speed * 0.3, speed);
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.55,
      life: rr(life * 0.5, life), maxLife: life, color, r: rr(1.4, 3.4), grav: grav == null ? 340 : grav });
  }
}
function ripple(x, y, big) { S.ripples.push({ x, y, r: big ? 8 : 4, max: big ? 74 : 40, a: 0.75 }); }
function floater(x, y, text, color) { S.floaters.push({ x, y, text, color, life: 1.9 }); }

// ---------- actions ----------
function startCharge() {
  if (S.mode !== 'idle' || S.shopOpen || S.helpOpen || S.almanacOpen || S.paused) return;
  S.mode = 'charging'; S.power = 0; S.chargeDir = 1;
}
function switchSpot(idx) {
  if (idx === S.spot) return;
  if (S.mode === 'fight' || S.mode === 'bite' || S.mode === 'waiting' || S.mode === 'casting') {
    say('Finish this cast first — then move spots (Q/W/E/F).');
    return;
  }
  S.spot = idx;
  const spot = SPOTS[idx];
  ripple(620, WATER_Y + 90, true); ripple(520, WATER_Y + 130, false);
  burst(620, WATER_Y + 84, 16, '#cfeef2', 110, 0.7);
  sfx.splash();
  say(spot.name + ' — ' + spot.blurb + ' (depth ' + spot.depth + ' m).');
}
// Wind pushes every cast sideways; the aim rings already show the drift,
// so a strong wind means aiming off to compensate.
function windLabel() {
  const n = Math.round(Math.abs(S.wind) * 3);
  if (n === 0) return 'calm';
  return (S.wind > 0 ? '→' : '←').repeat(n);
}
function releaseCast() {
  if (S.mode !== 'charging') return;
  consumeBait();
  const dist01 = clamp(0.18 + S.power * 0.82, 0, 1) * (0.72 + S.aim * 0.5);
  const tx = clamp(430 + dist01 * 620 + S.wind * 72, 400, 1180);
  S.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx, ty: WATER_Y + 14 + dist01 * 96, t: 0, dist01, dip: 0 };
  S.mode = 'casting'; S.castAnim = 1; S.rodBend = 1;
  sfx.cast();
}
function landBobber() {
  const b = S.bobber;
  b.x = b.tx; b.y = b.ty;
  S.mode = 'waiting';
  S.splashT = 1;
  ripple(b.x, b.y, true); ripple(b.x, b.y, false);
  burst(b.x, b.y, 22, '#cfeef2', 130, 0.7);
  sfx.splash();
  const wait = rr(2.2, 6.5) * (S.dayT > 0.85 ? 1 - S.gear.lantern * 0.16 : 1) * (S.weather === 'rain' ? 0.75 : 1);
  S.biteAt = S.t + wait;
  S.fishShadow = { x: clamp(b.x + rr(90, 170) * (rnd() < 0.5 ? -1 : 1), 430, 1180), y: b.y + rr(26, 54), sp: null };
  say('The bobber settles. Watch the water…');
}
const BITE_WINDOW = 1.15;
// A better lure slows the bite ring, widening the perfect-hook timing.
function biteWindowMax() { return BITE_WINDOW + S.gear.lure * 0.18; }
// The shrinking ring around the "!" — perfect when it crosses the gold ring.
function biteRingR() { return 22 + (S.biteWindow / biteWindowMax()) * 66; }
const PERFECT_R = 52;
function startBite() {
  S.mode = 'bite'; S.biteWindow = biteWindowMax();
  if (S.bobber) { ripple(S.bobber.x, S.bobber.y, false); burst(S.bobber.x, S.bobber.y, 10, '#eafcff', 80, 0.5); }
  sfx.bite();
  say('A bite! Tap SPACE as the ring crosses the gold ring!');
}
function hookFish() {
  if (S.mode !== 'bite') return;
  const perfect = Math.abs(biteRingR() - PERFECT_R) <= 8;
  const caught = rollFish(S.bobber ? S.bobber.dist01 : 0.5);
  const staminaMax = 55 + caught.sp.tier * 34 + caught.size01 * 42 + (caught.sp.boss ? 90 : 0);
  S.fight = {
    fish: caught, dist: 62 + caught.sp.tier * 9 + caught.size01 * 18,
    tension: perfect ? 16 : 34, runT: rr(0.7, 1.6), running: false, jumpT: 0, jumpAt: rr(1.2, 2.6),
    x: S.bobber.x, y: S.bobber.y, angle: 0, reelClickT: 0,
    perfect, stamina: staminaMax, staminaMax, secondWind: false, tired: false, tell: null,
  };
  S.mode = 'fight'; S.rodBend = 1;
  burst(S.bobber.x, S.bobber.y, 30, perfect ? '#ffd75e' : '#dff6fa', 170, 0.8);
  ripple(S.bobber.x, S.bobber.y, true);
  if (perfect) {
    S.perfects++;
    floater(S.bobber.x, S.bobber.y - 96, 'PERFECT HOOK!', '#ffd75e');
    burst(S.bobber.x, S.bobber.y - 40, 26, '#ffd75e', 150, 0.9, 180);
    sfx.perfect();
  } else sfx.hook();
  if (caught.sp.boss) {
    S.banner = caught.sp.name.toUpperCase() + (caught.sp.home === 3
      ? ' — the falls boss rises!' : ' — the trench boss rises!');
    S.bannerT = 3;
  }
  say(perfect
    ? 'PERFECT HOOK! Calm line, +15% value if you land it.'
    : 'Hooked! Hold SPACE to reel — ease off when it runs!');
}
// Fish tells: each surge is a run, a head-shake, or a dive, and each one
// asks for a different hand on the reel. The cue pill names the answer.
function tellCue(f) {
  if (f.tired) return { label: 'TIRED — reel it in!', color: '#7dffb0' };
  if (f.tell === 'shake') return { label: 'HEAD-SHAKE — ease off!', color: '#ffb3a0' };
  if (f.tell === 'dive') return { label: 'IT DIVES — hold steady!', color: '#9fd8ff' };
  if (f.tell === 'run' || f.running) return { label: 'IT RUNS — ease off!', color: '#ffb3a0' };
  return null;
}
function fightFishScale(f) {
  return (0.85 + f.fish.size01 * 0.75 + f.fish.sp.tier * 0.12) * (f.displayScale || 1);
}
function landFish() {
  const fight = S.fight, f = fight.fish;
  S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
  const bonus = S.streak >= 3 ? Math.round(f.value * 0.25) : 0;
  const perfectBonus = fight.perfect ? Math.round(f.value * 0.15) : 0;
  const total = f.value + bonus + perfectBonus;
  S.coins += total; S.earned += total;
  const isNew = recordAlmanac(f.sp, f.kg);
  const entry = { name: f.sp.name, tier: f.sp.tier, kg: f.kg, value: total, time: clockText(), sp: f.sp, spot: S.spot };
  S.catches.unshift(entry);
  const completed = updateContracts(entry, fight.perfect);
  S.lastCatch = { ...f, total, bonus, perfectBonus, perfect: fight.perfect, isNew,
    streak: S.streak, spotName: SPOTS[S.spot].name };
  S.mode = 'caught'; S.fight = null; S.bobber = null; S.fishShadow = null;
  burst(ANGLER.x + 90, ANGLER.y - 130, 42, RARITY[f.sp.tier].color, 210, 1.1, 240);
  floater(ANGLER.x + 120, ANGLER.y - 190, '+' + total + ' coin', '#ffd75e');
  if (isNew) floater(ANGLER.x + 120, ANGLER.y - 228, 'NEW SPECIES!', '#9fd8c9');
  sfx.coin();
  if (completed.length) sfx.contract();
  say('Caught a ' + f.sp.name + ' — ' + fmtKg(f.kg) + ', worth ' + total + ' coin.'
    + (isNew ? ' New in the almanac (' + almanacCount() + '/' + SPECIES.length + ')!' : '')
    + (completed.length ? ' Contract done: ' + completed[0].label + ' (+' + completed[0].reward + '¢).' : ''));
}
function loseFish(reason) {
  S.streak = 0; S.mode = 'idle'; S.fight = null; S.bobber = null; S.fishShadow = null;
  sfx.snap();
  say(reason);
}
function buyGear(id) {
  const lvl = S.gear[id];
  if (lvl >= 3) { sfx.deny(); say('Already the finest ' + id + ' money can buy.'); return; }
  const price = PRICE[lvl + 1];
  if (S.coins < price) { sfx.deny(); say('Not enough coin — that costs ' + price + '.'); return; }
  S.coins -= price; S.gear[id]++;
  sfx.buy();
  const item = SHOP.find(s => s.id === id);
  say(item.name + ' upgraded: ' + item.levels[S.gear[id]] + '.');
}
function newDay() {
  S.dayT = 0.04; S.catches = []; S.earned = 0; S.streak = 0; S.bestStreak = 0;
  S.mode = 'idle'; S.bobber = null; S.fight = null; S.shopOpen = false; S.almanacOpen = false;
  S.perfects = 0; S.contracts = genContracts(); // almanac persists across days
  S.wind = rr(-0.5, 0.5); S.windT = rr(16, 28);
  say('A new dawn. Three fresh contracts are pinned in the ledger.');
}
// HUD geometry shared by drawing and pointer input
const spotPillRect = i => ({ x: 26 + i * 196, y: 68, w: 186, h: 36 });
const ALMANAC_CHIP = { x: 826, y: 68, w: 262, h: 36 };
// ---------- simulation ----------
function update(dt) {
  S.t += dt;
  eventTick(dt);
  if (S.messageT > 0) S.messageT -= dt;
  if (S.bannerT > 0) S.bannerT -= dt;
  // ambient fish jump clear of the water now and then
  S.jumperT -= dt;
  if (S.jumperT <= 0) {
    S.jumperT = rr(2.6, 6);
    const jx = rr(470, 1140);
    S.jumpers.push({ x: jx, y: WATER_Y + rr(46, 120), t: 0, sp: pick(SPECIES.filter(sp => sp.tier <= 2)), dir: rnd() < 0.5 ? 1 : -1 });
    ripple(jx, WATER_Y + 60, false);
  }
  for (const j of S.jumpers) j.t += dt / 0.9;
  S.jumpers = S.jumpers.filter(j => j.t < 1);
  S.rodBend = Math.max(S.mode === 'fight' ? 0.55 + S.fight.tension / 160 : 0, S.rodBend - dt * 1.6);
  S.castAnim = Math.max(0, S.castAnim - dt * 2.2);
  S.splashT = Math.max(0, S.splashT - dt * 1.4);

  if (S.mode !== 'dayend') {
    S.dayT += dt / DAY_SECONDS;
    if (S.dayT >= 1) { S.dayT = 1; S.mode = 'dayend'; say('Dusk. The ledger closes — press R for a new day.'); }
  }
  S.weatherT -= dt;
  if (S.weatherT <= 0) {
    S.weatherT = rr(35, 70);
    S.weather = pick(['clear', 'clear', 'mist', 'rain', 'breeze']);
    if (S.weather === 'breeze') S.wind = (rnd() < 0.5 ? -1 : 1) * rr(0.6, 1);
    if (S.weather === 'rain') { S.wind = rr(-0.4, 0.4); say('Rain dimples the lake. Fish rise in the rain.'); }
    if (S.weather === 'mist') say('Mist rolls off the pines.');
  }
  S.windT -= dt;
  if (S.windT <= 0) {
    S.windT = rr(16, 30);
    S.wind = S.weather === 'breeze' ? (rnd() < 0.5 ? -1 : 1) * rr(0.6, 1) : rr(-0.85, 0.85);
    if (S.mode === 'idle' || S.mode === 'charging')
      say(Math.abs(S.wind) < 0.2 ? 'The wind drops. Casts fly true.'
        : 'Wind ' + windLabel() + ' — it will push your cast ' + (S.wind > 0 ? 'right.' : 'left.'));
  }
  if (keys['ArrowLeft']) S.aim = clamp(S.aim - dt * 0.7, 0, 1);
  if (keys['ArrowRight']) S.aim = clamp(S.aim + dt * 0.7, 0, 1);

  if (S.mode === 'charging') {
    S.power += S.chargeDir * dt * 0.85;
    if (S.power >= 1) { S.power = 1; S.chargeDir = -1; }
    if (S.power <= 0) { S.power = 0; S.chargeDir = 1; }
  }
  if (S.mode === 'casting' && S.bobber) {
    const b = S.bobber;
    b.t += dt * 1.55;
    const t = clamp(b.t, 0, 1);
    b.x = lerp(ROD_TIP.x, b.tx, t);
    b.y = lerp(ROD_TIP.y, b.ty, t) - Math.sin(t * Math.PI) * (120 + b.dist01 * 90);
    if (b.t >= 1) landBobber();
  }
  if ((S.mode === 'waiting' || S.mode === 'bite') && S.bobber) {
    const b = S.bobber;
    if (S.mode === 'waiting') b.x = clamp(b.x + S.wind * dt * 4, 400, 1180);
    b.dip = S.mode === 'bite' ? Math.abs(Math.sin(S.t * 14)) * 9 : Math.sin(S.t * 2.1) * 2.2;
    if (S.fishShadow) {
      const f = S.fishShadow;
      f.x += clamp(b.x - f.x, -1, 1) * dt * (S.mode === 'bite' ? 6 : 26);
      f.y += clamp((b.y + 30) - f.y, -1, 1) * dt * 14;
    }
    if (rnd() < dt * 0.5) ripple(b.x + rr(-6, 6), b.y + 4, false);
    if (S.mode === 'waiting' && S.t >= S.biteAt) startBite();
    if (S.mode === 'bite') {
      S.biteWindow -= dt;
      if (S.biteWindow <= 0) loseFish('Too slow — the fish spits the hook and is gone.');
    }
  }
  if (S.mode === 'fight' && S.fight) {
    const f = S.fight, tier = f.fish.sp.tier;
    f.runT -= dt;
    if (f.runT <= 0) {
      f.running = !f.running && !f.tired;
      f.runT = f.running ? rr(0.7, 1.5) * (f.stamina / f.staminaMax * 0.6 + 0.4) : rr(0.9, 2.0);
      // every surge shows a tell: run (ease off), head-shake (ease off or
      // tension spikes), dive (hold steady to drain stamina fast)
      const roll = rnd();
      f.tell = f.running ? (roll < 0.45 ? 'run' : roll < 0.75 ? 'shake' : 'dive') : null;
    }
    f.jumpAt -= dt;
    if (f.jumpAt <= 0 && f.jumpT <= 0) { f.jumpT = 0.85; f.jumpAt = rr(2.2, 4.2); burst(f.x, WATER_Y + 30, 26, '#eafcff', 190, 0.8); }
    if (f.jumpT > 0) f.jumpT -= dt;
    // stamina: reeling against a calm fish wears it down; resting lets it recover a little
    if (holding() && !f.running) f.stamina -= (9 + S.gear.rod * 2) * (f.tell === 'dive' ? 1.6 : 1) * dt;
    else if (f.running) f.stamina -= 5 * dt;
    else f.stamina += 3.5 * dt;
    f.stamina = clamp(f.stamina, 0, f.staminaMax);
    if (f.stamina <= 0 && !f.tired) {
      if (f.fish.sp.boss && !f.secondWind) {
        // boss second wind: stamina refills once, with a surge
        f.secondWind = true;
        f.stamina = f.staminaMax * 0.72;
        f.running = true; f.runT = 1.6; f.tell = 'run';
        f.tension = Math.min(f.tension + 26, 100 + S.gear.line * 16 - 6);
        f.jumpT = 0.85;
        S.banner = f.fish.sp.name.toUpperCase() + ' — SECOND WIND!';
        S.bannerT = 3;
        burst(f.x, WATER_Y + 26, 46, '#ffd75e', 240, 1.1);
        sfx.snap();
        say('Second wind! ' + f.fish.sp.name + ' surges — ease off the reel!');
      } else {
        f.tired = true; f.running = false;
        floater(f.x, f.y - 84, 'TIRED — reel it in!', '#9fd8c9');
        say('It is spent. Reel steady and bring it home.');
      }
    }
    const reelRate = (13 + S.gear.rod * 3.2) * (f.tired ? 1.7 : 1);
    const snapAt = 100 + S.gear.line * 16;
    if (holding()) {
      f.dist -= reelRate * dt * (f.running ? 0.32 : 1);
      f.tension += (f.running ? 46 + tier * 7 : 15) * (f.tell === 'shake' ? 1.55 : 1) * dt * (1 - S.gear.rod * 0.09) * (f.tired ? 0.45 : 1);
      f.reelClickT -= dt;
      if (f.reelClickT <= 0) { f.reelClickT = 0.09; sfx.reel(); }
    } else {
      f.tension -= 34 * dt;
      if (f.running) f.dist += (7 + tier * 2.4) * dt;
      if (f.tell === 'dive') f.dist += 5 * dt; // a dive takes line if you slack off
    }
    if (!f.running) f.tension -= 7 * dt;
    f.tension = clamp(f.tension, 0, snapAt + 30);
    f.dist = clamp(f.dist, 0, 118);
    const targetX = 392 + f.dist * 6.2;
    f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
    f.y = WATER_Y + 34 + Math.sin(S.t * 3.1) * 7 + (f.tell === 'dive' && f.jumpT <= 0 ? 30 : 0)
      - (f.jumpT > 0 ? Math.sin((0.85 - f.jumpT) / 0.85 * Math.PI) * 118 : 0);
    f.angle = f.jumpT > 0 ? Math.cos((0.85 - f.jumpT) / 0.85 * Math.PI) * -0.85
      : Math.sin(S.t * 5) * 0.16 + (f.tell === 'shake' ? Math.sin(S.t * 38) * 0.13 : 0)
      + (f.tell === 'dive' ? 0.38 : 0);
    if (rnd() < dt * 6) ripple(f.x, WATER_Y + 36, false);
    if (f.tension >= snapAt) loseFish('The line sings, then snaps. That one keeps its story.');
    else if (f.dist <= 0.5) landFish();
    else if (f.dist >= 117) loseFish('It runs to deep water and shakes free.');
  }
  for (const p of S.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; }
  S.particles = S.particles.filter(p => p.life > 0);
  for (const r of S.ripples) { r.r += dt * 46; r.a -= dt * 0.55; }
  S.ripples = S.ripples.filter(r => r.a > 0 && r.r < r.max + 30);
  for (const f of S.floaters) { f.life -= dt; f.y -= dt * 34; }
  S.floaters = S.floaters.filter(f => f.life > 0);
}
