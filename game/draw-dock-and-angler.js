'use strict';
// Lanternwater dock art: angler, rod and line, bobber, fighting fish, floaters.

function lineEnd() {
  if (S.mode === 'fight' && S.fight)
    return { x: S.fight.x - 52 * fightFishScale(S.fight), y: S.fight.y - 4 };
  if (S.bobber) return { x: S.bobber.x, y: S.bobber.y - (S.bobber.dip || 0) };
  return { x: ROD_TIP.x + 26, y: ROD_TIP.y + 66 + Math.sin(S.t * 1.8) * 4 };
}
function drawDockAndAngler() {
  // dock posts + planks
  ctx.fillStyle = '#4a3524';
  for (const px of [46, 168, 292, 372]) ctx.fillRect(px, DOCK_Y + 8, 15, 118);
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 44;
    ctx.fillStyle = i % 2 ? '#7a5a3c' : '#86664a';
    ctx.fillRect(x, DOCK_Y, 42, 15);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, DOCK_Y + 12, 42, 3);
    ctx.fillStyle = '#5d4430';
    ctx.beginPath(); ctx.arc(x + 7, DOCK_Y + 7, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 35, DOCK_Y + 7, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // crate, bucket, coiled rope
  ctx.fillStyle = '#8a6a44'; ctx.fillRect(96, DOCK_Y - 44, 52, 44);
  ctx.strokeStyle = '#5d4430'; ctx.lineWidth = 3; ctx.strokeRect(96, DOCK_Y - 44, 52, 44);
  ctx.beginPath(); ctx.moveTo(96, DOCK_Y - 44); ctx.lineTo(148, DOCK_Y); ctx.moveTo(148, DOCK_Y - 44); ctx.lineTo(96, DOCK_Y); ctx.stroke();
  ctx.fillStyle = '#3d6b74';
  ctx.beginPath(); ctx.moveTo(160, DOCK_Y - 34); ctx.lineTo(198, DOCK_Y - 34); ctx.lineTo(193, DOCK_Y); ctx.lineTo(165, DOCK_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd4de';
  ctx.beginPath(); ctx.ellipse(179, DOCK_Y - 34, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
  drawFishShape(179, DOCK_Y - 36, 0.34, -0.5, SPECIES[5], false);
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  for (const r of [17, 12, 7]) { ctx.beginPath(); ctx.ellipse(336, DOCK_Y - 4, r, r * 0.36, 0, 0, Math.PI * 2); ctx.stroke(); }

  // lantern on a post, glow grows toward dusk
  const lx = 66, ly = DOCK_Y - 118;
  ctx.fillStyle = '#4a3524'; ctx.fillRect(lx - 4, ly, 8, 118);
  const glowA = 0.30 + S.dayT * 0.55 + S.gear.lantern * 0.08;
  const lg = ctx.createRadialGradient(lx, ly - 14, 3, lx, ly - 14, 132 + S.gear.lantern * 22);
  lg.addColorStop(0, 'rgba(255,196,92,' + glowA + ')');
  lg.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - 170, ly - 184, 340, 340);
  ctx.fillStyle = '#2c2c34'; rr2(lx - 15, ly - 34, 30, 40, 5); ctx.fill();
  ctx.fillStyle = '#ffca6a'; rr2(lx - 10, ly - 29, 20, 30, 4); ctx.fill();
  ctx.fillStyle = '#fff0bc';
  ctx.beginPath(); ctx.ellipse(lx, ly - 14, 5.5, 10 + Math.sin(S.t * 9) * 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.moveTo(lx - 19, ly - 34); ctx.lineTo(lx + 19, ly - 34); ctx.lineTo(lx, ly - 50); ctx.closePath(); ctx.fill();

  // string of paper lanterns sagging from the post toward the water,
  // lit stronger as dusk falls; their reflections shiver below the dock
  ctx.strokeStyle = 'rgba(30,24,20,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx, ly - 46);
  ctx.quadraticCurveTo(250, ly - 6, 430, ly - 58); ctx.stroke();
  const lampCols = ['#ffb35e', '#ff8a7a', '#ffd75e', '#9fd8c9', '#ffb35e', '#f2a7c3'];
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    const px = (1 - t) * (1 - t) * lx + 2 * (1 - t) * t * 250 + t * t * 430;
    const py = (1 - t) * (1 - t) * (ly - 46) + 2 * (1 - t) * t * (ly - 6) + t * t * (ly - 58);
    const sway = Math.sin(S.t * 1.6 + i * 1.3) * 2.4;
    ctx.strokeStyle = 'rgba(30,24,20,0.8)';
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + sway, py + 10); ctx.stroke();
    const la = 0.35 + S.dayT * 0.6;
    const gl = ctx.createRadialGradient(px + sway, py + 20, 2, px + sway, py + 20, 34);
    gl.addColorStop(0, 'rgba(255,190,100,' + la * 0.55 + ')');
    gl.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = gl; ctx.fillRect(px + sway - 36, py - 16, 72, 72);
    ctx.fillStyle = lampCols[i];
    ctx.beginPath(); ctx.ellipse(px + sway, py + 20, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,30,0.55)'; ctx.lineWidth = 1.2;
    for (const off of [-6, 0, 6]) {
      ctx.beginPath(); ctx.ellipse(px + sway + off * 0.4, py + 20, Math.max(2, 10 - Math.abs(off)), 12, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,190,100,' + (0.10 + S.dayT * 0.22) + ')';
    ctx.beginPath();
    ctx.ellipse(px + sway + Math.sin(S.t * 3 + i) * 3, DOCK_Y + 42 + i * 3, 16, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // bait jars on the dock: crumb, glow worms, silver spoons (Z/X/C)
  const jarCols = ['#e8dcc0', '#b8ff9f', '#dfe9ee'];
  for (let i = 0; i < 3; i++) {
    const jx = 262 + i * 30;
    ctx.fillStyle = 'rgba(220,238,242,0.85)'; rr2(jx, DOCK_Y - 26, 24, 26, 4); ctx.fill();
    ctx.fillStyle = jarCols[i]; rr2(jx + 3, DOCK_Y - 15, 18, 12, 3); ctx.fill();
    ctx.fillStyle = S.bait === i ? '#ffd75e' : '#5d4430';
    ctx.fillRect(jx + 2, DOCK_Y - 31, 20, 6);
    if (S.bait === i) {
      ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 2.2;
      rr2(jx - 2, DOCK_Y - 34, 28, 36, 5); ctx.stroke();
    }
  }
  // the dock cat, asleep on the crate, tail tip flicking
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath(); ctx.ellipse(120, DOCK_Y - 50, 25, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(143, DOCK_Y - 57, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(137, DOCK_Y - 65); ctx.lineTo(139, DOCK_Y - 75); ctx.lineTo(145, DOCK_Y - 67);
  ctx.moveTo(147, DOCK_Y - 67); ctx.lineTo(152, DOCK_Y - 75); ctx.lineTo(154, DOCK_Y - 64);
  ctx.fill();
  ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(97, DOCK_Y - 52);
  ctx.quadraticCurveTo(82, DOCK_Y - 60, 86 + Math.sin(S.t * 2.2) * 4, DOCK_Y - 72);
  ctx.stroke();
  ctx.strokeStyle = '#22262e'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(147, DOCK_Y - 57, 3.2, 0.2, Math.PI - 0.6); ctx.stroke();

  // angler: boots, coat, scarf, hat, arms to the rod
  const ax = ANGLER.x, ay = ANGLER.y;
  const lean = S.mode === 'fight' ? -7 : S.castAnim > 0 ? 9 * S.castAnim : Math.sin(S.t * 1.2) * 1.6;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(lean * Math.PI / 180);
  ctx.fillStyle = '#33404f'; // legs
  ctx.fillRect(-13, -58, 11, 52); ctx.fillRect(4, -58, 11, 52);
  ctx.fillStyle = '#22262e'; // boots
  ctx.fillRect(-16, -9, 17, 9); ctx.fillRect(3, -9, 18, 9);
  const coat = ctx.createLinearGradient(0, -140, 0, -50);
  coat.addColorStop(0, '#b5533c'); coat.addColorStop(1, '#8c3b2a');
  ctx.fillStyle = coat; // coat body
  ctx.beginPath();
  ctx.moveTo(-19, -52); ctx.quadraticCurveTo(-24, -112, -13, -136);
  ctx.lineTo(15, -136); ctx.quadraticCurveTo(25, -104, 20, -52);
  ctx.quadraticCurveTo(0, -44, -19, -52); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-3, -136, 7, 84); // shirt stripe
  ctx.fillStyle = '#5d4430'; ctx.fillRect(-19, -66, 40, 8); // belt
  ctx.fillStyle = '#e9b98a'; // head
  ctx.beginPath(); ctx.arc(3, -152, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2f'; // beard
  ctx.beginPath(); ctx.arc(8, -143, 10, 0.15, Math.PI - 0.4); ctx.fill();
  ctx.fillStyle = '#2f5d50'; // hat
  ctx.beginPath(); ctx.ellipse(2, -164, 25, 6.5, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2, -164, 14.5, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d9a441'; ctx.fillRect(-12, -168, 29, 5);
  ctx.strokeStyle = '#e8c85a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; // scarf tail
  ctx.beginPath(); ctx.moveTo(-6, -136);
  ctx.quadraticCurveTo(-26, -124 + Math.sin(S.t * 2.4) * 4, -34, -104 + Math.sin(S.t * 2.4 + 1) * 6);
  ctx.stroke();
  ctx.strokeStyle = '#a34a34'; ctx.lineWidth = 12; // arms toward grip
  ctx.beginPath(); ctx.moveTo(12, -126); ctx.quadraticCurveTo(38, -112, 56, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -112); ctx.quadraticCurveTo(30, -94, 44, -82); ctx.stroke();
  ctx.fillStyle = '#e9b98a';
  ctx.beginPath(); ctx.arc(57, -95, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(45, -81, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // rod: grip at hands, tip bends with tension
  const grip = { x: ax + 52, y: ay - 92 };
  const bend = S.rodBend * 46 + (S.mode === 'charging' ? S.power * 26 : 0);
  ROD_TIP.x = grip.x + 118 - bend * 0.55;
  ROD_TIP.y = grip.y - 128 + bend;
  ctx.strokeStyle = '#5d4430'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 14); ctx.lineTo(grip.x + 8, grip.y - 4); ctx.stroke();
  ctx.strokeStyle = '#7a5a3c'; ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(grip.x + 74, grip.y - 96 + bend * 0.4, ROD_TIP.x, ROD_TIP.y);
  ctx.stroke();
  ctx.fillStyle = '#c9a24d'; // reel
  ctx.beginPath(); ctx.arc(grip.x + 13, grip.y + 9, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8c6d2a';
  ctx.beginPath(); ctx.arc(grip.x + 13, grip.y + 9, 5, 0, Math.PI * 2); ctx.fill();

  // line from tip to bobber / fish, with sag
  const end = lineEnd();
  const sag = S.mode === 'fight' ? 2 : 44;
  ctx.strokeStyle = S.mode === 'fight' ? 'rgba(255,246,220,0.98)' : 'rgba(240,248,250,0.88)';
  ctx.lineWidth = S.mode === 'fight' ? 2.8 : 1.7;
  ctx.beginPath();
  ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
  ctx.quadraticCurveTo((ROD_TIP.x + end.x) / 2, Math.max(ROD_TIP.y, end.y) + sag, end.x, end.y);
  ctx.stroke();

  // aim marker while idle / charging
  if (S.mode === 'idle' || S.mode === 'charging') {
    const mx = clamp(430 + (0.18 + (S.mode === 'charging' ? S.power : 0.45) * 0.82) * (0.72 + S.aim * 0.5) * 620 + S.wind * 72, 400, 1180);
    const my = WATER_Y + 40 + S.aim * 70;
    ctx.strokeStyle = 'rgba(255,215,94,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(mx, my, 26 + Math.sin(S.t * 4) * 4, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(mx, my, 11, 4.4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // trench: lantern light pooled on the dark water around the action
  if (S.spot === 2) {
    const focus = S.mode === 'fight' && S.fight ? S.fight : S.bobber;
    if (focus) {
      const fg = ctx.createRadialGradient(focus.x, focus.y, 8, focus.x, focus.y, 230);
      fg.addColorStop(0, 'rgba(255,196,92,0.34)');
      fg.addColorStop(1, 'rgba(255,196,92,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(focus.x - 230, focus.y - 230, 460, 460);
    }
  }
  // bobber
  if (S.bobber && S.mode !== 'fight') {
    const b = S.bobber, by = b.y - (b.dip || 0);
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(b.x, by, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f7f3e8';
    ctx.beginPath(); ctx.arc(b.x, by, 10, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#2c2c34'; ctx.fillRect(b.x - 1.6, by - 21, 3.2, 12);
    ctx.fillStyle = '#ffd75e';
    ctx.beginPath(); ctx.arc(b.x, by - 22, 4.2, 0, Math.PI * 2); ctx.fill();
    if (S.mode === 'bite') {
      const pop = 1 + Math.sin(S.t * 16) * 0.16;
      // perfect-hook timing: shrinking ring must cross the gold ring
      const ringY = by - 74;
      ctx.strokeStyle = 'rgba(255,215,94,0.98)'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.arc(b.x, ringY, PERFECT_R, 0, Math.PI * 2); ctx.stroke();
      const ringR = biteRingR();
      const inZone = Math.abs(ringR - PERFECT_R) <= 8;
      ctx.strokeStyle = inZone ? '#7dffb0' : 'rgba(240,248,250,0.95)';
      ctx.lineWidth = inZone ? 6.5 : 4;
      ctx.beginPath(); ctx.arc(b.x, ringY, ringR, 0, Math.PI * 2); ctx.stroke();
      if (inZone) {
        ctx.fillStyle = 'rgba(16,64,40,0.92)'; rr2(b.x - 52, ringY - PERFECT_R - 46, 104, 36, 18); ctx.fill();
        ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 2.2; rr2(b.x - 52, ringY - PERFECT_R - 46, 104, 36, 18); ctx.stroke();
        text('NOW!', b.x, ringY - PERFECT_R - 27, 25, '#7dffb0', 'center', 800, 'Georgia, serif');
      }
      ctx.save(); ctx.translate(b.x, ringY); ctx.scale(pop, pop);
      ctx.fillStyle = '#ffd75e';
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8c5a1e'; ctx.lineWidth = 3.6; ctx.stroke();
      text('!', 0, 2, 39, '#5d3a10', 'center', 800, 'Georgia, serif');
      ctx.restore();
    }
  }
  // approaching shadow while waiting
  if (S.fishShadow && (S.mode === 'waiting' || S.mode === 'bite')) {
    ctx.save(); ctx.globalAlpha = 0.5;
    drawFishShape(S.fishShadow.x, S.fishShadow.y, S.mode === 'bite' ? 0.9 : 0.7, 0,
      { body: '#0e2c3a', fin: '#0a2230', stripe: '#12384a' }, S.fishShadow.x > (S.bobber ? S.bobber.x : 0));
    ctx.restore();
  }
  // fighting fish
  if (S.mode === 'fight' && S.fight) {
    const f = S.fight;
    const scale = fightFishScale(f);
    if (f.jumpT > 0) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#0a2230';
      ctx.beginPath(); ctx.ellipse(f.x, WATER_Y + 40, 52 * scale, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    drawFishShape(f.x, f.y, scale, f.angle, f.fish.sp, true);
    const cue = tellCue(f);
    if (cue) {
      ctx.font = '800 24px Georgia, serif';
      const cw = ctx.measureText(cue.label).width + 40;
      const cx = clamp(f.x, cw / 2 + 10, LAKE_X - cw / 2 - 10);
      const cy = f.y - (30 * scale + 34);
      ctx.fillStyle = 'rgba(24,20,28,0.88)'; rr2(cx - cw / 2, cy - 22, cw, 44, 22); ctx.fill();
      ctx.strokeStyle = cue.color; ctx.lineWidth = 2.4; rr2(cx - cw / 2, cy - 22, cw, 44, 22); ctx.stroke();
      text(cue.label, cx, cy + 1, 24, cue.color, 'center', 800, 'Georgia, serif');
    }
  }
  // particles + floaters
  for (const p of S.particles) {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of S.floaters) {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    text(f.text, f.x, f.y, 30, f.color, 'center', 800, 'Georgia, serif');
  }
  ctx.globalAlpha = 1;
}
