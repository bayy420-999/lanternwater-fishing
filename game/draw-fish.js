'use strict';
// Lanternwater fish art: one silhouette painter for every species shape.

function drawFishShape(x, y, scale, angle, sp, flip) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  // silhouette per species shape: long pike, round sunfish, thin eel, bulky boss
  const shapeScale = { long: [1.28, 0.7], round: [0.8, 1.28], eel: [1.38, 0.46],
    cat: [1.05, 0.92], koi: [1.02, 1.05], boss: [1.18, 1.12], slim: [1, 0.95] }[sp.shape || 'slim'];
  ctx.scale((flip ? -1 : 1) * scale * shapeScale[0], scale * shapeScale[1]);
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(-56, -19); ctx.quadraticCurveTo(-48, 0, -56, 19); ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -20, 0, 20);
  g.addColorStop(0, sp.body); g.addColorStop(1, sp.fin);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-12, -24, 24, -15);
  ctx.quadraticCurveTo(46, -6, 48, 0);
  ctx.quadraticCurveTo(46, 7, 22, 16);
  ctx.quadraticCurveTo(-14, 24, -40, 0);
  ctx.fill();
  // markings: bands or spots
  ctx.strokeStyle = sp.stripe; ctx.fillStyle = sp.stripe; ctx.lineWidth = 4; ctx.globalAlpha = 0.75;
  if (sp.pattern === 'spots') {
    for (const [sx, sy, sr] of [[-26, -6, 4.4], [-12, 5, 5.2], [0, -9, 4], [8, 7, 4.6], [20, -4, 3.6], [-20, 9, 3.4]]) {
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    for (const sx of [-18, -2, 14]) {
      ctx.beginPath(); ctx.moveTo(sx, -14); ctx.quadraticCurveTo(sx + 6, 0, sx, 14); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-8, -17); ctx.quadraticCurveTo(4, -32, 16, -15); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, 8); ctx.quadraticCurveTo(2, 24, -8, 20); ctx.quadraticCurveTo(2, 12, 12, 8); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,40,50,0.45)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(26, 0, 13, -1.15, 1.15); ctx.stroke();
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(36, -5, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(37.4, -6.4, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(45, 3, 4.5, 0.4, 2.4); ctx.stroke();
  if (sp.shape === 'cat') { // whiskers
    ctx.strokeStyle = sp.stripe; ctx.lineWidth = 1.8;
    for (const dy of [-4, 2, 8]) {
      ctx.beginPath(); ctx.moveTo(44, dy);
      ctx.quadraticCurveTo(58, dy + 2, 66, dy + 7); ctx.stroke();
    }
  }
  if (sp.boss) { // the namesake lantern lure, glowing
    const lg = ctx.createRadialGradient(58, -30, 2, 58, -30, 34);
    lg.addColorStop(0, 'rgba(255,215,94,0.95)');
    lg.addColorStop(1, 'rgba(255,215,94,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(58, -30, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(34, -14); ctx.quadraticCurveTo(52, -34, 58, -30); ctx.stroke();
    ctx.fillStyle = '#fff0bc';
    ctx.beginPath(); ctx.arc(58, -30, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8c6d1e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(58, -30, 6.5, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
