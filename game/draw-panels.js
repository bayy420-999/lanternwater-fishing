'use strict';
// Lanternwater panels: almanac grid, tackle shop, catch card, day end, help.
// All panels centre on the full 1280-wide scene.

// Shop row geometry, shared with input.js (5 rows: 4 gear + bait restock).
const SHOP_X = 320, SHOP_Y = 228, SHOP_W = 640, SHOP_ROW_H = 74, SHOP_ROW_STEP = 86;
const SHOP_CLOSE = { x: 942, y: 140, r: 17 };

function drawAlmanac() {
  ctx.fillStyle = 'rgba(6,18,26,0.62)'; ctx.fillRect(0, 0, W, H);
  const x = 86, y = 54, w = 1108, h = 692;
  panel(x, y, w, h, '#f3e9d2');
  const found = almanacCount();
  text('SPECIES ALMANAC', x + 40, y + 44, 32, '#4a3524', 'left', 800);
  text(found + ' of ' + SPECIES.length + ' discovered · ' + Math.round(found / SPECIES.length * 100) + '% complete',
    x + 40, y + 78, 17, '#7a6248', 'left', 700);
  // completion bar
  ctx.fillStyle = 'rgba(122,98,72,0.25)'; rr2(x + 560, y + 30, 420, 18, 9); ctx.fill();
  ctx.fillStyle = '#2e8c7a'; rr2(x + 560, y + 30, 420 * found / SPECIES.length, 18, 9); ctx.fill();
  text('Q/W/E/F spots favour their home species · bosses rise at dusk',
    x + 560, y + 70, 14.5, '#7a6248', 'left', 600);
  ctx.fillStyle = '#b5533c'; ctx.beginPath(); ctx.arc(x + w - 40, y + 42, 17, 0, Math.PI * 2); ctx.fill();
  text('×', x + w - 40, y + 43, 22, '#fff3e0', 'center', 800);
  // 6 x 4 grid of species cards (24 species)
  SPECIES.forEach((sp, i) => {
    const cx = x + 34 + (i % 6) * 175, cy = y + 104 + Math.floor(i / 6) * 134;
    const cw = 163, ch = 122, rec = S.almanac[sp.name];
    ctx.fillStyle = rec ? 'rgba(255,255,255,0.5)' : 'rgba(122,98,72,0.14)';
    rr2(cx, cy, cw, ch, 11); ctx.fill();
    ctx.strokeStyle = rec ? RARITY[sp.tier].color : 'rgba(122,98,72,0.4)';
    ctx.lineWidth = rec ? 2.2 : 1.3; rr2(cx, cy, cw, ch, 11); ctx.stroke();
    ctx.fillStyle = RARITY[sp.tier].color;
    rr2(cx, cy, cw, 7, 3); ctx.fill();
    if (rec) {
      drawFishShape(cx + cw / 2, cy + 44, 0.82, 0, sp, false);
      text(sp.name, cx + cw / 2, cy + 82, 15.5, '#33302a', 'center', 800);
      text(RARITY[sp.tier].name + ' · ' + (sp.home < 0 ? 'any water' : SPOTS[sp.home].name), cx + cw / 2, cy + 100, 11.5, '#7a6248', 'center', 600);
      text('best ' + fmtKg(rec.best) + ' · ×' + rec.count, cx + cw / 2, cy + 115, 12.5, '#8c6d1e', 'center', 800);
    } else {
      drawFishShape(cx + cw / 2, cy + 44, 0.82, 0,
        { ...sp, body: '#4c4238', fin: '#3a332c', stripe: '#4c4238' }, false);
      text('? ? ?', cx + cw / 2, cy + 82, 16.5, '#7a6248', 'center', 800);
      text(RARITY[sp.tier].name + ' · ' + (sp.home < 0 ? 'any water' : SPOTS[sp.home].name),
        cx + cw / 2, cy + 100, 11.5, '#9a8468', 'center', 600);
      text('not yet landed', cx + cw / 2, cy + 115, 12.5, '#9a8468', 'center', 600);
    }
  });
  text('Press A or click to return to the water', x + w / 2, y + h - 20, 15.5, '#7a6248', 'center', 700);
}
function drawShop() {
  ctx.fillStyle = 'rgba(6,18,26,0.55)'; ctx.fillRect(0, 0, W, H);
  panel(290, 96, 700, 608, '#f3e9d2');
  text('TACKLE SHOP', W / 2, 142, 37, '#4a3524', 'center', 800);
  text('Spend the day\'s coin before dusk · purse ' + S.coins + ' coin', W / 2, 174, 16.5, '#7a6248', 'center', 600);
  text('gear 1–4 · bait restock 5 · Z/X/C picks the bait on the hook', W / 2, 198, 14, '#9a8468', 'center', 600);
  ctx.fillStyle = '#b5533c'; ctx.beginPath(); ctx.arc(SHOP_CLOSE.x, SHOP_CLOSE.y, SHOP_CLOSE.r, 0, Math.PI * 2); ctx.fill();
  text('×', SHOP_CLOSE.x, SHOP_CLOSE.y + 1, 22, '#fff3e0', 'center', 800);
  SHOP.forEach((item, i) => {
    const x = SHOP_X, y = SHOP_Y + i * SHOP_ROW_STEP, w = SHOP_W, lvl = S.gear[item.id];
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.4)' : 'rgba(201,162,77,0.14)';
    rr2(x, y, w, SHOP_ROW_H, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(122,98,72,0.45)'; ctx.lineWidth = 1.4; rr2(x, y, w, SHOP_ROW_H, 12); ctx.stroke();
    text(String(i + 1), x + 26, y + 37, 22, '#c9962a', 'center', 800);
    text(item.name + ' — ' + item.levels[lvl], x + 56, y + 25, 22, '#33302a', 'left', 800);
    text(item.desc, x + 56, y + 51, 16.5, '#7a6248', 'left', 600);
    for (let d = 0; d < 3; d++) {
      ctx.fillStyle = d < lvl ? '#c9962a' : 'rgba(122,98,72,0.3)';
      ctx.beginPath(); ctx.arc(x + 392 + d * 24, y + 37, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (lvl >= 3) {
      text('FINEST', x + w - 24, y + 37, 18, '#2e6b4f', 'right', 800);
    } else {
      const price = PRICE[lvl + 1], afford = S.coins >= price;
      ctx.fillStyle = afford ? '#2e6b4f' : '#9a8a76';
      rr2(x + w - 148, y + 14, 124, 46, 23); ctx.fill();
      text(price + ' coin', x + w - 86, y + 31, 18, '#ffffff', 'center', 800);
      text(item.levels[lvl + 1], x + w - 86, y + 50, 12.5, 'rgba(255,255,255,0.85)', 'center', 600);
    }
  });
  // fifth row: bait restock (key 5), counts for all three baits
  const bx = SHOP_X, by = SHOP_Y + 4 * SHOP_ROW_STEP, bw = SHOP_W;
  ctx.fillStyle = 'rgba(46,140,122,0.16)';
  rr2(bx, by, bw, SHOP_ROW_H, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(46,140,122,0.6)'; ctx.lineWidth = 1.6; rr2(bx, by, bw, SHOP_ROW_H, 12); ctx.stroke();
  text('5', bx + 26, by + 37, 22, '#2e8c7a', 'center', 800);
  text('Bait restock', bx + 56, by + 25, 22, '#33302a', 'left', 800);
  const counts = [0, 1, 2].map(i => baitName(i) + ' ×' + ((S.baits && S.baits[i]) || 0)
    + (S.bait === i ? ' (on hook)' : '')).join('  ·  ');
  text(counts, bx + 56, by + 51, 15.5, '#5d6b5a', 'left', 700);
  ctx.fillStyle = '#2e6b4f';
  rr2(bx + bw - 148, by + 14, 124, 46, 23); ctx.fill();
  text('RESTOCK', bx + bw - 86, by + 31, 17, '#ffffff', 'center', 800);
  text('all three baits', bx + bw - 86, by + 50, 12.5, 'rgba(255,255,255,0.85)', 'center', 600);
  text('Click a row or press 1–5 to buy · B to close', W / 2, 678, 15.5, '#7a6248', 'center', 600);
}
function drawCatchCard() {
  const f = S.lastCatch;
  if (!f) return;
  // dim the scene but keep the ledger overlay (right side) readable
  ctx.fillStyle = 'rgba(6,18,26,0.42)'; ctx.fillRect(0, 0, S.logOpen ? 884 : W, H);
  const x = 400, y = 168, w = 480, h = 420;
  panel(x, y, w, h, '#fdf6e0');
  ctx.fillStyle = RARITY[f.sp.tier].color;
  rr2(x, y, w, 58, 14); ctx.fill();
  ctx.fillRect(x, y + 34, w, 24);
  text(RARITY[f.sp.tier].name.toUpperCase() + ' CATCH!', x + w / 2, y + 30, 31, '#2c2418', 'center', 800);
  // sunburst behind the fish
  ctx.save();
  ctx.translate(x + w / 2, y + 176);
  ctx.fillStyle = 'rgba(245,197,66,0.20)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(190, -26); ctx.lineTo(190, 26); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  drawFishShape(x + w / 2, y + 172, 2.05 + f.size01 * 0.4, -0.08, f.sp, false);
  text(f.sp.name, x + w / 2, y + 264, 45, '#33302a', 'center', 800);
  if (f.isNew) text('★ NEW SPECIES — almanac ' + almanacCount() + '/' + SPECIES.length + ' ★',
    x + w / 2, y + 292, 16, '#2e8c7a', 'center', 800);
  else if (f.perfect) text('★ PERFECT HOOK ★', x + w / 2, y + 292, 16, '#c9962a', 'center', 800);
  const stats = [
    ['Weight', fmtKg(f.kg)],
    ['Spot', f.spotName || 'Lantern Dock'],
    ['Value', f.value + ' coin'],
    ['Streak', '×' + f.streak + (f.bonus ? ' (+' + f.bonus + ')' : '')],
    ['Perfect hook', f.perfectBonus ? '+' + f.perfectBonus + ' coin' : '—'],
    ['Credited', '+' + f.total + ' coin'],
  ];
  stats.forEach((s, i) => {
    const sx = x + 44 + (i % 2) * 216, sy = y + 318 + Math.floor(i / 2) * 28;
    text(s[0], sx, sy, 14.5, '#7a6248', 'left', 700);
    text(s[1], sx + 188, sy, 16.5, '#33302a', 'right', 800);
  });
  text('Logged in the ledger · SPACE to cast again', x + w / 2, y + h - 22, 15.5, '#7a6248', 'center', 700);
}
function drawDayEnd() {
  ctx.fillStyle = 'rgba(10,16,38,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 370, y = 150, w = 540, h = 470;
  panel(x, y, w, h, '#f3e9d2');
  text('THE DAY, CLOSED', x + w / 2, y + 52, 34, '#4a3524', 'center', 800);
  text('What the lake paid for one dawn-to-dusk day', x + w / 2, y + 88, 16.5, '#7a6248', 'center', 600);
  const totalKg = S.catches.reduce((a, c) => a + c.kg, 0);
  const best = S.catches.reduce((a, c) => (c.value > (a ? a.value : 0) ? c : a), null);
  const rows = [
    ['Fish landed', String(S.catches.length)],
    ['Total weight', fmtKg(totalKg)],
    ['Best catch', best ? best.name + ' (' + fmtKg(best.kg) + ')' : '—'],
    ['Longest streak', '×' + S.bestStreak],
    ['Contracts done', S.contracts.filter(c => c.done).length + ' / ' + S.contracts.length],
    ['Almanac', almanacCount() + ' / ' + SPECIES.length + ' species'],
    ['Day worth', S.earned + ' coin'],
  ];
  rows.forEach((r, i) => {
    const ry = y + 134 + i * 40;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(201,162,77,0.14)'; rr2(x + 36, ry - 18, w - 72, 38, 9); ctx.fill(); }
    text(r[0], x + 56, ry, 19, '#5d4a33', 'left', 600);
    text(r[1], x + w - 56, ry, 20, '#33302a', 'right', 800);
  });
  if (best) drawFishShape(x + w / 2, y + 428, 1.15, 0, best.sp, false);
  text('Press R — a new dawn, a clean page', x + w / 2, y + h - 24, 16.5, '#7a6248', 'center', 700);
}
function drawHelp() {
  ctx.fillStyle = 'rgba(6,18,26,0.6)'; ctx.fillRect(0, 0, W, H);
  panel(250, 54, 780, 692, '#f3e9d2');
  text('HOW TO FISH LANTERNWATER', 640, 102, 30, '#4a3524', 'center', 800);
  const lines = [
    '1. Pick a spot: Q Lantern Dock, W Reed Shallows,',
    '   E Deep Trench, F Lantern Falls (Tab / click pills).',
    '   Each water favours its own species; trench and',
    '   falls fish run heavier, and bosses rise at dusk.',
    '2. Pick a bait with Z / X / C (or click the chips);',
    '   counts ride on the chips, restock in the shop (5).',
    '   Watch the SONAR (bottom right): blips mark fish',
    '   and their depth. Lake events (top right) shift',
    '   what is biting while they last.',
    '3. Aim with ← → or the mouse. Wind (top right) pushes',
    '   the cast sideways — the golden rings show the drift.',
    '   Hold SPACE to charge, release to cast.',
    '4. When ! flashes, tap SPACE as the shrinking ring',
    '   crosses the gold ring — a PERFECT HOOK pays +15%',
    '   and starts the fight with a calm line. A better',
    '   lure slows the ring down.',
    '5. Hold SPACE to reel and drain the fish stamina bar.',
    '   Read the tell: RUN and HEAD-SHAKE mean LET GO,',
    '   a DIVE means hold steady. Tension past the white',
    '   mark snaps the line. Empty stamina tires the fish;',
    '   bosses get a second wind at dusk.',
    '6. A is the species almanac (24 fish, best weights),',
    '   L slides the day ledger over the water, B the shop.',
    '   Three daily contracts pay coin; streaks of 3+ pay',
    '   +25%. At dusk the book closes on the day\'s worth.',
  ];
  lines.forEach((l, i) => text(l, 322, 140 + i * 21.5, 16.5, '#443a2c', 'left', 600));
  text('SPACE / click to return to the dock', 640, 716, 16, '#7a6248', 'center', 700);
}

function draw() {
  ctx.fillStyle = '#0b1620'; ctx.fillRect(0, 0, W, H);
  drawScene();
  drawDockAndAngler();
  drawHUD();
  if (S.logOpen) drawLedger();
  if (S.shopOpen) drawShop();
  if (S.almanacOpen) drawAlmanac();
  if (S.mode === 'caught') drawCatchCard();
  if (S.mode === 'dayend') drawDayEnd();
  if (S.helpOpen) drawHelp();
  if (S.paused) {
    ctx.fillStyle = 'rgba(6,18,26,0.5)'; ctx.fillRect(0, 0, W, H);
    text('PAUSED — press P to resume', W / 2, H / 2, 34, '#fdf3d8', 'center', 800);
  }
}
