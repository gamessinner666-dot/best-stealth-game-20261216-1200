// True 360-degree 2D angular raycast visibility polygons against bulkhead walls & cover islands,
// cast shadow-pocket wedges behind occluders, and lighting-weighted exposure checks.

function normalizeDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function intersectRaySeg(ox, oy, dx, dy, seg) {
  const sx = seg.x2 - seg.x1;
  const sy = seg.y2 - seg.y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-7) return null;
  const qpx = seg.x1 - ox;
  const qpy = seg.y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;
  return (t >= 0 && u >= -1e-4 && u <= 1 + 1e-4) ? t : null;
}

export function castVisionCone(officer, level, roomState) {
  const ox = officer.x + Math.cos(officer.angle) * 14;
  const oy = officer.y + Math.sin(officer.angle) * 14;
  const isDark = roomState === 'DARK';
  const range = officer.state === 'alert'
    ? officer.coneRange * 1.14
    : isDark
      ? officer.coneRange * 0.72
      : officer.coneRange;
  const halfFov = officer.state === 'alert' ? officer.halfFov * 0.92 : officer.halfFov;

  // Filter nearby segments within range for fast 60fps exact raycasting
  const segs = [];
  const rPad = range + 64;
  for (const s of level.wallSegs) {
    if (Math.min(Math.abs(s.x1 - ox), Math.abs(s.x2 - ox)) > rPad
        && !(s.x1 <= ox && s.x2 >= ox) && !(s.x2 <= ox && s.x1 >= ox)) continue;
    if (Math.min(Math.abs(s.y1 - oy), Math.abs(s.y2 - oy)) > rPad
        && !(s.y1 <= oy && s.y2 >= oy) && !(s.y2 <= oy && s.y1 >= oy)) continue;
    segs.push(s);
  }
  for (const s of level.coverSegs) {
    if (Math.hypot((s.x1 + s.x2) * 0.5 - ox, (s.y1 + s.y2) * 0.5 - oy) <= rPad) segs.push(s);
  }

  const relAngles = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) relAngles.push(-halfFov + (2 * halfFov * i) / steps);

  for (const s of segs) {
    for (const [px, py] of [[s.x1, s.y1], [s.x2, s.y2]]) {
      if (Math.hypot(px - ox, py - oy) > range + 22) continue;
      const diff = normalizeDiff(Math.atan2(py - oy, px - ox), officer.angle);
      if (diff >= -halfFov && diff <= halfFov) {
        relAngles.push(Math.max(-halfFov, diff - 0.0009));
        relAngles.push(diff);
        relAngles.push(Math.min(halfFov, diff + 0.0009));
      }
    }
  }
  relAngles.sort((a, b) => a - b);

  const points = [];
  const hitCovers = new Set();
  for (let i = 0; i < relAngles.length; i++) {
    if (i > 0 && Math.abs(relAngles[i] - relAngles[i - 1]) < 1e-5) continue;
    const a = officer.angle + relAngles[i];
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let bestT = range;
    let bestSeg = null;
    for (const s of segs) {
      const t = intersectRaySeg(ox, oy, dx, dy, s);
      if (t !== null && t < bestT) { bestT = t; bestSeg = s; }
    }
    if (bestSeg && bestSeg.kind === 'cover' && bestT < range - 8) hitCovers.add(bestSeg.cover);
    points.push({ x: ox + dx * bestT, y: oy + dy * bestT, t: bestT, hit: bestSeg?.kind ?? 'none' });
  }

  // Project crisp dark shadow-pocket wedges behind every cover island hit by the cone
  const shadowWedges = [];
  for (const cov of hitCovers) {
    const w = buildCoverShadowWedge(ox, oy, range, cov, segs);
    if (w) shadowWedges.push(w);
  }

  return { origin: { x: ox, y: oy }, angle: officer.angle, halfFov, range, points, shadowWedges };
}

function buildCoverShadowWedge(ox, oy, range, cov, segs) {
  const hx = cov.w * 0.5;
  const hy = cov.h * 0.5;
  const corners = [
    { x: cov.x - hx, y: cov.y - hy },
    { x: cov.x + hx, y: cov.y - hy },
    { x: cov.x + hx, y: cov.y + hy },
    { x: cov.x - hx, y: cov.y + hy },
  ];
  const centerAng = Math.atan2(cov.y - oy, cov.x - ox);
  let minC = corners[0];
  let maxC = corners[0];
  let minD = Infinity;
  let maxD = -Infinity;
  for (const c of corners) {
    const diff = normalizeDiff(Math.atan2(c.y - oy, c.x - ox), centerAng);
    if (diff < minD) { minD = diff; minC = c; }
    if (diff > maxD) { maxD = diff; maxC = c; }
  }
  const project = (pt) => {
    const dx = pt.x - ox;
    const dy = pt.y - oy;
    const len = Math.hypot(dx, dy) || 1;
    const rdx = dx / len;
    const rdy = dy / len;
    let bestT = Math.min(range, len + 88);
    for (const s of segs) {
      if (s.kind !== 'wall') continue;
      const t = intersectRaySeg(ox, oy, rdx, rdy, s);
      if (t !== null && t > len && t < bestT) bestT = t;
    }
    return { x: ox + rdx * bestT, y: oy + rdy * bestT };
  };
  return {
    cover: cov,
    poly: [minC, project(minC), project(maxC), maxC],
    litEdge: [minC, maxC],
  };
}

export function evaluatePlayerVisibility(officer, player, level, cone, playerRoomState) {
  const ox = cone.origin.x;
  const oy = cone.origin.y;
  const dx = player.x - ox;
  const dy = player.y - oy;
  const dist = Math.hypot(dx, dy);

  // Dark cabins cut detection range sharply so shadow rooms feel genuinely safe
  const effectiveRange = playerRoomState === 'DARK' ? cone.range * (player.crouched ? 0.38 : 0.54) : cone.range;
  if (dist > effectiveRange) return { seen: false, dist };

  const diff = Math.abs(normalizeDiff(Math.atan2(dy, dx), cone.angle));
  if (diff > cone.halfFov) return { seen: false, dist };

  const rdx = dx / (dist || 1);
  const rdy = dy / (dist || 1);

  // Check walls and cover islands between lantern origin and player center
  for (const s of level.wallSegs) {
    const t = intersectRaySeg(ox, oy, rdx, rdy, s);
    if (t !== null && t < dist - 4) return { seen: false, dist };
  }
  for (const s of level.coverSegs) {
    const t = intersectRaySeg(ox, oy, rdx, rdy, s);
    if (t !== null && t < dist - 4) return { seen: false, dist };
  }

  return { seen: true, dist };
}
