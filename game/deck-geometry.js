// 2.5D top-down deck geometry: bulkhead wall/doorway segment builder,
// smooth circle-vs-AABB sliding physics, room containment, and cover proximity queries.

import { VESSEL_CLASSES, VOYAGE_CATALOG } from './vessel-catalog.js';

const WALL_T = 12;
const DOOR_W = 62;

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeckLevel(voyageIndex, customSeed = null) {
  const meta = VOYAGE_CATALOG[Math.max(0, Math.min(VOYAGE_CATALOG.length - 1, voyageIndex))];
  const vessel = VESSEL_CLASSES[meta.vesselIndex];
  const rng = seededRand(customSeed ?? (192900 + meta.number * 7919));

  const rooms = vessel.rooms.map((r) => ({ ...r, state: r.baseLit ? 'LIT' : 'DARK', activeCircuitId: null }));
  const covers = vessel.covers.map((c) => ({ ...c }));
  const doors = vessel.doors.map((d, i) => ({ ...d, id: `d${i}`, open: true }));
  const walls = buildWallRects(rooms, doors, vessel.exit);

  // Build raycast segments for walls and cover islands
  const wallSegs = [];
  for (const w of walls) {
    wallSegs.push({ x1: w.x, y1: w.y, x2: w.x + w.w, y2: w.y, kind: 'wall' });
    wallSegs.push({ x1: w.x + w.w, y1: w.y, x2: w.x + w.w, y2: w.y + w.h, kind: 'wall' });
    wallSegs.push({ x1: w.x + w.w, y1: w.y + w.h, x2: w.x, y2: w.y + w.h, kind: 'wall' });
    wallSegs.push({ x1: w.x, y1: w.y + w.h, x2: w.x, y2: w.y, kind: 'wall' });
  }

  const coverSegs = [];
  for (const c of covers) {
    const x0 = c.x - c.w * 0.5;
    const y0 = c.y - c.h * 0.5;
    coverSegs.push({ x1: x0, y1: y0, x2: x0 + c.w, y2: y0, kind: 'cover', cover: c });
    coverSegs.push({ x1: x0 + c.w, y1: y0, x2: x0 + c.w, y2: y0 + c.h, kind: 'cover', cover: c });
    coverSegs.push({ x1: x0 + c.w, y1: y0 + c.h, x2: x0, y2: y0 + c.h, kind: 'cover', cover: c });
    coverSegs.push({ x1: x0, y1: y0 + c.h, x2: x0, y2: y0, kind: 'cover', cover: c });
  }

  // Escalate guard roster smoothly from 3 guards on voyage 1 to 4 guards on deeper voyages
  const count = meta.localIndex >= 2 || meta.vesselIndex >= 1 ? vessel.patrols.length : 3;
  const patrols = vessel.patrols.slice(0, count).map((p, idx) => {
    const startIdx = Math.floor(rng() * p.pts.length);
    return {
      role: p.role,
      pts: p.pts.map(([x, y]) => ({ x, y })),
      startIdx: meta.localIndex === 0 ? 0 : startIdx,
      pause: 1.1 + (idx % 2) * 0.4,
    };
  });

  return {
    meta, vessel, rooms, doors, walls, covers, wallSegs, coverSegs,
    circuits: vessel.circuits.map((c) => ({ ...c })),
    patrols,
    spawn: { ...vessel.spawn },
    exit: { ...vessel.exit },
    shuntPins: meta.shuntPins,
    coins: meta.coins,
  };
}

function buildWallRects(rooms, doors, exit) {
  // Collect unique horizontal & vertical shared/outer room boundary lines and carve doorway openings
  const hEdges = new Map();
  const vEdges = new Map();
  const addEdge = (map, coord, a, b) => {
    const list = map.get(coord) ?? [];
    list.push([Math.min(a, b), Math.max(a, b)]);
    map.set(coord, list);
  };

  for (const r of rooms) {
    addEdge(hEdges, r.y, r.x, r.x + r.w);
    addEdge(hEdges, r.y + r.h, r.x, r.x + r.w);
    addEdge(vEdges, r.x, r.y, r.y + r.h);
    addEdge(vEdges, r.x + r.w, r.y, r.y + r.h);
  }

  const mergeIntervals = (list) => {
    list.sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const [s, e] of list) {
      if (!out.length || s > out[out.length - 1][1]) out.push([s, e]);
      else out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
    }
    return out;
  };

  const subtractGaps = (intervals, gaps) => {
    let cur = intervals;
    for (const [gs, ge] of gaps) {
      const next = [];
      for (const [s, e] of cur) {
        if (ge <= s || gs >= e) next.push([s, e]);
        else {
          if (gs > s + 6) next.push([s, gs]);
          if (ge < e - 6) next.push([ge, e]);
        }
      }
      cur = next;
    }
    return cur;
  };

  const rects = [];
  const half = WALL_T * 0.5;

  for (const [y, list] of hEdges.entries()) {
    const gaps = doors.filter((d) => d.o === 'h' && Math.abs(d.y - y) < 8).map((d) => [d.x - DOOR_W * 0.5, d.x + DOOR_W * 0.5]);
    // Open starboard or port gunwale gangway right at the Lifeboat Exit!
    if (Math.abs(y - exit.dockY) < 16) gaps.push([exit.dockX - 36, exit.dockX + 36]);
    for (const [s, e] of subtractGaps(mergeIntervals(list), gaps)) {
      rects.push({ x: s - half, y: y - half, w: e - s + WALL_T, h: WALL_T, orient: 'h' });
    }
  }

  for (const [x, list] of vEdges.entries()) {
    const gaps = doors.filter((d) => d.o === 'v' && Math.abs(d.x - x) < 8).map((d) => [d.y - DOOR_W * 0.5, d.y + DOOR_W * 0.5]);
    for (const [s, e] of subtractGaps(mergeIntervals(list), gaps)) {
      rects.push({ x: x - half, y: s - half, w: WALL_T, h: e - s + WALL_T, orient: 'v' });
    }
  }

  return rects;
}

export function resolveCircleObstacles(x, y, radius, level) {
  let cx = x;
  let cy = y;
  const boxes = [
    ...level.walls,
    ...level.covers.map((c) => ({ x: c.x - c.w * 0.5, y: c.y - c.h * 0.5, w: c.w, h: c.h })),
  ];

  for (let pass = 0; pass < 2; pass++) {
    for (const b of boxes) {
      const nx = Math.max(b.x, Math.min(cx, b.x + b.w));
      const ny = Math.max(b.y, Math.min(cy, b.y + b.h));
      const dx = cx - nx;
      const dy = cy - ny;
      const d2 = dx * dx + dy * dy;
      if (d2 < radius * radius) {
        const d = Math.sqrt(d2);
        if (d > 1e-4) {
          const push = radius - d;
          cx += (dx / d) * push;
          cy += (dy / d) * push;
        } else {
          // Inside rect center fallback: push along shallowest axis
          const dl = cx - b.x;
          const dr = b.x + b.w - cx;
          const dt = cy - b.y;
          const db = b.y + b.h - cy;
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) cx = b.x - radius;
          else if (m === dr) cx = b.x + b.w + radius;
          else if (m === dt) cy = b.y - radius;
          else cy = b.y + b.h + radius;
        }
      }
    }
  }

  // Clamp inside ship outer deck bounds
  cx = Math.max(150, Math.min(1092, cx));
  cy = Math.max(106, Math.min(720, cy));
  return { x: cx, y: cy };
}

export function getRoomAt(rooms, x, y) {
  for (const r of rooms) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

export function findCoverAdjacent(covers, x, y, maxDist = 42) {
  for (const c of covers) {
    const dx = Math.max(0, Math.abs(x - c.x) - c.w * 0.5);
    const dy = Math.max(0, Math.abs(y - c.y) - c.h * 0.5);
    if (Math.hypot(dx, dy) <= maxDist) return c;
  }
  return null;
}
