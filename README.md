[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/bayy420-999/lanternwater-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/bayy420-999/lanternwater-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Lanternwater — a fisher's ledger

A canvas fishing game in plain script files, one job each. One dawn-to-dusk
day on a mountain lake, full-bleed across the whole frame:
pick your water, choose your bait, cast from the lantern-lit dock, time the
hook, work the tension while a fish runs and jumps, log every catch in the
day ledger, fill the species almanac, clear the daily contracts, and spend
the day's coin on better rod, line, lure, lantern and bait before dusk
closes the book.

## Play

Open `game/index.html` in any browser. No network, no build step — the
game is plain classic scripts under `game/`, one file per job
(`species-spots-and-shop.js`, `casting-and-fight.js`, `draw-scene.js`, …).

- **Q / W / E / F** (or Tab, or click the pills) switch fishing spots:
  **Lantern Dock** (balanced), **Reed Shallows** (perch, pike and koi among
  the reed walls and lily fields), the **Deep Trench** (dark water, glowing
  plankton, heavier fish — and the boss Old Lantern rising at dusk), and
  **Lantern Falls** (white water under the falls, its own species, and a
  second boss in the plunge pool). Each spot favours its home species.
- **Z / X / C** (or click the chips, bottom left) pick one of **three
  baits**; the chips show the count left on each, the selected bait is
  highlighted, and the shop restocks all three. Match the bait to the
  water you are fishing.
- The **sonar** (bottom right) sweeps the water under your cast: blips mark
  the fish below with their depth in metres, so you can see whether
  anything worth hooking is down there before you commit. **Lake events**
  — a plankton bloom, a golden hour — show as a chip under the clock and
  shift what is biting while they last.
- Hold **Space** (or mouse) to charge the cast, release to throw. Arrow keys
  move the aim marker. **Wind** (shown beside the clock, ←/→) pushes every
  cast sideways — the golden aim rings already show the drift, so aim off to
  compensate; a breeze means a strong push, and the bobber drifts while it waits.
- When the bobber dips and **!** flashes, a ring shrinks toward a gold ring:
  tap **Space** as they cross for a **PERFECT HOOK** — calm starting tension
  and +15% value if you land it. A better **lure slows the ring**, widening
  the timing.
- Hold **Space** to reel and drain the fish's **stamina bar**, and **read the
  tell** on every surge: a **run** or a **head-shake** means ease off (reeling
  through a head-shake spikes tension), while a **dive** means hold steady —
  it drains stamina fast but takes line if you slack off. Empty stamina
  tires the fish; the bosses get a **second wind** — stamina refills
  once, with a surge.
- **L** slides the **day ledger** over the right side of the scene:
  totals, daily contracts checked off, the catch log, almanac progress and
  your tackle, without leaving the water. **A** opens the **species
  almanac**: all 24 species as discovered cards or silhouettes, with best
  weight and catch count per species and a completion percentage. It
  persists across days.
- Three **daily contracts** (e.g. "Land 2 PERFECT HOOK fish", "Catch a Pike
  in Reed Shallows") pay coin on completion; progress rides in the strip
  under the water and checks off in the ledger.
- **B** opens the tackle shop (1–4 gear, **5 bait restock**), **M** mutes,
  **P** pauses, **H** help, **R** starts a new day with fresh contracts.

Twenty-four species from Silver Minnow to the legendary Lantern Koi, the
trench boss Old Lantern and whatever waits under Lantern Falls, each with
its own silhouette, markings, rarity tier, home water, weight and price.
Rarity, streak bonuses (3+ pays +25%), weather shifts, lake events, ambient
jumping fish, synthesized sound, and a dusk summary of what the day earned.

## Entry program

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.
