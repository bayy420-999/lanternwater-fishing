'use strict';
// Lanternwater scene art: sky, mountains, lake, biome dressing, weather.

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
function skyPalette() {
  // keyframes: dawn, morning, midday, afternoon, dusk
  const stops = [
    { t: 0,    top: '#2c3e63', mid: '#d97b4a', low: '#ffc873', water: '#2a4e63', deep: '#122c3a' },
    { t: 0.22, top: '#5f93c4', mid: '#a8c8dd', low: '#f2e3bb', water: '#3d7186', deep: '#1d4256' },
    { t: 0.5,  top: '#4a90c9', mid: '#9fd0e8', low: '#eaf6f2', water: '#2f7d92', deep: '#17495e' },
    { t: 0.78, top: '#5b7fb8', mid: '#d9a06b', low: '#f7cf8e', water: '#38637a', deep: '#1a3a4c' },
    { t: 1,    top: '#1d2447', mid: '#9c4a63', low: '#f79a52', water: '#1d4258', deep: '#0a2030' },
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

// pre-generated scenery (fixed layout, drawn every frame)
const STARS = Array.from({ length: 90 }, () => ({ x: rnd() * LAKE_X, y: rnd() * 240, r: rr(0.6, 1.9), p: rr(0, 6) }));
const PINES_FAR = Array.from({ length: 46 }, (_, i) => ({ x: i * 20 + rr(-6, 6), h: rr(26, 58) }));
const PINES_NEAR = Array.from({ length: 30 }, (_, i) => ({ x: i * 31 + rr(-8, 8), h: rr(44, 92) }));
const SPARKS = Array.from({ length: 130 }, () => ({ x: rr(20, LAKE_X - 20), y: rr(WATER_Y + 8, H - 26), w: rr(6, 30), p: rr(0, 6) }));
const LILIES = Array.from({ length: 16 }, () => ({ x: rr(470, 850), y: rr(WATER_Y + 96, H - 60), r: rr(9, 20), rot: rr(0, 6) }));
const REEDS = Array.from({ length: 42 }, () => ({ x: rr(6, 150), h: rr(46, 110), lean: rr(-9, 9) }));
const SHADOWS = Array.from({ length: 7 }, () => ({ x: rr(430, 840), y: rr(WATER_Y + 60, H - 90), s: rr(0.6, 1.5), v: rr(6, 16), p: rr(0, 6) }));
const BIRDS = Array.from({ length: 6 }, () => ({ x: rr(0, LAKE_X), y: rr(60, 190), v: rr(14, 30), p: rr(0, 6) }));
// biome dressing: shallows get a reed wall + lily field, the trench gets plankton
const REEDS_R = Array.from({ length: 56 }, () => ({ x: rr(700, 880), h: rr(60, 150), lean: rr(-10, 10) }));
const REEDS_MID = Array.from({ length: 30 }, () => ({ x: rr(430, 700), h: rr(34, 84), lean: rr(-8, 8) }));
const LILIES_EXTRA = Array.from({ length: 26 }, () => ({ x: rr(430, 860), y: rr(WATER_Y + 60, H - 70), r: rr(10, 24), rot: rr(0, 6) }));
const PLANKTON = Array.from({ length: 110 }, () => ({ x: rr(360, 875), y: rr(WATER_Y + 20, H - 30), r: rr(0.8, 2.6), p: rr(0, 6) }));
const TRENCH_ROCKS = Array.from({ length: 9 }, (_, i) => ({ x: 742 + i * 17 + rr(-5, 5), h: rr(50, 150 - i * 9) }));

function drawPine(x, baseY, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, baseY - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.52 - i * 0.13), y = baseY - h * (0.12 + i * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y - h * 0.42);
    ctx.closePath(); ctx.fill();
  }
}
function drawMountain(points, color, snowColor) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (const p of points) ctx.lineTo(p[0], p[1]);
  ctx.lineTo(LAKE_X, WATER_Y); ctx.closePath(); ctx.fill();
  if (snowColor) {
    ctx.fillStyle = snowColor;
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i];
      if (y < points[i - 1][1] && y < points[i + 1][1] && y < 300) {
        ctx.beginPath();
        ctx.moveTo(x - 26, y + 34); ctx.lineTo(x, y); ctx.lineTo(x + 26, y + 34);
        ctx.lineTo(x + 9, y + 24); ctx.lineTo(x, y + 33); ctx.lineTo(x - 11, y + 23);
        ctx.closePath(); ctx.fill();
      }
    }
  }
}
function drawScene() {
  const pal = skyPalette();
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, pal.top); sky.addColorStop(0.55, pal.mid); sky.addColorStop(1, pal.low);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, LAKE_X, WATER_Y);
  // stars at the day's edges
  const starA = clamp(1 - Math.min(S.dayT, 1 - S.dayT) * 7, 0, 1) * 0.85;
  if (starA > 0.02) {
    for (const s of STARS) {
      ctx.globalAlpha = starA * (0.45 + 0.55 * Math.abs(Math.sin(S.t * 1.4 + s.p)));
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // sun on its arc + halo
  const sunX = 120 + S.dayT * 640, sunY = 392 - Math.sin(S.dayT * Math.PI) * 292;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255,214,120,0.85)');
  halo.addColorStop(0.25, 'rgba(255,178,92,0.35)');
  halo.addColorStop(1, 'rgba(255,178,92,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = '#ffe3a1';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 23, 0, Math.PI * 2); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,246,230,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 213 + S.t * (4 + i)) % (LAKE_X + 240)) - 120, cy = 66 + i * 34;
    for (const [ox, oy, r] of [[0, 0, 30], [30, 5, 22], [-32, 6, 20], [8, -11, 20]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, r * 1.7, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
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
  // mountains, far to near
  drawMountain([[0, 356], [130, 238], [238, 322], [372, 196], [492, 310], [618, 226], [726, 330], [884, 262]],
    mixColor('#5d7d99', '#33465e', S.dayT), 'rgba(248,251,255,0.92)');
  drawMountain([[0, 420], [168, 316], [318, 402], [470, 292], [612, 396], [752, 322], [884, 402]],
    mixColor('#3f6455', '#22392f', S.dayT), null);
  // treelines
  for (const p of PINES_FAR) drawPine(p.x, WATER_Y + 2, p.h, 'rgba(38,66,54,0.75)');
  for (const p of PINES_NEAR) drawPine(p.x, WATER_Y + 6, p.h, '#1d3a2e');
  // lake
  const lake = ctx.createLinearGradient(0, WATER_Y, 0, H);
  lake.addColorStop(0, pal.water); lake.addColorStop(1, pal.deep);
  ctx.fillStyle = lake; ctx.fillRect(0, WATER_Y, LAKE_X, H - WATER_Y);
  // sun glitter path
  for (const s of SPARKS) {
    const near = 1 - clamp(Math.abs(s.x - sunX) / 340, 0, 1);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(S.t * 2.2 + s.p));
    ctx.globalAlpha = (0.10 + near * 0.5) * tw;
    ctx.fillStyle = near > 0.55 ? '#ffd98c' : '#cfe8ee';
    ctx.fillRect(s.x - s.w / 2, s.y, s.w, 2.2);
  }
  ctx.globalAlpha = 1;
  // underwater fish shadows drifting
  for (const sh of SHADOWS) {
    const x = 430 + ((sh.x - 430 + S.t * sh.v) % 430);
    ctx.save();
    ctx.globalAlpha = 0.17;
    drawFishShape(x, sh.y + Math.sin(S.t + sh.p) * 5, sh.s, 0,
      { body: '#0e2c3a', fin: '#0a2230', stripe: '#0e2c3a' }, false);
    ctx.restore();
  }
  // biome water tint: green-gold shallows, near-black trench
  if (S.spot === 1) {
    const tg = ctx.createLinearGradient(0, WATER_Y, 0, H);
    tg.addColorStop(0, 'rgba(120,180,110,0.20)'); tg.addColorStop(1, 'rgba(60,120,80,0.28)');
    ctx.fillStyle = tg; ctx.fillRect(0, WATER_Y, LAKE_X, H - WATER_Y);
  } else if (S.spot === 2) {
    const tg = ctx.createLinearGradient(0, WATER_Y, 0, H);
    tg.addColorStop(0, 'rgba(6,16,34,0.42)'); tg.addColorStop(1, 'rgba(2,6,18,0.78)');
    ctx.fillStyle = tg; ctx.fillRect(0, WATER_Y, LAKE_X, H - WATER_Y);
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
      ctx.moveTo(r.x - 16, H); ctx.lineTo(r.x, H - r.h); ctx.lineTo(r.x + 16, H);
      ctx.closePath(); ctx.fill();
    }
    // depth meter down the scene edge
    const mx = LAKE_X - 34;
    ctx.fillStyle = 'rgba(6,20,32,0.72)'; rr2(mx - 8, WATER_Y + 18, 34, 196, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(143,232,216,0.6)'; ctx.lineWidth = 1.4; rr2(mx - 8, WATER_Y + 18, 34, 196, 9); ctx.stroke();
    for (let d = 0; d <= 28; d += 7) {
      const y = WATER_Y + 34 + (d / 28) * 164;
      ctx.strokeStyle = '#8fe8d8'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(mx, y); ctx.lineTo(mx + 9, y); ctx.stroke();
      text(d + 'm', mx + 9, y, 10.5, '#cfeee8', 'left', 700, 'Verdana, sans-serif');
    }
    const bobY = S.bobber ? S.bobber.y : (S.fight ? S.fight.y : WATER_Y + 120);
    const markY = WATER_Y + 34 + clamp((bobY - WATER_Y) / (H - WATER_Y), 0, 1) * 164;
    ctx.fillStyle = '#ffd75e';
    ctx.beginPath(); ctx.moveTo(mx - 5, markY); ctx.lineTo(mx + 3, markY - 5); ctx.lineTo(mx + 3, markY + 5); ctx.closePath(); ctx.fill();
  }
  // lily pads + one flower (dense in the shallows, sparse over the trench)
  const lilySet = S.spot === 1 ? LILIES.concat(LILIES_EXTRA) : S.spot === 2 ? LILIES.slice(0, 4) : LILIES;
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
    for (let i = 0; i < 90; i++) {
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
    for (let i = 0; i < 4; i++) {
      const dx = 560 + i * 74 + Math.sin(S.t * 1.9 + i * 2.4) * 42;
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
}
