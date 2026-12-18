// 360-degree through-wall footstep ripples, sprint rings, arcing brass coin decoys,
// and chandelier surge chime emitters.

export function createAcousticState() {
  return { ripples: [], coins: [], soundEvents: [] };
}

export function emitOfficerFootstep(acoustics, officer, heavy = false) {
  acoustics.ripples.push({
    x: officer.x, y: officer.y, r: 8, maxR: heavy ? 68 : 50,
    life: 0.72, maxLife: 0.72, kind: 'footstep',
    color: officer.state === 'alert' ? '#FF5C4D' : officer.state === 'suspicious' ? '#FFB026' : '#D8F5F0',
  });
}

export function emitPlayerFootstep(acoustics, player, sprinting) {
  acoustics.ripples.push({
    x: player.x, y: player.y, r: 6, maxR: sprinting ? 128 : 26,
    life: sprinting ? 0.65 : 0.30, maxLife: sprinting ? 0.65 : 0.30,
    kind: sprinting ? 'sprint' : 'creep',
    color: sprinting ? '#AEEBE8' : 'rgba(174, 235, 232, 0.45)',
  });
  if (sprinting) {
    acoustics.soundEvents.push({ x: player.x, y: player.y, radius: 164, kind: 'sprint', ttl: 0.25 });
  }
}

export function emitSurgeChime(acoustics, circuit) {
  acoustics.ripples.push({
    x: circuit.sx, y: circuit.sy, r: 10, maxR: 92,
    life: 0.95, maxLife: 0.95, kind: 'surge', color: circuit.style.core,
  });
  acoustics.soundEvents.push({
    x: circuit.sx, y: circuit.sy, radius: 290, kind: 'surge', ttl: 0.55,
  });
}

export function emitCoinToss(acoustics, player, targetX, targetY) {
  const tx = Math.max(170, Math.min(1070, targetX));
  const ty = Math.max(138, Math.min(686, targetY));
  const dist = Math.hypot(tx - player.x, ty - player.y);
  const coin = {
    startX: player.x, startY: player.y, x: player.x, y: player.y,
    targetX: tx, targetY: ty, z: 0, t: 0,
    duration: Math.max(0.24, Math.min(0.54, dist / 420)),
    landed: false, glintLife: 2.4,
  };
  acoustics.coins.push(coin);
  return coin;
}

export function emitWhistleAlarm(acoustics, officer) {
  acoustics.ripples.push({
    x: officer.x, y: officer.y, r: 10, maxR: 155,
    life: 0.85, maxLife: 0.85, kind: 'alert', color: '#FF4D4D',
  });
  acoustics.soundEvents.push({ x: officer.x, y: officer.y, radius: 270, kind: 'whistle', ttl: 0.4 });
}

export function updateAcoustics(acoustics, dt, hooks = {}) {
  for (let i = acoustics.ripples.length - 1; i >= 0; i--) {
    const r = acoustics.ripples[i];
    r.life -= dt;
    const p = 1 - Math.max(0, r.life / r.maxLife);
    r.r = 6 + (r.maxR - 6) * (1 - Math.pow(1 - p, 2));
    if (r.life <= 0) acoustics.ripples.splice(i, 1);
  }

  for (let i = acoustics.coins.length - 1; i >= 0; i--) {
    const c = acoustics.coins[i];
    if (!c.landed) {
      c.t += dt / c.duration;
      if (c.t >= 1) {
        c.t = 1; c.landed = true; c.x = c.targetX; c.y = c.targetY; c.z = 0;
        acoustics.ripples.push({
          x: c.x, y: c.y, r: 8, maxR: 102, life: 0.90, maxLife: 0.90, kind: 'coin', color: '#FFD166',
        });
        acoustics.soundEvents.push({ x: c.x, y: c.y, radius: 255, kind: 'coin', ttl: 0.5 });
        hooks.onCoinLand?.(c);
      } else {
        c.x = c.startX + (c.targetX - c.startX) * c.t;
        c.y = c.startY + (c.targetY - c.startY) * c.t;
        c.z = Math.sin(c.t * Math.PI) * 34;
      }
    } else {
      c.glintLife -= dt;
      if (c.glintLife <= 0) acoustics.coins.splice(i, 1);
    }
  }

  for (let i = acoustics.soundEvents.length - 1; i >= 0; i--) {
    acoustics.soundEvents[i].ttl -= dt;
    if (acoustics.soundEvents[i].ttl <= 0) acoustics.soundEvents.splice(i, 1);
  }
}
