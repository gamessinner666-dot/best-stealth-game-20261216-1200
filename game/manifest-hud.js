// Archival parchment top HUD strip, Brass Shunt Pins rack, 36-voyage manifest drawer,
// and slim left-aligned Wax-Stamped Clearance Manifest with live 2D hull deckplan route trace.

import { VESSEL_CLASSES, VOYAGE_CATALOG } from './vessel-catalog.js';

const STORAGE_KEY = 'fusedeck_deckplan_seals_v5';

export function loadSavedSeals() {
  try { const raw = window.localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : {}; }
  catch { return {}; }
}

export function saveVoyageSeals(map, idx, earned) {
  const prev = map[idx] ?? { ghost: false, noDecoy: false, shuntKeeper: false };
  map[idx] = { ghost: prev.ghost || earned.ghost, noDecoy: prev.noDecoy || earned.noDecoy, shuntKeeper: prev.shuntKeeper || earned.shuntKeeper };
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch {}
  return map;
}

export function countTotalSeals(map) {
  let n = 0;
  for (const k of Object.keys(map)) {
    const s = map[k];
    if (s.ghost) n += 1;
    if (s.noDecoy) n += 1;
    if (s.shuntKeeper) n += 1;
  }
  return n;
}

export function renderHeaderOnCanvas(ctx, state) {
  const { level, grid, player, stats } = state;

  ctx.save();
  // Unboxed archival parchment drafting header (y: 12..56)
  ctx.fillStyle = '#F4EBDC';
  ctx.fillRect(12, 12, 1256, 44);
  ctx.strokeStyle = '#C89B54'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(12, 56); ctx.lineTo(1268, 56); ctx.stroke();

  // Left: Title & vessel plaque + 1-line hook
  ctx.fillStyle = '#1B2632';
  ctx.font = '700 21px Georgia, "Palatino Linotype", serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('F U S E D E C K', 24, 34);

  ctx.fillStyle = '#5C4D3C';
  ctx.font = '700 11px Consolas, monospace';
  ctx.fillText(`· ${level.vessel.name.toUpperCase()} (${level.vessel.year}) · VOYAGE ${level.meta.number}/36`, 204, 33);

  ctx.fillStyle = '#3F3224';
  ctx.font = 'italic 11.5px Georgia, serif';
  ctx.fillText('Black out a salon to hide — its stolen power surges and lures the linked room.', 24, 49);

  // Subtle archival brass hairline vertical dividers across header sections
  ctx.strokeStyle = '#D4B684'; ctx.lineWidth = 1;
  for (const dx of [490, 622, 704, 912]) {
    ctx.beginPath(); ctx.moveTo(dx, 18); ctx.lineTo(dx, 50); ctx.stroke();
  }

  // Center: Brass Shunt Pins Rack + Coins + Status Pill
  const rx = 504;
  ctx.fillStyle = '#5C4D3C'; ctx.font = '700 9px Consolas, monospace';
  ctx.fillText('SHUNT PINS', rx, 24);
  ctx.strokeStyle = '#8C6B3F'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(rx - 2, 48); ctx.lineTo(rx + 102, 48); ctx.stroke();

  for (let i = 0; i < grid.maxPins; i++) {
    const px = rx + 10 + i * 22;
    const filled = i < grid.pinsAvailable;
    if (filled) {
      ctx.fillStyle = '#F2B838'; ctx.strokeStyle = '#1B2632'; ctx.lineWidth = 1.3;
      ctx.fillRect(px - 6, 28, 12, 4); ctx.strokeRect(px - 6, 28, 12, 4);
      ctx.fillRect(px - 3, 32, 6, 13); ctx.strokeRect(px - 3, 32, 6, 13);
    } else {
      ctx.fillStyle = 'rgba(140, 107, 63, 0.30)'; ctx.strokeStyle = '#7A5B32'; ctx.lineWidth = 1.1;
      ctx.setLineDash([2, 2]); ctx.fillRect(px - 3, 32, 6, 13); ctx.strokeRect(px - 3, 32, 6, 13); ctx.setLineDash([]);
    }
  }
  ctx.fillStyle = '#1B2632'; ctx.font = '700 11px Consolas, monospace';
  ctx.fillText(`${grid.pinsAvailable}/${grid.maxPins}`, rx + 78, 43);

  const cx = 636;
  ctx.fillStyle = '#5C4D3C'; ctx.font = '700 9px Consolas, monospace';
  ctx.fillText('COINS', cx, 24);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(cx + 8 + i * 15, 39, 5, 0, Math.PI * 2);
    if (i < player.coinsLeft) {
      ctx.fillStyle = '#F2C14E'; ctx.fill(); ctx.strokeStyle = '#1B2632'; ctx.lineWidth = 1.2; ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(92, 77, 60, 0.42)'; ctx.lineWidth = 1; ctx.stroke();
    }
  }

  const sx = 716;
  let txt = player.hidden ? 'HIDDEN' : 'UNSEEN';
  let col = '#146E58';
  if (stats.anyAlert) { txt = 'PURSUED!'; col = '#B8322A'; }
  else if (stats.maxSuspicion >= 0.25) { txt = 'NEAR MISS'; col = '#C85A14'; }
  else if (stats.alarms > 0) { txt = 'SPOTTED'; col = '#9C3B28'; }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx, 38, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '700 11.5px Consolas, monospace'; ctx.fillText(txt, sx + 9, 42);

  // Active circuit mini-readout
  const activeC = grid.circuits.find((c) => c.active);
  if (activeC) {
    ctx.fillStyle = '#5C4D3C'; ctx.font = '700 9px Consolas, monospace';
    ctx.fillText(`${activeC.id}: ${activeC.darkRoomName.toUpperCase()} » ${activeC.surgeRoomName.toUpperCase()}`, sx, 24);
  }

  // Whisper-light bottom sea keybar
  ctx.fillStyle = 'rgba(244, 235, 220, 0.84)';
  ctx.font = '700 10.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('[WASD / Arrows] Move  ·  [Space] Crouch  ·  [Shift] Sprint  ·  [E / Click] Divert Breaker  ·  [Q / Right-Click] Coin Decoy', 640, 777);
  ctx.restore();
}

export function renderVoyageDrawer(container, currentIdx, sealsMap, onSelect) {
  container.innerHTML = '';
  for (let vIdx = 0; vIdx < VESSEL_CLASSES.length; vIdx++) {
    const vessel = VESSEL_CLASSES[vIdx];
    const col = document.createElement('div');
    col.className = 'vessel-col';
    const h3 = document.createElement('h3');
    h3.textContent = `${vessel.name} (${vessel.year})`;
    col.appendChild(h3);
    for (const v of VOYAGE_CATALOG.filter((item) => item.vesselIndex === vIdx)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'voyage-btn' + (v.index === currentIdx ? ' active' : '');
      const s = sealsMap[v.index];
      const cnt = s ? (s.ghost ? 1 : 0) + (s.noDecoy ? 1 : 0) + (s.shuntKeeper ? 1 : 0) : 0;
      btn.innerHTML = `<span>${v.number}. ${v.title}</span><span class="voyage-seals">${cnt > 0 ? '★'.repeat(cnt) : '·'}</span>`;
      btn.onclick = () => onSelect(v.index);
      col.appendChild(btn);
    }
    container.appendChild(col);
  }
}

export function populateManifestCard(els, state) {
  const { level, grid, player, stats } = state;
  const unseen = stats.alarms === 0;
  const sec = Math.max(1, Math.round(stats.elapsed));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');

  els.manifestVessel.textContent = `VOYAGE ${level.meta.number} / 36 · ${level.vessel.name.toUpperCase()}`;
  els.manifestTitle.textContent = level.meta.title;
  els.manifestStamp.textContent = unseen ? 'ESCAPED UNSEEN' : 'PASSAGE LOGGED';
  els.manifestStamp.className = 'manifest-stamp' + (unseen ? '' : ' spotted');

  els.manifestStats.innerHTML = [
    ['CROSSING', `${mm}:${ss}`],
    ['ALARMS', String(stats.alarms)],
    ['NEAR MISSES', `${stats.nearMissesRecovered} RECOVERED`],
    ['SHUNTS KEPT', `${grid.pinsAvailable} / ${grid.maxPins}`],
  ].map(([k, v]) => `<div class="m-stat"><span class="m-stat-k">${k}</span><span class="m-stat-v">${v}</span></div>`).join('');

  const earned = { ghost: unseen, noDecoy: player.coinsUsed === 0, shuntKeeper: grid.pinsAvailable >= 1 };
  els.manifestSeals.innerHTML = [
    ['GHOST SEAL', earned.ghost],
    ['SILENT POCKETS', earned.noDecoy],
    ['SHUNT KEEPER', earned.shuntKeeper],
  ].map(([label, ok]) => `<span class="seal-pill ${ok ? 'earned' : ''}">${ok ? '★ ' : '○ '}${label}</span>`).join('');

  const nextMeta = VOYAGE_CATALOG[(level.meta.index + 1) % VOYAGE_CATALOG.length];
  els.btnNextVoyage.textContent = `NEXT VOYAGE · #${nextMeta.number} →`;

  draw2DRouteSchematic(els.routeMiniCanvas, player.trail, level);
  return earned;
}

function draw2DRouteSchematic(canvas, trail, level) {
  const g = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  g.clearRect(0, 0, w, h);

  const mapX = (x) => 18 + ((x - 74) / 1134) * (w - 36);
  const mapY = (y) => 12 + ((y - 86) / 652) * (h - 24);

  // Etched miniature 2D ship hull silhouette & room grid
  g.strokeStyle = '#8C6B3F'; g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(mapX(186), mapY(98)); g.lineTo(mapX(946), mapY(108)); g.lineTo(mapX(1206), mapY(412));
  g.lineTo(mapX(946), mapY(716)); g.lineTo(mapX(186), mapY(726));
  g.quadraticCurveTo(mapX(74), mapY(412), mapX(186), mapY(98));
  g.closePath(); g.stroke();

  g.strokeStyle = 'rgba(140, 107, 63, 0.34)'; g.lineWidth = 0.9;
  for (const r of level.rooms) {
    g.strokeRect(mapX(r.x), mapY(r.y), mapX(r.x + r.w) - mapX(r.x), mapY(r.y + r.h) - mapY(r.y));
  }

  // Recorded 2D flanking escape route in crisp vermilion ink
  if (trail.length > 1) {
    g.strokeStyle = '#C43B2B'; g.lineWidth = 2.4; g.setLineDash([4, 3]);
    g.beginPath();
    trail.forEach((pt, idx) => (idx === 0 ? g.moveTo(mapX(pt.x), mapY(pt.y)) : g.lineTo(mapX(pt.x), mapY(pt.y))));
    g.stroke(); g.setLineDash([]);

    g.fillStyle = '#F5B22E'; g.strokeStyle = '#1B2632'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(mapX(trail[0].x), mapY(trail[0].y), 4, 0, Math.PI * 2); g.fill(); g.stroke();

    g.fillStyle = '#0E6A4C';
    g.beginPath(); g.arc(mapX(level.exit.x), mapY(level.exit.y), 5, 0, Math.PI * 2); g.fill(); g.stroke();
  }
}
