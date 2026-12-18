// Conserved-power floor conduit circuit grid and Brass Shunt Pin economy.
// Flipping a Fuse Box plunges its cabin into velvety Prussian-indigo safe shadow
// while surging stolen power & chandelier chime rings along recessed floor conduits to the linked room.

export const CIRCUIT_STYLES = {
  I: { stroke: '#F2B838', core: '#FFF6C8', glow: 'rgba(242, 184, 56, 0.55)', badge: '#C48420' },
  II: { stroke: '#4CD8D0', core: '#D4FFF9', glow: 'rgba(76, 216, 208, 0.52)', badge: '#1F8680' },
};

export const TIMED_SHUNT_SEC = 13.0;

export function createPowerCircuits(level) {
  const circuits = level.circuits.map((spec) => {
    const darkRoom = level.rooms.find((r) => r.id === spec.darkId);
    const surgeRoom = level.rooms.find((r) => r.id === spec.surgeId);
    const style = CIRCUIT_STYLES[spec.id] ?? CIRCUIT_STYLES.I;
    const midY = Math.round((spec.by + spec.sy) * 0.5);
    const points = [
      { x: spec.bx, y: spec.by },
      { x: spec.bx, y: midY },
      { x: spec.sx, y: midY },
      { x: spec.sx, y: spec.sy },
    ];
    return {
      id: spec.id, style, darkId: spec.darkId, surgeId: spec.surgeId,
      darkRoomName: darkRoom?.name ?? spec.darkId,
      surgeRoomName: surgeRoom?.name ?? spec.surgeId,
      bx: spec.bx, by: spec.by, sx: spec.sx, sy: spec.sy,
      points, active: false, pinned: false, timer: 0, maxTimer: TIMED_SHUNT_SEC,
    };
  });

  const grid = {
    circuits,
    maxPins: level.shuntPins,
    pinsAvailable: level.shuntPins,
    shuntsUsed: 0,
    hoveredId: null,
  };
  syncRoomStates(grid, level.rooms);
  return grid;
}

export function findNearbyCircuit(grid, x, y, maxDist = 56) {
  let best = null;
  let bestD = maxDist;
  for (const c of grid.circuits) {
    const d = Math.hypot(x - c.bx, y - c.by);
    if (d <= bestD) { bestD = d; best = c; }
  }
  return best;
}

export function findCircuitAtPoint(grid, px, py) {
  for (const c of grid.circuits) {
    if (Math.hypot(px - c.bx, py - c.by) <= 28) return c;
  }
  return null;
}

export function toggleCircuitShunt(grid, circuit, rooms, hooks = {}) {
  if (!circuit) return { changed: false };

  if (circuit.active) {
    const reclaimed = circuit.pinned;
    circuit.active = false;
    circuit.pinned = false;
    circuit.timer = 0;
    if (reclaimed) grid.pinsAvailable = Math.min(grid.maxPins, grid.pinsAvailable + 1);
    syncRoomStates(grid, rooms);
    hooks.onReset?.(circuit, reclaimed);
    return { changed: true, active: false, reclaimed };
  }

  circuit.active = true;
  grid.shuntsUsed += 1;
  if (grid.pinsAvailable > 0) {
    grid.pinsAvailable -= 1;
    circuit.pinned = true;
    circuit.timer = 0;
  } else {
    circuit.pinned = false;
    circuit.timer = circuit.maxTimer;
  }

  syncRoomStates(grid, rooms);
  const darkRoom = rooms.find((r) => r.id === circuit.darkId);
  const surgeRoom = rooms.find((r) => r.id === circuit.surgeId);
  hooks.onSurge?.(circuit, darkRoom, surgeRoom);
  return { changed: true, active: true, pinned: circuit.pinned, darkRoom, surgeRoom };
}

export function updatePowerCircuits(grid, rooms, dt, hooks = {}) {
  let changed = false;
  for (const c of grid.circuits) {
    if (c.active && !c.pinned) {
      c.timer -= dt;
      if (c.timer <= 0) {
        c.active = false;
        c.timer = 0;
        changed = true;
        hooks.onReset?.(c, false);
      }
    }
  }
  if (changed) syncRoomStates(grid, rooms);
}

export function syncRoomStates(grid, rooms) {
  for (const r of rooms) {
    r.state = r.baseLit ? 'LIT' : 'DARK';
    r.activeCircuitId = null;
  }
  for (const c of grid.circuits) {
    if (!c.active) continue;
    const dr = rooms.find((r) => r.id === c.darkId);
    const sr = rooms.find((r) => r.id === c.surgeId);
    if (dr) { dr.state = 'DARK'; dr.activeCircuitId = c.id; }
    if (sr) { sr.state = 'SURGE'; sr.activeCircuitId = c.id; }
  }
}
