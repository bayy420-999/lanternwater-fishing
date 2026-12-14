'use strict';
// Lanternwater core: canvas, lake geometry, day length, seeded random helpers.

/* Lanternwater — a fisher's ledger.
   One dawn-to-dusk day on a mountain lake: cast, hook, fight the tension,
   log the catch, spend the coin, close the book at dusk. */

// ---------- constants ----------
const W = 1280, H = 800;
const LAKE_X = 1280;           // full-bleed scene; the ledger is an overlay (L)
const WATER_Y = 486;           // waterline
const DOCK_Y = 560;
const DAY_SECONDS = 210;       // one full day of play
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// ---------- seeded random (screenshot modes stay deterministic) ----------
let seed = 20261213;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function rr(a, b) { return a + rnd() * (b - a); }
function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
