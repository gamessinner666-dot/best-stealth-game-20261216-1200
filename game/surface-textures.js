// Offscreen-baked gouache surface patterns: cold-press cotton paper grain,
// teak deck planking, inlaid Grand Saloon diamond parquet, woven carpet, and riveted polar steel.

function makePrng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSurfaceAtlas(ctx) {
  return {
    paper: ctx.createPattern(bakePaperTile(256, 0xF05EDEC1), 'repeat'),
    teak: ctx.createPattern(bakeTeakTile(96, 48, 0x33A05121), 'repeat'),
    parquet: ctx.createPattern(bakeParquetTile(64, 0x99114C2B), 'repeat'),
    carpet: ctx.createPattern(bakeCarpetTile(64, 0x7A1929B3), 'repeat'),
    steel: ctx.createPattern(bakeSteelTile(64, 0x55221199), 'repeat'),
    hatch: ctx.createPattern(bakeShadowHatch(24), 'repeat'),
  };
}

function bakePaperTile(size, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rng = makePrng(seed);
  const img = g.createImageData(size, size);
  const raw = new Float32Array(size * size);
  for (let i = 0; i < raw.length; i++) raw[i] = (rng() - 0.5) * 24;
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let acc = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = (y + dy + size) & (size - 1);
        for (let dx = -1; dx <= 1; dx++) acc += raw[yy * size + ((x + dx + size) & (size - 1))];
      }
      const n = acc / 9;
      const i = (y * size + x) * 4;
      d[i] = Math.max(0, Math.min(255, 246 + n + 2));
      d[i + 1] = Math.max(0, Math.min(255, 239 + n + 1));
      d[i + 2] = Math.max(0, Math.min(255, 224 + n - 2));
      d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  g.lineWidth = 0.7;
  for (let i = 0; i < 100; i++) {
    const x = rng() * size; const y = rng() * size;
    const len = 4 + rng() * 6; const a = (rng() > 0.5 ? 0 : Math.PI * 0.5) + (rng() - 0.5) * 0.4;
    g.strokeStyle = i % 2 === 0 ? 'rgba(176, 158, 132, 0.10)' : 'rgba(255, 252, 244, 0.12)';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  return c;
}

function bakeTeakTile(w, h, seed) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const rng = makePrng(seed);
  g.fillStyle = '#D4A56A';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 12) {
    g.fillStyle = (y / 12) % 2 === 0 ? 'rgba(164, 110, 56, 0.18)' : 'rgba(255, 232, 186, 0.14)';
    g.fillRect(0, y, w, 12);
    g.fillStyle = 'rgba(72, 42, 18, 0.34)';
    g.fillRect(0, y, w, 1.1);
    const butt = ((y / 12) % 2 === 0) ? 32 : 76;
    g.fillRect(butt, y, 1.1, 12);
  }
  for (let i = 0; i < 14; i++) {
    const y = rng() * h;
    g.strokeStyle = 'rgba(112, 68, 30, 0.16)';
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (rng() - 0.5) * 2); g.stroke();
  }
  return c;
}

function bakeParquetTile(size, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rng = makePrng(seed);
  g.fillStyle = '#DEC08A';
  g.fillRect(0, 0, size, size);
  const half = size * 0.5;
  g.fillStyle = '#CBA46B';
  g.beginPath(); g.moveTo(half, 0); g.lineTo(size, half); g.lineTo(half, size); g.lineTo(0, half); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(104, 68, 34, 0.30)';
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = 'rgba(255, 240, 200, 0.18)';
  for (let i = 0; i < 8; i++) g.fillRect(rng() * size, rng() * size, 6, 1.5);
  return c;
}

function bakeCarpetTile(size, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rng = makePrng(seed);
  g.fillStyle = '#C99C78';
  g.fillRect(0, 0, size, size);
  g.strokeStyle = 'rgba(148, 56, 46, 0.24)';
  g.lineWidth = 1.4;
  g.strokeRect(6, 6, size - 12, size - 12);
  g.fillStyle = 'rgba(240, 202, 124, 0.24)';
  g.beginPath(); g.arc(size * 0.5, size * 0.5, 5, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 20; i++) {
    g.fillStyle = 'rgba(72, 34, 24, 0.08)';
    g.fillRect(rng() * size, rng() * size, 2, 2);
  }
  return c;
}

function bakeSteelTile(size, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rng = makePrng(seed);
  g.fillStyle = '#5C6C78';
  g.fillRect(0, 0, size, size);
  g.strokeStyle = 'rgba(24, 34, 44, 0.45)';
  g.lineWidth = 1.2;
  g.strokeRect(0.5, 0.5, size - 1, size - 1);
  // Subtle diamond-plate cross hatches & corner rivets
  g.strokeStyle = 'rgba(190, 210, 222, 0.16)';
  for (let y = 8; y < size; y += 16) {
    for (let x = 8; x < size; x += 16) {
      g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.stroke();
    }
  }
  for (const [rx, ry] of [[5, 5], [size - 5, 5], [5, size - 5], [size - 5, size - 5]]) {
    g.fillStyle = '#24303A'; g.beginPath(); g.arc(rx + 0.6, ry + 0.6, 1.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#B8CCD8'; g.beginPath(); g.arc(rx - 0.4, ry - 0.4, 1.0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 12; i++) {
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(rng() * size, rng() * size, 8, 1);
  }
  return c;
}

function bakeShadowHatch(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(148, 226, 224, 0.18)';
  g.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 6) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i - size, size); g.stroke();
  }
  return c;
}
