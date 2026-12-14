'use strict';
// Lanternwater boot: read ?shot=, size the canvas, run the frame loop.

// ---------- boot + main loop ----------
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
S.contracts = genContracts();
if (shot) applyShot(shot);
else say('Dawn on Lanternwater. Q/W/E pick a spot — hold SPACE to cast.');

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!S.paused && !shot) update(dt);
  else if (shot) { S.t += dt; for (const p of S.particles) { p.x += p.vx * dt * 0.25; p.y += p.vy * dt * 0.25; } }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
