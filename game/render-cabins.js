// 2.5D recessed cutaway cabin interiors, chiaroscuro theater lighting (warm tungsten pools,
// glowing boiler fireboxes, Prussian-indigo safe shadows, porthole shafts), conduits & cover props.

import { drawInkedLine } from './surface-textures.js';

export function drawRecessedCabinsStatic(g, level, atlas) {
  for (const cab of level.cabins) {
    const { x0, x1, ceilY, floorY, deck, style } = cab;
    const cw = x1 - x0;
    const ch = floorY - ceilY;
    const d = 16;
    const bx = x0 + d * 0.7;
    const by = ceilY + d * 0.62;
    const bw = cw - d * 1.4;
    const bh = ch - d * 1.3;
    const isEngine = deck === 2;

    // 1. Shaded back wall (warm-umber gradient on decks 0-1, dark riveted steel on deck 2!)
    const wallGrad = g.createLinearGradient(0, by, 0, by + bh);
    if (isEngine) {
      wallGrad.addColorStop(0, '#2C3642');
      wallGrad.addColorStop(0.55, '#414E5C');
      wallGrad.addColorStop(1, '#26303B');
    } else if (deck === 1) {
      wallGrad.addColorStop(0, '#AD8452');
      wallGrad.addColorStop(0.42, '#E5C68E');
      wallGrad.addColorStop(1, '#BD9560');
    } else {
      wallGrad.addColorStop(0, '#B88F5B');
      wallGrad.addColorStop(0.42, '#EED19A');
      wallGrad.addColorStop(1, '#C7A06A');
    }
    g.fillStyle = wallGrad;
    g.fillRect(bx, by, bw, bh);

    // Architectural dado paneling (sage-slate on decks 0-1, heavy iron on deck 2)
    const dadoH = Math.round(bh * 0.34);
    if (isEngine) {
      g.fillStyle = atlas.ironPattern;
      g.fillRect(bx, by + bh - dadoH, bw, dadoH);
      g.fillStyle = 'rgba(20, 28, 38, 0.44)';
      g.fillRect(bx, by + bh - dadoH, bw, dadoH);
    } else {
      const dadoGrad = g.createLinearGradient(0, by + bh - dadoH, 0, by + bh);
      dadoGrad.addColorStop(0, deck === 0 ? '#74888C' : '#65787E');
      dadoGrad.addColorStop(1, deck === 0 ? '#4D6066' : '#42535A');
      g.fillStyle = dadoGrad;
      g.fillRect(bx, by + bh - dadoH, bw, dadoH);
      g.strokeStyle = 'rgba(255, 240, 204, 0.14)';
      g.lineWidth = 1;
      for (let px = bx + 20; px < bx + bw - 8; px += 22) {
        g.beginPath(); g.moveTo(px, by + bh - dadoH); g.lineTo(px, by + bh); g.stroke();
      }
      g.fillStyle = '#E5B454';
      g.fillRect(bx, by + bh - dadoH - 2, bw, 3);
    }
    drawInkedLine(g, bx, by + bh - dadoH, bx + bw, by + bh - dadoH, 1.3, '#261C14');

    // Gouache brush-wash glaze
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = 0.24;
    g.fillStyle = atlas.gouachePattern;
    g.fillRect(bx, by, bw, bh);
    g.restore();

    // 2. Ceiling soffit & perspective teak/iron floor trapezoids
    g.beginPath();
    g.moveTo(x0, ceilY); g.lineTo(x1, ceilY); g.lineTo(bx + bw, by); g.lineTo(bx, by);
    g.closePath();
    g.fillStyle = isEngine ? '#222A34' : '#967146';
    g.fill();

    g.beginPath();
    g.moveTo(bx, by + bh); g.lineTo(bx + bw, by + bh); g.lineTo(x1, floorY); g.lineTo(x0, floorY);
    g.closePath();
    g.fillStyle = isEngine ? '#343F49' : '#9E6E3B';
    g.fill();
    g.strokeStyle = isEngine ? '#1D252D' : '#6E4A24';
    g.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const f = i / 6;
      g.beginPath(); g.moveTo(bx + bw * f, by + bh); g.lineTo(x0 + cw * f, floorY); g.stroke();
    }

    // 3. Recessed side bulkheads
    g.beginPath(); g.moveTo(x0, ceilY); g.lineTo(bx, by); g.lineTo(bx, by + bh); g.lineTo(x0, floorY); g.closePath();
    g.fillStyle = isEngine ? '#323D48' : '#A98254'; g.fill();
    g.beginPath(); g.moveTo(x1, ceilY); g.lineTo(bx + bw, by); g.lineTo(bx + bw, by + bh); g.lineTo(x1, floorY); g.closePath();
    g.fillStyle = isEngine ? '#28323C' : '#946F44'; g.fill();

    // 4. Arched brass portholes + lived-in architectural details
    if (cab.portholes > 0) {
      for (let i = 0; i < cab.portholes; i++) {
        drawBrassPorthole(g, bx + ((i + 1) / (cab.portholes + 1)) * bw, by + 36, 15, level.vessel);
      }
    }
    drawCabinArchitectureProps(g, bx, by, bw, bh, style, isEngine);

    // 5. Deep 2.5D shadow-box recess drop-shadow + warm-umber corner vignette
    const topSh = g.createLinearGradient(0, ceilY, 0, ceilY + 18);
    topSh.addColorStop(0, 'rgba(10, 14, 24, 0.54)');
    topSh.addColorStop(1, 'rgba(10, 14, 24, 0)');
    g.fillStyle = topSh;
    g.fillRect(x0, ceilY, cw, 18);

    const leftSh = g.createLinearGradient(x0, 0, x0 + 14, 0);
    leftSh.addColorStop(0, 'rgba(10, 14, 24, 0.34)');
    leftSh.addColorStop(1, 'rgba(10, 14, 24, 0)');
    g.fillStyle = leftSh;
    g.fillRect(x0, ceilY, 14, ch);

    drawInkedLine(g, x0, ceilY, x0, floorY, 1.6, '#1A1816');
    drawInkedLine(g, x1, ceilY, x1, floorY, 1.6, '#1A1816');
  }

  // Biesty 16px structural riveted girder slabs between decks
  for (const gy of [196, 368, 540, 712]) {
    const gh = gy === 712 ? 12 : 16;
    g.fillStyle = '#202832';
    g.fillRect(90, gy, 1068, gh);
    g.fillStyle = '#4B5A6B';
    g.fillRect(90, gy, 1068, 2.5);
    g.fillStyle = '#121820';
    for (let gx = 108; gx < 1144; gx += 48) g.fillRect(gx, gy + 3, 8, gh - 5);
    g.strokeStyle = '#1A1816'; g.lineWidth = 1.6;
    g.strokeRect(90, gy, 1068, gh);
  }
  drawInkedLine(g, 92, 196, 1156, 196, 2.6, '#1A1816');
  drawInkedLine(g, 92, 196, 92, 712, 2.6, '#1A1816');
  drawInkedLine(g, 1156, 196, 1156, 712, 2.6, '#1A1816');
  drawInkedLine(g, 92, 712, 1156, 712, 2.6, '#1A1816');
}

function drawBrassPorthole(g, x, y, r, vessel) {
  g.save();
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = vessel.sky[1]; g.fill();
  g.save(); g.clip();
  g.fillStyle = vessel.sea[0]; g.fillRect(x - r, y + 2, r * 2, r);
  g.fillStyle = 'rgba(255, 250, 232, 0.30)';
  g.beginPath(); g.moveTo(x - r, y - 4); g.lineTo(x + 2, y - r); g.lineTo(x + 8, y - r); g.lineTo(x - r, y + 2); g.fill();
  g.restore();
  g.strokeStyle = '#C9933A'; g.lineWidth = 3.2;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#1A1816'; g.lineWidth = 1.2; g.stroke();
  g.restore();
}

function drawCabinArchitectureProps(g, bx, by, bw, bh, style, isEngine) {
  g.save();
  if (isEngine) {
    // Cylindrical shaded copper steam manifolds + glowing furnace dial
    const pipeGrad = g.createLinearGradient(0, by + 12, 0, by + 20);
    pipeGrad.addColorStop(0, '#6B341C'); pipeGrad.addColorStop(0.4, '#E89B64'); pipeGrad.addColorStop(1, '#4A2212');
    g.fillStyle = pipeGrad;
    g.fillRect(bx + 12, by + 12, bw - 24, 6);
    g.strokeStyle = '#1A1816'; g.lineWidth = 1;
    g.strokeRect(bx + 12, by + 12, bw - 24, 6);
    // Pressure dial
    g.fillStyle = '#F3E9D4';
    g.beginPath(); g.arc(bx + 36, by + 36, 9, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#C43B2B'; g.beginPath(); g.moveTo(bx + 36, by + 36); g.lineTo(bx + 41, by + 31); g.stroke();
  } else if (style === 'saloon' || style === 'dining' || style === 'parlor') {
    g.globalAlpha = 0.65;
    const fx = bx + bw * 0.5 - 26;
    g.fillStyle = '#5A757B'; g.fillRect(fx, by + 18, 52, 30);
    g.strokeStyle = '#B8893A'; g.lineWidth = 2; g.strokeRect(fx, by + 18, 52, 30);
  } else {
    g.globalAlpha = 0.55;
    g.fillStyle = '#7E5434'; g.fillRect(bx + bw - 68, by + 20, 48, 42);
    g.strokeStyle = '#2B1B10'; g.lineWidth = 1.2; g.strokeRect(bx + bw - 68, by + 20, 48, 42);
  }
  g.restore();
}

export function drawCabinLightingAndLamps(ctx, level, grid, mode, time) {
  const showBadges = mode !== 'won';
  for (const cab of level.cabins) {
    const cx = Math.round((cab.x0 + cab.x1) * 0.5);
    const ly = cab.ceilY + 15;
    const cw = cab.x1 - cab.x0;
    const ch = cab.floorY - cab.ceilY;

    const leftBlocked = level.links.some((l) => (l.fromDeck === cab.deck || l.toDeck === cab.deck) && l.x < cab.x0 + 115)
      || grid.circuits.some((c) => c.breakerCabinId === cab.id && c.breakerX < cab.x0 + 115);
    const badgeX = leftBlocked ? cab.x1 - 14 : cab.x0 + 14;
    const badgeAlign = leftBlocked ? 'right' : 'left';

    ctx.save();
    ctx.beginPath(); ctx.rect(cab.x0 + 1, cab.ceilY + 1, cw - 2, ch - 2); ctx.clip();

    if (cab.state === 'DARK') {
      // Velvety deep Prussian-indigo safe shadow wash + soft diagonal moonlight porthole beam!
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(18, 34, 62, 0.84)';
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(12, 24, 46, 0.42)';
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);

      if (cab.portholes > 0) {
        const px = cab.x0 + cw * 0.5;
        const mGrad = ctx.createLinearGradient(px, cab.ceilY + 34, px + 52, cab.floorY);
        mGrad.addColorStop(0, 'rgba(136, 214, 236, 0.22)');
        mGrad.addColorStop(1, 'rgba(136, 214, 236, 0)');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.moveTo(px - 10, cab.ceilY + 42); ctx.lineTo(px + 12, cab.ceilY + 42);
        ctx.lineTo(px + 68, cab.floorY); ctx.lineTo(px + 18, cab.floorY);
        ctx.closePath(); ctx.fill();
      }
      if (showBadges) {
        ctx.fillStyle = 'rgba(164, 238, 234, 0.88)';
        ctx.font = '700 9.5px Consolas, monospace';
        ctx.textAlign = badgeAlign;
        ctx.fillText('SHADOW · SAFE', badgeX, cab.ceilY + 18);
      }
    } else if (cab.state === 'SURGE') {
      // Blazing incandescent gold flare + trapezoidal surge shaft + crackling sparks + floor bounce!
      const flick = 0.92 + 0.08 * Math.sin(time * 42);
      const beam = ctx.createLinearGradient(cx, ly, cx, cab.floorY);
      beam.addColorStop(0, `rgba(255, 250, 210, ${(0.76 * flick).toFixed(3)})`);
      beam.addColorStop(0.55, `rgba(255, 198, 72, ${(0.42 * flick).toFixed(3)})`);
      beam.addColorStop(1, 'rgba(244, 152, 38, 0.14)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx - 18, ly); ctx.lineTo(cx + 18, ly);
      ctx.lineTo(cab.x1, cab.floorY); ctx.lineTo(cab.x0, cab.floorY);
      ctx.closePath(); ctx.fill();

      // Floor reflection bounce
      ctx.fillStyle = 'rgba(255, 234, 154, 0.42)';
      ctx.beginPath(); ctx.ellipse(cx, cab.floorY - 6, cw * 0.36, 10, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(255, 242, 160, 0.90)';
      ctx.lineWidth = 1.7;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + time * 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 10, ly + 6 + Math.sin(a) * 10);
        ctx.lineTo(cx + Math.cos(a) * 26, ly + 6 + Math.sin(a) * 26);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 214, 96, 0.80)';
      for (let r = 20; r <= 48; r += 14) {
        ctx.beginPath(); ctx.arc(cx, ly + 6, r + ((time * 18) % 10), 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke();
      }
      if (showBadges) {
        ctx.fillStyle = '#8A280E';
        ctx.font = '700 9.5px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText('SURGE · LURE', cab.x1 - 14, cab.ceilY + 18);
      }
    } else {
      // Chiaroscuro LIT cabin: moody dark corners + warm trapezoidal tungsten chandelier shaft + floor pool!
      const vig = ctx.createRadialGradient(cx, cab.ceilY + ch * 0.55, 32, cx, cab.ceilY + ch * 0.55, cw * 0.68);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(28, 16, 10, 0.30)');
      ctx.fillStyle = vig;
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);

      const shaft = ctx.createLinearGradient(cx, ly, cx, cab.floorY);
      shaft.addColorStop(0, 'rgba(255, 236, 168, 0.44)');
      shaft.addColorStop(0.55, 'rgba(244, 194, 94, 0.16)');
      shaft.addColorStop(1, 'rgba(232, 166, 68, 0.04)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(cx - 14, ly); ctx.lineTo(cx + 14, ly);
      ctx.lineTo(cx + cw * 0.44, cab.floorY); ctx.lineTo(cx - cw * 0.44, cab.floorY);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = 'rgba(255, 224, 144, 0.24)';
      ctx.beginPath(); ctx.ellipse(cx, cab.floorY - 6, cw * 0.28, 8, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Hanging brass ceiling fixture
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx, cab.ceilY); ctx.lineTo(cx, ly); ctx.stroke();
    ctx.fillStyle = cab.state === 'DARK' ? '#495B6E' : '#D49A3A';
    ctx.beginPath(); ctx.arc(cx, ly, 9.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cab.state === 'DARK' ? '#243448' : cab.state === 'SURGE' ? '#FFFCE2' : '#FFE48E';
    ctx.beginPath(); ctx.arc(cx, ly + 4, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

export function drawConduitsAndBreakers(ctx, level, grid, player, time) {
  for (const c of grid.circuits) {
    const cab = level.cabins.find((r) => r.id === c.breakerCabinId);
    if (!cab) continue;
    const isNear = player.deck === c.breakerDeck && Math.abs(player.x - c.breakerX) <= 52;
    const highlight = c.active || isNear || grid.hoveredCircuitId === c.id;

    drawPipe(ctx, c.route.darkPoints, c.active ? '#455A70' : '#7E6542', 3.4, false, null, time);
    drawPipe(ctx, c.route.surgePoints, highlight ? c.palette.stroke : '#9B7640', c.active ? 5.8 : 3.8, c.active || isNear, c.palette, time);

    const bx = c.breakerX;
    const by = cab.floorY - 68;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 24, 0.40)';
    ctx.fillRect(bx - 14, by - 20, 32, 44);
    ctx.fillStyle = c.active ? '#E2A438' : '#B58334';
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.8;
    ctx.fillRect(bx - 16, by - 22, 32, 44); ctx.strokeRect(bx - 16, by - 22, 32, 44);
    ctx.fillStyle = '#202832'; ctx.fillRect(bx - 11, by - 11, 22, 27);
    ctx.fillStyle = c.palette.badge; ctx.fillRect(bx - 11, by - 20, 22, 10);
    ctx.fillStyle = '#FFF7DF'; ctx.font = '700 9px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(c.id, bx, by - 12);

    ctx.strokeStyle = c.active ? '#FFE47A' : '#C9382C'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(bx, by + 2); ctx.lineTo(bx + (c.active ? 7 : -6), by + (c.active ? 11 : -6)); ctx.stroke();

    if (c.active && c.pinned) {
      ctx.fillStyle = '#FFE47A'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.2;
      ctx.fillRect(bx - 5, by + 13, 10, 5); ctx.strokeRect(bx - 5, by + 13, 10, 5);
    } else if (c.active) {
      const ratio = Math.max(0, c.timer / c.maxTimer);
      ctx.strokeStyle = '#FFE07A'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(bx, by + 2, 16, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio); ctx.stroke();
    }

    const surgeCab = level.cabins.find((r) => r.id === c.surgeCabinId);
    if (surgeCab) {
      const lx = c.route.surgeLampX + 17;
      const ly = surgeCab.ceilY + 12;
      ctx.fillStyle = c.active ? c.palette.stroke : '#6E5739';
      ctx.fillRect(lx - 8, ly - 6, 16, 12);
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.1; ctx.strokeRect(lx - 8, ly - 6, 16, 12);
      ctx.fillStyle = '#FFF8E2'; ctx.font = '700 8.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(c.id, lx, ly + 3);
    }
    ctx.restore();
  }
}

function drawPipe(ctx, pts, color, width, glowing, palette, time) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const trace = () => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); };
  if (glowing && palette) { ctx.strokeStyle = palette.glow; ctx.lineWidth = width + 7; trace(); ctx.stroke(); }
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
      const cnt = Math.max(2, Math.floor(len / 76));
      for (let k = 1; k <= cnt; k++) {
        const f = Math.min(0.92, (k / (cnt + 1)) + ((time * 0.12) % (1 / (cnt + 1))));
        const px = a.x + (b.x - a.x) * f; const py = a.y + (b.y - a.y) * f;
        for (const [col, lw] of [['#1A1816', 3.4], [palette.core, 1.8]]) {
          ctx.strokeStyle = col; ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(px - dx * 5.5 + nx * 5.5, py - dy * 5.5 + ny * 5.5);
          ctx.lineTo(px + dx * 2.4, py + dy * 2.4); ctx.lineTo(px - dx * 5.5 - nx * 5.5, py - dy * 5.5 - ny * 5.5); ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}

export function drawDoorsAndLinks(ctx, level) {
  for (const door of level.doors) {
    const cab = level.cabins.find((c) => c.deck === door.deck);
    if (!cab) continue;
    const archTop = cab.floorY - 82;
    ctx.save();
    ctx.fillStyle = '#2C2119';
    ctx.fillRect(door.x - 4, cab.ceilY, 8, archTop - cab.ceilY + 4);
    if (!door.open) {
      ctx.fillStyle = door.kind === 'bulkhead' ? '#50606B' : '#7B4628';
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
      ctx.fillRect(door.x - 5, archTop, 10, 82); ctx.strokeRect(door.x - 5, archTop, 10, 82);
      ctx.fillStyle = '#E5AC3E'; ctx.beginPath(); ctx.arc(door.x, archTop + 42, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#1E1712'; ctx.fillRect(door.x - 6, archTop - 4, 12, 7);
    }
    ctx.restore();
  }

  for (const link of level.links) {
    const lowerCab = level.cabins.find((c) => c.deck === link.fromDeck);
    if (!lowerCab) continue;
    const topY = link.toDeck === -1 ? 196 : level.cabins.find((c) => c.deck === link.toDeck).floorY;
    const botY = lowerCab.floorY;
    ctx.save();
    if (link.kind === 'hatch') {
      ctx.fillStyle = '#E8B244'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.8;
      ctx.fillRect(link.x - 22, topY - 4, 44, 11); ctx.strokeRect(link.x - 22, topY - 4, 44, 11);
      ctx.strokeStyle = '#7A6244'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(link.x - 10, topY + 7); ctx.lineTo(link.x - 10, botY);
      ctx.moveTo(link.x + 10, topY + 7); ctx.lineTo(link.x + 10, botY);
      for (let ry = topY + 22; ry < botY - 8; ry += 18) { ctx.moveTo(link.x - 10, ry); ctx.lineTo(link.x + 10, ry); }
      ctx.stroke();
    } else if (link.kind === 'stairs') {
      const sx1 = link.x - 18; const sx2 = link.x + 18;
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx1, botY); ctx.lineTo(sx2, topY);
      ctx.moveTo(sx1 + 11, botY); ctx.lineTo(sx2 + 11, topY); ctx.stroke();
      ctx.strokeStyle = '#D49A3A'; ctx.lineWidth = 1.7;
      for (let i = 1; i < 9; i++) {
        const f = i / 9; const rx = sx1 + (sx2 - sx1) * f; const ry = botY + (topY - botY) * f;
        ctx.beginPath(); ctx.moveTo(rx - 2, ry); ctx.lineTo(rx + 13, ry); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(link.x - 10, topY); ctx.lineTo(link.x - 10, botY);
      ctx.moveTo(link.x + 10, topY); ctx.lineTo(link.x + 10, botY);
      for (let ry = topY + 14; ry < botY - 6; ry += 16) { ctx.moveTo(link.x - 10, ry); ctx.lineTo(link.x + 10, ry); }
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawCoverProp(ctx, cov, level, occupied, time) {
  const cab = level.cabins.find((c) => c.deck === cov.deck);
  if (!cab) return;
  const x = cov.x - cov.w * 0.5;
  const y = cab.floorY - cov.h;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.44)';
  ctx.beginPath(); ctx.ellipse(cov.x, cab.floorY - 1, cov.w * 0.58, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (occupied) ctx.globalAlpha = 0.28;

  if (cov.kind === 'trunk' || cov.kind === 'crate') {
    // Tall stacked brass-bound steamer trunks (58px tall!)
    const splitY = y + Math.round(cov.h * 0.42);
    const bodyGrad = ctx.createLinearGradient(x, y, x + cov.w, y);
    bodyGrad.addColorStop(0, cov.kind === 'trunk' ? '#B83C32' : '#3C6A7A');
    bodyGrad.addColorStop(0.55, cov.kind === 'trunk' ? '#922922' : '#2A4E5C');
    bodyGrad.addColorStop(1, cov.kind === 'trunk' ? '#631A16' : '#1B343E');
    ctx.fillStyle = bodyGrad; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.fillRect(x, splitY, cov.w, cab.floorY - splitY); ctx.strokeRect(x, splitY, cov.w, cab.floorY - splitY);
    ctx.fillRect(x + 4, y, cov.w - 8, splitY - y); ctx.strokeRect(x + 4, y, cov.w - 8, splitY - y);
    ctx.fillStyle = '#F5C44C';
    ctx.fillRect(x + 8, splitY, 5, cab.floorY - splitY); ctx.fillRect(x + cov.w - 13, splitY, 5, cab.floorY - splitY);
    ctx.fillRect(x + 10, y, 4, splitY - y); ctx.fillRect(x + cov.w - 14, y, 4, splitY - y);
  } else if (cov.kind === 'wardrobe') {
    // Tall 64px Pullman velvet-draped mahogany alcove wardrobe
    const wGrad = ctx.createLinearGradient(x, y, x + cov.w, y);
    wGrad.addColorStop(0, '#276472'); wGrad.addColorStop(0.6, '#184450'); wGrad.addColorStop(1, '#102E38');
    ctx.fillStyle = wGrad; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.fillRect(x, y, cov.w, cov.h); ctx.strokeRect(x, y, cov.w, cov.h);
    ctx.fillStyle = '#C9933A'; ctx.fillRect(x - 2, y - 3, cov.w + 4, 5); ctx.strokeRect(x - 2, y - 3, cov.w + 4, 5);
    ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 1.4;
    ctx.strokeRect(x + 5, y + 6, cov.w * 0.5 - 7, cov.h - 12);
    ctx.strokeRect(x + cov.w * 0.5 + 2, y + 6, cov.w * 0.5 - 7, cov.h - 12);
  } else if (cov.kind === 'boiler') {
    // Cylindrical shaded riveted iron boiler with glowing orange furnace firebox grate!
    const bGrad = ctx.createLinearGradient(x, y, x + cov.w, y);
    bGrad.addColorStop(0, '#6B341C'); bGrad.addColorStop(0.35, '#D87E3E'); bGrad.addColorStop(0.78, '#8E4422'); bGrad.addColorStop(1, '#4A2212');
    ctx.fillStyle = bGrad; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, cov.w, cov.h, [12, 12, 2, 2]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F5C44C';
    ctx.fillRect(x + 3, y + 12, cov.w - 6, 4); ctx.fillRect(x + 3, y + cov.h - 12, cov.w - 6, 4);

    // Glowing coal furnace firebox grate + warm firelight bounce onto engine deck!
    const flick = 0.85 + 0.15 * Math.sin(time * 16 + cov.x);
    const fx = cov.x; const fy = cab.floorY - 22;
    const fGlow = ctx.createRadialGradient(fx, fy, 3, fx, fy, 34);
    fGlow.addColorStop(0, `rgba(255, 244, 178, ${(0.88 * flick).toFixed(3)})`);
    fGlow.addColorStop(0.45, `rgba(255, 132, 34, ${(0.52 * flick).toFixed(3)})`);
    fGlow.addColorStop(1, 'rgba(210, 48, 16, 0)');
    ctx.fillStyle = fGlow; ctx.beginPath(); ctx.arc(fx, fy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE484'; ctx.fillRect(fx - 10, fy - 6, 20, 11);
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.4; ctx.strokeRect(fx - 10, fy - 6, 20, 11);
    for (let gx = fx - 6; gx <= fx + 6; gx += 4) { ctx.beginPath(); ctx.moveTo(gx, fy - 6); ctx.lineTo(gx, fy + 5); ctx.stroke(); }
  } else {
    ctx.fillStyle = cov.kind === 'canvas' ? '#EFE5CC' : '#8A2838';
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y + 4, cov.w, cov.h - 4, [10, 10, 2, 2]); ctx.fill(); ctx.stroke();
    if (cov.kind === 'canvas') { ctx.fillStyle = '#C84032'; ctx.fillRect(x + 3, y + 16, cov.w - 6, 6); }
  }
  ctx.restore();

  // Clean small tucked HIDDEN medallion above cover (NO dashed debug selection box!)
  if (occupied) {
    ctx.save();
    ctx.fillStyle = '#102E38';
    ctx.strokeStyle = '#8CEBE6'; ctx.lineWidth = 1.3;
    ctx.fillRect(cov.x - 25, y - 20, 50, 14); ctx.strokeRect(cov.x - 25, y - 20, 50, 14);
    ctx.fillStyle = '#B8F6F2'; ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', cov.x, y - 10);
    ctx.restore();
  }
}
