// Acoustic stealth telemetry: ceiling-joist footstep ripples, falling dust motes,
// player sprint rings, surge lamp chimes, and arcing brass coin decoys.

export function createAcousticState() {
  return { floorRings: [], ceilingRipples: [], dustMotes: [], coins: [], soundEvents: [] };
}

export function emitCeilingFootstep(acoustics, guard, level, isHeavy = false) {
  const deckCab = level.cabins.find((c) => c.deck === guard.deck);
  if (!deckCab) return;

  acoustics.floorRings.push({
    x: guard.x, y: deckCab.floorY - 3, r: 6, maxR: isHeavy ? 42 : 30,
    life: 0.65, maxLife: 0.65, kind: 'guard',
    color: guard.state === 'alert' ? '#FF6A4A' : guard.state === 'suspicious' ? '#FFB24A' : '#F7E9C6',
  });

  const lowerCab = level.cabins.find((c) => c.deck === guard.deck + 1);
  if (lowerCab) {
    acoustics.ceilingRipples.push({
      x: guard.x, y: lowerCab.ceilY + 1, deck: lowerCab.deck,
      age: 0, maxAge: isHeavy ? 0.92 : 0.72, maxR: isHeavy ? 48 : 36,
      urgent: guard.state === 'alert' || guard.state === 'suspicious',
    });

    const moteCount = isHeavy ? 7 : 5;
    for (let i = 0; i < moteCount; i++) {
      const spread = (i / (moteCount - 1) - 0.5) * 28;
      acoustics.dustMotes.push({
        x: guard.x + spread, y: lowerCab.ceilY + 2, vx: spread * 0.16,
        vy: 14 + (i % 3) * 8, r: 1.1 + (i % 2) * 0.7,
        life: 0.78 + (i % 3) * 0.14, maxLife: 0.92,
      });
    }
  }
}

export function emitPlayerStep(acoustics, player, level, running) {
  const deckCab = level.cabins.find((c) => c.deck === player.deck);
  if (!deckCab) return;
  acoustics.floorRings.push({
    x: player.x, y: deckCab.floorY - 3, r: 5, maxR: running ? 112 : 24,
    life: running ? 0.62 : 0.32, maxLife: running ? 0.62 : 0.32,
    color: running ? '#AEEBE8' : 'rgba(174, 235, 232, 0.55)',
    kind: running ? 'sprint' : 'creep',
  });
  if (running) {
    acoustics.soundEvents.push({ x: player.x, deck: player.deck, radius: 138, kind: 'sprint', ttl: 0.25 });
  }
}

export function emitSurgeChime(acoustics, surgeCabin, circuit) {
  if (!surgeCabin) return;
  const lx = Math.round((surgeCabin.x0 + surgeCabin.x1) * 0.5);
  acoustics.floorRings.push({
    x: lx, y: surgeCabin.ceilY + 18, r: 8, maxR: 72,
    life: 0.9, maxLife: 0.9, color: circuit?.palette?.core ?? '#FFF0B2', kind: 'surge',
  });
  acoustics.soundEvents.push({
    x: lx, deck: surgeCabin.deck, radius: 260, kind: 'surge', circuitId: circuit?.id, ttl: 0.55,
  });
}

export function emitCoinDecoy(acoustics, player, targetX, level) {
  const deckCab = level.cabins.find((c) => c.deck === player.deck);
  if (!deckCab) return null;
  const deckCabs = level.cabins.filter((c) => c.deck === player.deck);
  const minX = Math.min(...deckCabs.map((c) => c.x0)) + 20;
  const maxX = Math.max(...deckCabs.map((c) => c.x1)) - 20;
  const clamped = Math.max(minX, Math.min(maxX, targetX));

  const coin = {
    deck: player.deck, startX: player.x + player.dir * 8, startY: deckCab.floorY - 34,
    x: player.x + player.dir * 8, y: deckCab.floorY - 34, targetX: clamped,
    floorY: deckCab.floorY - 3, t: 0,
    duration: Math.max(0.28, Math.min(0.56, Math.abs(clamped - player.x) / 360)),
    landed: false, glintLife: 2.2,
  };
  acoustics.coins.push(coin);
  return coin;
}

export function emitWhistleAlert(acoustics, guard, level) {
  const deckCab = level.cabins.find((c) => c.deck === guard.deck);
  if (!deckCab) return;
  acoustics.floorRings.push({
    x: guard.x, y: deckCab.floorY - 46, r: 10, maxR: 135,
    life: 0.85, maxLife: 0.85, color: '#FF5424', kind: 'alert',
  });
  acoustics.soundEvents.push({ x: guard.x, deck: guard.deck, radius: 250, kind: 'whistle', ttl: 0.4 });
}

export function updateAcoustics(acoustics, dt, hooks = {}) {
  for (let i = acoustics.floorRings.length - 1; i >= 0; i--) {
    const r = acoustics.floorRings[i];
    r.life -= dt;
    const prog = 1 - Math.max(0, r.life / r.maxLife);
    r.r = 5 + (r.maxR - 5) * (1 - Math.pow(1 - prog, 2));
    if (r.life <= 0) acoustics.floorRings.splice(i, 1);
  }
  for (let i = acoustics.ceilingRipples.length - 1; i >= 0; i--) {
    acoustics.ceilingRipples[i].age += dt;
    if (acoustics.ceilingRipples[i].age >= acoustics.ceilingRipples[i].maxAge) acoustics.ceilingRipples.splice(i, 1);
  }
  for (let i = acoustics.dustMotes.length - 1; i >= 0; i--) {
    const m = acoustics.dustMotes[i];
    m.life -= dt;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (m.life <= 0) acoustics.dustMotes.splice(i, 1);
  }
  for (let i = acoustics.coins.length - 1; i >= 0; i--) {
    const coin = acoustics.coins[i];
    if (!coin.landed) {
      coin.t += dt / coin.duration;
      if (coin.t >= 1) {
        coin.t = 1; coin.landed = true; coin.x = coin.targetX; coin.y = coin.floorY;
        acoustics.floorRings.push({
          x: coin.x, y: coin.y, r: 6, maxR: 88, life: 0.85, maxLife: 0.85, color: '#FFE07A', kind: 'coin',
        });
        acoustics.soundEvents.push({ x: coin.x, deck: coin.deck, radius: 235, kind: 'coin', ttl: 0.5 });
        hooks.onCoinLand?.(coin);
      } else {
        const u = coin.t;
        coin.x = coin.startX + (coin.targetX - coin.startX) * u;
        const arcH = Math.min(62, 24 + Math.abs(coin.targetX - coin.startX) * 0.18);
        coin.y = coin.startY + (coin.floorY - coin.startY) * u - Math.sin(u * Math.PI) * arcH;
      }
    } else {
      coin.glintLife -= dt;
      if (coin.glintLife <= 0) acoustics.coins.splice(i, 1);
    }
  }
  for (let i = acoustics.soundEvents.length - 1; i >= 0; i--) {
    acoustics.soundEvents[i].ttl -= dt;
    if (acoustics.soundEvents[i].ttl <= 0) acoustics.soundEvents.splice(i, 1);
  }
}
