// 2.5D top-down interior deckplan renderer: textured room floors, DARK/SURGE lighting washes,
// animated recessed brass floor conduits (» » »), extruded oblique walls (cap + 18px south face),
// and sculpted 2.5D cover islands (grand piano, glowing boilers, Fresnel pedestal, banquettes, trunks).

function pickCleanRoomCorner(r, grid, level, officers) {
  const blockers = [];
  if (grid) {
    for (const c of grid.circuits) {
      blockers.push({ x: c.bx, y: c.by, rad: 38 });
      blockers.push({ x: c.sx, y: c.sy, rad: 34 });
      for (let i = 0; i < c.points.length; i++) {
        const p = c.points[i];
        blockers.push({ x: p.x, y: p.y, rad: 24 });
        if (i + 1 < c.points.length) {
          const q = c.points[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 36));
          for (let k = 1; k < steps; k++) {
            blockers.push({ x: p.x + ((q.x - p.x) * k) / steps, y: p.y + ((q.y - p.y) * k) / steps, rad: 22 });
          }
        }
      }
    }
  }
  for (const cov of level.covers) blockers.push({ x: cov.x, y: cov.y, rad: Math.max(cov.w, cov.h) * 0.55 + 16 });
  if (officers) {
    for (const o of officers) {
      blockers.push({ x: o.x, y: o.y - 36, rad: o.callout ? 64 : 26 });
    }
  }
  const cands = [
    { x: r.x + 12, y: r.y + 38, align: 'left' },
    { x: r.x + r.w - 12, y: r.y + 38, align: 'right' },
    { x: r.x + 12, y: r.y + r.h - 14, align: 'left' },
    { x: r.x + r.w - 12, y: r.y + r.h - 14, align: 'right' },
  ];
  let best = cands[0];
  let bestScore = -1e9;
  for (const c of cands) {
    const cx = c.align === 'left' ? c.x + 38 : c.x - 38;
    const cy = c.y - 4;
    let score = 0;
    for (const b of blockers) {
      const d = Math.hypot(cx - b.x, cy - b.y);
      if (d < b.rad + 22) score -= (b.rad + 22 - d) * 3;
    }
    if (score > bestScore) { bestScore = score; best = c; }
  }
  return best;
}

function drawMicroPill(ctx, text, corner, bg, border, ink) {
  ctx.save();
  ctx.font = '700 9.5px Consolas, monospace';
  const tw = ctx.measureText(text).width + 12;
  const px = corner.align === 'left' ? corner.x : corner.x - tw;
  const py = corner.y - 12;
  ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(px, py, tw, 15, 2.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, px + 6, py + 10.5);
  ctx.restore();
}

export function drawRoomFloorsAndLighting(ctx, level, atlas, mode, time, grid, officers) {
  const showBadges = mode !== 'won';

  for (const r of level.rooms) {
    const cx = r.x + r.w * 0.5;
    const cy = r.y + r.h * 0.5;
    const isSteel = r.floor === 'steel';

    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();

    // Base textured floor material
    ctx.fillStyle = atlas[r.floor] ?? atlas.teak;
    ctx.fillRect(r.x, r.y, r.w, r.h);

    // Subtle Art Deco woven inset border rug on salon parquet & carpet floors
    if ((r.floor === 'parquet' || r.floor === 'carpet') && r.w >= 180 && r.h >= 136) {
      ctx.strokeStyle = r.floor === 'parquet' ? 'rgba(138, 94, 46, 0.24)' : 'rgba(128, 42, 34, 0.26)';
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x + 18, r.y + 28, r.w - 36, r.h - 46);
      ctx.strokeStyle = 'rgba(218, 174, 84, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(r.x + 22, r.y + 32, r.w - 44, r.h - 54);
    }

    // Subtle interior room ambient vignette for diorama depth
    const vig = ctx.createRadialGradient(cx, cy, Math.min(r.w, r.h) * 0.2, cx, cy, Math.max(r.w, r.h) * 0.72);
    vig.addColorStop(0, 'rgba(255, 245, 220, 0.08)');
    vig.addColorStop(1, 'rgba(18, 14, 12, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(r.x, r.y, r.w, r.h);

    const corner = showBadges ? pickCleanRoomCorner(r, grid, level, officers) : null;

    if (r.state === 'DARK') {
      // Deep velvety Prussian-indigo safe shadow wash + subtle seafoam sanctuary trim!
      ctx.fillStyle = isSteel ? 'rgba(6, 15, 34, 0.76)' : 'rgba(8, 18, 38, 0.70)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.22)';
      ctx.lineWidth = 4;
      ctx.strokeRect(r.x + 3, r.y + 16, r.w - 6, r.h - 20);
      if (corner) drawMicroPill(ctx, 'DARK · SAFE', corner, 'rgba(9, 22, 38, 0.88)', '#5EEAD4', '#B6FFF0');
    } else if (r.state === 'SURGE') {
      // Blazing golden chandelier overvoltage wash + 12-ray starburst + expanding chime rings!
      const flick = 0.93 + 0.07 * Math.sin(time * 38);
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(r.w, r.h) * 0.76);
      glow.addColorStop(0, `rgba(255, 252, 214, ${(0.68 * flick).toFixed(3)})`);
      glow.addColorStop(0.5, `rgba(255, 206, 84, ${(0.36 * flick).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(244, 152, 42, 0.12)');
      ctx.fillStyle = glow;
      ctx.fillRect(r.x, r.y, r.w, r.h);

      // 12-ray golden starburst radiating from room chandelier center
      ctx.strokeStyle = 'rgba(255, 240, 154, 0.42)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + time * 0.3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
        ctx.lineTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
        ctx.stroke();
      }
      // 3 expanding golden chandelier chime rings
      ctx.strokeStyle = 'rgba(255, 224, 118, 0.86)';
      ctx.lineWidth = 1.9;
      for (let k = 0; k < 3; k++) {
        const rad = 18 + k * 18 + ((time * 24) % 18);
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      }
      if (corner) drawMicroPill(ctx, 'SURGE · LURE', corner, '#FFF3CC', '#B84A10', '#8A2B08');
    } else {
      // Warm sunlit-tungsten overhead chandelier pool (boosted on steel decks for crisp contrast!)
      const pool = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(r.w, r.h) * 0.64);
      pool.addColorStop(0, isSteel ? 'rgba(255, 236, 178, 0.40)' : 'rgba(255, 236, 174, 0.30)');
      pool.addColorStop(0.65, isSteel ? 'rgba(255, 224, 146, 0.16)' : 'rgba(255, 220, 134, 0.10)');
      pool.addColorStop(1, 'rgba(255, 214, 120, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(r.x, r.y, r.w, r.h);

      if (corner) {
        ctx.fillStyle = isSteel ? 'rgba(28, 34, 40, 0.72)' : 'rgba(46, 30, 16, 0.60)';
        ctx.font = '700 8.8px Georgia, serif';
        ctx.textAlign = corner.align;
        ctx.fillText(r.name.toUpperCase(), corner.x, corner.y);
      }
    }
    ctx.restore();
  }
}

export function drawFloorConduitsAndBreakers(ctx, grid, player, time) {
  for (const c of grid.circuits) {
    const near = Math.hypot(player.x - c.bx, player.y - c.by) <= 58;
    const lit = c.active || near || grid.hoveredId === c.id;
    const pts = c.points;

    // 1. Recessed brass floor conduit channel linking Dark Fuse Box -> Surge Chandelier
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const trace = () => {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    };
    if (lit) { ctx.strokeStyle = c.style.glow; ctx.lineWidth = 13; trace(); ctx.stroke(); }
    ctx.strokeStyle = '#18222C'; ctx.lineWidth = 8.2; trace(); ctx.stroke();
    ctx.strokeStyle = lit ? c.style.stroke : '#7E6542'; ctx.lineWidth = 5.4; trace(); ctx.stroke();

    if (lit) {
      ctx.strokeStyle = c.style.core; ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 11]); ctx.lineDashOffset = -time * 48; trace(); ctx.stroke(); ctx.setLineDash([]);

      // Directional flow chevrons (» » ») showing exact DARK -> SURGE power transfer!
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]; const b = pts[i + 1];
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        if (len < 48) continue;
        const dx = (b.x - a.x) / len; const dy = (b.y - a.y) / len;
        const nx = -dy; const ny = dx;
        const cnt = Math.max(1, Math.floor(len / 68));
        for (let k = 1; k <= cnt; k++) {
          const f = Math.min(0.9, (k / (cnt + 1)) + ((time * 0.14) % (1 / (cnt + 1))));
          const px = a.x + (b.x - a.x) * f; const py = a.y + (b.y - a.y) * f;
          for (const [col, lw] of [['#18222C', 3.4], [c.style.core, 1.8]]) {
            ctx.strokeStyle = col; ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.moveTo(px - dx * 5.5 + nx * 5.5, py - dy * 5.5 + ny * 5.5);
            ctx.lineTo(px + dx * 2.5, py + dy * 2.5);
            ctx.lineTo(px - dx * 5.5 - nx * 5.5, py - dy * 5.5 - ny * 5.5);
            ctx.stroke();
          }
        }
      }
    }

    // 2. Sculpted Brass Fuse Box pedestal (bx, by)
    ctx.fillStyle = 'rgba(8, 14, 22, 0.42)';
    ctx.beginPath(); ctx.ellipse(c.bx + 2, c.by + 5, 16, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.active ? c.style.stroke : '#B88838';
    ctx.strokeStyle = '#18222C'; ctx.lineWidth = 2;
    ctx.fillRect(c.bx - 13, c.by - 14, 26, 28); ctx.strokeRect(c.bx - 13, c.by - 14, 26, 28);
    ctx.fillStyle = '#1D2732'; ctx.fillRect(c.bx - 9, c.by - 5, 18, 15);
    ctx.fillStyle = c.style.badge; ctx.fillRect(c.bx - 9, c.by - 12, 18, 8);
    ctx.fillStyle = '#FFF8E4'; ctx.font = '700 8.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(c.id, c.bx, c.by - 5);

    // Physical Brass Shunt Pin or switch indicator
    if (c.active && c.pinned) {
      ctx.fillStyle = '#FFF09E'; ctx.fillRect(c.bx - 5, c.by + 1, 10, 6);
      ctx.strokeStyle = '#18222C'; ctx.lineWidth = 1.1; ctx.strokeRect(c.bx - 5, c.by + 1, 10, 6);
    } else if (c.active) {
      const ratio = Math.max(0, c.timer / c.maxTimer);
      ctx.strokeStyle = c.style.core; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(c.bx, c.by, 17, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio); ctx.stroke();
    } else {
      ctx.fillStyle = '#C9382C'; ctx.beginPath(); ctx.arc(c.bx, c.by + 3, 3.6, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Linked 6-arm Art Deco brass Surge Chandelier rosette medallion at (sx, sy)
    ctx.strokeStyle = c.active ? c.style.core : '#7A5B32';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(c.sx, c.sy);
      ctx.lineTo(c.sx + Math.cos(a) * (c.active ? 15 : 10), c.sy + Math.sin(a) * (c.active ? 15 : 10));
      ctx.stroke();
    }
    ctx.fillStyle = c.active ? c.style.core : '#8E6D3A';
    ctx.beginPath(); ctx.arc(c.sx, c.sy, c.active ? 10 : 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#18222C'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#18222C'; ctx.font = '700 8.5px Georgia, serif';
    ctx.fillText(c.id, c.sx, c.sy + 3);
    ctx.restore();
  }
}

export function drawExtrudedBulkheadWalls(ctx, level) {
  const isSteel = level.vessel.silhouette === 'icebreaker' || level.vessel.silhouette === 'tender';

  // Pass 1: 6px grounded floor ambient occlusion shadow beneath south wall faces
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 24, 0.34)';
  for (const w of level.walls) {
    const faceH = w.w >= w.h ? 14 : 6;
    ctx.fillRect(w.x + 2, w.y + w.h + faceH - 4, w.w + 4, 7);
  }

  // Pass 2: Visible extruded south interior wall face (wainscoted mahogany dado or riveted steel!)
  for (const w of level.walls) {
    const horiz = w.w >= w.h;
    const faceH = horiz ? 14 : 6;
    const grad = ctx.createLinearGradient(0, w.y + w.h - 2, 0, w.y + w.h + faceH);
    if (isSteel) {
      grad.addColorStop(0, '#465868'); grad.addColorStop(1, '#26323E');
    } else {
      grad.addColorStop(0, '#6E3F27'); grad.addColorStop(1, '#3D2114');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(w.x, w.y + w.h - 2, w.w, faceH);
    if (horiz) {
      ctx.fillStyle = isSteel ? 'rgba(184, 206, 220, 0.36)' : 'rgba(222, 174, 82, 0.58)';
      ctx.fillRect(w.x + 1, w.y + w.h + 4, w.w - 2, 2);
      // Wainscot panel grooves (wood) or hull ribs + twin rivets (steel)
      ctx.strokeStyle = isSteel ? 'rgba(18, 28, 36, 0.55)' : 'rgba(38, 18, 10, 0.45)';
      ctx.lineWidth = 1;
      const step = isSteel ? 24 : 28;
      for (let gx = w.x + step; gx < w.x + w.w - 8; gx += step) {
        ctx.beginPath(); ctx.moveTo(gx, w.y + w.h - 1); ctx.lineTo(gx, w.y + w.h + faceH - 2); ctx.stroke();
        if (isSteel) {
          ctx.fillStyle = 'rgba(210, 224, 232, 0.45)';
          ctx.fillRect(gx - 3, w.y + w.h + 1, 1.5, 1.5);
          ctx.fillRect(gx - 3, w.y + w.h + 8, 1.5, 1.5);
        }
      }
    }
    ctx.strokeStyle = '#141C24'; ctx.lineWidth = 1.2;
    ctx.strokeRect(w.x, w.y + w.h - 2, w.w, faceH);
  }

  // Pass 3: Welded architectural cutaway wall top-caps (merged fill first eliminates Lego seams!)
  ctx.fillStyle = '#0E141B';
  for (const w of level.walls) ctx.fillRect(w.x - 1, w.y - 1, w.w + 2, w.h + 2);
  ctx.fillStyle = '#1C2733';
  for (const w of level.walls) ctx.fillRect(w.x, w.y, w.w, w.h);
  // Subtle interior drafting brass centerline inside welded caps
  ctx.fillStyle = 'rgba(217, 199, 163, 0.46)';
  for (const w of level.walls) {
    if (w.w >= w.h) ctx.fillRect(w.x + 3, w.y + w.h * 0.5 - 0.8, Math.max(0, w.w - 6), 1.6);
    else ctx.fillRect(w.x + w.w * 0.5 - 0.8, w.y + 3, 1.6, Math.max(0, w.h - 6));
  }

  // Pass 4: Brass doorway threshold sill plates + angled 18px half-open cabin door leaves!
  for (const d of level.doors) {
    ctx.fillStyle = 'rgba(218, 174, 84, 0.52)';
    if (d.o === 'v') {
      ctx.fillRect(d.x - 4, d.y - 26, 8, 52);
      // Angled half-open cabin door leaf swinging cleanly into corridor
      ctx.strokeStyle = '#141C24'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(d.x, d.y - 26); ctx.lineTo(d.x + 14, d.y - 14); ctx.stroke();
      ctx.strokeStyle = isSteel ? '#6C7E8E' : '#9E6234'; ctx.lineWidth = 2.4; ctx.stroke();
    } else {
      ctx.fillRect(d.x - 26, d.y - 4, 52, 8);
      ctx.strokeStyle = '#141C24'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(d.x - 26, d.y); ctx.lineTo(d.x - 14, d.y + 14); ctx.stroke();
      ctx.strokeStyle = isSteel ? '#6C7E8E' : '#9E6234'; ctx.lineWidth = 2.4; ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCoverIslands(ctx, level, time) {
  for (const c of level.covers) {
    const x = c.x - c.w * 0.5;
    const y = c.y - c.h * 0.5;
    const ext = 11; // 2.5D south extruded vertical front face

    ctx.save();
    // Grounded oblique drop-shadow
    ctx.fillStyle = 'rgba(8, 14, 24, 0.42)';
    ctx.beginPath();
    ctx.roundRect(x + 6, y + 8, c.w, c.h + ext - 2, 5);
    ctx.fill();

    if (c.kind === 'piano') {
      // Sculpted Ebony Grand Piano centerpiece (clean curved silhouette + keys + burgundy stool!)
      const tracePiano = (dy) => {
        ctx.beginPath();
        ctx.moveTo(x, y + 6 + dy); ctx.lineTo(x + c.w - 14, y + dy);
        ctx.quadraticCurveTo(x + c.w + 4, y + 12 + dy, x + c.w - 4, y + c.h - 4 + dy);
        ctx.quadraticCurveTo(x + c.w * 0.55, y + c.h + 4 + dy, x, y + c.h - 4 + dy);
        ctx.closePath();
      };
      // Round burgundy velvet piano stool beside keyboard
      ctx.fillStyle = '#7A2024'; ctx.strokeStyle = '#141A22'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x - 10, c.y, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#E8B244'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x - 10, c.y, 4.5, 0, Math.PI * 2); ctx.stroke();
      // 2.5D curved piano rim extrusion (no rectangular overhang!)
      ctx.fillStyle = '#0E131A'; tracePiano(ext - 2); ctx.fill();
      const top = ctx.createLinearGradient(x, y, x + c.w, y + c.h);
      top.addColorStop(0, '#3C4858'); top.addColorStop(0.5, '#1B222C'); top.addColorStop(1, '#10141A');
      ctx.fillStyle = top; ctx.strokeStyle = '#0C1016'; ctx.lineWidth = 2;
      tracePiano(0); ctx.fill(); ctx.stroke();
      // Gleaming ivory keyboard with alternating ebony sharps along west edge
      ctx.fillStyle = '#FAF4E4'; ctx.fillRect(x + 2, y + 9, 8, c.h - 18);
      ctx.fillStyle = '#141A22';
      for (let ky = y + 12; ky < y + c.h - 12; ky += 5) ctx.fillRect(x + 5, ky, 5, 2.2);
      ctx.strokeStyle = '#D9A844'; ctx.lineWidth = 1.2; ctx.strokeRect(x + 15, y + 8, c.w - 29, c.h - 18);
    } else if (c.kind === 'boiler') {
      // Massive Riveted Copper-Iron Boiler with twin brass pressure gauges & glowing coal firebox!
      ctx.fillStyle = '#542916'; ctx.fillRect(x, y + c.h - 2, c.w, ext);
      const cyl = ctx.createLinearGradient(x, y, x, y + c.h);
      cyl.addColorStop(0, '#6B341C'); cyl.addColorStop(0.35, '#DF8644'); cyl.addColorStop(0.8, '#8E4422'); cyl.addColorStop(1, '#4A2212');
      ctx.fillStyle = cyl; ctx.strokeStyle = '#18222C'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, y, c.w, c.h, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F5C44C'; ctx.fillRect(x + 10, y + 2, 5, c.h - 4); ctx.fillRect(x + c.w - 15, y + 2, 5, c.h - 4);
      // Twin round brass steam pressure-gauge dials on top
      for (const gx of [c.x - 10, c.x + 10]) {
        ctx.fillStyle = '#FAF3DF'; ctx.strokeStyle = '#18222C'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(gx, c.y - 4, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#B8322A'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(gx, c.y - 4); ctx.lineTo(gx + 3, c.y - 7); ctx.stroke();
      }
      // Glowing furnace grate spilling warm firelight south!
      const flick = 0.85 + 0.15 * Math.sin(time * 15 + c.x);
      const glow = ctx.createRadialGradient(c.x, y + c.h + 4, 3, c.x, y + c.h + 8, 42);
      glow.addColorStop(0, `rgba(255, 244, 176, ${(0.84 * flick).toFixed(3)})`);
      glow.addColorStop(0.45, `rgba(255, 122, 34, ${(0.48 * flick).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(210, 48, 16, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(c.x, y + c.h + 8, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE484'; ctx.fillRect(c.x - 11, y + c.h, 22, 8);
      ctx.strokeRect(c.x - 11, y + c.h, 22, 8);
    } else if (c.kind === 'fresnel') {
      // Sparkling Crystal & Brass Fresnel Optic Pedestal (MV Eddystone)
      ctx.fillStyle = '#384654'; ctx.fillRect(x, y + c.h - 2, c.w, ext);
      ctx.fillStyle = '#C9933A'; ctx.strokeStyle = '#18222C'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, y, c.w, c.h, 8); ctx.fill(); ctx.stroke();
      const crystal = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, 24);
      crystal.addColorStop(0, '#FFFFFF'); crystal.addColorStop(0.5, '#9CECE8'); crystal.addColorStop(1, '#3B8A9C');
      ctx.fillStyle = crystal; ctx.beginPath(); ctx.arc(c.x, c.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (c.kind === 'roulette') {
      // Octagonal Emerald-Baize Roulette Table (PS Magnolia)
      ctx.fillStyle = '#4A2618'; ctx.fillRect(x, y + c.h - 2, c.w, ext);
      ctx.fillStyle = '#1B664C'; ctx.strokeStyle = '#6E3820'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(x, y, c.w, c.h, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E8B244'; ctx.beginPath(); ctx.arc(c.x - 10, c.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#18222C'; ctx.lineWidth = 1.5; ctx.stroke();
    } else if (c.kind === 'pillar') {
      ctx.fillStyle = '#522C1B'; ctx.fillRect(x, y + c.h - 2, c.w, ext);
      ctx.fillStyle = '#8F5634'; ctx.strokeStyle = '#18222C'; ctx.lineWidth = 2;
      ctx.fillRect(x, y, c.w, c.h); ctx.strokeRect(x, y, c.w, c.h);
      ctx.strokeStyle = '#E8B244'; ctx.lineWidth = 1.4; ctx.strokeRect(x + 4, y + 4, c.w - 8, c.h - 8);
    } else {
      // Oxblood-leather steamer trunks, velvet banquettes, steel crates & brass counters
      const faceCol = c.kind === 'trunk' ? '#631A16' : c.kind === 'banquette' ? '#123842' : c.kind === 'crate' ? '#243C4A' : '#5E381E';
      const topCol = c.kind === 'trunk' ? '#B23830' : c.kind === 'banquette' ? '#1E5B6B' : c.kind === 'crate' ? '#3C6478' : '#966036';
      ctx.fillStyle = faceCol; ctx.fillRect(x, y + c.h - 2, c.w, ext);
      ctx.strokeStyle = '#18222C'; ctx.lineWidth = 1.6; ctx.strokeRect(x, y + c.h - 2, c.w, ext);
      ctx.fillStyle = topCol; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, y, c.w, c.h, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F2C14E';
      if (c.kind === 'trunk' || c.kind === 'crate') {
        ctx.fillRect(x + 8, y + 1, 4.5, c.h - 2); ctx.fillRect(x + c.w - 12.5, y + 1, 4.5, c.h - 2);
        // Brass corner clasps & vintage cream steamer luggage sticker on trunks
        ctx.fillRect(x + 1, y + 1, 4, 4); ctx.fillRect(x + c.w - 5, y + 1, 4, 4);
        ctx.fillRect(x + 1, y + c.h - 5, 4, 4); ctx.fillRect(x + c.w - 5, y + c.h - 5, 4, 4);
        if (c.kind === 'trunk') {
          ctx.fillStyle = '#FAF2DC'; ctx.fillRect(c.x - 5, c.y - 4, 10, 7);
          ctx.fillStyle = '#24526B'; ctx.fillRect(c.x - 4, c.y - 2, 8, 2);
        }
      } else {
        ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 1.3; ctx.strokeRect(x + 5, y + 5, c.w - 10, c.h - 10);
        if (c.kind === 'banquette') {
          ctx.fillStyle = 'rgba(242, 193, 78, 0.72)';
          for (const bx of [c.x - 12, c.x, c.x + 12]) { ctx.beginPath(); ctx.arc(bx, c.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
        }
      }
    }
    ctx.restore();
  }
}
