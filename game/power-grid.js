// Conserved-power conduit circuit grid and Brass Shunt Pin economy.
// Flipping a breaker plunges its target cabin into safe Prussian-indigo shadow
// while surging stolen power and an electric chime into the linked cabin.

export const CIRCUIT_PALETTES = {
  I: { stroke: '#E8A830', core: '#FFF0B2', glow: 'rgba(255, 198, 66, 0.52)', badge: '#C98A28' },
  II: { stroke: '#54B8A8', core: '#C8FFF2', glow: 'rgba(92, 212, 192, 0.48)', badge: '#2F8A7B' },
  III: { stroke: '#DF744C', core: '#FFD8C4', glow: 'rgba(236, 128, 86, 0.48)', badge: '#B94E2C' },
};

export const TIMED_SHUNT_SECONDS = 12.5;

export function createCircuitGrid(voyageSpec, cabins) {
  const circuits = voyageSpec.circuits.map((spec) => {
    const darkCabin = cabins.find((c) => c.id === spec.darkId);
    const surgeCabin = cabins.find((c) => c.id === spec.surgeId);
    const breakerCabin = cabins.find((c) => c.id === (spec.breakerId ?? spec.darkId));
    const palette = CIRCUIT_PALETTES[spec.id] ?? CIRCUIT_PALETTES.I;

    const breakerX = spec.breakerX ?? Math.round((breakerCabin.x0 + breakerCabin.x1) * 0.5);
    const breakerDeck = breakerCabin.deck;
    const route = buildConduitRoute(breakerCabin, breakerX, darkCabin, surgeCabin, spec.railOffset ?? 0);

    return {
      id: spec.id,
      palette,
      breakerCabinId: breakerCabin.id,
      breakerDeck,
      breakerX,
      darkCabinId: darkCabin.id,
      surgeCabinId: surgeCabin.id,
      active: false,
      pinned: false,
      timer: 0,
      maxTimer: TIMED_SHUNT_SECONDS,
      surgePulse: 0,
      sparkTimer: 0,
      route,
    };
  });

  const grid = {
    circuits,
    maxPins: voyageSpec.shuntPins ?? 3,
    pinsAvailable: voyageSpec.shuntPins ?? 3,
    shuntsUsed: 0,
    hoveredCircuitId: null,
  };

  syncCabinLightStates(grid, cabins);
  return grid;
}

function buildConduitRoute(breakerCabin, breakerX, darkCabin, surgeCabin, railOffset) {
  const slabY = breakerCabin.slabTop + 9 + railOffset * 4;
  const darkLampX = Math.round((darkCabin.x0 + darkCabin.x1) * 0.5);
  const darkSlabY = darkCabin.slabTop + 9 + railOffset * 4;
  const surgeLampX = Math.round((surgeCabin.x0 + surgeCabin.x1) * 0.5);
  const surgeSlabY = surgeCabin.slabTop + 9 + railOffset * 4;

  // Path from breaker box up into ceiling girder, then along girder/riser into surged cabin lamp.
  const breakerY = breakerCabin.floorY - 62;
  const surgePoints = [
    { x: breakerX, y: breakerY },
    { x: breakerX, y: slabY },
  ];
  if (breakerCabin.deck === surgeCabin.deck) {
    surgePoints.push({ x: surgeLampX, y: slabY });
  } else {
    const riserX = breakerX < surgeLampX
      ? Math.min(breakerCabin.x1 - 10, surgeCabin.x0 + 14)
      : Math.max(breakerCabin.x0 + 10, surgeCabin.x1 - 14);
    surgePoints.push({ x: riserX, y: slabY });
    surgePoints.push({ x: riserX, y: surgeSlabY });
    surgePoints.push({ x: surgeLampX, y: surgeSlabY });
  }
  surgePoints.push({ x: surgeLampX, y: surgeCabin.ceilY + 14 });

  // Secondary branch from breaker into the darkened cabin's lamp.
  const darkPoints = [
    { x: breakerX, y: breakerY },
    { x: breakerX, y: darkSlabY },
    { x: darkLampX, y: darkSlabY },
    { x: darkLampX, y: darkCabin.ceilY + 14 },
  ];

  return { surgePoints, darkPoints, surgeLampX, darkLampX };
}

export function findNearbyBreaker(grid, deck, x, maxDist = 48) {
  let best = null;
  let bestD = maxDist;
  for (const c of grid.circuits) {
    if (c.breakerDeck !== deck) continue;
    const d = Math.abs(c.breakerX - x);
    if (d <= bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

export function findBreakerAtPoint(grid, cabins, px, py) {
  for (const c of grid.circuits) {
    const cab = cabins.find((r) => r.id === c.breakerCabinId);
    if (!cab) continue;
    const bx = c.breakerX;
    const by = cab.floorY - 62;
    if (Math.abs(px - bx) <= 24 && Math.abs(py - by) <= 28) {
      return c;
    }
  }
  return null;
}

export function toggleBreakerShunt(grid, circuit, cabins, hooks = {}) {
  if (!circuit) return { changed: false };

  if (circuit.active) {
    // Reclaim pin (if pinned) and restore normal lighting.
    const reclaimed = circuit.pinned;
    circuit.active = false;
    circuit.pinned = false;
    circuit.timer = 0;
    if (reclaimed) {
      grid.pinsAvailable = Math.min(grid.maxPins, grid.pinsAvailable + 1);
    }
    syncCabinLightStates(grid, cabins);
    hooks.onBreakerReset?.(circuit, reclaimed);
    return { changed: true, active: false, pinned: false, reclaimed };
  }

  // Activate shunt: if a Brass Shunt Pin is in rack, slot it to lock permanently;
  // otherwise run a 12.5s temporary manual shunt.
  circuit.active = true;
  circuit.surgePulse = 1.0;
  grid.shuntsUsed += 1;

  if (grid.pinsAvailable > 0) {
    grid.pinsAvailable -= 1;
    circuit.pinned = true;
    circuit.timer = 0;
  } else {
    circuit.pinned = false;
    circuit.timer = circuit.maxTimer;
  }

  syncCabinLightStates(grid, cabins);
  const surgeCabin = cabins.find((r) => r.id === circuit.surgeCabinId);
  const darkCabin = cabins.find((r) => r.id === circuit.darkCabinId);
  hooks.onPowerSurge?.(circuit, darkCabin, surgeCabin);
  return { changed: true, active: true, pinned: circuit.pinned, darkCabin, surgeCabin };
}

export function guardRestoreBreaker(grid, circuit, cabins, hooks = {}) {
  if (!circuit || !circuit.active || circuit.pinned) return false;
  circuit.active = false;
  circuit.timer = 0;
  syncCabinLightStates(grid, cabins);
  hooks.onBreakerReset?.(circuit, false);
  return true;
}

export function updateCircuitGrid(grid, cabins, dt, hooks = {}) {
  let changed = false;
  for (const c of grid.circuits) {
    if (c.surgePulse > 0) {
      c.surgePulse = Math.max(0, c.surgePulse - dt * 1.4);
    }
    if (c.active) {
      c.sparkTimer += dt;
      if (!c.pinned) {
        c.timer -= dt;
        if (c.timer <= 0) {
          c.active = false;
          c.timer = 0;
          changed = true;
          hooks.onBreakerReset?.(c, false);
        }
      }
    }
  }
  if (changed) {
    syncCabinLightStates(grid, cabins);
  }
}

export function syncCabinLightStates(grid, cabins) {
  for (const cab of cabins) {
    cab.state = cab.baseLit ? 'LIT' : 'DARK';
    cab.activeCircuitId = null;
  }
  for (const c of grid.circuits) {
    if (!c.active) continue;
    const darkCab = cabins.find((r) => r.id === c.darkCabinId);
    const surgeCab = cabins.find((r) => r.id === c.surgeCabinId);
    if (darkCab) {
      darkCab.state = 'DARK';
      darkCab.activeCircuitId = c.id;
    }
    if (surgeCab) {
      surgeCab.state = 'SURGE';
      surgeCab.activeCircuitId = c.id;
    }
  }
}

export function getCabinAt(cabins, deck, x) {
  for (const cab of cabins) {
    if (cab.deck === deck && x >= cab.x0 && x <= cab.x1) return cab;
  }
  return cabins.find((cab) => cab.deck === deck) ?? cabins[0];
}

export function isCabinDark(cabins, deck, x) {
  const cab = getCabinAt(cabins, deck, x);
  return cab ? cab.state === 'DARK' : false;
}
