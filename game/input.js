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
  if (e.code === 'KeyF') switchSpot(3);
  if (e.code === 'KeyZ') selectBait(0);
  if (e.code === 'KeyX') selectBait(1);
  if (e.code === 'KeyC') selectBait(2);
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
  if (S.shopOpen && e.code === 'Digit5') buyBait();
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
    for (let i = 0; i < BAIT_CHIPS.length; i++) {
      const r = BAIT_CHIPS[i];
      if (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) { selectBait(i); return; }
    }
  }
  if (S.shopOpen) {
    for (let i = 0; i < 5; i++) {
      const bx = SHOP_X, by = SHOP_Y + i * SHOP_ROW_STEP;
      if (p.x > bx && p.x < bx + SHOP_W && p.y > by && p.y < by + SHOP_ROW_H) {
        if (i < SHOP.length) buyGear(SHOP[i].id); else buyBait();
        return;
      }
    }
    const dx = p.x - SHOP_CLOSE.x, dy = p.y - SHOP_CLOSE.y;
    if (dx * dx + dy * dy < (SHOP_CLOSE.r + 8) * (SHOP_CLOSE.r + 8)) { S.shopOpen = false; return; }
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
