'use strict';
// Lanternwater input: keyboard and pointer controls, spot/shop/almanac keys.

// ---------- input ----------
const keys = {};
let pointerDown = false;
function pressAction() {
  if (S.helpOpen) { S.helpOpen = false; return; }
  if (S.almanacOpen) { S.almanacOpen = false; return; }
  if (S.mode === 'caught') { S.mode = 'idle'; return; }
  if (S.mode === 'bite') { hookFish(); return; }
  if (S.mode === 'idle') startCharge();
}
function releaseAction() { if (S.mode === 'charging') releaseCast(); }
window.addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = true;
  if (e.code === 'Space') { e.preventDefault(); pressAction(); }
  if (e.code === 'Tab') { e.preventDefault(); switchSpot((S.spot + 1) % SPOTS.length); }
  if (e.code === 'KeyQ') switchSpot(0);
  if (e.code === 'KeyW') switchSpot(1);
  if (e.code === 'KeyE') switchSpot(2);
  if (e.code === 'KeyA') { S.almanacOpen = !S.almanacOpen; if (S.almanacOpen) S.shopOpen = false; }
  if (e.code === 'Escape') { S.almanacOpen = false; S.shopOpen = false; S.helpOpen = false; }
  if (e.code === 'KeyB') { S.shopOpen = !S.shopOpen; if (S.shopOpen) S.almanacOpen = false; }
  if (e.code === 'KeyL') { S.logOpen = !S.logOpen; }
  if (e.code === 'KeyM') { S.muted = !S.muted; say(S.muted ? 'Sound off.' : 'Sound on.'); }
  if (e.code === 'KeyP') { S.paused = !S.paused; }
  if (e.code === 'KeyH') { S.helpOpen = !S.helpOpen; }
  if (e.code === 'KeyR') { newDay(); }
  if (S.shopOpen && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    buyGear(SHOP[Number(e.code.slice(-1)) - 1].id);
  }
});
window.addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === 'Space') releaseAction();
});
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  return { x: (e.clientX - r.left - (r.width - W * scale) / 2) / scale,
           y: (e.clientY - r.top - (r.height - H * scale) / 2) / scale };
}
canvas.addEventListener('pointerdown', e => {
  const p = canvasPos(e); pointerDown = true;
  if (!S.shopOpen && !S.almanacOpen && !S.helpOpen) {
    for (let i = 0; i < SPOTS.length; i++) {
      const r = spotPillRect(i);
      if (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) { switchSpot(i); return; }
    }
    const c = ALMANAC_CHIP;
    if (p.x > c.x && p.x < c.x + c.w && p.y > c.y && p.y < c.y + c.h) { S.almanacOpen = true; return; }
  }
  if (S.shopOpen) {
    for (let i = 0; i < SHOP.length; i++) {
      const bx = 150, by = 252 + i * 92;
      if (p.x > bx && p.x < bx + 560 && p.y > by && p.y < by + 78) { buyGear(SHOP[i].id); return; }
    }
    if (p.x > 690 && p.x < 740 && p.y > 150 && p.y < 200) { S.shopOpen = false; return; }
    return;
  }
  pressAction();
});
window.addEventListener('pointerup', () => { pointerDown = false; releaseAction(); });
canvas.addEventListener('pointermove', e => {
  const p = canvasPos(e);
  if (S.mode === 'idle' || S.mode === 'charging') S.aim = clamp((p.x - 430) / 400, 0, 1);
});
const holding = () => keys['Space'] || pointerDown;
