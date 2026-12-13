# Lanternwater — a fisher's ledger

A single-file canvas fishing game. Cast from a lantern-lit dock at dawn, work
the tension while a fish runs and jumps, log every catch in the day ledger,
and spend the day's coin on better rod, line, lure and lantern before dusk
closes the book.

## Play

Open `game/index.html` in any browser. No network, no build step.

- Hold **Space** (or mouse) to charge the cast, release to throw. Arrow keys
  move the aim marker.
- When the bobber dips and **!** flashes, tap **Space** to set the hook.
- Hold **Space** to reel. Ease off while the fish runs or the line snaps.
- **B** opens the tackle shop, **L** toggles the ledger, **M** mutes,
  **P** pauses, **R** starts a new day.

Fourteen species from minnow to the legendary Lantern Koi, rarity tiers,
weights and prices, a running catch log with the day's worth, upgrades,
weather shifts, synthesized sound, and a dusk summary of what the day earned.

## Entry program

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.
