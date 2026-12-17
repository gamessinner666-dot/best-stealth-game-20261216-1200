// Stowaway movement, silent creep vs sprint, cover tucking, stairs/ladders/hatches,
// bulkhead doors, and Lifeboat Exit extraction.

import { emitPlayerStep } from './acoustics.js';
import { getCabinAt } from './power-grid.js';

export function createStowaway(level) {
  const startCab = level.cabins.find((c) => c.deck === level.start.deck) ?? level.cabins[level.cabins.length - 1];
  return {
    deck: level.start.deck, x: level.start.x, floorY: startCab.floorY,
    dir: level.start.dir ?? 1, vx: 0, crouched: false, running: false,
    inCoverId: null, hidden: false, climbingBoatDeck: false,
    walkPhase: 0, stepTimer: 0.25, coinsLeft: level.coins ?? 3, coinsUsed: 0,
    trail: [{ x: level.start.x, deck: level.start.deck }], trailTimer: 0,
    scarfWave: 0, interactHint: '',
  };
}

export function findNearbyCover(level, deck, x) {
  for (const cov of level.covers) {
    if (cov.deck === deck && Math.abs(x - cov.x) <= cov.w * 0.62) return cov;
  }
  return null;
}

export function findNearbyLink(level, deck, x, dirVert) {
  for (const link of level.links) {
    if (Math.abs(x - link.x) > 30) continue;
    if (dirVert < 0 && link.fromDeck === deck) return link;
    if (dirVert > 0 && link.toDeck === deck) return link;
  }
  return null;
}

export function findNearbyDoor(level, deck, x) {
  for (const door of level.doors) {
    if (door.deck === deck && Math.abs(x - door.x) <= 32) return door;
  }
  return null;
}

export function moveStowaway(player, input, level, acoustics, dt, hooks = {}) {
  const deckCabins = level.cabins.filter((c) => c.deck === player.deck);
  const minX = deckCabins.length ? Math.min(...deckCabins.map((c) => c.x0)) + 18 : 104;
  const maxX = deckCabins.length ? Math.max(...deckCabins.map((c) => c.x1)) - 18 : 1168;

  const nearCover = player.deck >= 0 ? findNearbyCover(level, player.deck, player.x) : null;
  if (input.justHide && player.deck >= 0) {
    if (player.inCoverId) {
      player.inCoverId = null;
      player.crouched = false;
    } else if (nearCover) {
      player.inCoverId = nearCover.id;
      player.crouched = true;
      player.x = nearCover.x;
      hooks.onCoverToggle?.(true);
    } else {
      player.crouched = !player.crouched;
      hooks.onCoverToggle?.(player.crouched);
    }
  }

  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const sprinting = Boolean(input.sprint && moveDir !== 0);
  if (moveDir !== 0 && player.inCoverId) {
    player.inCoverId = null;
    if (sprinting) player.crouched = false;
  }

  player.running = sprinting;
  if (sprinting) player.crouched = false;

  const speed = player.deck === -1 ? 135 : sprinting ? 176 : player.crouched ? 72 : 118;
  player.vx = moveDir * speed;

  if (moveDir !== 0) {
    player.dir = moveDir;
    let nextX = player.x + player.vx * dt;

    if (player.deck >= 0) {
      for (const door of level.doors) {
        if (door.deck !== player.deck || door.open) continue;
        if ((player.x <= door.x && nextX + 12 > door.x) || (player.x >= door.x && nextX - 12 < door.x)) {
          if (!door.locked) {
            door.open = true;
            hooks.onDoorToggle?.(door);
          } else {
            nextX = player.x < door.x ? door.x - 13 : door.x + 13;
          }
        }
      }
    }

    player.x = Math.max(minX, Math.min(maxX, nextX));
    player.walkPhase += dt * (sprinting ? 12.5 : player.crouched ? 5.6 : 8.5);
    player.stepTimer -= dt;
    if (player.stepTimer <= 0 && player.deck >= 0) {
      player.stepTimer = sprinting ? 0.24 : player.crouched ? 0.56 : 0.38;
      emitPlayerStep(acoustics, player, level, sprinting);
      hooks.onPlayerStep?.(sprinting);
    }
  } else {
    player.scarfWave += dt * 2.4;
  }

  if (input.justUp) {
    const upLink = findNearbyLink(level, player.deck, player.x, -1);
    if (upLink) {
      player.inCoverId = null;
      if (upLink.toDeck === -1) {
        player.deck = -1;
        player.floorY = 196;
        player.x = upLink.x;
        player.climbingBoatDeck = true;
        hooks.onDeckChange?.(upLink);
      } else {
        const destCab = level.cabins.find((c) => c.deck === upLink.toDeck);
        if (destCab) {
          player.deck = upLink.toDeck;
          player.floorY = destCab.floorY;
          player.x = upLink.x;
          hooks.onDeckChange?.(upLink);
        }
      }
    }
  } else if (input.justDown) {
    if (player.deck === -1) {
      const backLink = level.links.find((l) => l.toDeck === -1 && Math.abs(l.x - player.x) <= 36);
      if (backLink) {
        const destCab = level.cabins.find((c) => c.deck === backLink.fromDeck);
        player.deck = backLink.fromDeck;
        player.floorY = destCab.floorY;
        player.climbingBoatDeck = false;
        hooks.onDeckChange?.(backLink);
      }
    } else {
      const downLink = findNearbyLink(level, player.deck, player.x, 1);
      if (downLink) {
        const destCab = level.cabins.find((c) => c.deck === downLink.fromDeck);
        if (destCab) {
          player.inCoverId = null;
          player.deck = downLink.fromDeck;
          player.floorY = destCab.floorY;
          player.x = downLink.x;
          hooks.onDeckChange?.(downLink);
        }
      } else if (nearCover && !player.inCoverId) {
        player.inCoverId = nearCover.id;
        player.crouched = true;
        player.x = nearCover.x;
        hooks.onCoverToggle?.(true);
      }
    }
  }

  const cab = player.deck >= 0 ? getCabinAt(level.cabins, player.deck, player.x) : null;
  player.hidden = Boolean(player.inCoverId || (cab && cab.state === 'DARK' && player.crouched));

  player.trailTimer += dt;
  if (player.trailTimer >= 0.35) {
    player.trailTimer = 0;
    const last = player.trail[player.trail.length - 1];
    if (!last || Math.hypot(last.x - player.x, (last.deck - player.deck) * 140) > 22) {
      player.trail.push({ x: Math.round(player.x), deck: player.deck });
      if (player.trail.length > 64) player.trail.shift();
    }
  }
}

export function checkLifeboatExtraction(player, level) {
  if (player.deck === -1 && Math.abs(player.x - level.exit.x) <= 56) return true;
  return Boolean(player.deck === 0 && Math.abs(player.x - level.exit.x) <= 38 && player.climbingBoatDeck);
}
