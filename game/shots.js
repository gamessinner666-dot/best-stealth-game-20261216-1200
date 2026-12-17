// Deterministic showcase staging for ?shot=1..4 captures across all 4 vessel classes.
// Updated to enlarged 172px deck geometry, zero cone-over-stowaway overlap, and connected escape chains.

import { toggleBreakerShunt } from './power-grid.js';
import { castVisionPolygon } from './vision-cones.js';
import { emitCeilingFootstep } from './acoustics.js';
import { populateManifestCard } from './hud-manifest.js';

export function stageShowcaseShot(shotId, loadVoyage, getState, els, renderer) {
  let state;

  if (shotId === '1') {
    // Shot 1 (Hero Cover): SS Marigold Golden-Hour Liner
    // - Deck 1 Cabin 1 darkened via Shunt I; tall 64px wardrobe stops Officer B's cone DEAD-FLAT!
    // - Stowaway crouches cleanly BEHIND the wardrobe inside the pitch-clean dark shadow wedge (ZERO cone touch!).
    // - Officer C in surged Cabin 2 faces RIGHTWARD toward the flaring chandelier ("Lamp surge!"), proving lure pulls cones away!
    // - Deck 0 Bosun strides overhead emitting bold ceiling-joist footstep ripples!
    loadVoyage(0);
    state = getState();
    state.time = 3.4;
    toggleBreakerShunt(state.grid, state.grid.circuits[0], state.level.cabins);

    // Close Deck 0 left interior bulkhead so Deck 0 guard's cone stops cleanly inside his own cabin!
    const d0Door = state.level.doors.find((d) => d.id === 'door_d0c1');
    if (d0Door) d0Door.open = false;

    const cov = state.level.covers.find((c) => c.id === 'cv_11');
    cov.x = 516; // Tall 64px wardrobe positioned squarely between Officer B and the Stowaway!
    state.player.deck = 1;
    state.player.floorY = 540;
    state.player.x = 466; // Crouched safely INSIDE the pitch-dark cast shadow pocket behind cov!
    state.player.dir = 1;
    state.player.crouched = true;
    state.player.inCoverId = null; // Plainly visible behind tall wardrobe, zero cover dimming!
    state.player.hidden = true;

    // Deck 1 Officer B peers left; raycast cone hits tall wardrobe at x=544 and STOPS DEAD!
    const g1 = state.guards[0];
    g1.x = 636;
    g1.dir = -1;
    g1.state = 'suspicious';
    g1.suspicion = 0.28;
    g1.calloutText = 'Lights out?';
    g1.calloutTimer = 1.2;

    // Deck 1 Officer C inside Surged Cabin 2 turns RIGHT toward the flaring lamp ("Lamp surge!")
    const cov12 = state.level.covers.find((c) => c.id === 'cv_12');
    if (cov12) cov12.x = 870;
    state.guards.push({
      ...g1, id: 'g_lure', x: 734, dir: 1, state: 'investigate', suspicion: 0.22,
      calloutText: 'Lamp surge!', calloutTimer: 1.2, patrolMin: 680, patrolMax: 910,
      cone: null, lastSeenGhost: null,
    });

    // Deck 0 Bosun cleanly beside Deck 0 wardrobe emitting bold ceiling footstep ripples!
    const cov01 = state.level.covers.find((c) => c.id === 'cv_01');
    if (cov01) cov01.x = 556;
    const g0 = state.guards[1];
    g0.x = 468;
    g0.dir = 1;
    g0.walkPhase = 2.1;
    emitCeilingFootstep(state.acoustics, g0, state.level, true);
    state.acoustics.ceilingRipples[0].age = 0.22;

    state.guards[2].x = 640;
    state.guards[2].dir = -1;
  } else if (shotId === '2') {
    // Shot 2: IB Framling Polar Aurora Icebreaker — Connected Near-Miss Hatch Escape Chain!
    // - Deck 1: Blazing crimson-vermilion '!' alert cone (76% gauge) sweeping LAST SEEN ghost right beside open floor hatch (x=668)!
    // - Deck 2 directly below hatch: Stowaway crouched safely behind tall boiler after dropping down,
    //   tossing a brass coin decoy left ("What clinked?") to peel the lower hold guard away!
    loadVoyage(19);
    state = getState();
    state.time = 5.2;
    toggleBreakerShunt(state.grid, state.grid.circuits[0], state.level.cabins);

    const cov2 = state.level.covers.find((c) => c.id === 'cv_21');
    cov2.x = 588;
    state.player.deck = 2;
    state.player.floorY = 712;
    state.player.x = 642; // Just dropped from hatch (668) into shadow right behind boiler (588)!
    state.player.dir = -1;
    state.player.crouched = true;
    state.player.hidden = true;
    state.player.coinsLeft = 2;

    // Keep Deck 1 wardrobe left of the Alert Officer so his blazing crimson '!' beam sweeps unobstructed onto LAST SEEN!
    const cov11 = state.level.covers.find((c) => c.id === 'cv_11');
    if (cov11) cov11.x = 454;
    const g1 = state.guards[0];
    g1.deck = 1;
    g1.x = 516;
    g1.dir = 1;
    g1.state = 'alert';
    g1.suspicion = 0.78;
    g1.calloutText = "Who's there?!";
    g1.calloutTimer = 1.5;
    g1.lastSeenGhost = { x: 668, floorY: 540, deck: 1, dir: 1, crouched: false, alpha: 0.94 };
    state.stats.maxSuspicion = 0.78;

    const g0 = state.guards[1];
    g0.x = 514;
    g0.dir = 1;
    emitCeilingFootstep(state.acoustics, g0, state.level, true);
    state.acoustics.ceilingRipples[0].age = 0.24;

    state.acoustics.coins.push({
      deck: 2, startX: 634, startY: 672, x: 468, y: 709, targetX: 468, floorY: 709,
      t: 1, duration: 0.4, landed: true, glintLife: 1.8,
    });
    state.acoustics.floorRings.push({
      x: 468, y: 709, r: 54, maxR: 84, life: 0.56, maxLife: 0.85, color: '#FFE07A', kind: 'coin',
    });
    state.guards[2].x = 368;
    state.guards[2].dir = 1;
    state.guards[2].state = 'investigate';
    state.guards[2].calloutText = 'What clinked?';
    if (state.guards[4]) {
      state.guards[4].x = 964;
      state.guards[4].dir = -1;
    }
  } else if (shotId === '3') {
    // Shot 3: PS Magnolia Bayou Dusk Paddle-Steamer — Wide Grand Ballroom + Dual Luminous Circuits (I & II)!
    loadVoyage(13);
    state = getState();
    state.time = 6.8;
    toggleBreakerShunt(state.grid, state.grid.circuits[0], state.level.cabins);
    toggleBreakerShunt(state.grid, state.grid.circuits[1], state.level.cabins);

    // Stowaway crouched safely behind tall Deck 0 wardrobe inside dark Cabin 1 (ZERO cone touching!)
    const cov = state.level.covers.find((c) => c.id === 'cv_01');
    cov.x = 640;
    state.player.deck = 0;
    state.player.floorY = 368;
    state.player.x = 588;
    state.player.dir = 1;
    state.player.crouched = true;
    state.player.inCoverId = null;
    state.player.hidden = true;

    state.guards[0].x = 768;
    state.guards[0].dir = -1;
    state.guards[1].x = 876;
    state.guards[1].dir = 1;
    state.guards[1].state = 'investigate';
    state.guards[1].calloutText = 'Lamp surge!';
    emitCeilingFootstep(state.acoustics, state.guards[1], state.level, true);
    state.acoustics.ceilingRipples[0].age = 0.2;
    if (state.guards[3]) {
      state.guards[3].x = 1044;
      state.guards[3].dir = -1;
    }
  } else if (shotId === '4') {
    // Shot 4: MV Eddystone Storm-Break Lighthouse Tender — Escaped Unseen!
    // Slim 36% left-aligned archival Manifest card letting >60% of the glowing ship & lowered Lifeboat shine!
    loadVoyage(28);
    state = getState();
    state.time = 4.6;
    toggleBreakerShunt(state.grid, state.grid.circuits[0], state.level.cabins);
    state.mode = 'won';
    state.stats.elapsed = 78;
    state.stats.alarms = 0;
    state.stats.nearMissesRecovered = 1;
    state.player.coinsUsed = 0;
    state.player.trail = [
      { x: 158, deck: 2 }, { x: 264, deck: 2 }, { x: 264, deck: 1 },
      { x: 520, deck: 1 }, { x: 682, deck: 1 }, { x: 682, deck: 0 },
      { x: 1048, deck: 0 }, { x: 1088, deck: -1 },
    ];
    populateManifestCard(els, state);
    els.manifestCard.classList.remove('hidden');
  }

  for (const g of state.guards) {
    const cab = state.level.cabins.find((c) => c.deck === g.deck && g.x >= c.x0 && g.x <= c.x1);
    g.cone = castVisionPolygon(g, state.level, cab ? cab.state : 'LIT');
  }
  renderer.render(state);
}
