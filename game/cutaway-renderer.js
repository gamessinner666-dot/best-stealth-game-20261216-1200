// 2.5D Gouache Lithograph & Ligne-Claire Architectural Cutaway Renderer for FUSEDECK.
// Renders all 4 vessel silhouettes, recessed cutaway cabins, live brass conduits,
// Fresnel-hatched raycast vision cones, safe shadow wedges, articulated characters,
// ceiling-joist footstep ripples, and the Sea-Emerald Lifeboat Exit.

import { createSurfaceAtlas, drawInkedLine } from './surface-textures.js';
import { renderTopHudOnCanvas } from './hud-manifest.js';

const W = 1280;
const H = 800;

export function createCutawayRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const atlas = createSurfaceAtlas(ctx);

  let cachedKey = null;
  const staticPlate = document.createElement('canvas');
  staticPlate.width = W;
  staticPlate.height = H;

  function ensureStaticPlate(level) {
    const key = `${level.vessel.id}_${level.meta.index}`;
    if (cachedKey === key) return;
    cachedKey = key;
    const g = staticPlate.getContext('2d');
    g.clearRect(0, 0, W, H);
    bakeStaticBackdrop(g, level, atlas);
  }

  function render(state) {
    ensureStaticPlate(state.level);

    ctx.save();
    // Apply subtle screen shake on full alarm whistle
    if (state.shake > 0.1) {
      const sx = Math.sin(state.time * 58) * state.shake;
      const sy = Math.cos(state.time * 47) * state.shake * 0.6;
      ctx.translate(sx, sy);
    }

    // Layer 0: Baked sky, distant sea, hull shell, recessed cabins & girder slabs
    ctx.drawImage(staticPlate, 0, 0);

    // Layer 1: Dynamic animated ocean swell, funnel smoke, cabin lighting, conduits, props, cones & actors
    ctx.save();
    ctx.beginPath();
    ctx.rect(16, 16, W - 32, H - 32);
    ctx.clip();

    drawAnimatedSkyAndSea(ctx, state.level, state.time);
    drawLifeboatExit(ctx, state.level, state.mode === 'won', state.time);
    drawCabinLightingAndLamps(ctx, state.level, state.grid, state.mode, state.time);
    drawConduitPipesAndBreakers(ctx, state.level, state.grid, state.player, state.time);
    drawDoorsAndVerticalLinks(ctx, state.level, state.player);
    drawPatrolTickCues(ctx, state.guards);
    drawVisionConesAndShadowWedges(ctx, state.guards, atlas);
    drawCoversAndActors(ctx, state);
    drawAcousticsAndRipples(ctx, state.acoustics, state.time);
    drawContextInteractHint(ctx, state);

    // Subtle near-miss amber border pulse
    if (state.stats.maxSuspicion >= 0.35 && state.mode === 'playing') {
      const alpha = Math.min(0.24, (state.stats.maxSuspicion - 0.3) * 0.36) * (0.72 + 0.28 * Math.sin(state.time * 9));
      const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, 340, W * 0.5, H * 0.5, 760);
      grad.addColorStop(0, 'rgba(255, 110, 36, 0)');
      grad.addColorStop(1, `rgba(230, 68, 28, ${alpha.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(16, 16, W - 32, H - 32);
    }

    // Layer 2: Tactile cotton-paper multiply grain + matte gouache black-lift
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = atlas.paperPattern;
    ctx.fillRect(16, 16, W - 32, H - 32);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.035;
    ctx.fillStyle = '#283A56';
    ctx.fillRect(16, 16, W - 32, H - 32);
    ctx.restore();

    ctx.restore(); // end art plate clip

    // Archival parchment mat border & double etched brass frame
    drawParchmentPlateBorder(ctx);

    // Unboxed top HUD strip & quiet sea keycap footer
    renderTopHudOnCanvas(ctx, state);

    ctx.restore();
  }

  return { render };
}

function bakeStaticBackdrop(g, level, atlas) {
  const v = level.vessel;

  g.save();
  g.beginPath();
  g.rect(16, 16, W - 32, H - 32);
  g.clip();

  // Sky gradient (golden-hour / dusk / polar-dawn / storm-amber)
  const skyGrad = g.createLinearGradient(0, 16, 0, 680);
  skyGrad.addColorStop(0, v.sky[0]);
  skyGrad.addColorStop(0.22, v.sky[1]);
  skyGrad.addColorStop(0.55, v.sky[2]);
  skyGrad.addColorStop(1, v.sky[2]);
  g.fillStyle = skyGrad;
  g.fillRect(16, 16, W - 32, 666);

  // Stylized 1929 Art Deco flat-bottomed cumulus poster clouds (never flat ovals!)
  drawArtDecoCloud(g, 196, 146, 170, 30);
  drawArtDecoCloud(g, 560, 126, 200, 34);
  drawArtDecoCloud(g, 892, 148, 155, 26);

  // Distant sea backdrop behind hull
  const seaGrad = g.createLinearGradient(0, 648, 0, H - 16);
  seaGrad.addColorStop(0, v.sea[0]);
  seaGrad.addColorStop(0.45, v.sea[1]);
  seaGrad.addColorStop(1, v.sea[2]);
  g.fillStyle = seaGrad;
  g.fillRect(16, 648, W - 32, H - 664);

  // Vessel exterior silhouette: funnels, masts, stern, raked bow, keel
  drawVesselExteriorHull(g, level, atlas);

  // 3 Tall 2.5D Recessed Cutaway Interior Decks
  for (const cab of level.cabins) {
    drawRecessedCabinStatic(g, cab, level, atlas);
  }

  // Biesty 16px structural riveted girder slabs between decks
  for (const dm of [228, 376, 524, 672]) {
    drawGirderSlab(g, 114, dm, 1016, dm === 672 ? 14 : 16, atlas);
  }

  // Outer hull cutaway sepia outline
  drawInkedLine(g, 116, 228, 1128, 228, 2.6, '#1A1816');
  drawInkedLine(g, 116, 228, 116, 672, 2.6, '#1A1816');
  drawInkedLine(g, 1128, 228, 1128, 672, 2.6, '#1A1816');
  drawInkedLine(g, 116, 672, 1128, 672, 2.6, '#1A1816');

  g.restore();
}

function drawArtDecoCloud(g, cx, baseY, w, h) {
  g.save();
  g.beginPath();
  g.moveTo(cx - w * 0.5, baseY);
  g.arc(cx - w * 0.28, baseY, h * 0.58, Math.PI, 0, false);
  g.arc(cx - w * 0.04, baseY - h * 0.14, h * 0.86, Math.PI * 1.05, -0.05, false);
  g.arc(cx + w * 0.24, baseY, h * 0.62, Math.PI, 0, false);
  g.lineTo(cx + w * 0.5, baseY);
  g.closePath();
  g.fillStyle = 'rgba(255, 249, 234, 0.30)';
  g.fill();
  g.fillStyle = 'rgba(222, 168, 118, 0.16)';
  g.fillRect(cx - w * 0.48, baseY - 4, w * 0.96, 4);
  g.restore();
}

function drawVesselExteriorHull(g, level, atlas) {
  const v = level.vessel;

  // Vessel-specific superstructure wheelhouse bridge (y: 174..228)
  const bx = v.bridgeX ?? 172;
  const bw = v.bridgeW ?? 210;
  g.fillStyle = '#EFE5D0';
  g.strokeStyle = '#1A1816';
  g.lineWidth = 2.2;
  g.fillRect(bx, 174, bw, 54);
  g.strokeRect(bx, 174, bw, 54);
  for (let wx = bx + 16; wx <= bx + bw - 34; wx += 34) {
    g.fillStyle = (wx - bx) % 68 === 50 ? '#F2D07A' : '#2B4861';
    g.fillRect(wx, 186, 22, 18);
    g.strokeRect(wx, 186, 22, 18);
  }

  // Delicate 1929 poster guy-wire rigging lines from superstructure/masts to bow & stern rails
  g.save();
  g.strokeStyle = 'rgba(26, 24, 22, 0.32)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(86, 228); g.lineTo(bx + 20, 174);
  g.moveTo(bx + bw - 16, 174); g.lineTo(1168, 228);
  g.stroke();
  g.restore();

  // Silhouette-specific funnels, paddlewheel, icebreaker mast, or tender crane
  if (v.silhouette === 'liner') {
    drawRakedFunnel(g, 438, 102, 58, 126, v.funnel, v.funnelBand, -0.14);
    drawRakedFunnel(g, 608, 108, 56, 120, v.funnel, v.funnelBand, -0.14);
    drawDeckRailing(g, 382, 212, 622);
  } else if (v.silhouette === 'paddle') {
    drawRakedFunnel(g, 466, 86, 30, 142, v.funnel, v.funnelBand, -0.02);
    drawRakedFunnel(g, 524, 86, 30, 142, v.funnel, v.funnelBand, -0.02);
    drawDeckRailing(g, 418, 210, 580);
  } else if (v.silhouette === 'icebreaker') {
    drawRakedFunnel(g, 510, 106, 62, 122, v.funnel, v.funnelBand, -0.08);
    drawInkedLine(g, 668, 96, 668, 228, 3.2, '#1A1816');
    g.fillStyle = '#E5ECF0';
    g.fillRect(652, 118, 32, 18);
    g.strokeRect(652, 118, 32, 18);
    drawDeckRailing(g, 310, 212, 424);
  } else {
    drawRakedFunnel(g, 520, 108, 52, 120, v.funnel, v.funnelBand, -0.09);
    drawInkedLine(g, 760, 104, 760, 228, 3.4, '#1A1816');
    drawInkedLine(g, 760, 148, 864, 112, 3.0, '#1A1816');
    drawInkedLine(g, 864, 112, 864, 188, 1.4, '#5E4834');
    drawDeckRailing(g, 468, 212, 536);
  }

  // Stern hull wing (left side x: 46..118) with clipped riveted plate texture
  g.save();
  g.beginPath();
  g.moveTo(118, 228);
  g.lineTo(66, 228);
  g.quadraticCurveTo(44, 410, 82, 688);
  g.lineTo(118, 688);
  g.closePath();
  g.fillStyle = v.hull;
  g.fill();
  g.save();
  g.clip();
  g.globalAlpha = 0.16;
  g.fillStyle = atlas.ironPattern;
  g.fillRect(42, 228, 78, 464);
  g.globalAlpha = 1;
  g.fillStyle = v.hullStripe;
  g.fillRect(42, 244, 78, 10);
  g.restore();
  g.strokeStyle = '#1A1816';
  g.lineWidth = 2.4;
  g.stroke();
  g.restore();

  // Bow prow wing (right side x: 1126..1246) with clipped riveted plate texture
  g.save();
  g.beginPath();
  g.moveTo(1126, 228);
  g.lineTo(v.silhouette === 'icebreaker' ? 1236 : 1244, 228);
  if (v.silhouette === 'icebreaker') {
    g.lineTo(1224, 520);
    g.lineTo(1164, 688);
  } else {
    g.quadraticCurveTo(1218, 456, 1170, 688);
  }
  g.lineTo(1126, 688);
  g.closePath();
  g.fillStyle = v.hull;
  g.fill();
  g.save();
  g.clip();
  g.globalAlpha = 0.16;
  g.fillStyle = atlas.ironPattern;
  g.fillRect(1126, 228, 122, 464);
  g.globalAlpha = 1;
  g.fillStyle = v.hullStripe;
  g.fillRect(1126, 244, 122, 10);
  g.restore();
  g.strokeStyle = '#1A1816';
  g.lineWidth = 2.4;
  g.stroke();
  g.restore();

  // Plimsoll waterline boot
  g.fillStyle = v.boot;
  g.fillRect(82, 672, 1094, 24);
  drawInkedLine(g, 78, 672, 1178, 672, 2.2, '#1A1816');
  drawInkedLine(g, 84, 696, 1170, 696, 2.0, '#1A1816');

  // Painted bow nameplate
  g.fillStyle = v.hull === '#E4D6BC' ? '#265344' : '#F5E7C8';
  g.font = '700 11px Georgia, serif';
  g.fillText(v.name.toUpperCase(), 1134, 276);
}

function drawRakedFunnel(g, x, y, w, h, bodyColor, bandColor, tilt) {
  g.save();
  g.translate(x, y + h);
  g.transform(1, 0, tilt, 1, 0, 0);
  g.fillStyle = bodyColor;
  g.strokeStyle = '#1A1816';
  g.lineWidth = 2.2;
  g.fillRect(0, -h, w, h);
  g.fillStyle = bandColor;
  g.fillRect(0, -h, w, 24);
  g.fillStyle = '#F3E9D4';
  g.fillRect(0, -h + 24, w, 8);
  g.strokeRect(0, -h, w, h);
  // Subtle sunlit left edge highlight
  g.fillStyle = 'rgba(255, 245, 218, 0.22)';
  g.fillRect(3, -h + 34, 9, h - 38);
  g.restore();
}

function drawDeckRailing(g, x, y, width) {
  g.save();
  g.strokeStyle = '#3B2C20';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + width, y);
  g.moveTo(x, y + 8);
  g.lineTo(x + width, y + 8);
  for (let px = x; px <= x + width; px += 22) {
    g.moveTo(px, y);
    g.lineTo(px, y + 16);
  }
  g.stroke();
  g.restore();
}

function drawRecessedCabinStatic(g, cab, level, atlas) {
  const { x0, x1, ceilY, floorY, deck, style } = cab;
  const cw = x1 - x0;
  const ch = floorY - ceilY;
  const d = 15; // 2.5D shallow cutaway perspective depth
  const bx = x0 + d * 0.72;
  const by = ceilY + d * 0.65;
  const bw = cw - d * 1.44;
  const bh = ch - d * 1.35;

  const isEngine = deck === 2;
  const wallBase = isEngine ? '#94A2A0' : deck === 1 ? '#EFE0BA' : '#F6E8C4';

  // 1. Recessed back wall
  g.fillStyle = wallBase;
  g.fillRect(bx, by, bw, bh);

  // Non-brown cool sage-slate / antique linen dado wainscoting (so oxblood-brass cover trunks pop >5:1!)
  const dadoH = Math.round(bh * 0.36);
  if (isEngine) {
    g.fillStyle = atlas.ironPattern;
    g.fillRect(bx, by + bh - dadoH, bw, dadoH);
    g.fillStyle = 'rgba(54, 70, 82, 0.34)';
    g.fillRect(bx, by + bh - dadoH, bw, dadoH);
  } else {
    g.fillStyle = deck === 0 ? '#C9D2C8' : '#B9C4C6';
    g.fillRect(bx, by + bh - dadoH, bw, dadoH);
    g.strokeStyle = 'rgba(64, 82, 88, 0.26)';
    g.lineWidth = 1;
    for (let px = bx + 18; px < bx + bw - 8; px += 22) {
      g.beginPath(); g.moveTo(px, by + bh - dadoH); g.lineTo(px, by + bh); g.stroke();
    }
    // Warm brass chair-rail trim separating ivory plaster from sage dado
    g.fillStyle = '#C9933A';
    g.fillRect(bx, by + bh - dadoH - 2, bw, 3);
  }
  drawInkedLine(g, bx, by + bh - dadoH, bx + bw, by + bh - dadoH, 1.3, '#3B2C20');

  // Gouache pigment wash on back wall (kills flat vector look)
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.22;
  g.fillStyle = atlas.gouachePattern;
  g.fillRect(bx, by, bw, bh);
  g.restore();

  // 2. Ceiling soffit trapezoid
  g.beginPath();
  g.moveTo(x0, ceilY);
  g.lineTo(x1, ceilY);
  g.lineTo(bx + bw, by);
  g.lineTo(bx, by);
  g.closePath();
  g.fillStyle = isEngine ? '#606E76' : '#C9AE7F';
  g.fill();

  // 3. Perspective floor plane trapezoid (teak planks / iron grating)
  g.beginPath();
  g.moveTo(bx, by + bh);
  g.lineTo(bx + bw, by + bh);
  g.lineTo(x1, floorY);
  g.lineTo(x0, floorY);
  g.closePath();
  g.fillStyle = isEngine ? '#5D6A70' : '#C7995B';
  g.fill();
  g.strokeStyle = isEngine ? '#3D484E' : '#9A6F3B';
  g.lineWidth = 1;
  for (let px = 1; px < 6; px++) {
    const f = px / 6;
    g.beginPath();
    g.moveTo(bx + bw * f, by + bh);
    g.lineTo(x0 + cw * f, floorY);
    g.stroke();
  }

  // 4. Left & right recessed side bulkheads
  g.beginPath();
  g.moveTo(x0, ceilY);
  g.lineTo(bx, by);
  g.lineTo(bx, by + bh);
  g.lineTo(x0, floorY);
  g.closePath();
  g.fillStyle = isEngine ? '#69777F' : '#CFAF7D';
  g.fill();

  g.beginPath();
  g.moveTo(x1, ceilY);
  g.lineTo(bx + bw, by);
  g.lineTo(bx + bw, by + bh);
  g.lineTo(x1, floorY);
  g.closePath();
  g.fillStyle = isEngine ? '#5C6971' : '#C09F6E';
  g.fill();

  // 5. Arched brass portholes on upper decks
  if (cab.portholes > 0) {
    for (let i = 0; i < cab.portholes; i++) {
      const px = bx + ((i + 1) / (cab.portholes + 1)) * bw;
      const py = by + 32;
      drawBrassPorthole(g, px, py, 14, level.vessel);
    }
  }

  // 6. Low-contrast lived-in storytelling background props
  drawBackgroundCabinDetail(g, bx, by, bw, bh, style);

  // 7. 2.5D Shadow-box recess drop-shadow under ceiling & along left wall + baseboard AO
  const topShadow = g.createLinearGradient(0, ceilY, 0, ceilY + 14);
  topShadow.addColorStop(0, 'rgba(12, 16, 26, 0.40)');
  topShadow.addColorStop(1, 'rgba(12, 16, 26, 0)');
  g.fillStyle = topShadow;
  g.fillRect(x0, ceilY, cw, 14);

  const leftShadow = g.createLinearGradient(x0, 0, x0 + 12, 0);
  leftShadow.addColorStop(0, 'rgba(12, 16, 26, 0.28)');
  leftShadow.addColorStop(1, 'rgba(12, 16, 26, 0)');
  g.fillStyle = leftShadow;
  g.fillRect(x0, ceilY, 12, ch);

  const baseAO = g.createLinearGradient(0, by + bh - 8, 0, by + bh);
  baseAO.addColorStop(0, 'rgba(20, 14, 10, 0)');
  baseAO.addColorStop(1, 'rgba(20, 14, 10, 0.28)');
  g.fillStyle = baseAO;
  g.fillRect(bx, by + bh - 8, bw, 8);

  // Crisp sepia bulkhead linework
  drawInkedLine(g, x0, ceilY, x0, floorY, 1.5, '#1A1816');
  drawInkedLine(g, x1, ceilY, x1, floorY, 1.5, '#1A1816');
}

function drawBrassPorthole(g, x, y, r, vessel) {
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = vessel.sky[1];
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = vessel.sea[0];
  g.fillRect(x - r, y + 2, r * 2, r);
  g.fillStyle = 'rgba(255, 250, 232, 0.28)';
  g.beginPath();
  g.moveTo(x - r, y - 4);
  g.lineTo(x + 2, y - r);
  g.lineTo(x + 8, y - r);
  g.lineTo(x - r, y + 2);
  g.fill();
  g.restore();

  g.strokeStyle = '#C9933A';
  g.lineWidth = 3.2;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#1A1816';
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

function drawBackgroundCabinDetail(g, bx, by, bw, bh, style) {
  g.save();
  g.globalAlpha = 0.55;
  g.strokeStyle = '#4B3624';
  g.lineWidth = 1.1;

  if (style === 'saloon' || style === 'dining' || style === 'parlor') {
    // Framed maritime painting & wall wainscoting panels
    const fx = bx + bw * 0.5 - 24;
    g.fillStyle = '#B8C4B8';
    g.fillRect(fx, by + 18, 48, 28);
    g.strokeRect(fx, by + 18, 48, 28);
    g.fillStyle = '#7A422B';
    g.fillRect(bx + 18, by + bh - 22, 34, 22);
    g.strokeRect(bx + 18, by + bh - 22, 34, 22);
  } else if (style === 'mailroom' || style === 'chart' || style === 'bridge') {
    // Mail cubby shelves / sea chart desk
    const sx = bx + bw - 68;
    g.fillStyle = '#9D6B43';
    g.fillRect(sx, by + 18, 50, 42);
    g.strokeRect(sx, by + 18, 50, 42);
    for (let ry = by + 28; ry < by + 58; ry += 10) {
      g.beginPath();
      g.moveTo(sx, ry);
      g.lineTo(sx + 50, ry);
      g.stroke();
    }
  } else if (style === 'boiler' || style === 'engine') {
    // Copper steam pipes & circular pressure gauge
    g.strokeStyle = '#B4763E';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(bx + 16, by + 14);
    g.lineTo(bx + bw - 16, by + 14);
    g.stroke();
    g.fillStyle = '#F3E9D4';
    g.strokeStyle = '#1A1816';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(bx + 36, by + 34, 9, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

function drawGirderSlab(g, x, y, width, height, atlas) {
  g.fillStyle = '#252E38';
  g.fillRect(x, y, width, height);
  g.fillStyle = '#4B5968';
  g.fillRect(x, y, width, 2.5);
  // Biesty cross-section girder ribs every 48px
  g.fillStyle = '#161C24';
  for (let gx = x + 16; gx < x + width - 16; gx += 48) {
    g.fillRect(gx, y + 3, 8, height - 5);
  }
  g.strokeStyle = '#1A1816';
  g.lineWidth = 1.6;
  g.strokeRect(x, y, width, height);
}

function drawAnimatedSkyAndSea(ctx, level, time) {
  const v = level.vessel;

  // Drifting funnel smoke puffs
  const smokeX = v.silhouette === 'liner' ? [450, 620] : v.silhouette === 'paddle' ? [480, 538] : [536];
  ctx.save();
  ctx.fillStyle = 'rgba(248, 240, 224, 0.44)';
  for (const fx of smokeX) {
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.25 + i * 0.25) % 1;
      const sx = fx - p * 118;
      const sy = 96 - p * 34 + Math.sin(time * 2 + i) * 3;
      const r = 10 + p * 22;
      ctx.globalAlpha = (1 - p) * 0.36;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 1.4, r * 0.72, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Spinning crimson stern paddlewheel for PS Magnolia!
  if (v.silhouette === 'paddle') {
    const px = 78;
    const py = 626;
    const r = 56;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-time * 1.4);
    ctx.strokeStyle = '#1A1816';
    ctx.fillStyle = '#B83A2A';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(r - 14, -4, 16, 8);
      ctx.strokeRect(r - 14, -4, 16, 8);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r - 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#E5D8BF';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#E5AC3E';
    ctx.fill();
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Rotating lighthouse beacon beam for MV Eddystone
  if (v.silhouette === 'tender') {
    ctx.save();
    const sweep = Math.sin(time * 0.8) * 0.22;
    const bx = 760;
    const by = 104;
    const grad = ctx.createRadialGradient(bx, by, 4, bx, by, 260);
    grad.addColorStop(0, 'rgba(255, 240, 178, 0.52)');
    grad.addColorStop(1, 'rgba(255, 240, 178, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.arc(bx, by, 260, -0.25 + sweep, 0.14 + sweep);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Layered gouache ocean swells + ice floes (for IB Framling)
  ctx.save();
  for (let row = 0; row < 3; row++) {
    const baseY = 690 + row * 24;
    ctx.fillStyle = v.sea[row];
    ctx.beginPath();
    ctx.moveTo(16, H - 16);
    for (let x = 16; x <= W - 16; x += 28) {
      const y = baseY + Math.sin(x * 0.02 + time * (1.2 + row * 0.35) + row * 2) * (4.5 + row * 1.4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W - 16, H - 16);
    ctx.closePath();
    ctx.fill();

    // Cream foam wave crest lines
    ctx.strokeStyle = 'rgba(246, 237, 217, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 36; x <= W - 40; x += 96) {
      const y = baseY + Math.sin(x * 0.02 + time * (1.2 + row * 0.35) + row * 2) * 4.5 + 1;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 20, y - 3, x + 42, y + 1);
    }
    ctx.stroke();
  }

  // Drifting pack-ice floes for IB Framling
  if (v.silhouette === 'icebreaker') {
    ctx.fillStyle = '#E6F1F5';
    ctx.strokeStyle = '#6E8EA0';
    ctx.lineWidth = 1.5;
    for (const [ix, iy, iw] of [[126, 706, 74], [380, 728, 92], [860, 712, 86], [1124, 724, 78]]) {
      const ox = ix + Math.sin(time * 0.6 + ix) * 6;
      ctx.beginPath();
      ctx.moveTo(ox, iy);
      ctx.lineTo(ox + iw * 0.25, iy - 6);
      ctx.lineTo(ox + iw * 0.85, iy - 5);
      ctx.lineTo(ox + iw, iy + 2);
      ctx.lineTo(ox + iw * 0.8, iy + 8);
      ctx.lineTo(ox + iw * 0.12, iy + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawLifeboatExit(ctx, level, lowered, time) {
  const ex = level.exit.x;
  const ey = lowered ? 242 : 196;
  const pulse = 0.86 + 0.14 * Math.sin(time * 3.6);

  ctx.save();
  // Exclusive Sea-Emerald (#5CE0A8) boarding halo — only emerald element on screen!
  const beam = ctx.createRadialGradient(ex, ey - 8, 8, ex, ey - 8, 96);
  beam.addColorStop(0, `rgba(255, 244, 184, ${(0.55 * pulse).toFixed(3)})`);
  beam.addColorStop(0.45, `rgba(92, 224, 168, ${(0.36 * pulse).toFixed(3)})`);
  beam.addColorStop(1, 'rgba(92, 224, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.arc(ex, ey - 8, 96, 0, Math.PI * 2);
  ctx.fill();

  // Curved steel davit cranes
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(ex - 44, 228);
  ctx.quadraticCurveTo(ex - 48, 164, ex - 28, 156);
  ctx.moveTo(ex + 44, 228);
  ctx.quadraticCurveTo(ex + 48, 164, ex + 28, 156);
  ctx.stroke();

  // Suspension ropes
  ctx.strokeStyle = '#5E4834';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ex - 28, 156);
  ctx.lineTo(ex - 28, ey - 4);
  ctx.moveTo(ex + 28, 156);
  ctx.lineTo(ex + 28, ey - 4);
  ctx.stroke();

  // Crisp White & Crimson Lifeboat Hull
  ctx.beginPath();
  ctx.moveTo(ex - 42, ey - 4);
  ctx.lineTo(ex + 42, ey - 4);
  ctx.quadraticCurveTo(ex + 34, ey + 20, ex + 22, ey + 20);
  ctx.lineTo(ex - 22, ey + 20);
  ctx.quadraticCurveTo(ex - 34, ey + 20, ex - 42, ey - 4);
  ctx.closePath();
  ctx.fillStyle = '#F7F1E2';
  ctx.fill();
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Crimson gunwale stripe
  ctx.fillStyle = '#C84032';
  ctx.fillRect(ex - 36, ey - 2, 72, 5);

  // If won, draw the stowaway waving bright saffron scarf aboard the lowered lifeboat!
  if (lowered) {
    ctx.fillStyle = '#FFF8E6';
    ctx.beginPath();
    ctx.arc(ex - 6, ey - 14, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 2, ey - 9);
    ctx.quadraticCurveTo(ex + 14, ey - 17, ex + 28, ey - 11 + Math.sin(time * 6) * 3);
    ctx.stroke();
    ctx.strokeStyle = '#FFC83D';
    ctx.lineWidth = 4.5;
    ctx.stroke();
  }

  // Sea-Emerald exit lantern & crisp architectural placard
  ctx.fillStyle = '#5CE0A8';
  ctx.beginPath();
  ctx.arc(ex, 148, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Clean unboxed architectural callout pill above davits
  ctx.fillStyle = '#124637';
  ctx.fillRect(ex - 54, 118, 108, 20);
  ctx.strokeStyle = '#5CE0A8';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(ex - 54, 118, 108, 20);
  ctx.fillStyle = '#F6FFF9';
  ctx.font = '700 10.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LIFEBOAT EXIT', ex, 132);
  ctx.restore();
}

function drawCabinLightingAndLamps(ctx, level, grid, mode, time) {
  const showBadges = mode !== 'won';
  for (const cab of level.cabins) {
    const cx = Math.round((cab.x0 + cab.x1) * 0.5);
    const ly = cab.ceilY + 14;
    const cw = cab.x1 - cab.x0;
    const ch = cab.floorY - cab.ceilY;

    // Pick left or right corner for status badge away from ladders & breaker conduits
    const leftBlocked = level.links.some((l) => (l.fromDeck === cab.deck || l.toDeck === cab.deck) && l.x < cab.x0 + 110)
      || grid.circuits.some((c) => c.breakerCabinId === cab.id && c.breakerX < cab.x0 + 110);
    const badgeX = leftBlocked ? cab.x1 - 14 : cab.x0 + 14;
    const badgeAlign = leftBlocked ? 'right' : 'left';

    ctx.save();
    ctx.beginPath();
    ctx.rect(cab.x0 + 1, cab.ceilY + 1, cw - 2, ch - 2);
    ctx.clip();

    if (cab.state === 'DARK') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(26, 45, 76, 0.78)';
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(18, 34, 58, 0.34)';
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);

      if (showBadges) {
        ctx.fillStyle = 'rgba(154, 228, 224, 0.84)';
        ctx.font = '700 9.5px Consolas, monospace';
        ctx.textAlign = badgeAlign;
        ctx.fillText('SHADOW · SAFE', badgeX, cab.ceilY + 18);
      }
    } else if (cab.state === 'SURGE') {
      const flick = 0.92 + 0.08 * Math.sin(time * 42);
      const grad = ctx.createRadialGradient(cx, ly + 8, 6, cx, ly + 46, cw * 0.78);
      grad.addColorStop(0, `rgba(255, 248, 204, ${(0.72 * flick).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255, 198, 74, ${(0.40 * flick).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(244, 152, 42, 0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);

      ctx.strokeStyle = 'rgba(255, 238, 150, 0.85)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + time * 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 10, ly + 6 + Math.sin(a) * 10);
        ctx.lineTo(cx + Math.cos(a) * 24, ly + 6 + Math.sin(a) * 24);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 214, 96, 0.78)';
      ctx.lineWidth = 1.5;
      for (let r = 18; r <= 44; r += 13) {
        ctx.beginPath();
        ctx.arc(cx, ly + 6, r + ((time * 18) % 10), 0.25 * Math.PI, 0.75 * Math.PI);
        ctx.stroke();
      }
      if (showBadges) {
        ctx.fillStyle = '#8F3214';
        ctx.font = '700 9.5px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText('SURGE · LURE', cab.x1 - 14, cab.ceilY + 18);
      }
    } else {
      // Normal LIT danger cabin: warm honey tungsten downward pool
      const pool = ctx.createRadialGradient(cx, ly + 6, 8, cx, ly + 58, cw * 0.65);
      pool.addColorStop(0, 'rgba(255, 232, 162, 0.42)');
      pool.addColorStop(0.6, 'rgba(236, 178, 84, 0.12)');
      pool.addColorStop(1, 'rgba(140, 86, 40, 0.06)');
      ctx.fillStyle = pool;
      ctx.fillRect(cab.x0, cab.ceilY, cw, ch);
    }

    // Ceiling brass sconce fixture
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, cab.ceilY);
    ctx.lineTo(cx, ly);
    ctx.stroke();

    ctx.fillStyle = cab.state === 'DARK' ? '#495B6E' : '#C9933A';
    ctx.beginPath();
    ctx.arc(cx, ly, 9, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cab.state === 'DARK' ? '#243448' : cab.state === 'SURGE' ? '#FFFCE0' : '#FFE48E';
    ctx.beginPath();
    ctx.arc(cx, ly + 4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}

function drawConduitPipesAndBreakers(ctx, level, grid, player, time) {
  for (const c of grid.circuits) {
    const cab = level.cabins.find((r) => r.id === c.breakerCabinId);
    if (!cab) continue;
    const isNear = player.deck === c.breakerDeck && Math.abs(player.x - c.breakerX) <= 48;
    const highlight = c.active || isNear || grid.hoveredCircuitId === c.id;

    // 1. Darkened branch conduit (cold muted slate when active, antique brass idle)
    drawPipePolyline(
      ctx,
      c.route.darkPoints,
      c.active ? '#465B72' : '#7E6542',
      c.active ? 3.5 : 3.2,
      false,
      null,
      time,
    );

    // 2. Surge branch conduit (blazing molten gold/teal with directional flow chevrons » » »!)
    drawPipePolyline(
      ctx,
      c.route.surgePoints,
      c.active ? c.palette.stroke : (highlight ? c.palette.stroke : '#9B7640'),
      c.active ? 5.6 : 3.8,
      c.active || isNear,
      c.palette,
      time,
    );

    // 3. Wall-mounted Brass Fuse Box (34x44px) with Roman Numeral Plaque & physical Shunt Pin
    const bx = c.breakerX;
    const by = cab.floorY - 62;

    ctx.save();
    // Contact shadow behind fuse cabinet
    ctx.fillStyle = 'rgba(12, 16, 26, 0.35)';
    ctx.fillRect(bx - 14, by - 19, 32, 42);

    // Brass cabinet body
    ctx.fillStyle = c.active ? '#D99E38' : '#B58334';
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 1.8;
    ctx.fillRect(bx - 16, by - 21, 32, 42);
    ctx.strokeRect(bx - 16, by - 21, 32, 42);

    // Inner recessed slate face
    ctx.fillStyle = '#242C36';
    ctx.fillRect(bx - 11, by - 11, 22, 26);

    // Roman numeral circuit plaque at top
    ctx.fillStyle = c.palette.badge;
    ctx.fillRect(bx - 11, by - 19, 22, 10);
    ctx.fillStyle = '#FFF7DF';
    ctx.font = '700 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.id, bx, by - 11);

    // Knife-switch toggle lever (UP = normal, DOWN = shunted)
    ctx.strokeStyle = c.active ? '#FFE07A' : '#C9382C';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx, by + 2);
    ctx.lineTo(bx + (c.active ? 7 : -6), by + (c.active ? 11 : -6));
    ctx.stroke();

    // If pinned with a Brass Shunt Pin, draw gleaming slotted pin!
    if (c.active && c.pinned) {
      ctx.fillStyle = '#FFE47A';
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 1.2;
      ctx.fillRect(bx - 5, by + 13, 10, 5);
      ctx.strokeRect(bx - 5, by + 13, 10, 5);
    } else if (c.active && !c.pinned) {
      // Diegetic countdown arc for temporary 12.5s manual flip
      const ratio = Math.max(0, c.timer / c.maxTimer);
      ctx.strokeStyle = '#FFE07A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(bx, by + 2, 16, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio);
      ctx.stroke();
    }

    // Matching miniature Roman plaque near the surged ceiling lamp so pairing is 100% instant
    const surgeCab = level.cabins.find((r) => r.id === c.surgeCabinId);
    if (surgeCab) {
      const lx = c.route.surgeLampX + 16;
      const ly = surgeCab.ceilY + 11;
      ctx.fillStyle = c.active ? c.palette.stroke : '#6E5739';
      ctx.fillRect(lx - 8, ly - 6, 16, 12);
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(lx - 8, ly - 6, 16, 12);
      ctx.fillStyle = '#FFF8E2';
      ctx.font = '700 8.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(c.id, lx, ly + 3);
    }

    ctx.restore();
  }
}

function drawPipePolyline(ctx, pts, color, width, glowing, palette, time) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (glowing && palette) {
    ctx.strokeStyle = palette.glow;
    ctx.lineWidth = width + 6;
    tracePoly(ctx, pts);
    ctx.stroke();
  }

  // Sepia ink outer border
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = width + 2.2;
  tracePoly(ctx, pts);
  ctx.stroke();

  // Brass pipe body
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  tracePoly(ctx, pts);
  ctx.stroke();

  if (glowing && palette) {
    // Animated molten current chevrons/beads flowing from Breaker → Surged Lamp
    ctx.strokeStyle = palette.core;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = -time * 48;
    tracePoly(ctx, pts);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw bold directional arrows (») along horizontal slab segment so static screenshots read A » » » B!
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 65) continue;
      const dx = (b.x - a.x) / len;
      const dy = (b.y - a.y) / len;
      const nx = -dy;
      const ny = dx;
      const count = Math.max(2, Math.floor(len / 72));
      for (let k = 1; k <= count; k++) {
        const f = ((k / (count + 1)) + (time * 0.12) % (1 / (count + 1)));
        const px = a.x + (b.x - a.x) * Math.min(0.92, f);
        const py = a.y + (b.y - a.y) * Math.min(0.92, f);
        ctx.strokeStyle = '#1A1816';
        ctx.lineWidth = 3.2;
        drawChevron(ctx, px, py, dx, dy, nx, ny, 5.5);
        ctx.strokeStyle = palette.core;
        ctx.lineWidth = 1.8;
        drawChevron(ctx, px, py, dx, dy, nx, ny, 5.5);
      }
    }
  }
  ctx.restore();
}

function tracePoly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
}

function drawChevron(ctx, px, py, dx, dy, nx, ny, s) {
  ctx.beginPath();
  ctx.moveTo(px - dx * s + nx * s, py - dy * s + ny * s);
  ctx.lineTo(px + dx * s * 0.4, py + dy * s * 0.4);
  ctx.lineTo(px - dx * s - nx * s, py - dy * s - ny * s);
  ctx.stroke();
}

function drawDoorsAndVerticalLinks(ctx, level, player) {
  // Bulkhead doors & doorway arches
  for (const door of level.doors) {
    const cab = level.cabins.find((c) => c.deck === door.deck);
    if (!cab) continue;
    const archTop = cab.floorY - 76;
    ctx.save();
    ctx.fillStyle = '#3B281B';
    ctx.fillRect(door.x - 4, archTop - 4, 8, 80);
    if (!door.open) {
      ctx.fillStyle = door.kind === 'bulkhead' ? '#586772' : '#7D482A';
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 2;
      ctx.fillRect(door.x - 5, archTop, 10, 76);
      ctx.strokeRect(door.x - 5, archTop, 10, 76);
      // Brass porthole/handle on closed door
      ctx.fillStyle = '#E5AC3E';
      ctx.beginPath();
      ctx.arc(door.x, archTop + 38, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Open archway lintel
      ctx.fillStyle = '#241B15';
      ctx.fillRect(door.x - 5, archTop - 5, 10, 8);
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
      // Brass floor hatch frame in ceiling slab + drop-ladder rungs
      ctx.fillStyle = '#E5AC3E';
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 1.8;
      ctx.fillRect(link.x - 20, topY - 4, 40, 10);
      ctx.strokeRect(link.x - 20, topY - 4, 40, 10);
      ctx.strokeStyle = '#6C563C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(link.x - 10, topY + 6);
      ctx.lineTo(link.x - 10, botY);
      ctx.moveTo(link.x + 10, topY + 6);
      ctx.lineTo(link.x + 10, botY);
      for (let ry = topY + 20; ry < botY - 8; ry += 18) {
        ctx.moveTo(link.x - 10, ry);
        ctx.lineTo(link.x + 10, ry);
      }
      ctx.stroke();
    } else if (link.kind === 'stairs') {
      // Angled 1920s wrought-iron companionway staircase
      const sx1 = link.x - 18;
      const sx2 = link.x + 18;
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx1, botY);
      ctx.lineTo(sx2, topY);
      ctx.moveTo(sx1 + 10, botY);
      ctx.lineTo(sx2 + 10, topY);
      ctx.stroke();
      ctx.strokeStyle = '#C9933A';
      ctx.lineWidth = 1.6;
      const steps = 8;
      for (let i = 1; i < steps; i++) {
        const f = i / steps;
        const rx = sx1 + (sx2 - sx1) * f;
        const ry = botY + (topY - botY) * f;
        ctx.beginPath();
        ctx.moveTo(rx - 2, ry);
        ctx.lineTo(rx + 12, ry);
        ctx.stroke();
      }
    } else {
      // Riveted iron hold ladder
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(link.x - 10, topY);
      ctx.lineTo(link.x - 10, botY);
      ctx.moveTo(link.x + 10, topY);
      ctx.lineTo(link.x + 10, botY);
      for (let ry = topY + 14; ry < botY - 6; ry += 16) {
        ctx.moveTo(link.x - 10, ry);
        ctx.lineTo(link.x + 10, ry);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPatrolTickCues(ctx, guards) {
  // Subtle brass floor patrol turnaround markers so players can learn patrol routes at a glance
  ctx.save();
  for (const g of guards) {
    ctx.strokeStyle = 'rgba(242, 193, 78, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(g.patrolMin, g.floorY - 3);
    ctx.lineTo(g.patrolMax, g.floorY - 3);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(242, 193, 78, 0.55)';
    for (const px of [g.patrolMin, g.patrolMax]) {
      ctx.beginPath();
      ctx.arc(px, g.floorY - 3, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawVisionConesAndShadowWedges(ctx, guards, atlas) {
  for (const g of guards) {
    if (!g.cone || g.cone.points.length < 2) continue;
    const { origin, points, range, shadowWedges } = g.cone;
    const isAlert = g.state === 'alert';
    const isSusp = g.state === 'suspicious' || g.suspicion >= 0.25;

    ctx.save();
    // Build clipped visibility polygon path
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    for (const pt of points) ctx.lineTo(pt.x, pt.y);
    ctx.closePath();

    // Pass A: High-contrast Volumetric radial fill (readable even in bright honey cabins at 250px!)
    const grad = ctx.createRadialGradient(origin.x, origin.y, 6, origin.x, origin.y, range);
    if (isAlert) {
      grad.addColorStop(0, 'rgba(236, 44, 34, 0.58)');
      grad.addColorStop(0.65, 'rgba(232, 54, 38, 0.34)');
      grad.addColorStop(1, 'rgba(232, 54, 38, 0.08)');
    } else if (isSusp) {
      grad.addColorStop(0, 'rgba(255, 114, 24, 0.54)');
      grad.addColorStop(0.65, 'rgba(255, 118, 28, 0.32)');
      grad.addColorStop(1, 'rgba(255, 118, 28, 0.07)');
    } else {
      grad.addColorStop(0, 'rgba(255, 184, 48, 0.44)');
      grad.addColorStop(0.65, 'rgba(246, 162, 42, 0.27)');
      grad.addColorStop(1, 'rgba(240, 152, 36, 0.06)');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Pass B: Denser Fresnel lithographic diagonal hatch inside cone (9px spacing)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = isAlert
      ? 'rgba(255, 62, 42, 0.30)'
      : isSusp
        ? 'rgba(244, 96, 26, 0.30)'
        : 'rgba(226, 98, 34, 0.26)';
    ctx.lineWidth = 1.1;
    const minX = origin.x - range;
    const maxX = origin.x + range;
    for (let hx = minX - 140; hx < maxX + 140; hx += 9) {
      ctx.beginPath();
      ctx.moveTo(hx, origin.y - 120);
      ctx.lineTo(hx + 110, origin.y + 120);
      ctx.stroke();
    }
    ctx.restore();

    // Pass C: Crisp ligne-claire cone boundary rays
    const edgeColor = isAlert ? '#FF241A' : isSusp ? '#FF481C' : '#E65E22';
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 2.2;
    const first = points[0];
    const last = points[points.length - 1];
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(first.x, first.y);
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(last.x, last.y);
    ctx.stroke();

    // Subtle dashed outer perimeter
    ctx.strokeStyle = isAlert ? 'rgba(255, 46, 36, 0.65)' : 'rgba(230, 104, 46, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      if (i === 0) ctx.moveTo(points[i].x, points[i].y);
      else ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Pass D: Cast Safe Shadow Wedges behind occluding cover trunks/wardrobes!
    for (const w of shadowWedges) {
      ctx.beginPath();
      ctx.moveTo(w.poly[0].x, w.poly[0].y);
      for (let i = 1; i < w.poly.length; i++) ctx.lineTo(w.poly[i].x, w.poly[i].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(14, 24, 44, 0.42)';
      ctx.fill();
      ctx.fillStyle = atlas.hatchPattern;
      ctx.fill();

      // Warm lit rim on cover's guard-facing edge proving raycast contact
      ctx.strokeStyle = 'rgba(255, 232, 162, 0.90)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(w.frontEdge.x, w.frontEdge.y1);
      ctx.lineTo(w.frontEdge.x, w.frontEdge.y2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawCoversAndActors(ctx, state) {
  const { level, player, guards, time } = state;

  // Draw unoccupied cover props first
  for (const cov of level.covers) {
    if (player.inCoverId === cov.id) continue;
    drawCoverProp(ctx, cov, level, false);
  }

  // Draw Last-Seen Chalk Ghost silhouettes (for near-miss recovery clarity!)
  for (const g of guards) {
    if (g.lastSeenGhost && g.lastSeenGhost.alpha > 0.05) {
      drawLastSeenGhost(ctx, g, g.lastSeenGhost);
    }
  }

  // Draw Officers
  for (const g of guards) {
    drawOfficer(ctx, g, time);
  }

  // Draw Stowaway (if not won on lifeboat)
  if (state.mode !== 'won') {
    drawStowaway(ctx, player, time);
  }

  // Draw occupied cover prop on TOP at 55% cutaway translucency so player stays clearly visible behind cover!
  if (player.inCoverId) {
    const occ = level.covers.find((c) => c.id === player.inCoverId);
    if (occ) drawCoverProp(ctx, occ, level, true);
  }
}

function drawCoverProp(ctx, cov, level, occupied) {
  const cab = level.cabins.find((c) => c.deck === cov.deck);
  if (!cab) return;
  const x = cov.x - cov.w * 0.5;
  const y = cab.floorY - cov.h;

  ctx.save();
  // Grounded 2-tier contact AO shadow
  ctx.fillStyle = 'rgba(12, 14, 22, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cov.x, cab.floorY - 1, cov.w * 0.56, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (occupied) {
    ctx.globalAlpha = 0.28;
  }

  if (cov.kind === 'trunk' || cov.kind === 'crate') {
    // High-contrast Oxblood-Leather & Brass Steamer Trunk / Maritime Striped Crate
    ctx.fillStyle = cov.kind === 'trunk' ? '#9C2F28' : '#2E5664';
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, cov.w, cov.h);
    ctx.fillStyle = cov.kind === 'trunk' ? '#BE4238' : '#417080';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 5); ctx.lineTo(x + cov.w + 5, y - 5); ctx.lineTo(x + cov.w, y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeRect(x, y, cov.w, cov.h);
    ctx.fillStyle = '#F5C44C';
    ctx.fillRect(x + 7, y, 5, cov.h);
    ctx.fillRect(x + cov.w - 12, y, 5, cov.h);
    ctx.fillRect(cov.x - 5, y + 6, 10, 6);
  } else if (cov.kind === 'wardrobe') {
    // Deep Teal-Velvet Draped Wardrobe (pops crisply against sage/cream walls!)
    ctx.fillStyle = '#1C4D58';
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, cov.w, cov.h);
    ctx.strokeRect(x, y, cov.w, cov.h);
    ctx.strokeStyle = '#F2C14E';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x + 5, y + 5, cov.w * 0.5 - 7, cov.h - 10);
    ctx.strokeRect(x + cov.w * 0.5 + 2, y + 5, cov.w * 0.5 - 7, cov.h - 10);
  } else if (cov.kind === 'boiler') {
    ctx.fillStyle = '#C4682E';
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, cov.w, cov.h, [10, 10, 2, 2]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F5C44C';
    ctx.fillRect(x + 4, y + 10, cov.w - 8, 4.5);
    ctx.fillRect(x + 4, y + cov.h - 12, cov.w - 8, 4.5);
  } else {
    ctx.fillStyle = cov.kind === 'canvas' ? '#F0E6CE' : '#8A2838';
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y + 4, cov.w, cov.h - 4, [8, 8, 2, 2]); ctx.fill(); ctx.stroke();
    if (cov.kind === 'canvas') {
      ctx.fillStyle = '#C84032';
      ctx.fillRect(x + 3, y + 14, cov.w - 6, 5);
    }
  }

  ctx.restore();

  // When occupied, draw crisp dashed seafoam cover bracket & tiny HIDDEN pill
  if (occupied) {
    ctx.save();
    ctx.strokeStyle = '#9AE4E0';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(x - 3, y - 6, cov.w + 6, cov.h + 7);
    ctx.setLineDash([]);
    ctx.fillStyle = '#13323C';
    ctx.fillRect(cov.x - 24, y - 22, 48, 13);
    ctx.fillStyle = '#9AE4E0';
    ctx.font = '700 8.5px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', cov.x, y - 12.5);
    ctx.restore();
  }
}

function drawStowaway(ctx, p, time) {
  const x = p.x;
  const y = p.floorY;
  const dir = p.dir || 1;
  const crouched = p.crouched;
  const stride = Math.sin(p.walkPhase) * (p.vx !== 0 ? 7 : 0);

  ctx.save();
  // Contact AO ellipse
  ctx.fillStyle = 'rgba(10, 14, 24, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, crouched ? 15 : 12, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Luminous cool seafoam-cyan stealth halo when hidden/dark so stowaway NEVER vanishes at 250px!
  if (p.hidden) {
    const aura = ctx.createRadialGradient(x, y - 22, 4, x, y - 22, 34);
    aura.addColorStop(0, 'rgba(130, 224, 226, 0.30)');
    aura.addColorStop(1, 'rgba(130, 224, 226, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y - 22, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(x, y);
  ctx.scale(dir, 1);

  const headY = crouched ? -29 : -44;
  const torsoTop = crouched ? -22 : -35;
  const torsoBot = crouched ? -7 : -12;

  // Boots / legs
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, torsoBot);
  ctx.lineTo(-4 - stride, -2);
  ctx.moveTo(4, torsoBot);
  ctx.lineTo(5 + stride, -2);
  ctx.stroke();

  // Slate-teal maritime wool trenchcoat (lifted slightly in dark for clean figure-ground pop)
  ctx.fillStyle = p.hidden ? '#2B5672' : '#1E3D52';
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, torsoBot + 2);
  ctx.lineTo(-7, torsoTop);
  ctx.lineTo(8, torsoTop + (crouched ? 2 : 0));
  ctx.lineTo(12, torsoBot + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp cool back-rim highlight when in dark/cover
  if (p.hidden) {
    ctx.strokeStyle = '#B2ECEB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, torsoBot);
    ctx.lineTo(-6, torsoTop);
    ctx.stroke();
  }

  // Radiant Saffron Scarf (#FFC83D / #FFF1A8 — 10:1 contrast in dark Prussian cabins!)
  const flutter = Math.sin(time * 5 + p.walkPhase) * 3;
  ctx.fillStyle = '#FFC83D';
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-4, torsoTop + 1);
  ctx.quadraticCurveTo(-18, torsoTop + 5 + flutter, -28, torsoTop + 11 - flutter * 0.5);
  ctx.lineTo(-24, torsoTop + 18 - flutter * 0.5);
  ctx.quadraticCurveTo(-13, torsoTop + 11 + flutter, 7, torsoTop + 5);
  ctx.lineTo(7, torsoTop - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#FFF1A8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-4, torsoTop + 3);
  ctx.lineTo(-20, torsoTop + 10);
  ctx.stroke();

  // Head & Lit Profile
  ctx.fillStyle = '#ECCAA4';
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(2, headY, 6.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // High-contrast Ivory Sailor Cap (#FFF8E6)
  ctx.fillStyle = '#FFF8E6';
  ctx.beginPath();
  ctx.ellipse(1, headY - 5, 9.5, 4.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1A1816';
  ctx.fillRect(3, headY - 4, 8, 2.5);

  ctx.restore();
}

function drawOfficer(ctx, g, time) {
  const x = g.x;
  const y = g.floorY;
  const dir = g.dir || 1;
  const stride = Math.sin(g.walkPhase) * 6.5;

  ctx.save();
  // Contact AO ellipse
  ctx.fillStyle = 'rgba(10, 14, 24, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, 14, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Navy uniform trousers & heavy boots
  ctx.strokeStyle = '#1B2330';
  ctx.lineWidth = g.arch.heavyBoots ? 5.6 : 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -17);
  ctx.lineTo(-5 - stride, -2);
  ctx.moveTo(4, -17);
  ctx.lineTo(5 + stride, -2);
  ctx.stroke();

  // Double-breasted Vermilion-Oxblood (or Purser ivory w/ navy lapels) Tunic
  const broad = g.arch.heavyBoots ? 13 : 11;
  ctx.fillStyle = g.arch.coatColor;
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-broad, -15);
  ctx.lineTo(-broad + 2, -41);
  ctx.lineTo(broad - 1, -41);
  ctx.lineTo(broad + 1, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Contrasting lapel / sash & brass double-breasted belt (ensures White Purser pops on cream walls!)
  ctx.fillStyle = g.arch.lapelColor ?? '#1B2330';
  ctx.fillRect(-broad + 2, -41, 6, 16);
  ctx.fillRect(-broad + 1, -25, broad * 2 - 1, 4);
  ctx.fillStyle = '#F2C14E';
  ctx.fillRect(-broad + 1, -24, broad * 2 - 1, 2.2);
  for (const by of [-36, -30]) {
    ctx.fillRect(2, by, 2.6, 2.6);
    ctx.fillRect(6, by, 2.6, 2.6);
  }

  // Extended arm holding gleaming Brass Bullseye Lantern
  ctx.strokeStyle = g.arch.coatColor;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(4, -36);
  ctx.lineTo(13, -34);
  ctx.stroke();

  ctx.fillStyle = '#F4CC6B';
  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 1.6;
  ctx.fillRect(11, -39, 7, 10);
  ctx.strokeRect(11, -39, 7, 10);
  ctx.fillStyle = '#FFF7CE';
  ctx.fillRect(16, -37, 3, 6);

  // Head
  ctx.fillStyle = '#E8C29C';
  ctx.beginPath();
  ctx.arc(1, -48, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic Crisp Ivory Peaked Officer Cap + Gold Crest
  ctx.fillStyle = g.arch.capColor;
  ctx.beginPath();
  ctx.moveTo(-9, -53);
  ctx.lineTo(11, -53);
  ctx.lineTo(8, -60);
  ctx.lineTo(-7, -59);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#161E2B';
  ctx.fillRect(2, -54, 11, 3);
  ctx.fillStyle = '#F2C14E';
  ctx.beginPath();
  ctx.arc(4, -56.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Diegetic Semicircular Suspicion Arc & ? / ! badge directly above cap
  if (g.suspicion > 0.05 || g.state === 'investigate' || g.state === 'alert') {
    const gy = y - 74;
    const fill = g.state === 'alert' ? 1 : Math.max(g.suspicion, g.state === 'investigate' ? 0.35 : 0);
    const col = g.state === 'alert' ? '#E63228' : '#FFB026';

    ctx.fillStyle = 'rgba(26, 24, 22, 0.78)';
    ctx.beginPath();
    ctx.arc(x, gy, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = col;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(x, gy, 12, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * fill);
    ctx.stroke();

    ctx.fillStyle = '#FFF8E2';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(g.state === 'alert' || g.suspicion >= 0.55 ? '!' : '?', x, gy + 1);

    if (g.calloutText) {
      const tw = Math.max(78, g.calloutText.length * 6.8 + 16);
      const bx = x - tw * 0.5;
      const by = gy - 33;
      ctx.fillStyle = '#FAF2DF';
      ctx.strokeStyle = '#4A3726';
      ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, tw, 18);
      ctx.strokeRect(bx, by, tw, 18);
      // Tiny speech pointer notch
      ctx.beginPath();
      ctx.moveTo(x - 4, by + 18); ctx.lineTo(x, by + 22); ctx.lineTo(x + 4, by + 18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1A1816';
      ctx.font = 'italic 700 10.5px Georgia, serif';
      ctx.fillText(g.calloutText, x, by + 9.5);
    }
  }

  ctx.restore();
}

function drawLastSeenGhost(ctx, guard, ghost) {
  ctx.save();
  ctx.globalAlpha = ghost.alpha;
  const x = ghost.x;
  const y = ghost.floorY;

  // Faint dotted gaze line from investigating officer to last-seen ghost
  ctx.strokeStyle = 'rgba(255, 214, 132, 0.52)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.floorY - 40);
  ctx.lineTo(x, y - 26);
  ctx.stroke();

  // Dashed chalk-ivory silhouette of the stowaway's last-seen pose
  ctx.strokeStyle = '#AEEBE8';
  ctx.fillStyle = 'rgba(174, 235, 232, 0.16)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 3]);
  const h = ghost.crouched ? 30 : 46;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - h, 20, h - 2, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - h - 5, 6.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(18, 28, 42, 0.88)';
  ctx.fillRect(x - 32, y - h - 25, 64, 13);
  ctx.fillStyle = '#D8F9F6';
  ctx.font = '700 8.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LAST SEEN', x, y - h - 15.5);
  ctx.restore();
}

function drawAcousticsAndRipples(ctx, acoustics, time) {
  ctx.save();
  // Clip acoustic rings strictly inside cutaway hull interior so ripples never bleed into the ocean!
  ctx.beginPath();
  ctx.rect(118, 228, 1008, 444);
  ctx.clip();

  // 1. Floor rings (guard steps, player sprint/creep, coin clinks, surge chimes)
  for (const r of acoustics.floorRings) {
    const a = Math.max(0, r.life / r.maxLife);
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = a * 0.85;
    ctx.lineWidth = r.kind === 'coin' || r.kind === 'surge' || r.kind === 'alert' ? 2.2 : 1.5;
    if (r.kind === 'sprint') ctx.setLineDash([5, 4]);
    ctx.beginPath();
    if (r.kind === 'guard' || r.kind === 'sprint' || r.kind === 'creep') {
      ctx.ellipse(r.x, r.y, r.r, Math.max(3, r.r * 0.24), 0, 0, Math.PI * 2);
    } else {
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 2. Through-Slab Ceiling-Joist Footstep Ripples (3 bold concentric downward arcs!)
  for (const c of acoustics.ceilingRipples) {
    const prog = c.age / c.maxAge;
    const alpha = Math.max(0, 1 - prog);
    for (let k = 0; k < 3; k++) {
      const r = 10 + k * 12 + prog * (c.maxR - 24);
      ctx.globalAlpha = alpha * (0.92 - k * 0.2);
      ctx.strokeStyle = c.urgent ? '#FF9838' : '#F2B644';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();

      ctx.strokeStyle = '#FFF4D4';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
    }
  }

  // 3. Falling plaster/rust dust motes beneath patrolling boots
  for (const m of acoustics.dustMotes) {
    ctx.globalAlpha = Math.max(0, (m.life / m.maxLife) * 0.78);
    ctx.fillStyle = '#EFE2C4';
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Arcing & landed Brass Coin Decoys
  ctx.globalAlpha = 1;
  for (const coin of acoustics.coins) {
    if (!coin.landed) {
      // Faint dotted arc trajectory behind tossed coin
      ctx.strokeStyle = 'rgba(255, 224, 122, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(coin.startX, coin.startY);
      ctx.quadraticCurveTo((coin.startX + coin.targetX) * 0.5, Math.min(coin.startY, coin.floorY) - 44, coin.x, coin.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = '#FFE07A';
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawContextInteractHint(ctx, state) {
  if (state.mode !== 'playing' || !state.player.interactHint) return;
  const p = state.player;
  const tx = p.x;
  const ty = p.floorY - (p.crouched ? 50 : 68);
  const text = p.interactHint;

  ctx.save();
  ctx.font = '700 10px Consolas, monospace';
  const tw = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(26, 24, 22, 0.84)';
  ctx.strokeStyle = '#E5AC3E';
  ctx.lineWidth = 1.2;
  ctx.fillRect(tx - tw * 0.5, ty - 14, tw, 17);
  ctx.strokeRect(tx - tw * 0.5, ty - 14, tw, 17);
  ctx.fillStyle = '#FFF5D6';
  ctx.textAlign = 'center';
  ctx.fillText(text, tx, ty - 2);
  ctx.restore();
}

function drawParchmentPlateBorder(ctx) {
  ctx.save();
  ctx.fillStyle = '#F3E9D4';
  ctx.fillRect(0, 0, W, 16);
  ctx.fillRect(0, H - 16, W, 16);
  ctx.fillRect(0, 0, 16, H);
  ctx.fillRect(W - 16, 0, 16, H);

  // Double etched architectural plate border
  ctx.strokeStyle = '#5E4834';
  ctx.lineWidth = 2;
  ctx.strokeRect(11, 11, W - 22, H - 22);
  ctx.strokeStyle = '#B58E4C';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(16, 16, W - 32, H - 32);

  // Brass corner rivets
  ctx.fillStyle = '#B58E4C';
  for (const [rx, ry] of [[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
