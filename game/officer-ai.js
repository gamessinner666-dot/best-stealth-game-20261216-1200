// 2D multi-room officer patrol AI, 3-stage suspicion meter, LAST SEEN ghost memory,
// surge/coin lure investigation, and forgiving chase recovery.

import { getRoomAt, resolveCircleObstacles } from './deck-geometry.js';
import { castVisionCone, evaluatePlayerVisibility } from './raycast-vision.js';
import { emitOfficerFootstep, emitWhistleAlarm } from './acoustics.js';

export const OFFICER_ROLES = {
  steward: { speed: 74, hurry: 1.32, chase: 1.56, range: 196, fov: 0.56, heavy: false, coat: '#1E334A', trim: '#F2C14E' },
  quartermaster: { speed: 68, hurry: 1.30, chase: 1.54, range: 222, fov: 0.60, heavy: false, coat: '#243B54', trim: '#F5C44C' },
  bosun: { speed: 60, hurry: 1.26, chase: 1.48, range: 214, fov: 0.64, heavy: true, coat: '#B8322A', trim: '#F5C44C' },
  purser: { speed: 72, hurry: 1.32, chase: 1.56, range: 210, fov: 0.56, heavy: false, coat: '#EFE7D4', trim: '#1B2632' },
};

function lerpAngle(cur, target, t) {
  let d = target - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return cur + d * Math.min(1, t);
}

export function createOfficerRoster(level) {
  return level.patrols.map((p, idx) => {
    const spec = OFFICER_ROLES[p.role] ?? OFFICER_ROLES.steward;
    const start = p.pts[p.startIdx % p.pts.length];
    const next = p.pts[(p.startIdx + 1) % p.pts.length];
    return {
      id: `o${idx}`, role: p.role, spec,
      x: start.x, y: start.y,
      angle: Math.atan2(next.y - start.y, next.x - start.x),
      pts: p.pts, wpIdx: (p.startIdx + 1) % p.pts.length,
      pauseDur: p.pause, pauseTimer: 0,
      coneRange: spec.range, halfFov: spec.fov,
      state: 'patrol', suspicion: 0, coyote: 0,
      investigatePos: null, investigateTimer: 0, sweepBase: 0,
      callout: '', calloutTimer: 0,
      stepTimer: 0.2 + idx * 0.12, walkPhase: idx * 1.2,
      cone: null, lastSeen: null, hadNearMiss: false,
    };
  });
}

export function updateOfficerRoster(officers, player, level, acoustics, dt, hooks = {}) {
  let maxSuspicion = 0;
  let anyAlert = false;
  let caught = false;

  // Deduplicated acoustic lure dispatch
  for (const ev of acoustics.soundEvents) {
    if (!ev.heardBy) ev.heardBy = new Set();
    for (const o of officers) {
      if (ev.heardBy.has(o.id)) continue;
      if (o.state === 'alert' && ev.kind !== 'whistle') continue;
      const dist = Math.hypot(o.x - ev.x, o.y - ev.y);
      if (dist > ev.radius) continue;
      ev.heardBy.add(o.id);
      lureOfficer(o, ev.x, ev.y, ev.kind, hooks);
    }
  }

  const pRoom = getRoomAt(level.rooms, player.x, player.y);
  const pState = pRoom?.state ?? 'LIT';

  for (const o of officers) {
    const oRoom = getRoomAt(level.rooms, o.x, o.y);
    o.cone = castVisionCone(o, level, oRoom?.state ?? 'LIT');

    const vis = evaluatePlayerVisibility(o, player, level, o.cone, pState);
    if (vis.seen) {
      const lightMult = pState === 'SURGE' ? 1.42 : pState === 'LIT' ? 1.0 : 0.42;
      const distMult = 1.55 - 0.92 * Math.min(1, vis.dist / o.cone.range);
      const stanceMult = player.crouched ? 0.68 : 1.0;
      const prev = o.suspicion;
      o.suspicion = Math.min(1, o.suspicion + 1.18 * lightMult * distMult * stanceMult * dt);
      o.coyote = 0.25;
      o.investigatePos = { x: player.x, y: player.y };
      o.lastSeen = { x: player.x, y: player.y, angle: player.angle, alpha: 0.94, timer: 4.0 };
      o.angle = lerpAngle(o.angle, Math.atan2(player.y - o.y, player.x - o.x), dt * 9);

      if (prev < 0.35 && o.suspicion >= 0.35) {
        o.callout = "Who's there?!"; o.calloutTimer = 1.6; o.hadNearMiss = true;
        hooks.onNearMiss?.(o);
      }
      if (o.suspicion >= 1) {
        if (o.state !== 'alert') {
          o.state = 'alert'; o.callout = 'Stowaway!'; o.calloutTimer = 2.0; o.investigateTimer = 4.4;
          emitWhistleAlarm(acoustics, o);
          hooks.onAlarmRaised?.(o);
        }
      } else if (o.suspicion >= 0.14 && o.state !== 'alert') {
        o.state = 'suspicious';
      }
      if (o.state === 'alert' && Math.hypot(o.x - player.x, o.y - player.y) < 26) caught = true;
    } else if (o.coyote > 0) {
      o.coyote -= dt;
    } else {
      if (o.state === 'suspicious' && o.suspicion >= 0.36 && o.investigatePos) {
        o.state = 'investigate'; o.investigateTimer = 2.8; o.sweepBase = o.angle;
      }
      o.suspicion = Math.max(0, o.suspicion - (o.state === 'alert' ? 0.15 : 0.34) * dt);
      if (o.suspicion <= 0.02 && (o.state === 'suspicious' || o.state === 'alert')) {
        if (o.hadNearMiss) { hooks.onNearMissRecovered?.(o); o.hadNearMiss = false; }
        o.state = o.investigateTimer > 0 ? 'investigate' : 'patrol';
      }
    }

    if (o.calloutTimer > 0) {
      o.calloutTimer = Math.max(0, o.calloutTimer - dt);
      if (o.calloutTimer === 0) o.callout = '';
    }

    stepOfficerMovement(o, level, acoustics, dt, hooks);

    if (o.lastSeen) {
      if (o.state === 'patrol') o.lastSeen.alpha -= dt * 0.9;
      else o.lastSeen.timer = Math.max(0, o.lastSeen.timer - dt);
      if (o.lastSeen.alpha <= 0) o.lastSeen = null;
    }

    const postRoom = getRoomAt(level.rooms, o.x, o.y);
    o.cone = castVisionCone(o, level, postRoom?.state ?? 'LIT');
    if (o.suspicion > maxSuspicion) maxSuspicion = o.suspicion;
    if (o.state === 'alert') anyAlert = true;
  }

  return { maxSuspicion, anyAlert, caught };
}

export function lureOfficer(o, tx, ty, kind, hooks = {}) {
  o.investigatePos = { x: tx, y: ty };
  o.investigateTimer = kind === 'surge' ? 3.8 : 3.0;
  o.sweepBase = Math.atan2(ty - o.y, tx - o.x);
  if (o.state === 'patrol') o.state = 'investigate';
  o.callout = kind === 'surge' ? 'Lamp surge!' : kind === 'coin' ? 'What clinked?' : 'Footsteps!';
  o.calloutTimer = 1.6;
  hooks.onLured?.(o, kind);
}

function findDoorSteeringTarget(o, target, level) {
  const curRoom = getRoomAt(level.rooms, o.x, o.y);
  const dstRoom = getRoomAt(level.rooms, target.x, target.y);
  if (!curRoom || !dstRoom || curRoom.id === dstRoom.id) return target;
  // Pick the doorway on curRoom's perimeter that minimizes total distance to target
  let best = null;
  let bestScore = Infinity;
  for (const d of level.doors) {
    const onCur = (d.o === 'v' && (Math.abs(d.x - curRoom.x) < 6 || Math.abs(d.x - (curRoom.x + curRoom.w)) < 6) && d.y > curRoom.y && d.y < curRoom.y + curRoom.h)
      || (d.o === 'h' && (Math.abs(d.y - curRoom.y) < 6 || Math.abs(d.y - (curRoom.y + curRoom.h)) < 6) && d.x > curRoom.x && d.x < curRoom.x + curRoom.w);
    if (!onCur) continue;
    const score = Math.hypot(d.x - o.x, d.y - o.y) + Math.hypot(target.x - d.x, target.y - d.y);
    if (score < bestScore) { bestScore = score; best = d; }
  }
  if (!best) return target;
  // Step cleanly through doorway center toward destination side
  const nudge = 22;
  if (Math.hypot(best.x - o.x, best.y - o.y) < 18) {
    return best.o === 'v'
      ? { x: best.x + Math.sign(target.x - best.x) * nudge, y: best.y }
      : { x: best.x, y: best.y + Math.sign(target.y - best.y) * nudge };
  }
  return { x: best.x, y: best.y };
}

function stepOfficerMovement(o, level, acoustics, dt, hooks) {
  let target = null;
  let speed = o.spec.speed;

  if (o.state === 'alert' || o.state === 'investigate') {
    speed *= o.state === 'alert' ? o.spec.chase : o.spec.hurry;
    target = o.investigatePos;
    const arrived = !target || Math.hypot(target.x - o.x, target.y - o.y) < 20;
    if (arrived) {
      target = null;
      o.investigateTimer -= dt;
      o.angle = lerpAngle(o.angle, o.sweepBase + Math.sin(o.investigateTimer * 2.6) * 0.95, dt * 4);
    }
    if (o.investigateTimer <= 0) {
      o.state = 'patrol'; o.suspicion = 0; o.investigatePos = null; o.lastSeen = null;
      // Resume at the nearest patrol waypoint for clean return routing
      let nearIdx = 0; let nearD = Infinity;
      o.pts.forEach((pt, idx) => { const d = Math.hypot(pt.x - o.x, pt.y - o.y); if (d < nearD) { nearD = d; nearIdx = idx; } });
      o.wpIdx = nearIdx;
      target = null;
      if (o.hadNearMiss) { hooks.onNearMissRecovered?.(o); o.hadNearMiss = false; }
    }
  } else if (o.state === 'suspicious') {
    if (o.suspicion > 0.55 && o.investigatePos) { target = o.investigatePos; speed *= 0.85; }
  } else {
    if (o.pauseTimer > 0) {
      o.pauseTimer -= dt;
      o.angle += Math.sin(o.pauseTimer * 3.1) * 0.45 * dt;
    } else {
      target = o.pts[o.wpIdx];
      if (Math.hypot(target.x - o.x, target.y - o.y) < 14) {
        o.wpIdx = (o.wpIdx + 1) % o.pts.length;
        o.pauseTimer = o.pauseDur;
        target = null;
      }
    }
  }

  if (target) {
    const navTarget = findDoorSteeringTarget(o, target, level);
    const dx = navTarget.x - o.x;
    const dy = navTarget.y - o.y;
    const dist = Math.hypot(dx, dy) || 1;
    const desired = Math.atan2(dy, dx);
    o.angle = lerpAngle(o.angle, desired, dt * 6.5);
    const step = Math.min(dist, speed * dt);
    let res = resolveCircleObstacles(o.x + (dx / dist) * step, o.y + (dy / dist) * step, 14, level);
    let moved = Math.hypot(res.x - o.x, res.y - o.y);
    // Tangential obstacle sidestep if nose-blocked by a cover corner
    if (moved < step * 0.35) {
      for (const s of [1, -1]) {
        const alt = resolveCircleObstacles(o.x + (-dy / dist) * step * s, o.y + (dx / dist) * step * s, 14, level);
        const altMoved = Math.hypot(alt.x - o.x, alt.y - o.y);
        if (altMoved > moved) { res = alt; moved = altMoved; }
      }
    }
    o.x = res.x; o.y = res.y;

    if (o.state === 'investigate' || o.state === 'alert') {
      o.investigateTimer -= dt * (moved < step * 0.25 ? 2.0 : 0.35);
    }
    if (moved >= step * 0.25) {
      o.walkPhase += dt * 7.5 * (speed / o.spec.speed);
      o.stepTimer -= dt * (speed / o.spec.speed);
      if (o.stepTimer <= 0) {
        o.stepTimer = o.spec.heavy ? 0.48 : 0.43;
        emitOfficerFootstep(acoustics, o, o.spec.heavy);
        hooks.onFootstep?.(o);
      }
    }
  }
}
