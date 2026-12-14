'use strict';
// Lanternwater interface: top HUD, fight bars, contract strip, day ledger.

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
function drawHUD() {
  // top bar over the scene
  const g = ctx.createLinearGradient(0, 0, 0, 92);
  g.addColorStop(0, 'rgba(8,24,34,0.88)'); g.addColorStop(1, 'rgba(8,24,34,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, LAKE_X, 92);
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
  // fishing-spot selector pills (Q/W/E, Tab, or click)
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
  // boss / event banner
  if (S.bannerT > 0 && S.banner) {
    ctx.globalAlpha = clamp(S.bannerT, 0, 1);
    ctx.font = '800 34px Georgia, serif';
    const bw = ctx.measureText(S.banner).width + 64;
    ctx.fillStyle = 'rgba(60,32,10,0.92)'; rr2(LAKE_X / 2 - bw / 2, 164, bw, 58, 14); ctx.fill();
    ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 2.6; rr2(LAKE_X / 2 - bw / 2, 164, bw, 58, 14); ctx.stroke();
    text(S.banner, LAKE_X / 2, 194, 34, '#ffd75e', 'center', 800);
    ctx.globalAlpha = 1;
  }
  // clock + day arc
  ctx.fillStyle = 'rgba(10,32,44,0.78)'; rr2(722, 14, 146, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.8)'; rr2(722, 14, 146, 44, 22); ctx.stroke();
  text(clockText() + '  wind ' + windLabel(), 795, 29, 18.5, '#ffe9a8', 'center', 800);
  text(dayPhase() + ' · ' + S.weather, 795, 50, 13.5, '#c9d8d2', 'center', 600);

  // message ribbon
  if (S.messageT > 0 && S.message) {
    ctx.globalAlpha = clamp(S.messageT, 0, 1);
    ctx.font = '700 20px Georgia, serif';
    const w = ctx.measureText(S.message).width + 44;
    ctx.fillStyle = 'rgba(12,36,48,0.88)'; rr2(LAKE_X / 2 - w / 2, 112, w, 42, 21); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,77,0.75)'; ctx.lineWidth = 1.6; rr2(LAKE_X / 2 - w / 2, 112, w, 42, 21); ctx.stroke();
    text(S.message, LAKE_X / 2, 134, 20, '#fdf3d8', 'center', 700);
    ctx.globalAlpha = 1;
  }
  // power meter while charging
  if (S.mode === 'charging') {
    const x = 292, y = 648, w = 300;
    panel(x - 16, y - 34, w + 32, 76, 'rgba(12,36,48,0.9)');
    text('CAST POWER', x, y - 14, 15, '#c9d8d2', 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr2(x, y, w, 18, 9); ctx.fill();
    const pg = ctx.createLinearGradient(x, 0, x + w, 0);
    pg.addColorStop(0, '#6fc3a8'); pg.addColorStop(0.6, '#f5c542'); pg.addColorStop(1, '#e4572e');
    ctx.fillStyle = pg; rr2(x, y, w * S.power, 18, 9); ctx.fill();
    text('release to cast!', x + w, y - 14, 15, '#ffd75e', 'right', 800);
  }
  // tension + fish stamina + distance while fighting
  if (S.mode === 'fight' && S.fight) {
    const f = S.fight, x = 222, y = 612, w = 440;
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
  // daily contract strip above the controls bar
  if (S.contracts.length) {
    const sy = H - 92;
    ctx.fillStyle = 'rgba(8,24,34,0.86)'; ctx.fillRect(0, sy, LAKE_X, 52);
    text('CONTRACTS', 18, sy + 26, 13, '#ffd75e', 'left', 800, 'Verdana, sans-serif');
    S.contracts.forEach((c, i) => {
      const cx = 112 + i * 258, cw = 248;
      ctx.fillStyle = c.done ? 'rgba(46,107,79,0.85)' : 'rgba(255,255,255,0.10)';
      rr2(cx, sy + 7, cw, 38, 9); ctx.fill();
      ctx.strokeStyle = c.done ? '#7dffb0' : 'rgba(201,162,77,0.55)'; ctx.lineWidth = 1.3;
      rr2(cx, sy + 7, cw, 38, 9); ctx.stroke();
      text(c.done ? '✓' : '○', cx + 17, sy + 26, 17, c.done ? '#7dffb0' : '#c9d8d2', 'center', 800);
      text(c.label, cx + 32, sy + 19, 13.5, '#fdf3d8', 'left', 700, 'Verdana, sans-serif');
      text(fmtProgress(c) + '  ·  +' + c.reward + '¢', cx + 32, sy + 37, 12.5,
        c.done ? '#7dffb0' : '#ffd75e', 'left', 700, 'Verdana, sans-serif');
      // progress bar
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr2(cx + cw - 76, sy + 31, 64, 7, 3); ctx.fill();
      ctx.fillStyle = c.done ? '#7dffb0' : '#f5c542';
      rr2(cx + cw - 76, sy + 31, 64 * clamp(c.progress / c.target, 0, 1), 7, 3); ctx.fill();
    });
  }
  // controls hint bar
  ctx.fillStyle = 'rgba(8,24,34,0.82)'; ctx.fillRect(0, H - 40, LAKE_X, 40);
  text('SPACE cast/hook/reel · Q/W/E spots · A almanac · B shop · ←→ aim · M mute · P pause · H help',
    LAKE_X / 2, H - 20, 15, '#d8e6e0', 'center', 600, 'Verdana, sans-serif');
}

function drawLedger() {
  const x = LAKE_X + 14, w = W - LAKE_X - 28;
  panel(x, 14, w, H - 28, '#f3e9d2');
  text('THE DAY LEDGER', x + w / 2, 48, 24, '#4a3524', 'center', 800);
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
    const tx = x + 24 + (i % 2) * 172, ty = 118 + Math.floor(i / 2) * 30;
    text(r[0], tx, ty, 14.5, '#7a6248', 'left', 600);
    text(r[1], tx + 158, ty, 16.5, '#33302a', 'right', 800);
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
  // almanac progress + species dots (press A for the full grid)
  const ay = 642, found = almanacCount();
  ctx.strokeStyle = '#c9a24d';
  ctx.beginPath(); ctx.moveTo(x + 22, ay - 18); ctx.lineTo(x + w - 22, ay - 18); ctx.stroke();
  text('ALMANAC  ' + found + '/' + SPECIES.length + ' species · ' + Math.round(found / SPECIES.length * 100) + '%',
    x + 24, ay, 14.5, '#7a6248', 'left', 800);
  text('press A', x + w - 24, ay, 12.5, '#9a8468', 'right', 600);
  ctx.fillStyle = 'rgba(122,98,72,0.25)'; rr2(x + 24, ay + 14, w - 48, 10, 5); ctx.fill();
  ctx.fillStyle = '#2e8c7a'; rr2(x + 24, ay + 14, (w - 48) * found / SPECIES.length, 10, 5); ctx.fill();
  SPECIES.forEach((sp, i) => {
    const dx = x + 32 + (i % 10) * 32, dy = ay + 44 + Math.floor(i / 10) * 26;
    ctx.globalAlpha = S.almanac[sp.name] ? 1 : 0.28;
    drawFishShape(dx, dy, 0.26, 0, S.almanac[sp.name] ? sp : { ...sp, body: '#6b5d49', fin: '#55483a', stripe: '#6b5d49' }, false);
    ctx.globalAlpha = 1;
  });
  // gear summary at the foot, one compact row
  const gy = 734;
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
