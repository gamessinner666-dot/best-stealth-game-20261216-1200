// Recessed 2.5D cutaway cabin architecture, bright sunlit vs deep-navy lighting states,
// brass floor/ceiling conduits with directional chevrons, open archways & closed bulkhead doors,
// companionway stairs/hatches, and sculpted high-contrast cover furniture.

import { drawInkedLine } from './surface-textures.js';

export function drawRecessedCabinStatic(g, cab, level, atlas) {
  const { x0, x1, ceilY, floorY, deck, style } = cab;
  const cw = x1 - x0;
  const ch = floorY - ceilY;
  const d = 15;
  const bx = x0 + d * 0.72;
  const by = ceilY + d * 0.65;
  const bw = cw - d * 1.44;
  const bh = ch - d * 1.35;

  const isEngine = deck === 2;
  // Bright sunlit cream cabins & crisp brushed-steel engine walls (high figure-ground contrast!)
  const wallBase = isEngine ? '#A8B5B4' : deck === 1 ? '#F2E4BE' : '#F8EBC8';

  g.fillStyle = wallBase;
  g.fillRect(bx, by, bw, bh);

  // Cool sage-slate wainscoting dado so oxblood trunks & crimson officers pop >5:1
  const dadoH = Math.round(bh * 0.35);
  if (isEngine) {
    g.fillStyle = atlas.ironPattern;
    g.fillRect(bx, by + bh - dadoH, bw, dadoH);
    g.fillStyle = 'rgba(56, 72, 84, 0.24)';
    g.fillRect(bx, by + bh - dadoH, bw, dadoH);
  } else {
    g.fillStyle = deck === 0 ? '#CDD6CC' : '#C1CCCE';
    g.fillRect(bx, by + bh - dadoH, bw, dadoH);
    g.strokeStyle = 'rgba(64, 82, 88, 0.24)';
    g.lineWidth = 1;
    for (let px = bx + 18; px < bx + bw - 8; px += 22) {
      g.beginPath(); g.moveTo(px, by + bh - dadoH); g.lineTo(px, by + bh); g.stroke();
    }
    g.fillStyle = '#C9933A';
    g.fillRect(bx, by + bh - dadoH - 2, bw, 3);
  }
  drawInkedLine(g, bx, by + bh - dadoH, bx + bw, by + bh - dadoH, 1.3, '#3B2C20');

  // Subtle cotton gouache texture wash (never darkens bright cream walls)
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.16;
  g.fillStyle = atlas.gouachePattern;
  g.fillRect(bx, by, bw, bh);
  g.restore();

  // Ceiling soffit trapezoid
  g.beginPath();
  g.moveTo(x0, ceilY); g.lineTo(x1, ceilY); g.lineTo(bx + bw, by); g.lineTo(bx, by);
  g.closePath();
  g.fillStyle = isEngine ? '#68767E' : '#CEB485';
  g.fill();

  // Perspective floor plane trapezoid + woven runner strip
  g.beginPath();
  g.moveTo(bx, by + bh); g.lineTo(bx + bw, by + bh); g.lineTo(x1, floorY); g.lineTo(x0, floorY);
  g.closePath();
  g.fillStyle = isEngine ? '#647278' : '#CA9C5E';
  g.fill();
  g.strokeStyle = isEngine ? '#434E54' : '#9A6F3B';
  g.lineWidth = 1;
  for (let px = 1; px < 6; px++) {
    const f = px / 6;
    g.beginPath(); g.moveTo(bx + bw * f, by + bh); g.lineTo(x0 + cw * f, floorY); g.stroke();
  }
  if (!isEngine) {
    g.fillStyle = 'rgba(138, 42, 34, 0.24)';
    g.fillRect(bx + 6, by + bh + 2, bw - 12, floorY - (by + bh) - 4);
  }

  // Recessed side bulkheads
  g.beginPath();
  g.moveTo(x0, ceilY); g.lineTo(bx, by); g.lineTo(bx, by + bh); g.lineTo(x0, floorY);
  g.closePath();
  g.fillStyle = isEngine ? '#74828A' : '#D4B584';
  g.fill();

  g.beginPath();
  g.moveTo(x1, ceilY); g.lineTo(bx + bw, by); g.lineTo(bx + bw, by + bh); g.lineTo(x1, floorY);
  g.closePath();
  g.fillStyle = isEngine ? '#66747C' : '#C6A574';
  g.fill();

  // Arched brass portholes on upper decks
  if (cab.portholes > 0) {
    for (let i = 0; i < cab.portholes; i++) {
      const px = bx + ((i + 1) / (cab.portholes + 1)) * bw;
      drawBrassPorthole(g, px, by + 32, 14, level.vessel);
    }
  }

  // Low-contrast 1929 storytelling background props
  drawBackgroundCabinDetail(g, bx, by, bw, bh, style);

  // Crisp subtle recess drop-shadow along ceiling & baseboard AO (keeps center bright!)
  const topShadow = g.createLinearGradient(0, ceilY, 0, ceilY + 11);
  topShadow.addColorStop(0, 'rgba(12, 16, 26, 0.30)');
  topShadow.addColorStop(1, 'rgba(12, 16, 26, 0)');
  g.fillStyle = topShadow;
  g.fillRect(x0, ceilY, cw, 11);

  const baseAO = g.createLinearGradient(0, by + bh - 6, 0, by + bh);
  baseAO.addColorStop(0, 'rgba(20, 14, 10, 0)');
  baseAO.addColorStop(1, 'rgba(20, 14, 10, 0.22)');
  g.fillStyle = baseAO;
  g.fillRect(bx, by + bh - 6, bw, 6);
}

function drawBrassPorthole(g, x, y, r, vessel) {
  g.save();
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = vessel.sky[1]; g.fill();
  g.save(); g.clip();
  g.fillStyle = vessel.sea[0]; g.fillRect(x - r, y + 2, r * 2, r);
  g.fillStyle = 'rgba(255, 250, 232, 0.32)';
  g.beginPath(); g.moveTo(x - r, y - 4); g.lineTo(x + 2, y - r); g.lineTo(x + 8, y - r); g.lineTo(x - r, y + 2); g.fill();
  g.restore();
  g.strokeStyle = '#C9933A'; g.lineWidth = 3.2;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#1A1816'; g.lineWidth = 1.2; g.stroke();
  g.restore();
}

function drawBackgroundCabinDetail(g, bx, by, bw, bh, style) {
  g.save();
  g.globalAlpha = 0.45;
  g.strokeStyle = '#4B3624';
  g.lineWidth = 1.1;
  if (style === 'saloon' || style === 'dining' || style === 'parlor') {
    const fx = bx + bw * 0.5 - 24;
    g.fillStyle = '#B8C4B8'; g.fillRect(fx, by + 18, 48, 26); g.strokeRect(fx, by + 18, 48, 26);
    g.fillStyle = '#6B8894'; g.fillRect(fx + 4, by + 30, 40, 10);
  } else if (style === 'mailroom' || style === 'chart' || style === 'bridge') {
    const sx = bx + bw - 64;
    g.fillStyle = '#9D6B43'; g.fillRect(sx, by + 18, 46, 38); g.strokeRect(sx, by + 18, 46, 38);
    for (let ry = by + 28; ry < by + 54; ry += 10) {
      g.beginPath(); g.moveTo(sx, ry); g.lineTo(sx + 46, ry); g.stroke();
    }
  } else if (style === 'boiler' || style === 'engine') {
    g.strokeStyle = '#B4763E'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(bx + 14, by + 14); g.lineTo(bx + bw - 14, by + 14); g.stroke();
    g.fillStyle = '#F3E9D4'; g.strokeStyle = '#1A1816'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(bx + 34, by + 32, 8.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#B8322A'; g.beginPath(); g.moveTo(bx + 34, by + 32); g.lineTo(bx + 39, by + 27); g.stroke();
  }
  g.restore();
}

function drawStatusPill(ctx, text, x, y, align, bg, border, ink) {
  ctx.save();
  ctx.font = '700 9.5px Consolas, monospace';
  const tw = ctx.measureText(text).width + 12;
  const px = align === 'right' ? x - tw : x;
  ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(px, y - 11, tw, 15, 2.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, px + 6, y);
  ctx.restore();
}

export function drawCabinLightingAndLamps(ctx, level, grid, mode, time) {
  const showBadges = mode !== 'won';
  for (const cab of level.cabins) {
    const cx = Math.round((cab.x0 + cab.x1) * 0.5);
    const ly = cab.ceilY + 14;
    const cw = cab.x1 - cab.x0;
    const ch = cab.floorY - cab.ceilY;

    const leftBlocked = level.links.some((l) => (l.fromDeck === cab.deck || l.toDeck === cab.deck) && l.x < cab.x0 + 115)
      || grid.circuits.some((c) => c.breakerCabinId === cab.id && c.breakerX < cab.x0 + 115);
    const badgeX = leftBlocked ? cab.x1 - 12 : cab.x0 + 12;
    const badgeAlign = leftBlocked ? 'right' : 'left';

    ctx.save();
    ctx.beginPath(); ctx.rect(cab.x0 + 1, cab.ceilY + 1, cw - 2, ch - 2); ctx.clip();

    if (cab.state === 'DARK') {
      // Crisp binary deep Prussian-indigo safe shadow wash + subtle seafoam inner trim!
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(24, 44, 78, 0.80)';
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(14, 30, 56, 0.36)';
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);
      ctx.strokeStyle = 'rgba(130, 232, 224, 0.24)';
      ctx.lineWidth = 3;
      ctx.strokeRect(cab.x0 + 2, cab.ceilY + 2, cw - 4, ch - 4);
      if (showBadges) {
        drawStatusPill(ctx, 'SHADOW · SAFE', badgeX, cab.ceilY + 19, badgeAlign, 'rgba(10, 24, 42, 0.88)', '#7AEAE2', '#C6FFF8');
      }
    } else if (cab.state === 'SURGE') {
      // Blazing golden overvoltage chandelier wash + 10-ray starburst + chime arcs!
      const flick = 0.93 + 0.07 * Math.sin(time * 42);
      const grad = ctx.createRadialGradient(cx, ly + 8, 6, cx, ly + 44, cw * 0.82);
      grad.addColorStop(0, `rgba(255, 252, 212, ${(0.76 * flick).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255, 202, 76, ${(0.40 * flick).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(244, 152, 42, 0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);

      ctx.strokeStyle = 'rgba(255, 238, 150, 0.88)'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + time * 1.3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 10, ly + 6 + Math.sin(a) * 10);
        ctx.lineTo(cx + Math.cos(a) * 26, ly + 6 + Math.sin(a) * 26);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 210, 84, 0.82)'; ctx.lineWidth = 1.7;
      for (let r = 18; r <= 46; r += 14) {
        ctx.beginPath(); ctx.arc(cx, ly + 6, r + ((time * 18) % 10), 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke();
      }
      if (showBadges) {
        drawStatusPill(ctx, 'SURGE · LURE', cab.x1 - 12, cab.ceilY + 19, 'right', '#FFF4CE', '#B84A10', '#8A2B08');
      }
    } else {
      // Clean luminous LIT room (zero muddy shadow vignette, zero competing yellow lamp cone!)
      const pool = ctx.createRadialGradient(cx, ly + 6, 6, cx, ly + 52, cw * 0.62);
      pool.addColorStop(0, 'rgba(255, 242, 196, 0.34)');
      pool.addColorStop(0.65, 'rgba(255, 224, 148, 0.08)');
      pool.addColorStop(1, 'rgba(255, 224, 148, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);
    }

    // Brass ceiling sconce fixture
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx, cab.ceilY); ctx.lineTo(cx, ly); ctx.stroke();
    ctx.fillStyle = cab.state === 'DARK' ? '#495B6E' : '#C9933A';
    ctx.beginPath(); ctx.arc(cx, ly, 9, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cab.state === 'DARK' ? '#243448' : cab.state === 'SURGE' ? '#FFFCE0' : '#FFE48E';
    ctx.beginPath(); ctx.arc(cx, ly + 4, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

export function drawConduitPipesAndBreakers(ctx, level, grid, player, time) {
  for (const c of grid.circuits) {
    const cab = level.cabins.find((r) => r.id === c.breakerCabinId);
    if (!cab) continue;
    const isNear = player.deck === c.breakerDeck && Math.abs(player.x - c.breakerX) <= 48;
    const highlight = c.active || isNear || grid.hoveredCircuitId === c.id;

    drawPipePolyline(ctx, c.route.darkPoints, c.active ? '#465B72' : '#7E6542', c.active ? 3.5 : 3.2, false, null, time);
    drawPipePolyline(ctx, c.route.surgePoints, c.active ? c.palette.stroke : (highlight ? c.palette.stroke : '#9B7640'), c.active ? 5.8 : 3.8, c.active || isNear, c.palette, time);

    const bx = c.breakerX;
    const by = cab.floorY - 62;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 26, 0.35)';
    ctx.fillRect(bx - 14, by - 19, 32, 42);
    ctx.fillStyle = c.active ? '#D99E38' : '#B58334';
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.8;
    ctx.fillRect(bx - 16, by - 21, 32, 42); ctx.strokeRect(bx - 16, by - 21, 32, 42);
    ctx.fillStyle = '#242C36'; ctx.fillRect(bx - 11, by - 11, 22, 26);
    ctx.fillStyle = c.palette.badge; ctx.fillRect(bx - 11, by - 19, 22, 10);
    ctx.fillStyle = '#FFF7DF'; ctx.font = '700 9px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(c.id, bx, by - 11);

    ctx.strokeStyle = c.active ? '#FFE07A' : '#C9382C'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(bx, by + 2); ctx.lineTo(bx + (c.active ? 7 : -6), by + (c.active ? 11 : -6)); ctx.stroke();

    if (c.active && c.pinned) {
      ctx.fillStyle = '#FFE47A'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.2;
      ctx.fillRect(bx - 5, by + 13, 10, 5); ctx.strokeRect(bx - 5, by + 13, 10, 5);
    } else if (c.active && !c.pinned) {
      // Diegetic brass countdown ring on timed manual shunt
      const ratio = Math.max(0, c.timer / c.maxTimer);
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.arc(bx, by + 2, 18, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio); ctx.stroke();
      ctx.strokeStyle = '#FFE07A'; ctx.lineWidth = 2.4; ctx.stroke();
    }

    const surgeCab = level.cabins.find((r) => r.id === c.surgeCabinId);
    if (surgeCab) {
      const lx = c.route.surgeLampX + 16; const ly = surgeCab.ceilY + 11;
      ctx.fillStyle = c.active ? c.palette.stroke : '#6E5739';
      ctx.fillRect(lx - 8, ly - 6, 16, 12);
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.1; ctx.strokeRect(lx - 8, ly - 6, 16, 12);
      ctx.fillStyle = '#FFF8E2'; ctx.font = '700 8.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(c.id, lx, ly + 3);
    }
    ctx.restore();
  }
}

function drawPipePolyline(ctx, pts, color, width, glowing, palette, time) {
  if (!pts || pts.length < 2) return;
  const trace = () => {
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  };
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (glowing && palette) { ctx.strokeStyle = palette.glow; ctx.lineWidth = width + 6; trace(); ctx.stroke(); }
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = width + 2.2; trace(); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = width; trace(); ctx.stroke();
  if (glowing && palette) {
    ctx.strokeStyle = palette.core; ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 12]); ctx.lineDashOffset = -time * 48; trace(); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]; const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 65) continue;
      const dx = (b.x - a.x) / len; const dy = (b.y - a.y) / len;
      const nx = -dy; const ny = dx;
      const count = Math.max(2, Math.floor(len / 72));
      for (let k = 1; k <= count; k++) {
        const f = Math.min(0.92, (k / (count + 1)) + ((time * 0.12) % (1 / (count + 1))));
        const px = a.x + (b.x - a.x) * f; const py = a.y + (b.y - a.y) * f;
        for (const [col, lw] of [['#1A1816', 3.2], [palette.core, 1.8]]) {
          ctx.strokeStyle = col; ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(px - dx * 5.5 + nx * 5.5, py - dy * 5.5 + ny * 5.5);
          ctx.lineTo(px + dx * 2.2, py + dy * 2.2);
          ctx.lineTo(px - dx * 5.5 - nx * 5.5, py - dy * 5.5 - ny * 5.5);
          ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}

export function drawDoorsAndVerticalLinks(ctx, level) {
  // Bulkhead partitions: solid header ABOVE archway, 100% clearly OPEN passage when door.open,
  // or solid paneled bulkhead door leaf when !door.open (exact visual match to raycast occluders!)
  for (const door of level.doors) {
    const cab = level.cabins.find((c) => c.deck === door.deck);
    if (!cab) continue;
    const archTop = cab.floorY - 76;
    ctx.save();
    // Solid upper bulkhead wall header above doorway arch (ceilY .. archTop)
    ctx.fillStyle = door.kind === 'bulkhead' ? '#36434E' : '#4E3322';
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.6;
    ctx.fillRect(door.x - 4, cab.ceilY, 8, archTop - cab.ceilY);
    ctx.strokeRect(door.x - 4, cab.ceilY, 8, archTop - cab.ceilY);
    // Brass archway lintel trim
    ctx.fillStyle = '#C9933A';
    ctx.fillRect(door.x - 6, archTop - 4, 12, 5);
    ctx.strokeRect(door.x - 6, archTop - 4, 12, 5);

    if (!door.open) {
      // Closed solid paneled door leaf (visibly stops vision cones!)
      ctx.fillStyle = door.kind === 'bulkhead' ? '#566774' : '#7D482A';
      ctx.lineWidth = 2;
      ctx.fillRect(door.x - 5, archTop + 1, 10, 75);
      ctx.strokeRect(door.x - 5, archTop + 1, 10, 75);
      ctx.fillStyle = '#F2C14E';
      ctx.beginPath(); ctx.arc(door.x, archTop + 38, 3.2, 0, Math.PI * 2); ctx.fill();
    } else {
      // Tiny brass floor sill plate proving open walk-through threshold
      ctx.fillStyle = '#C9933A';
      ctx.fillRect(door.x - 5, cab.floorY - 3, 10, 3);
    }
    ctx.restore();
  }

  // Ladders, companionway stairs & brass drop-hatches
  for (const link of level.links) {
    const lowerCab = level.cabins.find((c) => c.deck === link.fromDeck);
    if (!lowerCab) continue;
    const topY = link.toDeck === -1 ? 228 : level.cabins.find((c) => c.deck === link.toDeck).floorY;
    const botY = lowerCab.floorY;

    ctx.save();
    if (link.kind === 'hatch') {
      ctx.fillStyle = '#E5AC3E'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.8;
      ctx.fillRect(link.x - 20, topY - 4, 40, 10); ctx.strokeRect(link.x - 20, topY - 4, 40, 10);
      ctx.strokeStyle = '#6C563C'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(link.x - 10, topY + 6); ctx.lineTo(link.x - 10, botY);
      ctx.moveTo(link.x + 10, topY + 6); ctx.lineTo(link.x + 10, botY);
      for (let ry = topY + 20; ry < botY - 8; ry += 18) { ctx.moveTo(link.x - 10, ry); ctx.lineTo(link.x + 10, ry); }
      ctx.stroke();
    } else if (link.kind === 'stairs') {
      const sx1 = link.x - 18; const sx2 = link.x + 18;
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx1, botY); ctx.lineTo(sx2, topY); ctx.moveTo(sx1 + 10, botY); ctx.lineTo(sx2 + 10, topY); ctx.stroke();
      ctx.strokeStyle = '#C9933A'; ctx.lineWidth = 1.6;
      for (let i = 1; i < 8; i++) {
        const f = i / 8;
        const rx = sx1 + (sx2 - sx1) * f; const ry = botY + (topY - botY) * f;
        ctx.beginPath(); ctx.moveTo(rx - 2, ry); ctx.lineTo(rx + 12, ry); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(link.x - 10, topY); ctx.lineTo(link.x - 10, botY);
      ctx.moveTo(link.x + 10, topY); ctx.lineTo(link.x + 10, botY);
      for (let ry = topY + 14; ry < botY - 6; ry += 16) { ctx.moveTo(link.x - 10, ry); ctx.lineTo(link.x + 10, ry); }
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawCoverProp(ctx, cov, level, occupied, time = 0) {
  const cab = level.cabins.find((c) => c.deck === cov.deck);
  if (!cab) return;
  const x = cov.x - cov.w * 0.5;
  const y = cab.floorY - cov.h;

  ctx.save();
  ctx.fillStyle = 'rgba(12, 14, 22, 0.36)';
  ctx.beginPath(); ctx.ellipse(cov.x, cab.floorY - 1, cov.w * 0.56, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  if (occupied) ctx.globalAlpha = 0.30;

  if (cov.kind === 'trunk' || cov.kind === 'crate') {
    ctx.fillStyle = cov.kind === 'trunk' ? '#A4322A' : '#2E5664';
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.fillRect(x, y, cov.w, cov.h);
    ctx.fillStyle = cov.kind === 'trunk' ? '#C4483E' : '#417080';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 5); ctx.lineTo(x + cov.w + 5, y - 5); ctx.lineTo(x + cov.w, y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeRect(x, y, cov.w, cov.h);
    ctx.fillStyle = '#F5C44C';
    ctx.fillRect(x + 7, y, 5, cov.h); ctx.fillRect(x + cov.w - 12, y, 5, cov.h);
    ctx.fillRect(cov.x - 5, y + 7, 10, 6);
    if (cov.kind === 'trunk') {
      ctx.fillStyle = '#FAF2DC'; ctx.fillRect(cov.x - 6, y + 20, 12, 8);
      ctx.fillStyle = '#24526B'; ctx.fillRect(cov.x - 5, y + 23, 10, 2);
    }
  } else if (cov.kind === 'wardrobe') {
    // Tall Deep-Teal Louvered Wardrobe (56px tall — stops lantern beams cleanly!)
    ctx.fillStyle = '#1C4D58'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.fillRect(x, y, cov.w, cov.h);
    ctx.fillStyle = '#2B6876'; ctx.fillRect(x - 2, y - 4, cov.w + 4, 6); ctx.strokeRect(x - 2, y - 4, cov.w + 4, 6);
    ctx.strokeRect(x, y, cov.w, cov.h);
    ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 1.4;
    ctx.strokeRect(x + 5, y + 6, cov.w * 0.5 - 7, cov.h - 12);
    ctx.strokeRect(x + cov.w * 0.5 + 2, y + 6, cov.w * 0.5 - 7, cov.h - 12);
    ctx.fillStyle = '#F2C14E';
    ctx.beginPath(); ctx.arc(cov.x - 4, y + cov.h * 0.5, 2, 0, Math.PI * 2); ctx.arc(cov.x + 4, y + cov.h * 0.5, 2, 0, Math.PI * 2); ctx.fill();
  } else if (cov.kind === 'boiler') {
    // Tall Riveted Copper-Iron Boiler (56px tall) with brass gauges & glowing ember firebox!
    const grad = ctx.createLinearGradient(x, y, x + cov.w, y);
    grad.addColorStop(0, '#964820'); grad.addColorStop(0.35, '#DE8440'); grad.addColorStop(0.85, '#8A3E1A'); grad.addColorStop(1, '#582812');
    ctx.fillStyle = grad; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, cov.w, cov.h, [12, 12, 2, 2]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F5C44C';
    ctx.fillRect(x + 4, y + 11, cov.w - 8, 4); ctx.fillRect(x + 4, y + cov.h - 18, cov.w - 8, 4);
    // Glowing coal furnace grate
    const flick = 0.86 + 0.14 * Math.sin(time * 14 + cov.x);
    const glow = ctx.createRadialGradient(cov.x, cab.floorY - 8, 2, cov.x, cab.floorY - 8, 28);
    glow.addColorStop(0, `rgba(255, 240, 162, ${(0.72 * flick).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255, 110, 28, 0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cov.x, cab.floorY - 8, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE484'; ctx.fillRect(cov.x - 11, cab.floorY - 12, 22, 9); ctx.strokeRect(cov.x - 11, cab.floorY - 12, 22, 9);
  } else {
    ctx.fillStyle = cov.kind === 'canvas' ? '#F0E6CE' : '#8A2838';
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y + 4, cov.w, cov.h - 4, [8, 8, 2, 2]); ctx.fill(); ctx.stroke();
    if (cov.kind === 'canvas') { ctx.fillStyle = '#C84032'; ctx.fillRect(x + 3, y + 15, cov.w - 6, 5); }
  }
  ctx.restore();

  if (occupied) {
    ctx.save();
    ctx.strokeStyle = '#9AE4E0'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
    ctx.strokeRect(x - 3, y - 6, cov.w + 6, cov.h + 7); ctx.setLineDash([]);
    ctx.fillStyle = '#0D2E38'; ctx.strokeStyle = '#7AEAE2'; ctx.lineWidth = 1.2;
    ctx.fillRect(cov.x - 25, y - 22, 50, 14); ctx.strokeRect(cov.x - 25, y - 22, 50, 14);
    ctx.fillStyle = '#C4FFF8'; ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', cov.x, y - 12);
    ctx.restore();
  }
}
