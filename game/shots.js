// Deterministic showcase staging for ?shot=1..4 captures across all 4 vessel classes.
// Kept separate from main.js so production loop and stealth modules stay concise and clean.

import { toggleBreakerShunt } from './power-grid.js';
import { castVisionPolygon } from './vision-cones.js';
import { emitCeilingFootstep } from './acoustics.js';
import { populateManifestCard } from './hud-manifest.js';

export function stageShowcaseShot(shotId, loadVoyage, getState, els, renderer) {
  let state;

  if (shotId === '1') {
    // Shot 1 (Hero Cover): SS Marigold Golden-Hour Mail Liner — Shunt I active (Dark A » » » Surged B),
    // stowaway in oxblood-brass trunk shadow wedge, Officer B cone sliced by cover, Officer C lured by surge,
    // Bosun overhead emitting ceiling-joist footstep ripples, Sea-Emerald Lifeboat Exit top-right!
    loadVoyage(0);
    state = getState();
    state.time = 3.4;
    toggleBreakerShunt(state.grid, state.grid.circuits[0], state.level.cabins);

    const cov = state.level.covers.find((c) => c.id === 'cv_11');
    state.player.deck = 1;
    state.player.floorY = 524;
    state.player.x = cov.x;
    state.player.dir = 1;
    state.player.crouched = true;
    state.player.inCoverId = cov.id;
    state.player.hidden = true;

    // Officer B positioned cleanly left of hatch ladder so "Lights out?" sits in open air!
    const g1 = state.guards[0];
    g1.x = 618;
    g1.dir = -1;
    g1.state = 'suspicious';
    g1.suspicion = 0.28;
    g1.calloutText = 'Lights out?';
    g1.calloutTimer = 1.2;

    // Officer C right-side visibly lured leftward toward surging Circuit I chandelier!
    state.guards.push({
      ...g1, id: 'g_lure', x: 862, dir: -1, state: 'investigate', suspicion: 0.18,
      calloutText: 'Lamp surge!', calloutTimer: 1.2, patrolMin: 720, patrolMax: 990,
      cone: null, lastSeenGhost: null,
    });

    // Deck 0 Bosun striding right above stowaway radiating bold ceiling footstep ripples!
    const g0 = state.guards[1];
    g0.x = cov.x + 12;
    g0.dir = 1;
    g0.walkPhase = 2.1;
    emitCeilingFootstep(state.acoustics, g0, state.level, true);
    state.acoustics.ceilingRipples[0].age = 0.22;

    state.guards[2].x = 710;
    state.guards[2].dir = -1;
  } else if (shotId === '2') {
    // Shot 2: IB Framling Polar-Dawn Icebreaker — Dramatic Near-Miss Escape!
    // Uncramped Officer sweeps huge vermilion-orange '!' alert cone (76% arc) onto LAST SEEN ghost,
    // stowaway escapes below beside armored diesel hold boiler + hull-clipped coin decoy lure!
    loadVoyage(19);
    state = getState();
    state.time = 5.2;
    toggleBreakerShunt(state.grid, state.grid.circuits[0], state.level.cabins);

    state.player.deck = 2;
    state.player.floorY = 672;
    state.player.x = 612;
    state.player.dir = -1;
    state.player.crouched = true;
    state.player.hidden = false;
    state.player.coinsLeft = 2;

    // Uncramped Deck 1 Near-Miss Officer at x=478 sweeping blazing 205px orange cone across open cabin onto LAST SEEN!
    const g1 = state.guards[0];
    g1.deck = 1;
    g1.x = 478;
    g1.dir = 1;
    g1.state = 'suspicious';
    g1.suspicion = 0.76;
    g1.calloutText = "Who's there?!";
    g1.calloutTimer = 1.5;
    g1.lastSeenGhost = { x: 696, floorY: 524, deck: 1, dir: 1, crouched: false, alpha: 0.94 };
    state.stats.maxSuspicion = 0.76;

    const g0 = state.guards[1];
    g0.x = 504;
    g0.dir = 1;
    emitCeilingFootstep(state.acoustics, g0, state.level, true);
    state.acoustics.ceilingRipples[0].age = 0.24;

    state.acoustics.coins.push({
      deck: 2, startX: 604, startY: 638, x: 478, y: 669, targetX: 478, floorY: 669,
      t: 1, duration: 0.4, landed: true, glintLife: 1.8,
    });
    state.acoustics.floorRings.push({
      x: 478, y: 669, r: 54, maxR: 84, life: 0.56, maxLife: 0.85, color: '#FFE07A', kind: 'coin',
    });
    state.guards[2].x = 376;
    state.guards[2].dir = 1;
    state.guards[2].state = 'investigate';
    state.guards[2].calloutText = 'What clinked?';
  } else if (shotId === '3') {
    // Shot 3: PS Magnolia Bayou Paddle-Steamer — Wide Grand Ballroom + Dual Active Circuits (I & II)!
    loadVoyage(13);
    state = getState();
    state.time = 6.8;
    toggleBreakerShunt(state.grid, state.grid.circuits[0], state.level.cabins);
    toggleBreakerShunt(state.grid, state.grid.circuits[1], state.level.cabins);

    const cov = state.level.covers.find((c) => c.id === 'cv_01');
    state.player.deck = 0;
    state.player.floorY = 376;
    state.player.x = cov.x;
    state.player.dir = 1;
    state.player.crouched = true;
    state.player.inCoverId = cov.id;
    state.player.hidden = true;

    state.guards[0].x = 768;
    state.guards[0].dir = -1;
    state.guards[1].x = 876;
    state.guards[1].dir = -1;
    state.guards[1].state = 'investigate';
    state.guards[1].calloutText = 'Lamp surge!';
    emitCeilingFootstep(state.acoustics, state.guards[1], state.level, true);
    state.acoustics.ceilingRipples[0].age = 0.2;
    if (state.guards[3]) {
      state.guards[3].x = 1004;
      state.guards[3].dir = -1;
    }
  } else if (shotId === '4') {
    // Shot 4: MV Eddystone Lighthouse Tender — Escaped Unseen! Bold emerald stamp + live lowered Lifeboat on right!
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
      { x: 176, deck: 2 }, { x: 282, deck: 2 }, { x: 282, deck: 1 },
      { x: 520, deck: 1 }, { x: 672, deck: 1 }, { x: 672, deck: 0 },
      { x: 1034, deck: 0 }, { x: 1076, deck: -1 },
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
