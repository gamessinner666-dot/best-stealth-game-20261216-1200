// Sculpted 64px Bezier greatcoat characters, glowing bullseye lanterns, lush volumetric
// raycast vision beams (zero wireframe scratchiness), safe shadow wedges & ceiling ripples.

import { createSurfaceAtlas } from './surface-textures.js';
import { renderTopHudOnCanvas } from './hud-manifest.js';
import { W, H, drawSkyAndVesselExterior, drawAnimatedOceanAndAtmosphere, drawLifeboatExit, drawParchmentBorder } from './render-hull.js';
import { drawRecessedCabinsStatic, drawCabinLightingAndLamps, drawConduitsAndBreakers, drawDoorsAndLinks, drawCoverProp } from './render-cabins.js';

export function createCutawayRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const atlas = createSurfaceAtlas(ctx);
  let cachedKey = null;
  const staticPlate = document.createElement('canvas');
  staticPlate.width = W;
  staticPlate.height = H;

  function ensureStatic(level) {
    const key = `${level.vessel.id}_${level.meta.index}`;
    if (cachedKey === key) return;
    cachedKey = key;
    const g = staticPlate.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.save();
    g.beginPath(); g.rect(12, 12, W - 24, H - 24); g.clip();
    drawSkyAndVesselExterior(g, level, atlas);
    drawRecessedCabinsStatic(g, level, atlas);
    g.restore();
  }

  function render(state) {
    ensureStatic(state.level);
    ctx.save();
    if (state.shake > 0.1) {
      ctx.translate(Math.sin(state.time * 58) * state.shake, Math.cos(state.time * 47) * state.shake * 0.6);
    }
    ctx.drawImage(staticPlate, 0, 0);

    ctx.save();
    ctx.beginPath(); ctx.rect(12, 12, W - 24, H - 24); ctx.clip();
    drawAnimatedOceanAndAtmosphere(ctx, state.level, state.time);
    drawLifeboatExit(ctx, state.level, state.mode === 'won', state.time);
    drawCabinLightingAndLamps(ctx, state.level, state.grid, state.mode, state.time);
    drawConduitsAndBreakers(ctx, state.level, state.grid, state.player, state.time);
    drawDoorsAndLinks(ctx, state.level);
    drawPatrolCues(ctx, state.guards);
    drawVolumetricVisionCones(ctx, state.guards, atlas);
    drawCoversAndCharacters(ctx, state);
    drawAcousticsAndRipples(ctx, state.acoustics);
    drawContextHint(ctx, state);

    if (state.stats.maxSuspicion >= 0.35 && state.mode === 'playing') {
      const a = Math.min(0.24, (state.stats.maxSuspicion - 0.3) * 0.36) * (0.74 + 0.26 * Math.sin(state.time * 9));
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, 340, W * 0.5, H * 0.5, 760);
      vg.addColorStop(0, 'rgba(255, 110, 36, 0)');
      vg.addColorStop(1, `rgba(232, 62, 24, ${a.toFixed(3)})`);
      ctx.fillStyle = vg; ctx.fillRect(12, 12, W - 24, H - 24);
    }

    // Archival cotton-paper grain multiply + matte gouache shadow lift
    ctx.save();
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.11;
    ctx.fillStyle = atlas.paperPattern; ctx.fillRect(12, 12, W - 24, H - 24);
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.032;
    ctx.fillStyle = '#283A56'; ctx.fillRect(12, 12, W - 24, H - 24);
    ctx.restore();

    ctx.restore();
    drawParchmentBorder(ctx);
    renderTopHudOnCanvas(ctx, state);
    ctx.restore();
  }

  return { render };
}

function drawPatrolCues(ctx, guards) {
  ctx.save();
  for (const g of guards) {
    ctx.strokeStyle = 'rgba(242, 193, 78, 0.26)';
    ctx.lineWidth = 1.2; ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.moveTo(g.patrolMin, g.floorY - 3); ctx.lineTo(g.patrolMax, g.floorY - 3); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(242, 193, 78, 0.52)';
    for (const px of [g.patrolMin, g.patrolMax]) { ctx.beginPath(); ctx.arc(px, g.floorY - 3, 2.5, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

function drawVolumetricVisionCones(ctx, guards, atlas) {
  for (const g of guards) {
    if (!g.cone || g.cone.points.length < 2) continue;
    const { origin, points, range, shadowWedges } = g.cone;
    const isAlert = g.state === 'alert';
    const isSusp = g.state === 'suspicious' || g.suspicion >= 0.25;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    for (const pt of points) ctx.lineTo(pt.x, pt.y);
    ctx.closePath();

    // Lush translucent volumetric lantern beam (bright core -> rich warm falloff, zero scratchy wireframe!)
    const grad = ctx.createRadialGradient(origin.x, origin.y, 4, origin.x, origin.y, range);
    if (isAlert) {
      grad.addColorStop(0, 'rgba(255, 224, 180, 0.72)');
      grad.addColorStop(0.28, 'rgba(246, 62, 42, 0.52)');
      grad.addColorStop(0.75, 'rgba(232, 46, 36, 0.26)');
      grad.addColorStop(1, 'rgba(232, 46, 36, 0.04)');
    } else if (isSusp) {
      grad.addColorStop(0, 'rgba(255, 240, 186, 0.70)');
      grad.addColorStop(0.28, 'rgba(255, 118, 28, 0.50)');
      grad.addColorStop(0.75, 'rgba(246, 98, 24, 0.26)');
      grad.addColorStop(1, 'rgba(246, 98, 24, 0.05)');
    } else {
      grad.addColorStop(0, 'rgba(255, 248, 206, 0.62)');
      grad.addColorStop(0.30, 'rgba(255, 198, 66, 0.36)');
      grad.addColorStop(0.75, 'rgba(244, 168, 46, 0.19)');
      grad.addColorStop(1, 'rgba(240, 152, 36, 0.04)');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle glowing boundary rays
    const edgeColor = isAlert ? 'rgba(255, 58, 38, 0.85)' : isSusp ? 'rgba(255, 102, 28, 0.84)' : 'rgba(244, 146, 42, 0.68)';
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y); ctx.lineTo(points[0].x, points[0].y);
    ctx.moveTo(origin.x, origin.y); ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    ctx.stroke();

    // Crisp opaque safe shadow wedges behind occluding cover + golden lit front edge!
    for (const w of shadowWedges) {
      ctx.beginPath();
      ctx.moveTo(w.poly[0].x, w.poly[0].y);
      for (let i = 1; i < w.poly.length; i++) ctx.lineTo(w.poly[i].x, w.poly[i].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(8, 14, 28, 0.54)';
      ctx.fill();
      ctx.fillStyle = atlas.hatchPattern;
      ctx.fill();

      ctx.strokeStyle = '#FFE694';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(w.frontEdge.x, w.frontEdge.y1);
      ctx.lineTo(w.frontEdge.x, w.frontEdge.y2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCoversAndCharacters(ctx, state) {
  const { level, player, guards, time } = state;
  for (const cov of level.covers) {
    if (player.inCoverId === cov.id) continue;
    drawCoverProp(ctx, cov, level, false, time);
  }
  for (const g of guards) {
    if (g.lastSeenGhost && g.lastSeenGhost.alpha > 0.05) drawLastSeenGhost(ctx, g, g.lastSeenGhost);
  }
  for (const g of guards) drawSculptedOfficer(ctx, g);
  if (state.mode !== 'won') drawSculptedStowaway(ctx, player, time);
  if (player.inCoverId) {
    const occ = level.covers.find((c) => c.id === player.inCoverId);
    if (occ) drawCoverProp(ctx, occ, level, true, time);
  }
}

function drawSculptedStowaway(ctx, p, time) {
  const x = p.x;
  const y = p.floorY;
  const dir = p.dir || 1;
  const crouched = p.crouched;
  const stride = Math.sin(p.walkPhase) * (p.vx !== 0 ? 8 : 0);

  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.48)';
  ctx.beginPath(); ctx.ellipse(x, y - 1, crouched ? 17 : 14, 4.2, 0, 0, Math.PI * 2); ctx.fill();

  // Luminous cool seafoam-ivory stealth aura when hidden/dark
  if (p.hidden) {
    const aura = ctx.createRadialGradient(x, y - 24, 4, x, y - 24, 38);
    aura.addColorStop(0, 'rgba(136, 232, 234, 0.34)');
    aura.addColorStop(1, 'rgba(136, 232, 234, 0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(x, y - 24, 38, 0, Math.PI * 2); ctx.fill();
  }

  ctx.translate(x, y);
  ctx.scale(dir, 1);

  const headY = crouched ? -33 : -51;
  const topY = crouched ? -25 : -41;
  const botY = crouched ? -8 : -14;

  // Articulated bent-knee stride boots
  ctx.strokeStyle = '#181E28'; ctx.lineWidth = 4.8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, botY); ctx.lineTo(-5 - stride, -2);
  ctx.moveTo(4, botY); ctx.lineTo(6 + stride, -2);
  ctx.stroke();

  // Tapered flared trenchcoat with 2-tone front-to-back clip shading
  const coatGrad = ctx.createLinearGradient(-12, topY, 13, botY);
  coatGrad.addColorStop(0, p.hidden ? '#1B3A4E' : '#142C3D');
  coatGrad.addColorStop(0.6, p.hidden ? '#326686' : '#254C66');
  coatGrad.addColorStop(1, p.hidden ? '#4884A6' : '#326482');
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, botY + 2);
  ctx.quadraticCurveTo(-11, (topY + botY) * 0.5, -7, topY);
  ctx.quadraticCurveTo(2, topY - 2, 9, topY + 2);
  ctx.quadraticCurveTo(13, (topY + botY) * 0.5, 13, botY + 2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  if (p.hidden) {
    ctx.strokeStyle = '#B8F6F2'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-11, botY); ctx.quadraticCurveTo(-10, (topY + botY) * 0.5, -6, topY); ctx.stroke();
  }

  // 2-tone billowing S-curve Saffron Scarf (#FFC838 / #CF7E14 / #FFF2AA)
  const fl = Math.sin(time * 5 + p.walkPhase) * 3;
  const scGrad = ctx.createLinearGradient(-28, topY, 8, topY + 18);
  scGrad.addColorStop(0, '#CF7E14'); scGrad.addColorStop(0.5, '#FFC838'); scGrad.addColorStop(1, '#FFF2AA');
  ctx.fillStyle = scGrad; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, topY + 1);
  ctx.bezierCurveTo(-14, topY + 3 + fl, -22, topY + 12 - fl, -31, topY + 12);
  ctx.lineTo(-27, topY + 20);
  ctx.bezierCurveTo(-18, topY + 18 - fl, -10, topY + 11 + fl, 8, topY + 6);
  ctx.lineTo(8, topY - 1);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Head & tilted ivory Breton sailor cap
  ctx.fillStyle = '#EFCDA8'; ctx.beginPath(); ctx.arc(2, headY, 7.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF8E4'; ctx.beginPath(); ctx.ellipse(1, headY - 6, 10.5, 4.6, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1A1816'; ctx.fillRect(3, headY - 4.5, 9, 2.6);
  ctx.restore();
}

function drawSculptedOfficer(ctx, g) {
  const x = g.x;
  const y = g.floorY;
  const dir = g.dir || 1;
  const stride = Math.sin(g.walkPhase) * 7.5;
  const broad = g.arch.heavyBoots ? 14 : 12;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.48)';
  ctx.beginPath(); ctx.ellipse(x, y - 1, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Navy trousers & articulated stride boots
  ctx.strokeStyle = '#162030'; ctx.lineWidth = g.arch.heavyBoots ? 6 : 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -19); ctx.lineTo(-6 - stride, -2);
  ctx.moveTo(4, -19); ctx.lineTo(6 + stride, -2);
  ctx.stroke();

  // Sculpted flared naval greatcoat with directional 2-tone volumetric shading
  const isWhite = g.role === 'purser';
  const coatGrad = ctx.createLinearGradient(-broad, -46, broad, -16);
  if (isWhite) {
    coatGrad.addColorStop(0, '#B2B6BE'); coatGrad.addColorStop(0.55, '#F4EEDC'); coatGrad.addColorStop(1, '#FFFDF6');
  } else {
    coatGrad.addColorStop(0, '#6E1614'); coatGrad.addColorStop(0.55, g.arch.coatColor); coatGrad.addColorStop(1, '#E24334');
  }
  ctx.fillStyle = coatGrad; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-broad - 2, -16);
  ctx.quadraticCurveTo(-broad, -32, -broad + 3, -46);
  ctx.lineTo(broad - 2, -46);
  ctx.quadraticCurveTo(broad + 1, -32, broad + 2, -16);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Naval sash, lapel & double-breasted brass buttons
  ctx.fillStyle = g.arch.lapelColor ?? '#162030';
  ctx.fillRect(-broad + 3, -46, 6, 17);
  ctx.fillRect(-broad, -27, broad * 2, 4.5);
  ctx.fillStyle = '#F5C44C';
  ctx.fillRect(-broad, -26, broad * 2, 2.4);
  for (const by of [-40, -33]) { ctx.fillRect(2, by, 2.8, 2.8); ctx.fillRect(7, by, 2.8, 2.8); }

  // Extended arm & glowing bullseye brass lantern with radial bloom!
  ctx.strokeStyle = isWhite ? '#E6DFCE' : g.arch.coatColor; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.moveTo(4, -40); ctx.lineTo(15, -38); ctx.stroke();
  const lx = 15; const ly = -41;
  const lBloom = ctx.createRadialGradient(lx + 4, ly, 2, lx + 4, ly, 24);
  lBloom.addColorStop(0, 'rgba(255, 250, 210, 0.88)');
  lBloom.addColorStop(0.45, 'rgba(255, 194, 68, 0.42)');
  lBloom.addColorStop(1, 'rgba(255, 194, 68, 0)');
  ctx.fillStyle = lBloom; ctx.beginPath(); ctx.arc(lx + 4, ly, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F4CC6B'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.6;
  ctx.fillRect(12, -46, 8, 11); ctx.strokeRect(12, -46, 8, 11);
  ctx.fillStyle = '#FFFCE0'; ctx.fillRect(17, -44, 3.5, 7);

  // Head & crisp peaked naval cap
  ctx.fillStyle = '#EAC49E'; ctx.beginPath(); ctx.arc(1, -54, 7.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = g.arch.capColor;
  ctx.beginPath(); ctx.moveTo(-10, -59); ctx.lineTo(12, -59); ctx.lineTo(9, -67); ctx.lineTo(-8, -66); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#161E2B'; ctx.fillRect(2, -60, 12, 3.2);
  ctx.fillStyle = '#F5C44C'; ctx.beginPath(); ctx.arc(4, -63, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Diegetic semicircular suspicion arc + speech callout with downward notch
  if (g.suspicion > 0.05 || g.state === 'investigate' || g.state === 'alert') {
    const gy = y - 82;
    const fill = g.state === 'alert' ? 1 : Math.max(g.suspicion, g.state === 'investigate' ? 0.35 : 0);
    const col = g.state === 'alert' ? '#E63228' : '#FFB026';
    ctx.fillStyle = 'rgba(22, 20, 18, 0.84)';
    ctx.beginPath(); ctx.arc(x, gy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, gy, 13, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * fill); ctx.stroke();
    ctx.fillStyle = '#FFF8E2'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(g.state === 'alert' || g.suspicion >= 0.55 ? '!' : '?', x, gy + 1);

    if (g.calloutText) {
      const tw = Math.max(82, g.calloutText.length * 6.9 + 16);
      const bx = x - tw * 0.5; const by = gy - 35;
      ctx.fillStyle = '#FAF2DF'; ctx.strokeStyle = '#4A3726'; ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, tw, 19); ctx.strokeRect(bx, by, tw, 19);
      ctx.beginPath(); ctx.moveTo(x - 4, by + 19); ctx.lineTo(x, by + 23); ctx.lineTo(x + 4, by + 19);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1A1816'; ctx.font = 'italic 700 10.5px Georgia, serif';
      ctx.fillText(g.calloutText, x, by + 10);
    }
  }
  ctx.restore();
}

function drawLastSeenGhost(ctx, guard, ghost) {
  ctx.save();
  ctx.globalAlpha = ghost.alpha;
  const x = ghost.x; const y = ghost.floorY;
  ctx.strokeStyle = 'rgba(255, 214, 132, 0.58)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(guard.x, guard.floorY - 44); ctx.lineTo(x, y - 32); ctx.stroke();

  ctx.strokeStyle = '#AEEBE8'; ctx.fillStyle = 'rgba(174, 235, 232, 0.18)';
  ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
  const h = ghost.crouched ? 38 : 54;
  ctx.beginPath(); ctx.roundRect(x - 11, y - h, 22, h - 2, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - h - 6, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(16, 26, 40, 0.90)'; ctx.fillRect(x - 33, y - h - 28, 66, 14);
  ctx.fillStyle = '#D8F9F6'; ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText('LAST SEEN', x, y - h - 18);
  ctx.restore();
}

function drawAcousticsAndRipples(ctx, acoustics) {
  ctx.save();
  ctx.beginPath(); ctx.rect(92, 196, 1064, 516); ctx.clip();

  for (const r of acoustics.floorRings) {
    const a = Math.max(0, r.life / r.maxLife);
    ctx.strokeStyle = r.color; ctx.globalAlpha = a * 0.88;
    ctx.lineWidth = r.kind === 'coin' || r.kind === 'surge' || r.kind === 'alert' ? 2.4 : 1.5;
    if (r.kind === 'sprint') ctx.setLineDash([5, 4]);
    ctx.beginPath();
    if (r.kind === 'guard' || r.kind === 'sprint' || r.kind === 'creep') ctx.ellipse(r.x, r.y, r.r, Math.max(3, r.r * 0.24), 0, 0, Math.PI * 2);
    else ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.stroke(); ctx.setLineDash([]);
  }

  for (const c of acoustics.ceilingRipples) {
    const prog = c.age / c.maxAge;
    const alpha = Math.max(0, 1 - prog);
    for (let k = 0; k < 3; k++) {
      const r = 12 + k * 13 + prog * (c.maxR - 24);
      ctx.globalAlpha = alpha * (0.94 - k * 0.2);
      ctx.strokeStyle = c.urgent ? '#FF9838' : '#F2B644'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(c.x, c.y, r, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
      ctx.strokeStyle = '#FFF6D8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(c.x, c.y, r, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
    }
  }

  for (const m of acoustics.dustMotes) {
    ctx.globalAlpha = Math.max(0, (m.life / m.maxLife) * 0.82);
    ctx.fillStyle = '#F2E5C8';
    ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
  }

  ctx.globalAlpha = 1;
  for (const coin of acoustics.coins) {
    if (!coin.landed) {
      ctx.strokeStyle = 'rgba(255, 224, 122, 0.72)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(coin.startX, coin.startY);
      ctx.quadraticCurveTo((coin.startX + coin.targetX) * 0.5, Math.min(coin.startY, coin.floorY) - 44, coin.x, coin.y);
      ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#FFE07A'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(coin.x, coin.y, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawContextHint(ctx, state) {
  if (state.mode !== 'playing' || !state.player.interactHint) return;
  const p = state.player;
  const ty = p.floorY - (p.crouched ? 58 : 78);
  const text = p.interactHint;
  ctx.save();
  ctx.font = '700 10px Consolas, monospace';
  const tw = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(22, 20, 18, 0.86)'; ctx.strokeStyle = '#E5AC3E'; ctx.lineWidth = 1.2;
  ctx.fillRect(p.x - tw * 0.5, ty - 14, tw, 17); ctx.strokeRect(p.x - tw * 0.5, ty - 14, tw, 17);
  ctx.fillStyle = '#FFF5D6'; ctx.textAlign = 'center';
  ctx.fillText(text, p.x, ty - 2);
  ctx.restore();
}
