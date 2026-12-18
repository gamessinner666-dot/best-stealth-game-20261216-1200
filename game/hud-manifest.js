// Unboxed maritime ledger HUD, Brass Shunt Pin rack, voyage manifest clearance card,
// 36-voyage catalog drawer, and etched escape-route mini-schematic.

import { VESSEL_CLASSES, VOYAGE_CATALOG } from './voyages.js';

const STORAGE_KEY = 'fusedeck_seals_v1';

export function loadSavedSeals() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveVoyageSeals(sealsMap, voyageIndex, earned) {
  const prev = sealsMap[voyageIndex] ?? { ghost: false, noDecoy: false, shuntKeeper: false };
  sealsMap[voyageIndex] = {
    ghost: prev.ghost || earned.ghost,
    noDecoy: prev.noDecoy || earned.noDecoy,
    shuntKeeper: prev.shuntKeeper || earned.shuntKeeper,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sealsMap));
  } catch {
    // Sandboxed iframe without storage is fine.
  }
  return sealsMap;
}

export function countTotalSeals(sealsMap) {
  let total = 0;
  for (const key of Object.keys(sealsMap)) {
    const s = sealsMap[key];
    if (s.ghost) total += 1;
    if (s.noDecoy) total += 1;
    if (s.shuntKeeper) total += 1;
  }
  return total;
}

export function renderTopHudOnCanvas(ctx, state) {
  const { level, grid, player, stats } = state;

  // Archival parchment drafting title band (y: 16..64) continuous with the mat border —
  // guarantees 12:1 contrast on every sky palette (golden-hour, mauve dusk, arctic, storm).
  ctx.save();
  ctx.fillStyle = '#F3E9D4';
  ctx.fillRect(16, 16, 1248, 48);
  ctx.strokeStyle = '#B58E4C';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(16, 64);
  ctx.lineTo(1264, 64);
  ctx.stroke();

  // Left: Editorial serif title + vessel tag + 1-line human hook
  ctx.fillStyle = '#1A1816';
  ctx.font = '700 22px Georgia, "Palatino Linotype", serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('F U S E D E C K', 34, 41);

  ctx.fillStyle = '#5E4834';
  ctx.font = '700 12px Consolas, monospace';
  ctx.fillText(`·  ${level.vessel.name.toUpperCase()} (${level.vessel.year})  ·  VOYAGE ${level.meta.number}/36`, 204, 40);

  ctx.fillStyle = '#3D2E20';
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillText('Black out a cabin to hide — its stolen power surges and lures the linked room.', 34, 57);

  // Center-right: Tangible Brass Shunt Pins Rack + Coin Decoys + Status Seal
  const rackX = 562;
  ctx.fillStyle = '#5E4834';
  ctx.font = '700 10px Consolas, monospace';
  ctx.fillText('BRASS SHUNT PINS', rackX, 31);

  // Thin etched brass rail under the physical pins
  ctx.strokeStyle = '#8C6B3F';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rackX - 4, 55);
  ctx.lineTo(rackX + 114, 55);
  ctx.stroke();

  for (let i = 0; i < grid.maxPins; i++) {
    const px = rackX + 10 + i * 24;
    const filled = i < grid.pinsAvailable;
    drawShuntPinIcon(ctx, px, 35, filled);
  }

  ctx.fillStyle = '#2B2118';
  ctx.font = '700 12px Consolas, monospace';
  ctx.fillText(`${grid.pinsAvailable}/${grid.maxPins}`, rackX + 86, 50);

  // Coin decoys indicator
  const coinX = 716;
  ctx.fillStyle = '#5E4834';
  ctx.font = '700 10px Consolas, monospace';
  ctx.fillText('COINS', coinX, 31);
  for (let i = 0; i < 3; i++) {
    const cx = coinX + 8 + i * 16;
    ctx.beginPath();
    ctx.arc(cx, 46, 5.5, 0, Math.PI * 2);
    if (i < player.coinsLeft) {
      ctx.fillStyle = '#F2C14E';
      ctx.fill();
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(94, 72, 52, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Subtle archival brass vertical dividers across header strip
  ctx.strokeStyle = '#D4B684';
  ctx.lineWidth = 1;
  for (const dx of [548, 700, 782, 954]) {
    ctx.beginPath(); ctx.moveTo(dx, 22); ctx.lineTo(dx, 58); ctx.stroke();
  }

  // Diegetic Ship Alert / Stealth Status Indicator
  const statX = 788;
  let statusText = 'UNSEEN';
  let statusColor = '#146E58';
  if (stats.anyAlert) {
    statusText = 'ALARM!';
    statusColor = '#C4201C';
  } else if (stats.maxSuspicion >= 0.60) {
    statusText = 'NEAR MISS';
    statusColor = '#C83E14';
  } else if (stats.maxSuspicion >= 0.20) {
    statusText = `CAUTION ${Math.round(stats.maxSuspicion * 100)}%`;
    statusColor = '#C86E14';
  } else if (stats.alarms > 0) {
    statusText = 'SPOTTED';
    statusColor = '#9C3B28';
  }

  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(statX, 45, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '700 11.5px Consolas, monospace';
  ctx.fillText(statusText, statX + 10, 49);

  // Quiet inline keycap footer resting cleanly in the lower sea margin (y: 760..776)
  ctx.fillStyle = 'rgba(246, 237, 217, 0.86)';
  ctx.font = '700 11px Consolas, monospace';
  ctx.textAlign = 'center';
  const footerText = '[A/D] Move  ·  [W/S] Stairs & Hatch  ·  [Space] Cover  ·  [E / Click] Divert Breaker  ·  [Q / Right-Click] Coin Decoy  ·  [Shift] Sprint';
  ctx.fillText(footerText, 640, 773);

  ctx.restore();
}

function drawShuntPinIcon(ctx, x, y, filled) {
  ctx.save();
  if (filled) {
    // Gleaming brass T-handle fuse shunt pin
    ctx.fillStyle = '#E8A830';
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 1.4;
    ctx.fillRect(x - 6, y, 12, 4);
    ctx.strokeRect(x - 6, y, 12, 4);
    ctx.fillStyle = '#F5C954';
    ctx.fillRect(x - 3, y + 4, 6, 14);
    ctx.strokeRect(x - 3, y + 4, 6, 14);
    ctx.fillStyle = '#FFF3B8';
    ctx.fillRect(x - 1.5, y + 5, 2, 11);
  } else {
    // Recessed active socket indicating pin is slotted in a ship breaker
    ctx.fillStyle = 'rgba(232, 168, 48, 0.25)';
    ctx.strokeStyle = '#9A7842';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(x - 3, y + 4, 6, 14);
    ctx.fillRect(x - 3, y + 4, 6, 14);
  }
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

    const items = VOYAGE_CATALOG.filter((v) => v.vesselIndex === vIdx);
    for (const v of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'voyage-btn' + (v.index === currentIdx ? ' active' : '');
      const s = sealsMap[v.index];
      const count = s ? (s.ghost ? 1 : 0) + (s.noDecoy ? 1 : 0) + (s.shuntKeeper ? 1 : 0) : 0;
      const sealTxt = count > 0 ? '★'.repeat(count) : '·';
      btn.innerHTML = `<span>${v.number}. ${v.title}</span><span class="voyage-seals">${sealTxt}</span>`;
      btn.addEventListener('click', () => onSelect(v.index));
      col.appendChild(btn);
    }
    container.appendChild(col);
  }
}

export function populateManifestCard(els, state) {
  const { level, grid, player, stats } = state;
  const unseen = stats.alarms === 0;
  const elapsedSec = Math.max(1, Math.round(stats.elapsed));
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');

  els.manifestVessel.textContent = `VOYAGE ${level.meta.number} / 36 · ${level.vessel.name.toUpperCase()} (${level.vessel.year})`;
  els.manifestTitle.textContent = level.meta.title;
  els.manifestStamp.textContent = unseen ? 'ESCAPED UNSEEN' : 'PASSAGE LOGGED';
  els.manifestStamp.className = 'manifest-stamp' + (unseen ? '' : ' spotted');

  els.manifestStats.innerHTML = [
    ['CROSSING', `${mm}:${ss}`],
    ['ALARMS', String(stats.alarms)],
    ['NEAR MISSES', `${stats.nearMissesRecovered} RECOVERED`],
    ['SHUNTS KEPT', `${grid.pinsAvailable} / ${grid.maxPins}`],
  ].map(([k, v]) => `<div class="m-stat"><span class="m-stat-k">${k}</span><span class="m-stat-v">${v}</span></div>`).join('');

  const earned = {
    ghost: stats.alarms === 0,
    noDecoy: player.coinsUsed === 0,
    shuntKeeper: grid.pinsAvailable >= 1,
  };
  els.manifestSeals.innerHTML = [
    ['GHOST SEAL', earned.ghost],
    ['SILENT POCKETS', earned.noDecoy],
    ['SHUNT KEEPER', earned.shuntKeeper],
  ].map(([label, ok]) => `<span class="seal-pill ${ok ? 'earned' : ''}">${ok ? '★ ' : '○ '}${label}</span>`).join('');

  const nextIdx = (level.meta.index + 1) % VOYAGE_CATALOG.length;
  const nextMeta = VOYAGE_CATALOG[nextIdx];
  els.btnNextVoyage.textContent = `NEXT VOYAGE · #${nextMeta.number} →`;

  drawRouteMiniSchematic(els.routeMiniCanvas, player.trail, level);
  return earned;
}

function drawRouteMiniSchematic(canvas, trail, level) {
  const g = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  g.clearRect(0, 0, w, h);

  // Etched miniature hull silhouette
  g.strokeStyle = '#8C6B3F';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(28, 18);
  g.lineTo(w - 46, 18);
  g.lineTo(w - 14, 34);
  g.lineTo(w - 30, h - 10);
  g.lineTo(38, h - 10);
  g.closePath();
  g.stroke();

  // 3 deck hairlines
  g.strokeStyle = 'rgba(140, 107, 63, 0.35)';
  for (const dy of [33, 49]) {
    g.beginPath();
    g.moveTo(34, dy);
    g.lineTo(w - 34, dy);
    g.stroke();
  }

  // Plot actual recorded stowaway escape route in bold 2.6px vermilion ink + saffron start & emerald exit dots
  if (trail.length > 1) {
    const mapX = (x) => 38 + ((x - 118) / 1008) * (w - 84);
    const mapY = (deck) => (deck === -1 ? 14 : 26 + deck * 16);

    g.strokeStyle = '#C83E28';
    g.lineWidth = 2.6;
    g.setLineDash([5, 3]);
    g.beginPath();
    trail.forEach((pt, idx) => {
      const mx = mapX(pt.x);
      const my = mapY(pt.deck);
      if (idx === 0) g.moveTo(mx, my);
      else g.lineTo(mx, my);
    });
    g.stroke();
    g.setLineDash([]);

    // Saffron start dot
    g.fillStyle = '#F5B22E';
    g.strokeStyle = '#1A1816';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(mapX(trail[0].x), mapY(trail[0].deck), 4.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Sea-emerald exit beacon dot
    g.fillStyle = '#0E6A4C';
    g.beginPath();
    g.arc(mapX(level.exit.x), 14, 5.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
}
