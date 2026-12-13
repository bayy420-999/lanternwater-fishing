[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/bayy420-999/lanternwater-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/bayy420-999/lanternwater-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Lanternwater — a fisher's ledger

A single-file canvas fishing game. One dawn-to-dusk day on a mountain lake:
pick your water, cast from the lantern-lit dock, time the hook, work the
tension while a fish runs and jumps, log every catch in the day ledger, fill
the species almanac, clear the daily contracts, and spend the day's coin on
better rod, line, lure and lantern before dusk closes the book.

## Play

Open `game/index.html` in any browser. No network, no build step.

- **Q / W / E** (or Tab, or click the pills) switch fishing spots:
  **Lantern Dock** (balanced), **Reed Shallows** (perch, pike and koi among
  the reed walls and lily fields), and the **Deep Trench** (dark water,
  glowing plankton, a depth meter, heavier fish — and the boss Old Lantern
  rising at dusk). Each spot favours its home species.
- Hold **Space** (or mouse) to charge the cast, release to throw. Arrow keys
  move the aim marker.
- When the bobber dips and **!** flashes, a ring shrinks toward a gold ring:
  tap **Space** as they cross for a **PERFECT HOOK** — calm starting tension
  and +15% value if you land it.
- Hold **Space** to reel and drain the fish's **stamina bar**. Ease off while
  it runs or the line snaps; empty stamina tires the fish. Old Lantern gets a
  **second wind** — its stamina refills once, with a surge.
- **A** opens the **species almanac**: all 20 species as discovered cards or
  silhouettes, with best weight and catch count per species and a completion
  percentage. It persists across days.
- Three **daily contracts** (e.g. "Land 2 PERFECT HOOK fish", "Catch a Pike
  in Reed Shallows") pay coin on completion; progress rides in the strip
  under the water and checks off in the ledger.
- **B** opens the tackle shop, **L** toggles the ledger, **M** mutes,
  **P** pauses, **H** help, **R** starts a new day with fresh contracts.

Twenty species from Silver Minnow to the legendary Lantern Koi and the trench
boss Old Lantern, each with its own silhouette, markings, rarity tier, home
water, weight and price. Rarity, streak bonuses (3+ pays +25%), weather
shifts, ambient jumping fish, synthesized sound, and a dusk summary of what
the day earned.

## Entry program

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.
