# FUSEDECK — Cutaway Ship Stealth

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/gamessinner666-dot/best-stealth-game-20261216-1200/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/gamessinner666-dot/best-stealth-game-20261216-1200/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

**Black out a cabin to hide — its stolen power surges and lures the linked room.**

*FUSEDECK* is an original 1929 architectural cutaway stealth game built in pure offline HTML5 2D Canvas and Web Audio API with zero external assets or build steps.

## Signature Stealth Mechanics
- **Conserved-Power Conduit Circuits (`game/power-grid.js`):** Visible brass conduits link paired cabins along the riveted girder floor slabs. Flipping a breaker slots a **Brass Shunt Pin** to plunge your cabin into safe Prussian-indigo shadow while over-lighting the linked cabin and chiming its lamp to draw officers off patrol.
- **2D Raycast Vision Cones & Safe Shadow Wedges (`game/vision-cones.js`):** Officer lanterns cast Fresnel-hatched visibility polygons that clip cleanly against bulkheads, closed doors, steamer trunks, wardrobes, and boilers—carving crisp safe shadow wedges behind cover.
- **Through-Deck Ceiling Footsteps & Coin Decoys (`game/acoustics.js`):** Patrolling officers radiate downward acoustic ripples and plaster dust motes through the ceiling joists above you, paired with spatialized Web Audio creaking floorboards and arcing brass coin decoys.
- **Learnable Patrols & Near-Miss Recovery (`game/guard-ai.js`):** 4 distinct officer archetypes (*Deck Steward*, *Quartermaster*, *Chief Bosun*, *Watch Purser*) with 3-stage suspicion meters, dashed chalk last-seen ghosts, and forgiving recovery via cover, dark cabins, and floor hatches.
- **Modular Chiaroscuro Cutaway Renderer (`game/render-hull.js`, `game/render-cabins.js`, `game/render-actors.js`, `game/surface-textures.js`):** 1929 gouache lithograph & *ligne claire* exterior hulls (5-stop cylindrical shaded funnels, polar aurora, bayou paddlewheel, lighthouse searchlight), volumetric tungsten lamp pools, glowing Engine Hold boiler fireboxes, sculpted 64px Bézier greatcoat characters, and archival cotton-paper grain.

## Controls
- `A` / `D` or `←` / `→` — Move
- `W` / `S` or `↑` / `↓` — Climb stairs/ladders & drop through floor hatches
- `Space` — Crouch / tuck into cover
- `Shift` — Sprint (audible footsteps)
- `E` or Left-Click breaker — Divert power / reclaim Brass Shunt Pin / toggle door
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
