// Exact 2D side-view raycast vision cones, cover occlusion, and safe shadow-wedge projection.

export function collectDeckOccluders(level, deck) {
  const segs = [];
  const deckCabins = level.cabins.filter((c) => c.deck === deck);
  if (deckCabins.length === 0) return segs;

  const ceilY = deckCabins[0].ceilY;
  const floorY = deckCabins[0].floorY;
  const minX = Math.min(...deckCabins.map((c) => c.x0));
  const maxX = Math.max(...deckCabins.map((c) => c.x1));

  // Hull outer walls & deck floor/ceiling
  segs.push({ x1: minX, y1: ceilY, x2: minX, y2: floorY, kind: 'wall' });
  segs.push({ x1: maxX, y1: ceilY, x2: maxX, y2: floorY, kind: 'wall' });
  segs.push({ x1: minX, y1: ceilY, x2: maxX, y2: ceilY, kind: 'ceiling' });
  segs.push({ x1: minX, y1: floorY, x2: maxX, y2: floorY, kind: 'floor' });

  // Interior bulkhead walls (solid wall above doorway arch, plus closed doors)
  for (const door of level.doors) {
    if (door.deck !== deck) continue;
    const archTop = floorY - 76;
    segs.push({ x1: door.x, y1: ceilY, x2: door.x, y2: archTop, kind: 'wall' });
    if (!door.open) {
      segs.push({ x1: door.x, y1: archTop, x2: door.x, y2: floorY, kind: 'door', doorId: door.id });
    }
  }

  // Waist-high and tall cover props (steamer trunks, wardrobes, boilers, crates)
  for (const cov of level.covers) {
    if (cov.deck !== deck || !cov.blocksCone) continue;
    const topY = floorY - cov.h;
    const xL = cov.x - cov.w * 0.5;
    const xR = cov.x + cov.w * 0.5;
    segs.push({ x1: xL, y1: topY, x2: xL, y2: floorY, kind: 'cover', coverId: cov.id, cover: cov });
    segs.push({ x1: xR, y1: topY, x2: xR, y2: floorY, kind: 'cover', coverId: cov.id, cover: cov });
    segs.push({ x1: xL, y1: topY, x2: xR, y2: topY, kind: 'cover', coverId: cov.id, cover: cov });
  }

  return segs;
}

function intersectRaySegment(ox, oy, dx, dy, seg) {
  const sx = seg.x2 - seg.x1;
  const sy = seg.y2 - seg.y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-7) return null;

  const qpx = seg.x1 - ox;
  const qpy = seg.y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t >= 0 && u >= -1e-4 && u <= 1 + 1e-4) {
    return t;
  }
  return null;
}

function normalizeAngleDiff(angle, center) {
  let d = angle - center;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function castVisionPolygon(guard, level, roomState) {
  const ox = guard.x + guard.dir * 10;
  const oy = guard.floorY - 40;
  const baseAngle = guard.dir >= 0 ? (0.06 + guard.pitchOffset) : (Math.PI - 0.06 - guard.pitchOffset);

  const isDark = roomState === 'DARK';
  const range = guard.state === 'alert'
    ? guard.coneRange * 1.15
    : isDark
      ? guard.coneRange * 0.72
      : guard.coneRange;
  const halfFov = guard.state === 'alert'
    ? guard.halfFov * 0.92
    : isDark
      ? guard.halfFov * 1.08
      : guard.halfFov;

  const segs = collectDeckOccluders(level, guard.deck);
  const relAngles = [];
  const baseSteps = 14;
  for (let i = 0; i <= baseSteps; i++) {
    relAngles.push(-halfFov + (2 * halfFov * i) / baseSteps);
  }

  // Add critical angles toward every occluder endpoint inside range and FOV.
  for (const seg of segs) {
    const pts = [[seg.x1, seg.y1], [seg.x2, seg.y2]];
    for (const [px, py] of pts) {
      const dist = Math.hypot(px - ox, py - oy);
      if (dist > range + 24) continue;
      const diff = normalizeAngleDiff(Math.atan2(py - oy, px - ox), baseAngle);
      if (diff >= -halfFov && diff <= halfFov) {
        relAngles.push(Math.max(-halfFov, diff - 0.0012));
        relAngles.push(diff);
        relAngles.push(Math.min(halfFov, diff + 0.0012));
      }
    }
  }

  relAngles.sort((a, b) => a - b);

  const points = [];
  const hitCovers = new Set();

  for (let i = 0; i < relAngles.length; i++) {
    if (i > 0 && Math.abs(relAngles[i] - relAngles[i - 1]) < 1e-5) continue;
    const angle = baseAngle + relAngles[i];
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    let bestT = range;
    let bestSeg = null;
    for (const seg of segs) {
      const t = intersectRaySegment(ox, oy, dx, dy, seg);
      if (t !== null && t < bestT) {
        bestT = t;
        bestSeg = seg;
      }
    }
    if (bestSeg && bestSeg.kind === 'cover' && bestT < range - 6) {
      hitCovers.add(bestSeg.cover);
    }
    points.push({
      x: ox + dx * bestT,
      y: oy + dy * bestT,
      t: bestT,
      hitKind: bestSeg ? bestSeg.kind : 'none',
    });
  }

  // Compute cast safe shadow wedges behind every occluding cover prop.
  const shadowWedges = [];
  for (const cov of hitCovers) {
    const wedge = buildCoverShadowWedge(ox, oy, guard.dir, range, cov, level, guard.deck);
    if (wedge) shadowWedges.push(wedge);
  }

  return {
    origin: { x: ox, y: oy },
    baseAngle,
    halfFov,
    range,
    points,
    shadowWedges,
  };
}

function buildCoverShadowWedge(ox, oy, dir, range, cov, level, deck) {
  const floorY = level.cabins.find((c) => c.deck === deck)?.floorY ?? (oy + 40);
  const topY = floorY - cov.h;
  const frontX = dir >= 0 ? (cov.x - cov.w * 0.5) : (cov.x + cov.w * 0.5);
  const backX = dir >= 0 ? (cov.x + cov.w * 0.5) : (cov.x - cov.w * 0.5);

  // Only cast a shadow wedge if the cover is actually in front of the guard.
  if (dir >= 0 && frontX < ox + 8) return null;
  if (dir < 0 && frontX > ox - 8) return null;

  const dx = frontX - ox;
  const dy = topY - oy;
  const dist = Math.hypot(dx, dy);
  if (dist >= range - 10) return null;

  // Project top-corner ray forward to either max range or next deck bulkhead.
  const reachX = ox + (dx / dist) * range;
  const reachY = Math.min(floorY, Math.max(topY - 6, oy + (dy / dist) * range));

  // Clamp at deck bounds or nearest closed bulkhead beyond the cover.
  const deckCabins = level.cabins.filter((c) => c.deck === deck);
  let clampX = dir >= 0
    ? Math.min(reachX, Math.max(...deckCabins.map((c) => c.x1)))
    : Math.max(reachX, Math.min(...deckCabins.map((c) => c.x0)));

  for (const door of level.doors) {
    if (door.deck !== deck || door.open) continue;
    if (dir >= 0 && door.x > backX && door.x < clampX) clampX = door.x;
    if (dir < 0 && door.x < backX && door.x > clampX) clampX = door.x;
  }

  if (Math.abs(clampX - backX) < 10) return null;
  const tClamp = Math.abs(dx) > 1e-4 ? (clampX - ox) / dx : 1;
  const farTopY = Math.min(floorY - 4, Math.max(topY - 12, oy + dy * tClamp));

  return {
    cover: cov,
    frontEdge: { x: frontX, y1: topY, y2: floorY },
    poly: [
      { x: backX, y: topY },
      { x: clampX, y: Math.min(farTopY, reachY) },
      { x: clampX, y: floorY },
      { x: backX, y: floorY },
    ],
  };
}

export function evaluateLineOfSight(guard, player, level, cone) {
  if (guard.deck !== player.deck) return { seen: false, visibility: 0, dist: Infinity };
  if (player.climbingBoatDeck) return { seen: false, visibility: 0, dist: Infinity };

  const ox = cone.origin.x;
  const oy = cone.origin.y;
  const segs = collectDeckOccluders(level, guard.deck);

  // Sample 3 vertical points standing, or 1 low point when crouched/in cover.
  const sampleYs = player.crouched
    ? [player.floorY - 17]
    : [player.floorY - 46, player.floorY - 30, player.floorY - 14];

  let hits = 0;
  let minDist = Infinity;

  for (const py of sampleYs) {
    const dx = player.x - ox;
    const dy = py - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > cone.range) continue;

    const angle = Math.atan2(dy, dx);
    const diff = Math.abs(normalizeAngleDiff(angle, cone.baseAngle));
    if (diff > cone.halfFov) continue;

    // Check ray occlusion against walls, closed doors, and cover props.
    const rdx = dx / dist;
    const rdy = dy / dist;
    let blocked = false;
    for (const seg of segs) {
      if (seg.kind === 'floor' || seg.kind === 'ceiling') continue;
      // If player is tucked inside a cover prop's horizontal shadow pocket, cover shields them.
      const t = intersectRaySegment(ox, oy, rdx, rdy, seg);
      if (t !== null && t < dist - 4) {
        blocked = true;
        break;
      }
    }
    if (!blocked) {
      hits += 1;
      if (dist < minDist) minDist = dist;
    }
  }

  // Extra cover tuck protection: if hidden inside a cover pocket and crouched, guard must be very close (< 34px) to peer around.
  if (player.inCoverId && player.crouched && minDist > 34) {
    return { seen: false, visibility: 0, dist: minDist };
  }

  return {
    seen: hits > 0,
    visibility: hits / sampleYs.length,
    dist: minDist,
  };
}
