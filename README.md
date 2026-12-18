# FUSEDECK — 1929 Ocean Liner Deck-Plan Stealth

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/gamessinner666-dot/best-stealth-game-20261216-1200/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/gamessinner666-dot/best-stealth-game-20261216-1200/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

**Black out a salon to hide — its stolen power surges and lures the linked room.**

*FUSEDECK* is an original 1929 2.5D oblique top-down architectural deck-plan stealth game built in pure offline HTML5 2D Canvas and Web Audio API with zero external assets, fonts, or build steps.

## Signature Stealth Systems
- **Conserved-Power Floor Circuits (`game/power-circuits.js`):** Visible recessed brass conduits (`» » »`) link paired salons across a full multi-room ocean liner deckplan. Flipping a Fuse Box slots a **Brass Shunt Pin** to plunge your room into velvety Prussian-indigo shadow (`DARK · SAFE`) while over-volting the linked room's chandelier (`SURGE · LURE`) to chime and pull officers off patrol.
- **360° Raycast Vision Cones & Cover Shadow Wedges (`game/raycast-vision.js`, `game/deck-geometry.js`):** Officer bullseye lanterns cast true 360° angular raycast visibility polygons clipped against extruded bulkhead walls and sculpted 2.5D cover islands (ebony grand piano, glowing copper boilers, Fresnel optic pedestal, emerald roulette table, steamer trunks, velvet banquettes), projecting crisp dark shadow pockets behind cover across 3 parallel flanking lanes.
- **Through-Wall Footstep Acoustics & Coin Decoys (`game/acoustics.js`, `game/maritime-audio.js`):** Patrolling officers radiate 360° concentric footstep ripples visible through adjacent bulkheads, paired with spatialized Web Audio creaks and arcing brass coin decoys (`Q` / Right-Click).
- **Learnable Multi-Room Patrols & Forgiving Recovery (`game/officer-ai.js`):** 4 distinct officer archetypes (*Deck Steward*, *Quartermaster*, *Chief Bosun*, *Watch Purser*) with dotted patrol routes, 3-stage suspicion meters (`?` / `!`), chalk-white `LAST SEEN` memory ghosts, and clean recovery via dark salons, cover islands, and multi-door flanking routes.
- **4 Vessel Classes × 36 Voyages + 108 Seals (`game/vessel-catalog.js`, `game/render-ocean-hull.js`, `game/render-deckplan.js`, `game/render-actors.js`, `game/surface-textures.js`, `game/manifest-hud.js`):** Sail across *SS Marigold* (1929 Atlantic Mail Liner), *IB Framling* (1931 Polar Aurora Icebreaker), *PS Magnolia* (1928 Bayou Dusk Paddle-Steamer), and *MV Eddystone* (1930 Lighthouse Supply Tender), plus a Daily Seed voyage and Wax-Stamped Clearance Manifest with a live 2D escape route schematic.

## Controls
- `W` `A` `S` `D` or Arrow Keys — 8-directional deck movement
- `Space` or `C` — Toggle crouch / tuck behind cover
- `Shift` — Sprint (audible footstep ring)
- `E` or Left-Click Fuse Box — Divert power / reclaim Brass Shunt Pin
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
