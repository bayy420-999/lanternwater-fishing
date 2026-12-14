'use strict';
// Lanternwater interface: full-bleed top HUD, bait chips, sonar, fight bars,
// contract strip, and the day ledger as a right-side overlay (L toggles it).

// Bait chip hit/draw rects, shared with input.js (Z/X/C or click).
const BAIT_CHIPS = [0, 1, 2].map(i => ({ x: 26 + i * 166, y: 660, w: 158, h: 40 }));
const BAIT_KEYS = ['Z', 'X', 'C'];
const SONAR_RECT = { x: 1064, y: 548, w: 190, h: 150 };

function panel(x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(4,16,24,0.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillStyle = fill; rr2(x, y, w, h, 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(201,162,77,0.85)'; ctx.lineWidth = 2;
  rr2(x, y, w, h, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,77,0.35)'; ctx.lineWidth = 1;
  rr2(x + 6, y + 6, w - 12, h - 12, 10); ctx.stroke();
}
function baitName(i) {
  const b = (typeof BAITS !== 'undefined' && BAITS[i]) || {};
  return b.name || b.label || ('Bait ' + (i + 1));
}
function drawBaitChips() {
  text('BAIT', 26, 648, 12.5, 'rgba(255,233,168,0.9)', 'left', 800, 'Verdana, sans-serif');
  BAIT_CHIPS.forEach((r, i) => {
    const active = S.bait === i;
    const count = (S.baits && S.baits[i]) || 0;
    ctx.fillStyle = active ? 'rgba(201,162,77,0.94)' : 'rgba(10,32,44,0.82)';
    rr2(r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(201,162,77,0.65)';
    ctx.lineWidth = active ? 2.4 : 1.4; rr2(r.x, r.y, r.w, r.h, 12); ctx.stroke();
    // key cap
    ctx.fillStyle = active ? 'rgba(44,36,24,0.85)' : 'rgba(255,215,94,0.16)';
    rr2(r.x + 8, r.y + 8, 24, 24, 6); ctx.fill();
    text(BAIT_KEYS[i], r.x + 20, r.y + 21, 14, active ? '#ffe9a8' : '#ffd75e', 'center', 800, 'Verdana, sans-serif');
    text(baitName(i), r.x + 40, r.y + 21, 15.5, active ? '#2c2418' : '#eaf4f0', 'left', 800);
    text('×' + count, r.x + r.w - 10, r.y + 21, 16,
      count === 0 ? '#e4572e' : active ? '#5d3a10' : '#ffd75e', 'right', 800, 'Verdana, sans-serif');
  });
}
function drawSonar() {
  if (S.logOpen || S.shopOpen || S.almanacOpen || S.helpOpen) return;
  const r = SONAR_RECT;
  panel(r.x, r.y, r.w, r.h, 'rgba(6,26,34,0.88)');
  text('SONAR · depth m', r.x + 14, r.y + 20, 13, '#8fe8d8', 'left', 800, 'Verdana, sans-serif');
  ctx.fillStyle = '#8fe8d8';
  ctx.beginPath(); ctx.arc(r.x + r.w - 18, r.y + 19, 4, 0, Math.PI * 2); ctx.fill();
  const px = r.x + 34, py = r.y + 32, pw = r.w - 48, ph = r.h - 46, maxDepth = 20;
  // depth grid: 0 / 5 / 10 / 15 / 20 m
  for (let d = 0; d <= maxDepth; d += 5) {
    const gy = py + ph * d / maxDepth;
    ctx.strokeStyle = d === 0 ? 'rgba(143,232,216,0.55)' : 'rgba(143,232,216,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px + pw, gy); ctx.stroke();
    text(String(d), px - 6, gy + 1, 10.5, 'rgba(159,216,201,0.8)', 'right', 700, 'Verdana, sans-serif');
  }
  for (let i = 1; i < 4; i++) {
    ctx.strokeStyle = 'rgba(143,232,216,0.10)';
    ctx.beginPath(); ctx.moveTo(px + pw * i / 4, py); ctx.lineTo(px + pw * i / 4, py + ph); ctx.stroke();
  }
  // rotating sweep wedge + expanding ping rings, clipped to the plot
  ctx.save();
  rr2(px, py, pw, ph, 6); ctx.clip();
  const cx = px + pw / 2, cy = py + ph / 2, ang = (S.t || 0) * 1.15;
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, pw * 0.72);
  grad.addColorStop(0, 'rgba(143,232,216,0.30)'); grad.addColorStop(1, 'rgba(143,232,216,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, pw * 0.72, ang - 0.55, ang); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(143,232,216,0.75)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * pw * 0.72, cy + Math.sin(ang) * pw * 0.72); ctx.stroke();
  const ping = ((S.t || 0) % 2.4) / 2.4;
  ctx.strokeStyle = 'rgba(143,232,216,' + (0.35 * (1 - ping)).toFixed(3) + ')';
  ctx.beginPath(); ctx.arc(cx, py + 4, 8 + ping * pw * 0.62, 0, Math.PI); ctx.stroke();
  ctx.restore();
  // fish blips with depth labels
  const blips = (typeof sonarBlips === 'function' ? sonarBlips() : []) || [];
  let lastLabelY = -99;
  blips.slice(0, 6).forEach((b, i) => {
    const depth = clamp(b.depth || 0, 0, maxDepth);
    const bx = px + 16 + ((i * 53 + Math.round(depth * 7)) % Math.max(24, pw - 34));
    const by = py + ph * depth / maxDepth;
    const col = (RARITY[b.tier] && RARITY[b.tier].color) || '#ffd75e';
    const pulse = 0.65 + 0.35 * Math.sin((S.t || 0) * 3 + i * 1.7);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(bx, by, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    const label = (b.label ? b.label + ' ' : '') + Math.round(depth) + 'm';
    // labels right-aligned inside the panel, staggered so shallow
    // echoes never print over each other
    const labelY = Math.max(by + 1, lastLabelY + 15);
    lastLabelY = labelY;
    text(label, r.x + r.w - 10, Math.min(labelY, py + ph - 2), 11, '#dff7f0',
      'right', 700, 'Verdana, sans-serif');
  });
  if (!blips.length) {
    text('no fish below', px + pw / 2, py + ph / 2, 12, 'rgba(201,216,210,0.7)',
      'center', 600, 'Verdana, sans-serif');
  }
}
function drawHUD() {
  // top bar over the full-bleed scene
  const g = ctx.createLinearGradient(0, 0, 0, 118);
  g.addColorStop(0, 'rgba(8,24,34,0.88)'); g.addColorStop(1, 'rgba(8,24,34,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 118);
  text('LANTERNWATER', 24, 30, 34, '#f7e8c3', 'left', 800);
  text("a fisher's ledger", 27, 58, 15.5, '#c9d8d2', 'left', 600);
  // coin purse
  ctx.fillStyle = 'rgba(10,32,44,0.78)'; rr2(322, 14, 150, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.8)'; ctx.lineWidth = 1.6; rr2(322, 14, 150, 44, 22); ctx.stroke();
  ctx.fillStyle = '#f5c542';
  ctx.beginPath(); ctx.arc(346, 36, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9962a';
  ctx.beginPath(); ctx.arc(346, 36, 9.5, 0, Math.PI * 2); ctx.fill();
  text('¢', 346, 37, 15, '#7a5510', 'center', 800);
  text(S.coins + ' coin', 366, 37, 20, '#ffe9a8', 'left', 800);
  // catches + streak
  ctx.fillStyle = 'rgba(10,32,44,0.78)'; rr2(476, 14, 234, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.8)'; rr2(476, 14, 234, 44, 22); ctx.stroke();
  drawFishShape(506, 36, 0.34, 0, SPECIES[7], false);
  text(S.catches.length + ' caught', 538, 37, 19, '#eaf4f0', 'left', 800);
  if (S.streak >= 2) text('streak ×' + S.streak, 634, 37, 16.5, '#ffb35e', 'left', 800);
  // clock + day arc, top right
  ctx.fillStyle = 'rgba(10,32,44,0.78)'; rr2(1100, 14, 156, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.8)'; rr2(1100, 14, 156, 44, 22); ctx.stroke();
  text(clockText() + '  wind ' + windLabel(), 1178, 29, 18.5, '#ffe9a8', 'center', 800);
  text(dayPhase() + ' · ' + S.weather, 1178, 50, 13.5, '#c9d8d2', 'center', 600);
  // fishing-spot selector pills (Q/W/E/F, Tab, or click)
  SPOTS.forEach((spot, i) => {
    const r = spotPillRect(i), active = S.spot === i;
    ctx.fillStyle = active ? 'rgba(201,162,77,0.92)' : 'rgba(10,32,44,0.78)';
    rr2(r.x, r.y, r.w, r.h, 18); ctx.fill();
    ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(201,162,77,0.65)';
    ctx.lineWidth = active ? 2.2 : 1.4; rr2(r.x, r.y, r.w, r.h, 18); ctx.stroke();
    text(spot.key, r.x + 20, r.y + 19, 14, active ? '#5d3a10' : '#ffd75e', 'center', 800, 'Verdana, sans-serif');
    text(spot.name, r.x + 36, r.y + 19, 16.5, active ? '#2c2418' : '#eaf4f0', 'left', 800);
  });
  // almanac progress chip (A or click)
  const ac = ALMANAC_CHIP, found = almanacCount();
  ctx.fillStyle = 'rgba(10,32,44,0.78)'; rr2(ac.x, ac.y, ac.w, ac.h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(159,216,201,0.75)'; ctx.lineWidth = 1.5; rr2(ac.x, ac.y, ac.w, ac.h, 18); ctx.stroke();
  drawFishShape(ac.x + 30, ac.y + 18, 0.3, 0, SPECIES[18], false);
  text('Almanac ' + found + '/' + SPECIES.length + ' · ' + Math.round(found / SPECIES.length * 100) + '%',
    ac.x + 58, ac.y + 19, 16.5, '#cfeee8', 'left', 800);
  text('[A]', ac.x + ac.w - 16, ac.y + 19, 13.5, '#9fd8c9', 'right', 800, 'Verdana, sans-serif');
  // live lake event chip, under the clock
  if (S.event && S.event.name) {
    const ex = 1096, ey = 68, ew = 160, eh = 36;
    const pulse = 0.75 + 0.25 * Math.sin((S.t || 0) * 2.4);
    ctx.fillStyle = 'rgba(46,72,30,0.88)'; rr2(ex, ey, ew, eh, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(168,230,140,' + pulse.toFixed(3) + ')'; ctx.lineWidth = 1.8;
    rr2(ex, ey, ew, eh, 18); ctx.stroke();
    text('✦', ex + 18, ey + 19, 16, '#c6f59a', 'center', 800);
    text(S.event.name, ex + 32, ey + 19, 14.5, '#eaffd8', 'left', 800);
  }
  // boss / event banner
  if (S.bannerT > 0 && S.banner) {
    ctx.globalAlpha = clamp(S.bannerT, 0, 1);
    ctx.font = '800 34px Georgia, serif';
    const bw = ctx.measureText(S.banner).width + 64;
    ctx.fillStyle = 'rgba(60,32,10,0.92)'; rr2(W / 2 - bw / 2, 164, bw, 58, 14); ctx.fill();
    ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 2.6; rr2(W / 2 - bw / 2, 164, bw, 58, 14); ctx.stroke();
    text(S.banner, W / 2, 194, 34, '#ffd75e', 'center', 800);
    ctx.globalAlpha = 1;
  }
  // message ribbon
  if (S.messageT > 0 && S.message) {
    ctx.globalAlpha = clamp(S.messageT, 0, 1);
    ctx.font = '700 20px Georgia, serif';
    const w = ctx.measureText(S.message).width + 44;
    ctx.fillStyle = 'rgba(12,36,48,0.88)'; rr2(W / 2 - w / 2, 112, w, 42, 21); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,77,0.75)'; ctx.lineWidth = 1.6; rr2(W / 2 - w / 2, 112, w, 42, 21); ctx.stroke();
    text(S.message, W / 2, 134, 20, '#fdf3d8', 'center', 700);
    ctx.globalAlpha = 1;
  }
  drawBaitChips();
  drawSonar();
  // power meter while charging (centre, clear of bait chips and sonar)
  if (S.mode === 'charging') {
    const x = 560, y = 648, w = 300;
    panel(x - 16, y - 34, w + 32, 76, 'rgba(12,36,48,0.9)');
    text('CAST POWER', x, y - 14, 15, '#c9d8d2', 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr2(x, y, w, 18, 9); ctx.fill();
    const pg = ctx.createLinearGradient(x, 0, x + w, 0);
    pg.addColorStop(0, '#6fc3a8'); pg.addColorStop(0.6, '#f5c542'); pg.addColorStop(1, '#e4572e');
    ctx.fillStyle = pg; rr2(x, y, w * S.power, 18, 9); ctx.fill();
    text('release to cast!', x + w, y - 14, 15, '#ffd75e', 'right', 800);
  }
  // tension + fish stamina + distance while fighting (centre, clear of
  // the bait chips on the left and the sonar on the right)
  if (S.mode === 'fight' && S.fight) {
    const f = S.fight, x = 560, y = 612, w = 440;
    panel(x - 16, y - 40, w + 32, 132, 'rgba(12,36,48,0.94)');
    text(f.fish.sp.name.toUpperCase() + '  ·  ' + RARITY[f.fish.sp.tier].name
      + (f.perfect ? '  ·  PERFECT' : ''), x, y - 18, 17, RARITY[f.fish.sp.tier].color, 'left', 800);
    text(Math.ceil(f.dist) + ' m out', x + w, y - 18, 18, '#eaf4f0', 'right', 800);
    const snapAt = 100 + S.gear.line * 16;
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr2(x, y, w, 22, 11); ctx.fill();
    const frac = clamp(f.tension / snapAt, 0, 1);
    ctx.fillStyle = frac < 0.55 ? '#6fc3a8' : frac < 0.8 ? '#f5c542' : '#e4572e';
    rr2(x, y, w * frac, 22, 11); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w * 0.8, y - 4); ctx.lineTo(x + w * 0.8, y + 26); ctx.stroke();
    const cue = tellCue(f);
    text('TENSION', x, y + 38, 14.5, '#c9d8d2', 'left', 800);
    text(cue ? cue.label : 'hold SPACE to reel',
      x + w, y + 38, 17, cue ? cue.color : '#ffd75e', 'right', 800);
    // fish stamina: empty it to tire the fish (the boss refills once)
    const sFrac = clamp(f.stamina / f.staminaMax, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr2(x, y + 50, w, 18, 9); ctx.fill();
    ctx.fillStyle = f.fish.sp.boss ? '#ffd75e' : '#6fc3df';
    rr2(x, y + 50, w * sFrac, 18, 9); ctx.fill();
    text('FISH STAMINA' + (f.secondWind ? ' · SECOND WIND' : f.fish.sp.boss ? ' · boss' : ''),
      x, y + 80, 14.5, '#c9d8d2', 'left', 800);
    text(Math.round(sFrac * 100) + '%', x + w, y + 80, 15, '#eaf4f0', 'right', 800);
  }
  // daily contract strip, full width above the controls bar
  if (S.contracts.length) {
    const sy = H - 92;
    ctx.fillStyle = 'rgba(8,24,34,0.86)'; ctx.fillRect(0, sy, W, 52);
    text('CONTRACTS', 18, sy + 26, 13, '#ffd75e', 'left', 800, 'Verdana, sans-serif');
    S.contracts.forEach((c, i) => {
      const cx = 124 + i * 372, cw = 356;
      ctx.fillStyle = c.done ? 'rgba(46,107,79,0.85)' : 'rgba(255,255,255,0.10)';
      rr2(cx, sy + 7, cw, 38, 9); ctx.fill();
      ctx.strokeStyle = c.done ? '#7dffb0' : 'rgba(201,162,77,0.55)'; ctx.lineWidth = 1.3;
      rr2(cx, sy + 7, cw, 38, 9); ctx.stroke();
      text(c.done ? '✓' : '○', cx + 17, sy + 26, 17, c.done ? '#7dffb0' : '#c9d8d2', 'center', 800);
      text(c.label, cx + 32, sy + 19, 13.5, '#fdf3d8', 'left', 700, 'Verdana, sans-serif');
      text(fmtProgress(c) + '  ·  +' + c.reward + '¢', cx + 32, sy + 37, 12.5,
        c.done ? '#7dffb0' : '#ffd75e', 'left', 700, 'Verdana, sans-serif');
      // progress bar
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr2(cx + cw - 106, sy + 31, 92, 7, 3); ctx.fill();
      ctx.fillStyle = c.done ? '#7dffb0' : '#f5c542';
      rr2(cx + cw - 106, sy + 31, 92 * clamp(c.progress / c.target, 0, 1), 7, 3); ctx.fill();
    });
  }
  // controls hint bar, full width
  ctx.fillStyle = 'rgba(8,24,34,0.82)'; ctx.fillRect(0, H - 40, W, 40);
  text('SPACE cast/hook/reel · Q/W/E/F spots · Z/X/C bait · A almanac · B shop · L ledger · ←→ aim · M mute · P pause · H help',
    W / 2, H - 20, 15, '#d8e6e0', 'center', 600, 'Verdana, sans-serif');
}

function drawLedger() {
  if (!S.logOpen) return;
  // right-side paper overlay over the full-bleed scene
  const x = 884, w = 380;
  panel(x, 14, w, H - 28, '#f3e9d2');
  text('THE DAY LEDGER', x + w / 2, 48, 24, '#4a3524', 'center', 800);
  text('[L]', x + w - 24, 48, 13.5, '#9a8468', 'right', 800, 'Verdana, sans-serif');
  text(dayPhase() + ' · ' + clockText() + ' · ' + S.weather, x + w / 2, 76, 15, '#7a6248', 'center', 600);
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 22, 94); ctx.lineTo(x + w - 22, 94); ctx.stroke();
  // totals, two columns
  const totalKg = S.catches.reduce((a, c) => a + c.kg, 0);
  const best = S.catches.reduce((a, c) => (c.value > (a ? a.value : 0) ? c : a), null);
  const totals = [
    ['Landed', String(S.catches.length)], ['Weight', fmtKg(totalKg)],
    ['Day worth', S.earned + '¢'], ['Best streak', '×' + Math.max(S.bestStreak, S.streak)],
  ];
  totals.forEach((r, i) => {
    const tx = x + 24 + (i % 2) * 176, ty = 118 + Math.floor(i / 2) * 30;
    text(r[0], tx, ty, 14.5, '#7a6248', 'left', 600);
    text(r[1], tx + 164, ty, 16.5, '#33302a', 'right', 800);
  });
  if (best) text('Best: ' + best.name + ' · ' + best.value + '¢', x + 24, 176, 14.5, '#5d4a33', 'left', 700);
  // daily contracts, checked off here as they complete
  ctx.strokeStyle = '#c9a24d';
  ctx.beginPath(); ctx.moveTo(x + 22, 192); ctx.lineTo(x + w - 22, 192); ctx.stroke();
  text('DAILY CONTRACTS', x + 24, 210, 15, '#7a6248', 'left', 800);
  text('paid in coin', x + w - 24, 210, 12.5, '#9a8468', 'right', 600);
  S.contracts.forEach((c, i) => {
    const cy = 234 + i * 27;
    ctx.fillStyle = c.done ? 'rgba(46,107,79,0.20)' : 'rgba(201,162,77,0.10)';
    rr2(x + 14, cy - 12, w - 28, 24, 6); ctx.fill();
    text(c.done ? '✓' : '○', x + 30, cy, 16, c.done ? '#2e6b4f' : '#9a8468', 'center', 800);
    text(c.label, x + 46, cy, 14, c.done ? '#2e6b4f' : '#443a2c', 'left', 700);
    text(fmtProgress(c) + ' · +' + c.reward + '¢', x + w - 24, cy, 13.5, '#8c6d1e', 'right', 800);
  });
  ctx.strokeStyle = '#c9a24d';
  ctx.beginPath(); ctx.moveTo(x + 22, 326); ctx.lineTo(x + w - 22, 326); ctx.stroke();
  text('CATCH LOG', x + 24, 346, 16, '#7a6248', 'left', 800);
  text('time · spot · weight · coin', x + w - 24, 346, 12.5, '#9a8468', 'right', 600);
  if (S.catches.length === 0) {
    text('No fish yet.', x + w / 2, 396, 19, '#7a6248', 'center', 700);
    text('Hold SPACE, release to cast', x + w / 2, 424, 15.5, '#9a8468', 'center', 600);
    text('toward the golden rings.', x + w / 2, 448, 15.5, '#9a8468', 'center', 600);
    drawFishShape(x + w / 2, 500, 1.15, 0, SPECIES[12], false);
    text('Ember Koi, if the shallows are kind', x + w / 2, 544, 14, '#9a8468', 'center', 600);
  } else {
    S.catches.slice(0, 6).forEach((c, i) => {
      const y = 378 + i * 40;
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(201,162,77,0.12)';
      rr2(x + 14, y - 18, w - 28, 37, 8); ctx.fill();
      ctx.fillStyle = RARITY[c.tier].color;
      ctx.beginPath(); ctx.arc(x + 32, y, 6, 0, Math.PI * 2); ctx.fill();
      drawFishShape(x + 66, y, 0.42, 0, c.sp, false);
      text(c.name, x + 98, y - 7, 16.5, '#33302a', 'left', 800);
      text(c.time + ' · ' + SPOTS[c.spot || 0].name + ' · ' + fmtKg(c.kg), x + 98, y + 11, 12.5, '#7a6248', 'left', 600);
      text('+' + c.value + '¢', x + w - 24, y, 18, '#8c6d1e', 'right', 800);
    });
    if (S.catches.length > 6) text('…and ' + (S.catches.length - 6) + ' more in the creel', x + w / 2, 606, 13.5, '#9a8468', 'center', 600);
  }
  // almanac progress + species dots, 12 across for 24 species (A: full grid)
  const ay = 632, found = almanacCount();
  ctx.strokeStyle = '#c9a24d';
  ctx.beginPath(); ctx.moveTo(x + 22, ay - 18); ctx.lineTo(x + w - 22, ay - 18); ctx.stroke();
  text('ALMANAC  ' + found + '/' + SPECIES.length + ' species · ' + Math.round(found / SPECIES.length * 100) + '%',
    x + 24, ay, 14.5, '#7a6248', 'left', 800);
  text('press A', x + w - 24, ay, 12.5, '#9a8468', 'right', 600);
  ctx.fillStyle = 'rgba(122,98,72,0.25)'; rr2(x + 24, ay + 14, w - 48, 10, 5); ctx.fill();
  ctx.fillStyle = '#2e8c7a'; rr2(x + 24, ay + 14, (w - 48) * found / SPECIES.length, 10, 5); ctx.fill();
  SPECIES.forEach((sp, i) => {
    const dx = x + 30 + (i % 12) * 28, dy = ay + 44 + Math.floor(i / 12) * 26;
    ctx.globalAlpha = S.almanac[sp.name] ? 1 : 0.28;
    drawFishShape(dx, dy, 0.26, 0, S.almanac[sp.name] ? sp : { ...sp, body: '#6b5d49', fin: '#55483a', stripe: '#6b5d49' }, false);
    ctx.globalAlpha = 1;
  });
  // gear + bait summary at the foot, one compact row each
  const gy = 724;
  ctx.strokeStyle = '#c9a24d';
  ctx.beginPath(); ctx.moveTo(x + 22, gy); ctx.lineTo(x + w - 22, gy); ctx.stroke();
  text('TACKLE · B shop', x + 24, gy + 24, 13, '#7a6248', 'left', 800);
  SHOP.forEach((item, i) => {
    const gx = x + 128 + i * 62;
    text(item.name, gx, gy + 15, 12.5, '#5d4a33', 'left', 700);
    for (let d = 0; d < 3; d++) {
      ctx.fillStyle = d < S.gear[item.id] ? '#c9962a' : 'rgba(122,98,72,0.3)';
      ctx.beginPath(); ctx.arc(gx + 7 + d * 15, gy + 34, 5, 0, Math.PI * 2); ctx.fill();
    }
  });
}
