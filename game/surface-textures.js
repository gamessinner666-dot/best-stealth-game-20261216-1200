// Level-3 physical medium generator: offscreen-baked cotton rag paper grain,
// gouache brush-wash tiles, mahogany wainscoting, riveted iron plates,
// and deterministic sepia ligne-claire dip-pen ink lines (zero flat fillRect sterility).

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
  const paperCanvas = bakeCottonPaperTile(256, 0xF05EDEC1);
  const gouacheCanvas = bakeGouacheWashTile(192, 0x7A1929B3);
  const woodCanvas = bakeMahoganyTile(128, 64, 0x33A05121);
  const ironCanvas = bakeRivetedIronTile(128, 64, 0x99114C2B);
  const hatchCanvas = bakeBlueprintHatchTile(32);

  return {
    paperPattern: ctx.createPattern(paperCanvas, 'repeat'),
    gouachePattern: ctx.createPattern(gouacheCanvas, 'repeat'),
    woodPattern: ctx.createPattern(woodCanvas, 'repeat'),
    ironPattern: ctx.createPattern(ironCanvas, 'repeat'),
    hatchPattern: ctx.createPattern(hatchCanvas, 'repeat'),
  };
}

function bakeCottonPaperTile(size, seed) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const rng = makePrng(seed);

  const img = g.createImageData(size, size);
  const raw = new Float32Array(size * size);
  for (let i = 0; i < raw.length; i++) {
    raw[i] = (rng() - 0.5) * 24;
  }

  // Single 3x3 wraparound blur produces tactile cold-press cotton tooth
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let acc = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = (y + dy + size) & (size - 1);
        for (let dx = -1; dx <= 1; dx++) {
          const xx = (x + dx + size) & (size - 1);
          acc += raw[yy * size + xx];
        }
      }
      const n = acc / 9;
      const idx = (y * size + x) * 4;
      d[idx] = Math.max(0, Math.min(255, 245 + n + 2));
      d[idx + 1] = Math.max(0, Math.min(255, 238 + n + 1));
      d[idx + 2] = Math.max(0, Math.min(255, 224 + n - 2));
      d[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  // Wrapped rag micro-fibers
  g.lineWidth = 0.7;
  for (let i = 0; i < 130; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 4 + rng() * 6;
    const horiz = rng() > 0.5;
    const ang = (horiz ? 0 : Math.PI * 0.5) + (rng() - 0.5) * 0.45;
    g.strokeStyle = i % 2 === 0 ? 'rgba(176, 158, 132, 0.10)' : 'rgba(255, 252, 244, 0.13)';
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.lineTo(x + ox + Math.cos(ang) * len, y + oy + Math.sin(ang) * len);
        g.stroke();
      }
    }
  }
  return c;
}

function bakeGouacheWashTile(size, seed) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const rng = makePrng(seed);

  g.fillStyle = '#EAE3D7';
  g.fillRect(0, 0, size, size);

  for (let i = 0; i < 140; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rx = 12 + rng() * 24;
    const ry = 5 + rng() * 9;
    const rot = (rng() - 0.5) * 0.42;
    g.fillStyle = i % 2 === 0 ? 'rgba(250, 246, 236, 0.09)' : 'rgba(196, 184, 166, 0.09)';
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        g.save();
        g.translate(x + ox, y + oy);
        g.rotate(rot);
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
  }

  g.lineWidth = 1;
  g.setLineDash([6, 4]);
  for (let i = 0; i < 32; i++) {
    const y = rng() * size;
    g.strokeStyle = i % 2 === 0 ? 'rgba(255, 250, 240, 0.08)' : 'rgba(170, 156, 138, 0.08)';
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(size, y + (rng() - 0.5) * 8);
    g.stroke();
  }
  return c;
}

function bakeMahoganyTile(w, h, seed) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const rng = makePrng(seed);

  g.fillStyle = '#7C472B';
  g.fillRect(0, 0, w, h);

  for (let i = 0; i < 18; i++) {
    const y = (i / 18) * h;
    g.strokeStyle = i % 2 === 0 ? 'rgba(66, 30, 15, 0.34)' : 'rgba(154, 96, 58, 0.24)';
    g.lineWidth = 1 + rng() * 1.1;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(w * 0.33, y + (rng() - 0.5) * 4, w * 0.66, y + (rng() - 0.5) * 4, w, y);
    g.stroke();
  }

  for (let x = 0; x < w; x += 16) {
    g.fillStyle = 'rgba(42, 18, 10, 0.42)';
    g.fillRect(x, 0, 1, h);
    g.fillStyle = 'rgba(176, 118, 76, 0.28)';
    g.fillRect(x + 1, 0, 1, h);
  }
  return c;
}

function bakeRivetedIronTile(w, h, seed) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const rng = makePrng(seed);

  g.fillStyle = '#4B5964';
  g.fillRect(0, 0, w, h);

  for (let i = 0; i < 24; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.06)' : 'rgba(18, 26, 34, 0.08)';
    g.fillRect(0, rng() * h, w, 1.5);
  }

  g.strokeStyle = 'rgba(22, 30, 38, 0.55)';
  g.lineWidth = 1.2;
  g.strokeRect(0.5, 0.5, w - 1, h * 0.5 - 1);
  g.strokeRect(0.5, h * 0.5 + 0.5, w - 1, h * 0.5 - 1);

  for (const ry of [6, h * 0.5 - 6, h * 0.5 + 6, h - 6]) {
    for (let rx = 8; rx < w; rx += 22) {
      g.fillStyle = '#1D252C';
      g.beginPath();
      g.arc(rx + 0.7, ry + 0.7, 1.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#B8C8D2';
      g.beginPath();
      g.arc(rx - 0.5, ry - 0.5, 1.1, 0, Math.PI * 2);
      g.fill();
    }
  }
  return c;
}

function bakeBlueprintHatchTile(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(154, 228, 224, 0.22)';
  g.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 7) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i - size, size);
    g.stroke();
  }
  return c;
}

export function drawInkedLine(ctx, x1, y1, x2, y2, width = 1.65, color = '#1A1816', amp = 0.5) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const nx = -dy / len;
  const ny = dx / len;
  const tx = dx / len;
  const ty = dy / len;
  const steps = Math.max(2, Math.round(len / 26));
  const rng = makePrng(((x1 | 0) * 73856093) ^ ((y1 | 0) * 19349663) ^ ((x2 | 0) * 83492791));

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1 - tx * 0.6, y1 - ty * 0.6);
  for (let i = 1; i < steps; i++) {
    const f = i / steps;
    const jitter = (rng() - 0.5) * 2 * amp;
    ctx.lineTo(x1 + dx * f + nx * jitter, y1 + dy * f + ny * jitter);
  }
  ctx.lineTo(x2 + tx * 0.6, y2 + ty * 0.6);
  ctx.stroke();
  ctx.restore();
}

export function drawInkedRect(ctx, x, y, w, h, width = 1.65, color = '#1A1816') {
  drawInkedLine(ctx, x, y, x + w, y, width, color);
  drawInkedLine(ctx, x + w, y, x + w, y + h, width, color);
  drawInkedLine(ctx, x + w, y + h, x, y + h, width, color);
  drawInkedLine(ctx, x, y + h, x, y, width, color);
}
