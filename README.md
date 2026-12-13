# Lanternlight Angler: 6 spots, 24 species, 5 rods, 6 baits, weather+day clock, tension fights, catch log, bait shop, daily quests

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Chapo1245/best-fishing-game-20261213-1200-chapo124574/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Chapo1245/best-fishing-game-20261213-1200-chapo124574/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete fishing day in the browser: dawn to dusk (06:00–20:00) across
**6 named spots** — Willow Dock, Reed Shallows, Stone Jetty, Misty Cove,
Deep Channel and Lantern Pier — hunting **24 species** from Silver Minnow to
the Legendary Lantern King, which only wakes at the Lantern Pier at dusk.

## How it plays

- **Read the water.** Spot, hour, weather (Sunny, Breezy, Overcast, Light
  Rain, Golden Calm), bait and cast depth all change which species bite and
  how fast. Rain and golden calm wake the rare ones.
- **Cast with intent.** Hold SPACE to charge power (W/S sets the angle),
  release to throw. Power + rod decide distance and the depth band —
  shallow, mid-water or deep — your bait sinks to.
- **Hook the bite.** When the bobber plunges and the "!" flashes, press
  SPACE inside the window (rarer fish give you less time).
- **Fight by reading, not mashing.** The fish cycles calm → struggle →
  leap. Reel (hold SPACE) while it is calm; release while it fights or the
  line tension snaps. Watch the tension and stamina bars.
- **Gear up.** 5 rods (Bamboo Cane → Lantern Master) change cast reach,
  reel speed and line strength; 6 baits each attract different species.
  Sell the day's catch at the tackle shop, buy upgrades, restock bait.
- **Prove the day.** A full catch log (time, species, rarity, weight,
  value, spot), 3 daily quests, a catch counter, day-worth total, and an
  end-of-day summary with persistent records (best day, biggest fish).

## Controls

| Input | Action |
|---|---|
| A/D or ←/→ | Choose fishing spot |
| W/S or ↑/↓ | Cast angle |
| Hold + release SPACE | Charge and throw the cast |
| SPACE on the "!" | Hook the fish |
| Hold SPACE (or R / mouse) | Reel — only while the fish is calm! |
| 1–6 | Choose bait |
| L or Tab | Catch log |
| B | Tackle shop (sell fish, buy rods & bait) |
| P | Pause |
| R | Restart the day |
| Mouse | Click spots, baits, log/shop buttons; hold to cast/reel |

## Running it

Static files, no build step, no network: serve `game/` with any static
server (or open `game/index.html`) in desktop Chrome. All art is drawn on
canvas and all sound is synthesised live with WebAudio — no asset files.

`main.ts` (Node 22, standard library only) is the make.fun hand-in program:
it copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR`, or `/output` in the grader) and writes `dossier.json`
via `buildDossier` from `vendor/makefun-game.ts`.

<sub>Entered on [make.fun](https://make.fun/?ref=wtacm6ft&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
