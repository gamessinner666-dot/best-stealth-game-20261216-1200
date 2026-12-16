// Officer roster, learnable patrol routes, 3-stage suspicion meter, last-seen ghost,
// surge/coin lure investigation, and forgiving near-miss recovery.

import { castVisionPolygon, evaluateLineOfSight } from './vision-cones.js';
import { emitCeilingFootstep, emitWhistleAlert } from './acoustics.js';
import { getCabinAt, guardRestoreBreaker } from './power-grid.js';

export const OFFICER_ARCHETYPES = {
  steward: {
    label: 'Deck Steward', speed: 62, hurryMult: 1.38, chaseMult: 1.65,
    coneRange: 198, halfFov: 0.36, stepInterval: 0.44, heavyBoots: false,
    coatColor: '#BD2B25', capColor: '#FCF6E8', lapelColor: '#8A1C18',
  },
  quartermaster: {
    label: 'Quartermaster', speed: 56, hurryMult: 1.34, chaseMult: 1.62,
    coneRange: 218, halfFov: 0.42, stepInterval: 0.46, heavyBoots: false,
    coatColor: '#A82622', capColor: '#FCF6E8', lapelColor: '#761814',
  },
  bosun: {
    label: 'Chief Bosun', speed: 48, hurryMult: 1.28, chaseMult: 1.54,
    coneRange: 206, halfFov: 0.48, stepInterval: 0.48, heavyBoots: true,
    coatColor: '#8E2320', capColor: '#F5E7C4', lapelColor: '#5A1412',
  },
  purser: {
    label: 'Watch Purser', speed: 60, hurryMult: 1.36, chaseMult: 1.66,
    coneRange: 214, halfFov: 0.40, stepInterval: 0.44, heavyBoots: false,
    coatColor: '#F4EDE0', capColor: '#1B2432', lapelColor: '#1B2432',
  },
};

export function createGuardRoster(level) {
  return level.guards.map((spec, idx) => {
    const arch = OFFICER_ARCHETYPES[spec.role] ?? OFFICER_ARCHETYPES.steward;
    const deckCab = level.cabins.find((c) => c.deck === spec.deck);
    const minX = Math.min(spec.patrol[0], spec.patrol[1]);
    const maxX = Math.max(spec.patrol[0], spec.patrol[1]);
    return {
      id: `g${idx}`, role: spec.role ?? 'steward', arch, deck: spec.deck,
      floorY: deckCab ? deckCab.floorY : 376 + spec.deck * 148,
      x: spec.x ?? minX, dir: spec.dir ?? 1, patrolMin: minX, patrolMax: maxX,
      pauseAtEnds: spec.pause ?? 1.4, pauseTimer: spec.initialPause ?? 0,
      speed: arch.speed, coneRange: spec.coneRange ?? arch.coneRange,
      halfFov: spec.halfFov ?? arch.halfFov, pitchOffset: 0,
      state: 'patrol', suspicion: 0, coyoteTimer: 0,
      investigateX: null, investigateTimer: 0, investigateReason: null,
      calloutText: '', calloutTimer: 0, walkPhase: idx * 1.1,
      stepTimer: 0.18 + idx * 0.1, cone: null, lastSeenGhost: null, hadNearMiss: false,
    };
  });
}

export function updateGuardRoster(guards, player, level, grid, acoustics, dt, hooks = {}) {
  let maxSuspicion = 0;
  let anyAlert = false;
  let caught = false;

  // Deduplicated acoustic lure dispatch so each guard hears each event once
  for (const ev of acoustics.soundEvents) {
    if (!ev.heardBy) ev.heardBy = new Set();
    for (const g of guards) {
      if (g.deck !== ev.deck || ev.heardBy.has(g.id)) continue;
      if (g.state === 'alert' && ev.kind !== 'whistle') continue;
      const dist = Math.abs(g.x - ev.x);
      if (dist > ev.radius) continue;
      ev.heardBy.add(g.id);

      if (ev.kind === 'coin' || ev.kind === 'surge' || ev.kind === 'sprint') {
        lureGuardToSignal(g, ev.x, ev.kind, hooks);
      } else if (ev.kind === 'whistle' && dist > 12) {
        g.state = 'investigate';
        g.investigateX = ev.x;
        g.investigateTimer = 3.2;
        g.suspicion = Math.max(g.suspicion, 0.52);
        g.dir = ev.x >= g.x ? 1 : -1;
      }
    }
  }

  for (const g of guards) {
    const cabin = getCabinAt(level.cabins, g.deck, g.x);
    g.cone = castVisionPolygon(g, level, cabin ? cabin.state : 'LIT');

    const los = evaluateLineOfSight(g, player, level, g.cone);
    if (los.seen) {
      const pCab = getCabinAt(level.cabins, player.deck, player.x);
      const pState = pCab ? pCab.state : 'LIT';
      const lightMult = pState === 'SURGE' ? 1.38 : pState === 'LIT' ? 1.0 : (los.dist < 68 ? 1.1 : 0.36);
      const distMult = 1.55 - 0.95 * Math.min(1, los.dist / g.cone.range);
      const stanceMult = player.crouched ? 0.65 : 1.0;
      const fillRate = 1.12 * lightMult * distMult * stanceMult * (0.65 + 0.35 * los.visibility);

      const prevSusp = g.suspicion;
      g.suspicion = Math.min(1, g.suspicion + fillRate * dt);
      g.coyoteTimer = 0.24;
      g.dir = player.x >= g.x ? 1 : -1;
      g.investigateX = player.x;
      g.lastSeenGhost = {
        x: player.x, floorY: player.floorY, deck: player.deck,
        dir: player.dir, crouched: player.crouched, alpha: 0.9,
      };

      if (prevSusp < 0.35 && g.suspicion >= 0.35) {
        g.calloutText = "Who's there?";
        g.calloutTimer = 1.6;
        g.hadNearMiss = true;
        hooks.onNearMiss?.(g);
      }
      if (g.suspicion >= 1) {
        if (g.state !== 'alert') {
          g.state = 'alert';
          g.calloutText = 'Stowaway!';
          g.calloutTimer = 2.0;
          g.investigateTimer = 4.2;
          emitWhistleAlert(acoustics, g, level);
          hooks.onAlarmRaised?.(g);
        }
      } else if (g.suspicion >= 0.14 && g.state !== 'alert') {
        g.state = 'suspicious';
      }
      if (g.state === 'alert' && Math.abs(g.x - player.x) < 25 && g.deck === player.deck) {
        caught = true;
      }
    } else if (g.coyoteTimer > 0) {
      g.coyoteTimer -= dt;
    } else {
      if (g.state === 'suspicious' && g.suspicion >= 0.38 && g.investigateX !== null) {
        g.state = 'investigate';
        g.investigateTimer = 2.4;
        g.investigateReason = 'sight';
      }
      g.suspicion = Math.max(0, g.suspicion - (g.state === 'alert' ? 0.16 : 0.34) * dt);
      if (g.suspicion <= 0.02 && (g.state === 'suspicious' || g.state === 'alert')) {
        if (g.hadNearMiss) {
          hooks.onNearMissRecovered?.(g);
          g.hadNearMiss = false;
        }
        g.state = g.investigateTimer > 0 ? 'investigate' : 'patrol';
      }
    }

    if (g.calloutTimer > 0) {
      g.calloutTimer = Math.max(0, g.calloutTimer - dt);
      if (g.calloutTimer === 0) g.calloutText = '';
    }

    advanceGuardMovement(g, level, grid, acoustics, dt, hooks);

    if (g.lastSeenGhost && g.state === 'patrol') {
      g.lastSeenGhost.alpha -= dt * 0.9;
      if (g.lastSeenGhost.alpha <= 0) g.lastSeenGhost = null;
    }

    const postCab = getCabinAt(level.cabins, g.deck, g.x);
    g.cone = castVisionPolygon(g, level, postCab ? postCab.state : 'LIT');
    if (g.suspicion > maxSuspicion) maxSuspicion = g.suspicion;
    if (g.state === 'alert') anyAlert = true;
  }

  return { maxSuspicion, anyAlert, caught };
}

export function lureGuardToSignal(guard, targetX, kind, hooks = {}) {
  guard.investigateX = targetX;
  guard.investigateTimer = kind === 'surge' ? 3.6 : 2.9;
  guard.investigateReason = kind;
  if (guard.state === 'patrol') guard.state = 'investigate';
  guard.dir = targetX >= guard.x ? 1 : -1;
  guard.calloutText = kind === 'surge' ? 'Lamp surge!' : kind === 'coin' ? 'What clinked?' : 'Footsteps!';
  guard.calloutTimer = 1.5;
  hooks.onGuardLured?.(guard, kind);
}

function advanceGuardMovement(g, level, grid, acoustics, dt, hooks) {
  let moving = false;
  let moveSpeed = g.speed;

  if (g.state === 'suspicious') {
    g.pitchOffset = Math.sin(g.walkPhase * 4) * 0.04;
    if (g.suspicion > 0.55 && g.investigateX !== null) {
      moving = stepToward(g, g.investigateX, g.speed * 0.85, level, dt);
    }
  } else if (g.state === 'alert') {
    // Strictly pursue last-seen investigateX (never telepathically track hidden player.x!)
    const targetX = g.investigateX ?? g.x;
    moveSpeed = g.speed * g.arch.chaseMult;
    moving = stepToward(g, targetX, moveSpeed, level, dt);
    if (!moving) {
      g.investigateTimer -= dt;
      g.pitchOffset = Math.sin(g.investigateTimer * 4.5) * 0.09;
      if (g.investigateTimer <= 0) {
        g.state = 'patrol';
        g.suspicion = 0;
        g.lastSeenGhost = null;
        if (g.hadNearMiss) {
          hooks.onNearMissRecovered?.(g);
          g.hadNearMiss = false;
        }
      }
    }
  } else if (g.state === 'investigate') {
    moveSpeed = g.speed * g.arch.hurryMult;
    const arrived = !stepToward(g, g.investigateX ?? g.x, moveSpeed, level, dt);
    moving = !arrived;
    if (arrived) {
      const prevT = g.investigateTimer;
      g.investigateTimer -= dt;
      g.pitchOffset = Math.sin(g.investigateTimer * 3.8) * 0.11;
      if (prevT >= 1.25 && g.investigateTimer < 1.25) g.dir *= -1;
      if (g.investigateTimer <= 0) {
        for (const c of grid.circuits) {
          if (c.breakerDeck === g.deck && Math.abs(c.breakerX - g.x) < 44 && c.active && !c.pinned) {
            guardRestoreBreaker(grid, c, level.cabins, hooks);
          }
        }
        g.state = 'patrol';
        g.suspicion = 0;
        g.investigateX = null;
        g.investigateReason = null;
        g.lastSeenGhost = null;
        g.pitchOffset = 0;
        if (g.hadNearMiss) {
          hooks.onNearMissRecovered?.(g);
          g.hadNearMiss = false;
        }
      }
    }
  } else {
    g.pitchOffset = Math.sin(g.walkPhase * 1.4) * 0.03;
    if (g.pauseTimer > 0) {
      g.pauseTimer -= dt;
      if (g.pauseTimer <= 0) g.dir *= -1;
    } else {
      const target = g.dir >= 0 ? g.patrolMax : g.patrolMin;
      moving = stepToward(g, target, g.speed, level, dt);
      if (!moving) g.pauseTimer = g.pauseAtEnds;
    }
  }

  if (moving) {
    const rate = moveSpeed / g.speed;
    g.walkPhase += dt * 7.2 * rate;
    g.stepTimer -= dt * rate;
    if (g.stepTimer <= 0) {
      g.stepTimer = g.arch.stepInterval;
      emitCeilingFootstep(acoustics, g, level, g.arch.heavyBoots);
      hooks.onGuardFootstep?.(g);
    }
  }
}

function stepToward(guard, targetX, speed, level, dt) {
  const dx = targetX - guard.x;
  if (Math.abs(dx) < 4) return false;
  const dir = dx >= 0 ? 1 : -1;
  guard.dir = dir;
  const nextX = guard.x + dir * Math.min(Math.abs(dx), speed * dt);

  for (const door of level.doors) {
    if (door.deck !== guard.deck || door.open) continue;
    if ((guard.x <= door.x && nextX + 14 >= door.x) || (guard.x >= door.x && nextX - 14 <= door.x)) {
      if (!door.locked) door.open = true;
      else return false;
    }
  }

  const deckCabins = level.cabins.filter((c) => c.deck === guard.deck);
  const minX = Math.min(...deckCabins.map((c) => c.x0)) + 18;
  const maxX = Math.max(...deckCabins.map((c) => c.x1)) - 18;
  guard.x = Math.max(minX, Math.min(maxX, nextX));
  return true;
}
