'use strict';
// Lanternwater scene art: sky, aurora, ridged mountains, pine forest, lake,
// underwater life, biome dressing, Lantern Falls, weather.
// Full-bleed scene: LAKE_X spans the whole 1280px canvas (W=1280, H=800).

// ---------- drawing helpers ----------
function rr2(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, color, align, weight, font) {
  ctx.font = (weight || 600) + ' ' + size + 'px ' + (font || 'Georgia, "Times New Roman", serif');
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function mixColor(a, b, t) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',') + ')';
}
function poly(points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}
// 0 at midday, 1 at deep dusk; dawn gets a fainter echo of the same mood.
function duskAmount() {
  const dusk = clamp((S.dayT - 0.76) / 0.24, 0, 1);
  const dawn = clamp((0.16 - S.dayT) / 0.16, 0, 1) * 0.55;
  return Math.max(dusk, dawn);
}
function skyPalette() {
  // keyframes: dawn, morning, midday, afternoon, dusk
  const stops = [
    { t: 0,    top: '#26355e', mid: '#c96a52', low: '#ffc873', water: '#2a4e63', deep: '#102a3a' },
    { t: 0.22, top: '#5f93c4', mid: '#a8c8dd', low: '#f2e3bb', water: '#3d7186', deep: '#1d4256' },
    { t: 0.5,  top: '#3f8ac9', mid: '#9fd0e8', low: '#eaf6f2', water: '#2f7d92', deep: '#14455c' },
    { t: 0.78, top: '#5b7fb8', mid: '#d9a06b', low: '#f7cf8e', water: '#38637a', deep: '#18384a' },
    { t: 1,    top: '#141b3d', mid: '#8c4260', low: '#f79a52', water: '#1a3e54', deep: '#081c2c' },
  ];
  let a = stops[0], b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (S.dayT >= stops[i].t && S.dayT <= stops[i + 1].t) { a = stops[i]; b = stops[i + 1]; break; }
  }
  const t = clamp((S.dayT - a.t) / Math.max(0.0001, b.t - a.t), 0, 1);
  const out = {};
  for (const k of ['top', 'mid', 'low', 'water', 'deep']) out[k] = mixColor(a[k], b[k], t);
  return out;
}

// pre-generated scenery (fixed layout, drawn every frame; seeded via rnd/rr)
const STARS = Array.from({ length: 90 }, () => ({ x: rnd() * LAKE_X, y: rnd() * 240, r: rr(0.6, 1.9), p: rr(0, 6) }));
const PINES_FAR = Array.from({ length: 46 }, (_, i) => ({ x: i * 28 + rr(-7, 7), h: rr(26, 58) }));
const PINES_NEAR = Array.from({ length: 30 }, (_, i) => ({ x: i * 43 + rr(-9, 9), h: rr(44, 92) }));
const SPARKS = Array.from({ length: 130 }, () => ({ x: rr(20, LAKE_X - 20), y: rr(WATER_Y + 8, H - 26), w: rr(6, 30), p: rr(0, 6) }));
const LILIES = Array.from({ length: 16 }, () => ({ x: rr(470, 1180), y: rr(WATER_Y + 96, H - 60), r: rr(9, 20), rot: rr(0, 6) }));
const REEDS = Array.from({ length: 42 }, () => ({ x: rr(6, 170), h: rr(46, 110), lean: rr(-9, 9) }));
const SHADOWS = Array.from({ length: 7 }, () => ({ x: rr(380, 1150), y: rr(WATER_Y + 60, H - 90), s: rr(0.45, 0.95), v: rr(6, 16), p: rr(0, 6) }));
const BIRDS = Array.from({ length: 6 }, () => ({ x: rr(0, LAKE_X), y: rr(60, 190), v: rr(14, 30), p: rr(0, 6) }));
// biome dressing: shallows get a reed wall + lily field, the trench gets plankton
const REEDS_R = Array.from({ length: 56 }, () => ({ x: rr(980, 1256), h: rr(60, 150), lean: rr(-10, 10) }));
const REEDS_MID = Array.from({ length: 30 }, () => ({ x: rr(560, 980), h: rr(34, 84), lean: rr(-8, 8) }));
const LILIES_EXTRA = Array.from({ length: 26 }, () => ({ x: rr(430, 1200), y: rr(WATER_Y + 60, H - 70), r: rr(10, 24), rot: rr(0, 6) }));
const PLANKTON = Array.from({ length: 110 }, () => ({ x: rr(300, 1240), y: rr(WATER_Y + 20, H - 30), r: rr(0.8, 2.6), p: rr(0, 6) }));
const TRENCH_ROCKS = Array.from({ length: 9 }, (_, i) => ({ x: 1010 + i * 30 + rr(-6, 6), h: rr(50, 150 - i * 9) }));
// v4 additions (appended after the originals so the seeded layout stays stable)
const STARS_EXTRA = Array.from({ length: 110 }, () => ({ x: rnd() * LAKE_X, y: rnd() * 300, r: rr(0.5, 1.4), p: rr(0, 6) }));
const PINES_MID = Array.from({ length: 38 }, (_, i) => ({ x: i * 34 + rr(-8, 8), h: rr(36, 74) }));
const CLOUDS = Array.from({ length: 7 }, (_, i) => ({ x: i * 196 + rr(-40, 40), y: rr(52, 196), s: rr(0.75, 1.5), v: rr(3, 8) }));
const FIREFLIES = Array.from({ length: 42 }, () => ({ x: rr(30, LAKE_X - 30), y: rr(WATER_Y - 96, WATER_Y + 46), p: rr(0, 6), q: rr(0, 6) }));
const KELP = Array.from({ length: 40 }, () => ({ x: rr(24, LAKE_X - 24), h: rr(56, 168), lean: rr(-14, 14), p: rr(0, 6) }));
const UW_ROCKS = Array.from({ length: 16 }, () => ({ x: rr(10, LAKE_X - 10), w: rr(34, 110), h: rr(14, 44), p: rr(0, 6) }));
const BUBBLES = Array.from({ length: 34 }, () => ({ x: rr(60, LAKE_X - 60), y: rr(0, 1), r: rr(1.4, 4.2), v: rr(0.05, 0.14), p: rr(0, 6) }));
const FALL_STREAKS = Array.from({ length: 76 }, () => ({ u: rnd(), len: rr(34, 120), v: rr(0.55, 1.15), w: rr(1.2, 3.4), o: rnd() }));
const MIST_PUFFS = Array.from({ length: 18 }, () => ({ u: rr(-1, 1), r: rr(20, 52), v: rr(0.10, 0.22), o: rnd() }));
const FOAM_FLECKS = Array.from({ length: 46 }, () => ({ x: rr(560, 1230), y: rr(WATER_Y + 16, WATER_Y + 150), r: rr(2, 6), p: rr(0, 6) }));
const CLIFF_PINES = Array.from({ length: 9 }, (_, i) => ({ x: 1022 + i * 31 + rr(-6, 6), h: rr(30, 58) }));

function drawPine(x, baseY, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, baseY - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.54 - i * 0.13), y = baseY - h * (0.12 + i * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y - h * 0.42);
    ctx.closePath(); ctx.fill();
    // moonlit / sunlit edge on the right flank of each tier
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#cfe8d8';
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.42); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.14, y);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
  }
}

// Layered ridge: base silhouette, lit/shaded facets under every peak,
// a bright crest line, scree streaks, and jagged snow caps on high summits.
function drawMountain(points, color, snowColor) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-4, WATER_Y);
  for (const p of points) ctx.lineTo(p[0], p[1]);
  ctx.lineTo(LAKE_X + 4, WATER_Y); ctx.closePath(); ctx.fill();
  // facet shading: each peak drops a lit face left and a shaded face right
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [lx, ly] = points[i - 1], [rx, ry] = points[i + 1];
    if (y >= ly || y >= ry) continue; // valleys get no facets
    const drop = Math.min(ly, ry) - y;
    const footY = Math.min(WATER_Y, y + drop * 2.6 + 60);
    poly([[x, y], [(x + lx) / 2, (y + ly) / 2], [x - drop * 0.55, footY]],
      'rgba(255,240,214,0.10)');
    poly([[x, y], [(x + rx) / 2, (y + ry) / 2], [x + drop * 0.7, footY]],
      'rgba(8,18,34,0.20)');
    // scree streaks running off the shaded face (deterministic per peak)
    ctx.strokeStyle = 'rgba(10,22,38,0.16)'; ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const sx = x + 8 + k * 13 + Math.sin(i * 7.3 + k) * 5;
      ctx.beginPath();
      ctx.moveTo(sx, y + 26 + k * 16);
      ctx.lineTo(sx + 16 + k * 7, y + 96 + k * 34);
      ctx.stroke();
    }
  }
  // crest highlight along the whole ridge
  ctx.strokeStyle = 'rgba(255,246,224,0.28)'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
  if (snowColor) {
    ctx.fillStyle = snowColor;
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i];
      if (y < points[i - 1][1] && y < points[i + 1][1] && y < 310) {
        const w = 30 + (310 - y) * 0.16, d = 34 + (310 - y) * 0.14;
        ctx.beginPath();
        ctx.moveTo(x - w, y + d);
        ctx.lineTo(x - w * 0.45, y + d * 0.52);
        ctx.lineTo(x, y);
        ctx.lineTo(x + w * 0.5, y + d * 0.55);
        ctx.lineTo(x + w, y + d);
        ctx.lineTo(x + w * 0.42, y + d * 0.72);
        ctx.lineTo(x + w * 0.16, y + d * 0.98);
        ctx.lineTo(x - w * 0.08, y + d * 0.66);
        ctx.lineTo(x - w * 0.38, y + d * 0.92);
        ctx.closePath(); ctx.fill();
        // blue shadow tucked under the cap's right lip
        ctx.globalAlpha = 0.35; ctx.fillStyle = '#9db8d8';
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + w * 0.5, y + d * 0.55); ctx.lineTo(x + w, y + d);
        ctx.lineTo(x + w * 0.42, y + d * 0.72); ctx.lineTo(x + w * 0.16, y + d * 0.98);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = snowColor;
      }
    }
  }
}

// Aurora ribbons: three sine curtains with vertical gradient falloff and
// shimmering vertical rays, strongest at dusk.
function drawAurora(a) {
  if (a <= 0.02) return;
  const bands = [
    { y: 74, amp: 30, thick: 118, hue: '92,255,178', phase: 0 },
    { y: 118, amp: 38, thick: 92, hue: '64,224,208', phase: 2.1 },
    { y: 52, amp: 24, thick: 140, hue: '150,120,255', phase: 4.2 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const b of bands) {
    const topAt = x => b.y + Math.sin(x * 0.0042 + b.phase + S.t * 0.14) * b.amp
      + Math.sin(x * 0.011 - S.t * 0.09 + b.phase) * 10;
    const g = ctx.createLinearGradient(0, b.y - b.amp, 0, b.y + b.amp + b.thick);
    g.addColorStop(0, 'rgba(' + b.hue + ',' + (0.30 * a) + ')');
    g.addColorStop(0.55, 'rgba(' + b.hue + ',' + (0.13 * a) + ')');
    g.addColorStop(1, 'rgba(' + b.hue + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-10, topAt(-10));
    for (let x = 0; x <= LAKE_X + 40; x += 40) ctx.lineTo(x, topAt(x));
    for (let x = LAKE_X + 40; x >= -10; x -= 40) {
      ctx.lineTo(x, topAt(x) + b.thick * (0.75 + 0.25 * Math.sin(x * 0.006 + b.phase + S.t * 0.2)));
    }
    ctx.closePath(); ctx.fill();
    // curtain rays
    ctx.lineWidth = 2.4;
    for (let x = 6; x < LAKE_X; x += 17) {
      const rayA = a * 0.10 * (0.4 + 0.6 * Math.abs(Math.sin(x * 0.021 + S.t * 0.55 + b.phase)));
      ctx.strokeStyle = 'rgba(' + b.hue + ',' + rayA + ')';
      const ty = topAt(x);
      ctx.beginPath(); ctx.moveTo(x, ty + 4); ctx.lineTo(x - 9, ty + b.thick * 0.82); ctx.stroke();
    }
  }
  ctx.restore();
}

// Shimmering reflection column under the sun (gold) or moon (silver):
// dashes widen and spread as they descend toward the viewer.
function drawReflection(cx, strength, rgb) {
  if (strength <= 0.02) return;
  for (let row = 0; row < 26; row++) {
    const f = row / 25;
    const y = WATER_Y + 10 + f * (H - WATER_Y - 42);
    const spread = 26 + f * 150;
    const dashes = 3 + Math.floor(f * 4);
    for (let d = 0; d < dashes; d++) {
      const seed = row * 12.9898 + d * 78.233;
      const off = (Math.sin(seed) * 0.5 + Math.sin(seed * 2.7 + S.t * 1.6) * 0.5) * spread;
      const w = (10 + f * 46) * (0.55 + 0.45 * Math.abs(Math.sin(seed + S.t * 2.3)));
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(S.t * 2.6 + seed));
      ctx.globalAlpha = strength * (1 - f * 0.55) * tw * 0.75;
      ctx.fillStyle = 'rgb(' + rgb + ')';
      ctx.fillRect(cx + off - w / 2, y, w, 2.6 + f * 1.8);
    }
  }
  ctx.globalAlpha = 1;
}

// ---- Lantern Falls (spot 3): cliff + falling water, drawn behind the lake;
// foam, mist and rainbow are drawn in front of it (drawWaterfallFront). ----
const FALL = { cx: 1164, topY: 214, halfTop: 54, halfBase: 76 };
function drawWaterfallBack(dusk) {
  // cliff mass on the right, shoulders sloping down to the shore
  const rock = mixColor('#5a5f6e', '#2c3040', S.dayT);
  const rockDark = mixColor('#3e4352', '#1e2230', S.dayT);
  poly([[988, WATER_Y + 6], [1018, 330], [1052, 252], [1106, 224], [1224, 224],
        [1262, 268], [1284, 330], [1284, WATER_Y + 6]], rock);
  // shaded right face + strata bands
  poly([[1224, 224], [1262, 268], [1284, 330], [1284, WATER_Y + 6], [1224, WATER_Y + 6]], rockDark);
  ctx.strokeStyle = 'rgba(16,20,30,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const y = 282 + i * 44;
    ctx.beginPath();
    ctx.moveTo(1006 + i * 7, y + 26);
    ctx.quadraticCurveTo(1140, y - 8, 1284, y + 14);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,238,210,0.20)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 288 + i * 44;
    ctx.beginPath();
    ctx.moveTo(1012 + i * 7, y + 26);
    ctx.quadraticCurveTo(1140, y - 8, 1284, y + 14);
    ctx.stroke();
  }
  // mossy ledges
  ctx.fillStyle = mixColor('#3d6b4a', '#1d3828', S.dayT);
  for (const [lx, ly, lw] of [[1024, 336, 66], [1236, 372, 52], [1046, 428, 58], [1252, 300, 40]]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, lw / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  // pines along the cliff rim (skipping the notch the river pours through)
  for (const p of CLIFF_PINES) {
    if (p.x > FALL.cx - 74 && p.x < FALL.cx + 74) continue;
    drawPine(p.x, 238 - Math.abs(p.x - FALL.cx) * 0.05, p.h, '#1d3a2e');
  }
  // the river arriving at the lip
  const lip = ctx.createLinearGradient(FALL.cx - 60, 0, FALL.cx + 60, 0);
  lip.addColorStop(0, 'rgba(160,220,235,0)');
  lip.addColorStop(0.5, 'rgba(210,244,250,0.95)');
  lip.addColorStop(1, 'rgba(160,220,235,0)');
  ctx.fillStyle = lip;
  ctx.beginPath();
  ctx.ellipse(FALL.cx, FALL.topY + 8, FALL.halfTop + 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // falling sheet, clipped to its trapezoid
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(FALL.cx - FALL.halfTop, FALL.topY);
  ctx.lineTo(FALL.cx + FALL.halfTop, FALL.topY);
  ctx.lineTo(FALL.cx + FALL.halfBase, WATER_Y + 26);
  ctx.lineTo(FALL.cx - FALL.halfBase, WATER_Y + 26);
  ctx.closePath(); ctx.clip();
  const sheet = ctx.createLinearGradient(0, FALL.topY, 0, WATER_Y + 26);
  sheet.addColorStop(0, 'rgba(196,236,246,0.92)');
  sheet.addColorStop(0.6, 'rgba(150,214,238,0.88)');
  sheet.addColorStop(1, 'rgba(226,250,252,0.96)');
  ctx.fillStyle = sheet;
  ctx.fillRect(FALL.cx - FALL.halfBase - 4, FALL.topY, FALL.halfBase * 2 + 8, WATER_Y + 30 - FALL.topY);
  // animated falling streaks (phase from S.t, seeded per streak)
  const span = WATER_Y + 26 - FALL.topY;
  for (const s of FALL_STREAKS) {
    const x = FALL.cx + (s.u * 2 - 1) * (FALL.halfTop + 14);
    const y = FALL.topY + ((s.o + S.t * s.v * 0.42) % 1) * span;
    ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(s.o * 20));
    ctx.strokeStyle = s.u < 0.5 ? '#ffffff' : '#bfe9f6';
    ctx.lineWidth = s.w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (s.u - 0.5) * 14, y + s.len); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // shadowed edges of the sheet
  const edgeL = ctx.createLinearGradient(FALL.cx - FALL.halfBase, 0, FALL.cx - FALL.halfBase + 34, 0);
  edgeL.addColorStop(0, 'rgba(40,90,120,0.55)'); edgeL.addColorStop(1, 'rgba(40,90,120,0)');
  ctx.fillStyle = edgeL;
  ctx.fillRect(FALL.cx - FALL.halfBase, FALL.topY, 34, span);
  const edgeR = ctx.createLinearGradient(FALL.cx + FALL.halfBase, 0, FALL.cx + FALL.halfBase - 34, 0);
  edgeR.addColorStop(0, 'rgba(40,90,120,0.55)'); edgeR.addColorStop(1, 'rgba(40,90,120,0)');
  ctx.fillStyle = edgeR;
  ctx.fillRect(FALL.cx + FALL.halfBase - 34, FALL.topY, 34, span);
  ctx.restore();
  // lanterns on posts flanking the falls — the spot's namesake
  for (const lx of [1036, 1256]) {
    const ly = lx < FALL.cx ? 306 : 322;
    ctx.strokeStyle = '#3a2c1e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx, ly + 44); ctx.lineTo(lx, ly); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly - 8, 2, lx, ly - 8, 44 + dusk * 30);
    glow.addColorStop(0, 'rgba(255,205,110,' + (0.55 + dusk * 0.4) + ')');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 76, ly - 84, 152, 152);
    ctx.fillStyle = '#ffd75e';
    rr2(lx - 8, ly - 19, 16, 22, 5); ctx.fill();
    ctx.fillStyle = '#8a5a24';
    ctx.fillRect(lx - 10, ly - 23, 20, 5); ctx.fillRect(lx - 10, ly + 3, 20, 5);
  }
}
function drawWaterfallFront() {
  // foam pool where the sheet lands
  const poolY = WATER_Y + 30;
  for (let i = 0; i < 4; i++) {
    const f = ((S.t * 0.34 + i / 4) % 1);
    ctx.strokeStyle = 'rgba(240,252,252,' + (0.55 * (1 - f)) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(FALL.cx, poolY, 52 + f * 150, 12 + f * 34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(244,253,253,0.85)';
  ctx.beginPath(); ctx.ellipse(FALL.cx, poolY, 92, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 14; i++) {
    const fx = FALL.cx + Math.sin(i * 2.7) * 74;
    const fy = poolY + Math.cos(i * 3.9 + S.t * 2) * 9;
    ctx.beginPath(); ctx.ellipse(fx, fy, 13 + (i % 4) * 4, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // drifting foam flecks carried left across the pool
  for (const f of FOAM_FLECKS) {
    const x = 560 + ((f.x - 560 - S.t * 14) % 670 + 670) % 670;
    ctx.globalAlpha = 0.28 + 0.3 * Math.abs(Math.sin(S.t * 1.4 + f.p));
    ctx.fillStyle = '#eefbfb';
    ctx.beginPath(); ctx.ellipse(x, f.y, f.r * 1.8, f.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // mist puffs billowing up from the impact
  for (const m of MIST_PUFFS) {
    const f = ((S.t * m.v + m.o) % 1);
    const mx = FALL.cx + m.u * 78 + Math.sin(S.t * 0.7 + m.o * 9) * 14 - f * 26;
    const my = poolY - 6 - f * 118;
    const r = m.r * (0.55 + f * 1.15);
    const g = ctx.createRadialGradient(mx, my, 2, mx, my, r);
    g.addColorStop(0, 'rgba(242,250,250,' + (0.34 * (1 - f)) + ')');
    g.addColorStop(1, 'rgba(242,250,250,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  }
  // faint rainbow in the spray on a clear morning
  const morning = clamp(1 - Math.abs(S.dayT - 0.27) / 0.19, 0, 1);
  if (morning > 0.02 && S.weather !== 'rain') {
    const cols = ['255,110,110', '255,180,90', '255,230,120', '140,230,150', '110,190,255', '170,140,255'];
    ctx.lineWidth = 8;
    cols.forEach((c, i) => {
      ctx.strokeStyle = 'rgba(' + c + ',' + (0.20 * morning) + ')';
      ctx.beginPath();
      ctx.arc(FALL.cx - 26, poolY + 16, 196 - i * 9, Math.PI * 1.02, Math.PI * 1.94);
      ctx.stroke();
    });
  }
}

// Underwater life: god rays, two drifting fish schools, kelp, rocks, bubbles.
function drawUnderwater() {
  const daylight = Math.sin(clamp(S.dayT, 0, 1) * Math.PI);
  // slanted light rays from the surface
  const rayA = (S.spot === 2 ? 0.045 : 0.13) * (0.25 + daylight * 0.75);
  if (rayA > 0.008) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const rx = 90 + i * 178 + Math.sin(S.t * 0.22 + i * 1.7) * 26;
      const wTop = 26 + (i % 3) * 16, slant = 96 + daylight * 40;
      const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
      g.addColorStop(0, 'rgba(210,244,238,' + rayA + ')');
      g.addColorStop(1, 'rgba(210,244,238,0)');
      ctx.fillStyle = g;
      poly([[rx, WATER_Y], [rx + wTop, WATER_Y],
            [rx + wTop + slant, H], [rx + slant, H]], g);
    }
    ctx.restore();
  }
  // fish schools: loose diamond formations crossing in opposite directions
  const schools = [
    { y: WATER_Y + 118, v: 26, dir: 1, s: 0.21, off: 0 },
    { y: WATER_Y + 216, v: 19, dir: -1, s: 0.27, off: 640 },
  ];
  for (const sc of schools) {
    const span = LAKE_X + 420;
    const head = ((sc.off + S.t * sc.v * sc.dir) % span + span) % span - 210;
    for (let i = 0; i < 13; i++) {
      const row = Math.floor(i / 4), col = i % 4;
      const fx = head - sc.dir * (col * 46 + row * 22);
      const fy = sc.y + (row - 1) * 30 + Math.sin(S.t * 2.1 + i * 1.3) * 5;
      if (fx < -60 || fx > LAKE_X + 60) continue;
      ctx.save();
      ctx.globalAlpha = S.spot === 2 ? 0.22 : 0.30;
      drawFishShape(fx, fy, sc.s * (0.85 + (i % 3) * 0.14), 0,
        { body: '#123c4c', fin: '#0c2c3a', stripe: '#2a6a7a', shape: 'slim' }, sc.dir < 0);
      ctx.restore();
    }
  }
  // kelp strands swaying up from the lake bed (dense in the shallows)
  const kelpSet = S.spot === 1 ? KELP : S.spot === 2 ? KELP.slice(0, 12) : KELP.slice(0, 26);
  ctx.lineCap = 'round';
  for (const k of kelpSet) {
    const sway = Math.sin(S.t * 0.9 + k.p) * 12 + S.wind * 10;
    ctx.strokeStyle = S.spot === 2 ? 'rgba(20,70,66,0.8)' : 'rgba(34,110,78,0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(k.x, H + 4);
    ctx.quadraticCurveTo(k.x + k.lean, H - k.h * 0.55, k.x + k.lean + sway, H - k.h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,200,150,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(k.x + 3, H + 4);
    ctx.quadraticCurveTo(k.x + k.lean + 3, H - k.h * 0.55, k.x + k.lean + sway + 3, H - k.h);
    ctx.stroke();
    // leaf blades
    ctx.fillStyle = 'rgba(52,140,96,0.55)';
    for (let j = 1; j <= 3; j++) {
      const f = j / 3.6;
      const bx = k.x + k.lean * f + sway * f * f, by = H - k.h * f;
      ctx.beginPath();
      ctx.ellipse(bx + (j % 2 ? 9 : -9), by, 11, 4, (j % 2 ? -0.6 : 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // rocks along the lake bed
  for (const r of UW_ROCKS) {
    ctx.fillStyle = S.spot === 2 ? '#101c26' : '#22404e';
    ctx.beginPath();
    ctx.moveTo(r.x - r.w / 2, H + 2);
    ctx.quadraticCurveTo(r.x - r.w * 0.2, H - r.h, r.x + r.w * 0.12, H - r.h * 0.82);
    ctx.quadraticCurveTo(r.x + r.w * 0.42, H - r.h * 0.5, r.x + r.w / 2, H + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(190,230,225,0.14)';
    ctx.beginPath();
    ctx.ellipse(r.x - r.w * 0.12, H - r.h * 0.78, r.w * 0.22, r.h * 0.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // bubbles rising (extra lively under the falls and over trench vents)
  for (const b of BUBBLES) {
    const f = ((b.y + S.t * b.v) % 1);
    const bx = (S.spot === 3 ? FALL.cx - 130 + (b.x % 260) : b.x) + Math.sin(S.t * 2 + b.p) * 5;
    const by = H - 14 - f * (H - WATER_Y - 34);
    ctx.globalAlpha = 0.5 * (1 - f * 0.6);
    ctx.strokeStyle = '#d8f4f6'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(bx - b.r * 0.35, by - b.r * 0.35, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawScene() {
  const pal = skyPalette();
  const dusk = duskAmount();
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, pal.top); sky.addColorStop(0.55, pal.mid); sky.addColorStop(1, pal.low);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, LAKE_X, WATER_Y);
  // warm glow hugging the horizon at the day's edges
  if (dusk > 0.02) {
    const hg = ctx.createLinearGradient(0, WATER_Y - 190, 0, WATER_Y);
    hg.addColorStop(0, 'rgba(255,150,80,0)');
    hg.addColorStop(1, 'rgba(255,150,80,' + (0.34 * dusk) + ')');
    ctx.fillStyle = hg; ctx.fillRect(0, WATER_Y - 190, LAKE_X, 190);
  }
  // stars at the day's edges, two layers deep
  const starA = clamp(1 - Math.min(S.dayT, 1 - S.dayT) * 6.5, 0, 1) * 0.9;
  if (starA > 0.02) {
    for (const s of STARS.concat(STARS_EXTRA)) {
      ctx.globalAlpha = starA * (0.4 + 0.6 * Math.abs(Math.sin(S.t * 1.4 + s.p)));
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // an occasional shooting star streaking the dusk
    const shoot = (S.t % 11) / 11;
    if (shoot < 0.09 && S.dayT > 0.8) {
      const f = shoot / 0.09;
      const sx = 240 + f * 420, sy = 66 + f * 130;
      const sg = ctx.createLinearGradient(sx, sy, sx - 110, sy - 42);
      sg.addColorStop(0, 'rgba(255,250,230,' + (0.9 * (1 - f)) + ')');
      sg.addColorStop(1, 'rgba(255,250,230,0)');
      ctx.strokeStyle = sg; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 110, sy - 42); ctx.stroke();
    }
  }
  drawAurora(dusk);
  // sun on its arc across the full width + halo
  const sunX = 120 + S.dayT * 860, sunY = 402 - Math.sin(S.dayT * Math.PI) * 302;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 170);
  halo.addColorStop(0, 'rgba(255,214,120,0.85)');
  halo.addColorStop(0.25, 'rgba(255,178,92,0.35)');
  halo.addColorStop(1, 'rgba(255,178,92,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 170, sunY - 170, 340, 340);
  ctx.fillStyle = '#ffe3a1';
  ctx.beginPath(); ctx.arc(sunX, sunY, 31, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();
  // moon: fading in the dawn sky, rising over the right ridge at dusk
  let moonA = 0, moonX = 1130, moonY = 118;
  if (S.dayT < 0.2) { moonA = clamp((0.2 - S.dayT) / 0.2, 0, 1) * 0.8; moonX = 1080; moonY = 104; }
  else if (S.dayT > 0.8) {
    const f = (S.dayT - 0.8) / 0.2;
    moonA = f; moonX = 1170 - f * 60; moonY = 226 - f * 112;
  }
  if (moonA > 0.02) {
    ctx.save();
    ctx.globalAlpha = moonA;
    const mg = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 84);
    mg.addColorStop(0, 'rgba(220,232,255,0.5)');
    mg.addColorStop(1, 'rgba(220,232,255,0)');
    ctx.fillStyle = mg; ctx.fillRect(moonX - 84, moonY - 84, 168, 168);
    ctx.fillStyle = '#eef2fb';
    ctx.beginPath(); ctx.arc(moonX, moonY, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(180,196,222,0.55)';
    for (const [cx, cy, cr] of [[-8, -6, 5.5], [7, 4, 4.2], [-2, 11, 3.4], [11, -11, 3]]) {
      ctx.beginPath(); ctx.arc(moonX + cx, moonY + cy, cr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // clouds, warm-lit at the edges of the day, shaded underneath
  for (const c of CLOUDS) {
    const cx = ((c.x + S.t * c.v) % (LAKE_X + 360)) - 180;
    const lit = mixColor('#ffffff', '#ffb98a', dusk);
    for (const [ox, oy, r] of [[0, 0, 34], [38, 6, 26], [-40, 7, 23], [10, -13, 23], [-16, -9, 19]]) {
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = mixColor('#8fa8c4', '#5a4a72', dusk);
      ctx.beginPath();
      ctx.ellipse(cx + ox * c.s, c.y + (oy + 9) * c.s, r * 1.7 * c.s, r * 0.5 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = lit;
      ctx.beginPath();
      ctx.ellipse(cx + ox * c.s, c.y + oy * c.s, r * 1.7 * c.s, r * 0.52 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // birds
  ctx.strokeStyle = 'rgba(30,45,60,0.75)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const b of BIRDS) {
    const bx = (b.x + S.t * b.v) % (LAKE_X + 80) - 40;
    const flap = Math.sin(S.t * 7 + b.p) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, b.y + flap); ctx.quadraticCurveTo(bx - 4, b.y - 4, bx, b.y);
    ctx.quadraticCurveTo(bx + 4, b.y - 4, bx + 11, b.y + flap);
    ctx.stroke();
  }
  // mountains, far to near — three ridged layers running the full 1280
  drawMountain([[0, 368], [118, 252], [224, 330], [348, 188], [466, 308], [586, 214],
                [700, 324], [828, 232], [946, 318], [1072, 206], [1188, 306], [1280, 258]],
    mixColor('#6d8cab', '#2e4258', S.dayT), 'rgba(248,251,255,0.92)');
  drawMountain([[0, 424], [152, 322], [292, 404], [438, 286], [574, 392], [706, 306],
                [842, 398], [976, 318], [1104, 402], [1280, 336]],
    mixColor('#486e5e', '#1f362b', S.dayT), 'rgba(240,248,255,0.55)');
  drawMountain([[0, 462], [196, 392], [392, 448], [598, 378], [798, 442], [1002, 390], [1280, 448]],
    mixColor('#33523f', '#16281e', S.dayT), null);
  // pine forest in three depth layers along the shore
  for (const p of PINES_FAR) drawPine(p.x, WATER_Y + 2, p.h, 'rgba(38,66,54,0.7)');
  for (const p of PINES_MID) drawPine(p.x, WATER_Y + 4, p.h, 'rgba(27,52,40,0.88)');
  for (const p of PINES_NEAR) {
    if (S.spot === 3 && p.x > 985) continue; // the falls cliff takes the right shore
    drawPine(p.x, WATER_Y + 7, p.h, '#1a3527');
  }
  if (S.spot === 3) drawWaterfallBack(dusk);
  // lake: richer multi-stop gradient, tinted per spot
  const lake = ctx.createLinearGradient(0, WATER_Y, 0, H);
  if (S.spot === 1) {          // green-gold shallows over a sandy bed
    lake.addColorStop(0, mixColor('#7db894', '#3d6b52', dusk));
    lake.addColorStop(0.45, mixColor('#4d8a72', '#274d3e', dusk));
    lake.addColorStop(1, mixColor('#8a9a5e', '#3a4630', dusk));
  } else if (S.spot === 2) {   // the trench falls away to near-black indigo
    lake.addColorStop(0, mixColor('#274b66', '#16283e', dusk));
    lake.addColorStop(0.4, '#12283e');
    lake.addColorStop(1, '#040a18');
  } else if (S.spot === 3) {   // falls pool: bright turquoise churned with foam
    lake.addColorStop(0, mixColor('#5fb4bc', '#2c5f6e', dusk));
    lake.addColorStop(0.5, mixColor('#357d8c', '#1d4454', dusk));
    lake.addColorStop(1, mixColor('#1d4e63', '#102c3c', dusk));
  } else {                     // Lantern Dock: classic teal deepening down
    lake.addColorStop(0, pal.water);
    lake.addColorStop(0.45, mixColor('#2c637c', '#1c4258', dusk));
    lake.addColorStop(1, pal.deep);
  }
  ctx.fillStyle = lake; ctx.fillRect(0, WATER_Y, LAKE_X, H - WATER_Y);
  // bright waterline where sky meets lake
  ctx.fillStyle = 'rgba(255,246,220,' + (0.28 + dusk * 0.3) + ')';
  ctx.fillRect(0, WATER_Y - 1.5, LAKE_X, 3);
  // gentle horizontal wave bands drifting with the wind
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const wy = WATER_Y + 26 + i * 32;
    ctx.strokeStyle = 'rgba(220,242,246,' + (0.10 - i * 0.008) + ')';
    ctx.beginPath();
    for (let x = 0; x <= LAKE_X; x += 32) {
      const y = wy + Math.sin(x * 0.012 + S.t * 1.1 + i * 1.9) * 3 + S.wind * 2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // sun glitter path, then the moon takes over the reflection at dusk
  drawReflection(sunX, clamp(1 - dusk * 0.85, 0.12, 1) * (S.spot === 2 ? 0.55 : 1), '255,205,120');
  if (moonA > 0.05) drawReflection(moonX, moonA * 0.8, '205,226,255');
  for (const s of SPARKS) {
    const near = 1 - clamp(Math.abs(s.x - sunX) / 380, 0, 1);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(S.t * 2.2 + s.p));
    ctx.globalAlpha = (0.08 + near * 0.42) * tw;
    ctx.fillStyle = near > 0.55 ? '#ffd98c' : '#cfe8ee';
    ctx.fillRect(s.x - s.w / 2, s.y, s.w, 2.2);
  }
  ctx.globalAlpha = 1;
  drawUnderwater();
  // underwater fish shadows drifting
  for (const sh of SHADOWS) {
    const x = 360 + ((sh.x - 360 + S.t * sh.v) % 820);
    ctx.save();
    ctx.globalAlpha = 0.13;
    drawFishShape(x, sh.y + Math.sin(S.t + sh.p) * 5, sh.s, 0,
      { body: '#0e2c3a', fin: '#0a2230', stripe: '#0e2c3a' }, false);
    ctx.restore();
  }
  // biome overlays on top of the base gradient
  if (S.spot === 2) {
    // glowing plankton drifting in the dark
    for (const p of PLANKTON) {
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(S.t * 1.7 + p.p));
      ctx.fillStyle = '#8fe8d8';
      ctx.beginPath(); ctx.arc(p.x + Math.sin(S.t * 0.5 + p.p) * 8, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // rock teeth at the trench lip
    ctx.fillStyle = '#1c2733';
    for (const r of TRENCH_ROCKS) {
      ctx.beginPath();
      ctx.moveTo(r.x - 18, H); ctx.lineTo(r.x, H - r.h); ctx.lineTo(r.x + 18, H);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(143,232,216,0.18)';
      ctx.beginPath();
      ctx.moveTo(r.x, H - r.h); ctx.lineTo(r.x + 18, H); ctx.lineTo(r.x + 4, H);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c2733';
    }
  }
  if (S.spot === 3) drawWaterfallFront();
  // lily pads + one flower (dense in the shallows, sparse over the trench,
  // a few riding the calm edge of the falls pool)
  const lilySet = S.spot === 1 ? LILIES.concat(LILIES_EXTRA)
    : S.spot === 2 ? LILIES.slice(0, 4)
    : S.spot === 3 ? LILIES.slice(0, 8) : LILIES;
  for (const l of lilySet) {
    ctx.fillStyle = '#2e6b4f';
    ctx.beginPath(); ctx.ellipse(l.x, l.y, l.r, l.r * 0.42, l.rot, 0.35, Math.PI * 2 - 0.35); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.ellipse(l.x - l.r * 0.3, l.y - 2, l.r * 0.45, l.r * 0.16, l.rot, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f2a7c3';
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    ctx.beginPath(); ctx.ellipse(742 + Math.cos(a) * 7, 668 + Math.sin(a) * 3.4, 7, 4, a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath(); ctx.arc(742, 668, 4, 0, Math.PI * 2); ctx.fill();
  // fireflies stitching the shoreline as dusk falls
  if (dusk > 0.05) {
    for (const f of FIREFLIES) {
      const fx = f.x + Math.sin(S.t * 0.6 + f.p) * 26;
      const fy = f.y + Math.cos(S.t * 0.8 + f.q) * 15;
      const blink = Math.pow(Math.max(0, Math.sin(S.t * 1.8 + f.p * 3)), 3);
      if (blink < 0.04) continue;
      ctx.globalAlpha = dusk * blink * 0.35;
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = dusk * blink;
      ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // mist bands
  const mistA = S.weather === 'mist' ? 0.34 : 0.13;
  for (let i = 0; i < 3; i++) {
    const my = WATER_Y - 16 + i * 42, off = Math.sin(S.t * 0.16 + i * 2) * 36;
    const mg = ctx.createLinearGradient(0, my - 22, 0, my + 22);
    mg.addColorStop(0, 'rgba(240,248,250,0)');
    mg.addColorStop(0.5, 'rgba(240,248,250,' + mistA + ')');
    mg.addColorStop(1, 'rgba(240,248,250,0)');
    ctx.fillStyle = mg; ctx.fillRect(off - 60, my - 22, LAKE_X + 120, 44);
  }
  // rain
  if (S.weather === 'rain') {
    ctx.strokeStyle = 'rgba(210,235,245,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (i * 97 + S.t * 260) % LAKE_X, y = (i * 61 + S.t * 620) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
  }
  // ripples
  for (const r of S.ripples) {
    ctx.strokeStyle = 'rgba(225,246,250,' + clamp(r.a, 0, 1) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // reeds at the near shore
  ctx.strokeStyle = '#24513c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const rd of REEDS) {
    const sway = Math.sin(S.t * 1.3 + rd.x) * 4 + S.wind * 8;
    ctx.beginPath();
    ctx.moveTo(rd.x, H);
    ctx.quadraticCurveTo(rd.x + rd.lean * 0.4, H - rd.h * 0.6, rd.x + rd.lean + sway, H - rd.h);
    ctx.stroke();
    if (rd.h > 86) {
      ctx.fillStyle = '#6b4a2f';
      ctx.beginPath(); ctx.ellipse(rd.x + rd.lean + sway, H - rd.h - 8, 4.6, 13, 0.12, 0, Math.PI * 2); ctx.fill();
    }
  }
  // shallows: a reed wall on the right and a mid-water reed bed
  if (S.spot === 1) {
    for (const set of [REEDS_MID, REEDS_R]) {
      for (const rd of set) {
        const sway = Math.sin(S.t * 1.4 + rd.x * 0.7) * 5 + S.wind * 9;
        ctx.strokeStyle = set === REEDS_R ? '#1d4632' : 'rgba(36,81,60,0.75)';
        ctx.lineWidth = set === REEDS_R ? 4 : 3;
        ctx.beginPath();
        ctx.moveTo(rd.x, H);
        ctx.quadraticCurveTo(rd.x + rd.lean * 0.4, H - rd.h * 0.6, rd.x + rd.lean + sway, H - rd.h);
        ctx.stroke();
        if (rd.h > 96) {
          ctx.fillStyle = '#6b4a2f';
          ctx.beginPath(); ctx.ellipse(rd.x + rd.lean + sway, H - rd.h - 9, 5, 14, 0.12, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // dragonflies over the shallows
    for (let i = 0; i < 5; i++) {
      const dx = 560 + i * 130 + Math.sin(S.t * 1.9 + i * 2.4) * 42;
      const dy = WATER_Y + 34 + Math.cos(S.t * 2.6 + i) * 16;
      ctx.strokeStyle = 'rgba(160,230,240,0.85)'; ctx.lineWidth = 2;
      const flap = Math.sin(S.t * 34 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(dx - 11, dy - 4 - flap); ctx.lineTo(dx, dy); ctx.lineTo(dx + 11, dy - 4 - flap);
      ctx.stroke();
      ctx.fillStyle = '#3d7d8c';
      ctx.beginPath(); ctx.ellipse(dx, dy + 3, 2.6, 8, 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // ambient jumping fish
  for (const j of S.jumpers) {
    const arc = Math.sin(j.t * Math.PI);
    const jx = j.x + j.dir * j.t * 64, jy = j.y - arc * 74;
    drawFishShape(jx, jy, 0.62, j.dir * (0.7 - j.t * 1.4), j.sp, j.dir < 0);
    ctx.strokeStyle = 'rgba(225,246,250,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(j.x, j.y + 16, 14 + j.t * 30, 4 + j.t * 8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // soft vignette to seat the scene (HUD and dock draw over this)
  const vg = ctx.createRadialGradient(LAKE_X / 2, H * 0.46, H * 0.42, LAKE_X / 2, H * 0.46, LAKE_X * 0.72);
  vg.addColorStop(0, 'rgba(6,14,24,0)');
  vg.addColorStop(1, 'rgba(6,14,24,0.26)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, LAKE_X, H);
}
