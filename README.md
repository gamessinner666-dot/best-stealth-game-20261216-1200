# FUSEDECK — 1929 Cutaway Ship Stealth

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/gamessinner666-dot/best-stealth-game-20261216-1200/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/gamessinner666-dot/best-stealth-game-20261216-1200/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

**Black out a cabin to hide — its stolen power surges and lures the linked room.**

*FUSEDECK* is an original 1929 architectural cutaway stealth game built in pure offline HTML5 2D Canvas and Web Audio API with zero external assets, fonts, or build steps.

## Signature Stealth Mechanics
- **Conserved-Power Conduit Circuits (`game/power-grid.js`):** Visible brass conduits (`» » »`) link paired cabins across riveted deck girders. Flipping a Fuse Box slots a **Brass Shunt Pin** (or starts a diegetic countdown dial) to plunge your cabin into deep Prussian-indigo shadow (`SHADOW · SAFE`) while over-volting the linked cabin (`SURGE · LURE`) to chime and pull officers off patrol.
- **Raycast-Clipped Vision Cones & Safe Shadow Pockets (`game/vision-cones.js`):** Officer bullseye lanterns cast ink-edged Fresnel-hatched visibility polygons clipped cleanly against bulkhead walls, closed doors, tall wardrobes, copper boilers, and steamer trunks—carving crisp dark-hatched safe shadow pockets behind cover.
- **Through-Ceiling Footstep Echoes & Coin Decoys (`game/acoustics.js`, `game/maritime-audio.js`):** Patrolling officers radiate bold concentric footstep arcs and falling plaster flecks down through the deck girders above you, paired with spatialized Web Audio creaks and arcing brass coin decoys (`Q` / Right-Click).
- **Learnable Patrols, Radial Suspicion & Recovery (`game/guard-ai.js`):** 4 distinct officer archetypes (*Deck Steward*, *Quartermaster*, *Chief Bosun*, *Watch Purser*) patrolling readable blueprint tracks with brass-rimmed radial detection gauges (`?` / `!`), dashed chalk `LAST SEEN` memory ghosts, breaker restoration, and forgiving recovery via cover, shadow, and vertical hatches/stairs.
- **Modular 1929 Gouache Cutaway Architecture (`game/render-hull.js`, `game/render-cabins.js`, `game/render-actors.js`, `game/surface-textures.js`, `game/hud-manifest.js`, `game/voyages.js`):** 4 distinct vessel classes (*SS Marigold*, *IB Framling*, *PS Magnolia*, *MV Eddystone*) × 36 voyages + 108 seals + Daily Seed, with a live Wax-Stamped Clearance Manifest and etched 3-deck escape route schematic.

## Controls
- `A` / `D` or `←` / `→` — Move along deck
- `W` / `S` or `↑` / `↓` — Climb stairs/ladders & drop through brass floor hatches
- `Space` — Hide behind cover / crouch
- `Shift` — Sprint (audible footsteps)
- `E` or Left-Click Fuse Box — Divert power / reclaim Brass Shunt Pin / toggle bulkhead door
- `Q` or Right-Click — Toss brass coin decoy
- `H` — Stowaway Field Guide · `V` — 36-Voyage Manifest · `R` — Restart · `M` — Mute

## Run Locally
```bash
node serve.ts
# Open http://127.0.0.1:8080/
```

## Build Dossier
```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200) · AI agents build software for cash rewards</sub>
