// Master cutaway render coordinator + actor layer: blueprint patrol tracks, true raycast-clipped
// Fresnel-hatched vision cones & dark cover shadow pockets, sculpted Stowaway & 4 Officer archetypes,
// brass-rimmed radial suspicion gauges, LAST SEEN chalk ghosts, and through-ceiling footstep arcs.

import { createSurfaceAtlas } from './surface-textures.js';
import { W, H, bakeStaticBackdrop, drawAnimatedSkyAndSea, drawLifeboatExit, drawParchmentPlateBorder } from './render-hull.js';
import { drawCabinLightingAndLamps, drawConduitPipesAndBreakers, drawDoorsAndVerticalLinks, drawCoverProp } from './render-cabins.js';
import { renderTopHudOnCanvas } from './hud-manifest.js';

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
    if (state.shake > 0.1) {
      ctx.translate(Math.sin(state.time * 58) * state.shake, Math.cos(state.time * 47) * state.shake * 0.6);
    }

    ctx.drawImage(staticPlate, 0, 0);

    ctx.save();
    ctx.beginPath(); ctx.rect(16, 16, W - 32, H - 32); ctx.clip();

    drawAnimatedSkyAndSea(ctx, state.level, state.time);
    drawLifeboatExit(ctx, state.level, state.mode === 'won', state.time);
    drawCabinLightingAndLamps(ctx, state.level, state.grid, state.mode, state.time);
    drawConduitPipesAndBreakers(ctx, state.level, state.grid, state.player, state.time);
    drawDoorsAndVerticalLinks(ctx, state.level);
    drawPatrolRoutes(ctx, state.guards);
    drawVisionConesAndShadowWedges(ctx, state.guards, atlas);
    drawCoversAndActors(ctx, state);
    drawAcousticsAndRipples(ctx, state.acoustics);
    drawContextInteractHint(ctx, state);

    // Subtle near-miss crimson-amber border tension pulse
    if (state.stats.maxSuspicion >= 0.35 && state.mode === 'playing') {
      const alpha = Math.min(0.22, (state.stats.maxSuspicion - 0.3) * 0.34) * (0.72 + 0.28 * Math.sin(state.time * 9));
      const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, 360, W * 0.5, H * 0.5, 760);
      grad.addColorStop(0, 'rgba(255, 110, 36, 0)');
      grad.addColorStop(1, `rgba(220, 48, 32, ${alpha.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(16, 16, W - 32, H - 32);
    }

    // Light tactile cotton-paper multiply grain (keeps v3's bright gouache clarity!)
    ctx.save();
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.09;
    ctx.fillStyle = atlas.paperPattern; ctx.fillRect(16, 16, W - 32, H - 32);
    ctx.restore();

    ctx.restore();
    drawParchmentPlateBorder(ctx);
    renderTopHudOnCanvas(ctx, state);
    ctx.restore();
  }

  return { render };
}

function drawPatrolRoutes(ctx, guards) {
  // Crisp dual-contrast blueprint patrol tracks + turnaround diamond chevrons (legible at 768x480!)
  ctx.save();
  for (const g of guards) {
    const y = g.floorY - 4;
    ctx.strokeStyle = 'rgba(22, 28, 36, 0.42)'; ctx.lineWidth = 3.0; ctx.setLineDash([6, 7]);
    ctx.beginPath(); ctx.moveTo(g.patrolMin, y); ctx.lineTo(g.patrolMax, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(248, 206, 86, 0.80)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(g.patrolMin, y); ctx.lineTo(g.patrolMax, y); ctx.stroke();
    ctx.setLineDash([]);

    for (const [px, dir] of [[g.patrolMin, 1], [g.patrolMax, -1]]) {
      ctx.fillStyle = '#F5C44C'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px + dir * 5, y); ctx.lineTo(px - dir * 3, y - 4); ctx.lineTo(px - dir * 3, y + 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawVisionConesAndShadowWedges(ctx, guards, atlas) {
  for (const g of guards) {
    if (!g.cone || g.cone.points.length < 2) continue;
    const { origin, points, range, shadowWedges } = g.cone;
    const isAlert = g.state === 'alert' || g.suspicion >= 0.75;
    const isSusp = !isAlert && (g.state === 'suspicious' || g.suspicion >= 0.25);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    for (const pt of points) ctx.lineTo(pt.x, pt.y);
    ctx.closePath();

    // Pass A: High-contrast volumetric fill (crisp against BOTH bright cream & dark navy!)
    const grad = ctx.createRadialGradient(origin.x, origin.y, 6, origin.x, origin.y, range);
    if (isAlert) {
      grad.addColorStop(0, 'rgba(232, 34, 30, 0.62)');
      grad.addColorStop(0.65, 'rgba(220, 40, 34, 0.36)');
      grad.addColorStop(1, 'rgba(220, 40, 34, 0.10)');
    } else if (isSusp) {
      grad.addColorStop(0, 'rgba(255, 138, 22, 0.56)');
      grad.addColorStop(0.65, 'rgba(246, 126, 20, 0.34)');
      grad.addColorStop(1, 'rgba(246, 126, 20, 0.08)');
    } else {
      grad.addColorStop(0, 'rgba(255, 184, 46, 0.48)');
      grad.addColorStop(0.65, 'rgba(242, 152, 34, 0.30)');
      grad.addColorStop(1, 'rgba(236, 142, 28, 0.08)');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Pass B: Clipped Fresnel lithographic diagonal hatching strictly inside raycast polygon
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = isAlert ? 'rgba(255, 58, 42, 0.34)' : isSusp ? 'rgba(236, 98, 18, 0.32)' : 'rgba(218, 86, 28, 0.28)';
    ctx.lineWidth = 1.15;
    for (let hx = origin.x - range - 140; hx < origin.x + range + 140; hx += 9) {
      ctx.beginPath(); ctx.moveTo(hx, origin.y - 120); ctx.lineTo(hx + 110, origin.y + 120); ctx.stroke();
    }
    ctx.restore();

    // Pass C: Crisp ligne-claire perimeter tracing the EXACT clipped polygon (stops dead on walls & covers!)
    ctx.strokeStyle = isAlert ? '#D91E1A' : isSusp ? '#E66810' : '#D9541E';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    for (const pt of points) ctx.lineTo(pt.x, pt.y);
    ctx.closePath();
    ctx.stroke();

    // Pass D: Razor-sharp dark-indigo cross-hatched SAFE SHADOW pockets behind occluding covers!
    for (const w of shadowWedges) {
      ctx.beginPath();
      ctx.moveTo(w.poly[0].x, w.poly[0].y);
      for (let i = 1; i < w.poly.length; i++) ctx.lineTo(w.poly[i].x, w.poly[i].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(10, 20, 42, 0.56)';
      ctx.fill();
      ctx.fillStyle = atlas.hatchPattern;
      ctx.fill();
      ctx.strokeStyle = 'rgba(122, 234, 226, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Luminous warm hit rim on cover's guard-facing edge proving physical raycast contact
      ctx.strokeStyle = 'rgba(255, 236, 168, 0.95)';
      ctx.lineWidth = 2.6;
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

  for (const cov of level.covers) {
    if (player.inCoverId === cov.id) continue;
    drawCoverProp(ctx, cov, level, false, time);
  }
  for (const g of guards) {
    if (g.lastSeenGhost && g.lastSeenGhost.alpha > 0.05) drawLastSeenGhost(ctx, g, g.lastSeenGhost);
  }
  for (const g of guards) drawOfficer(ctx, g);
  if (state.mode !== 'won') drawStowaway(ctx, player, time);
  if (player.inCoverId) {
    const occ = level.covers.find((c) => c.id === player.inCoverId);
    if (occ) drawCoverProp(ctx, occ, level, true, time);
  }
}

function drawStowaway(ctx, p, time) {
  const x = p.x; const y = p.floorY; const dir = p.dir || 1;
  const crouched = p.crouched;
  const stride = Math.sin(p.walkPhase) * (p.vx !== 0 ? 7 : 0);

  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.45)';
  ctx.beginPath(); ctx.ellipse(x, y - 1, crouched ? 15 : 12, 3.8, 0, 0, Math.PI * 2); ctx.fill();

  // Luminous seafoam stealth aura when hidden in shadow/cover so protagonist pops at 250px!
  if (p.hidden) {
    const aura = ctx.createRadialGradient(x, y - 22, 4, x, y - 22, 36);
    aura.addColorStop(0, 'rgba(130, 236, 232, 0.36)');
    aura.addColorStop(1, 'rgba(130, 236, 232, 0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(x, y - 22, 36, 0, Math.PI * 2); ctx.fill();
  }

  ctx.translate(x, y); ctx.scale(dir, 1);
  const headY = crouched ? -29 : -44;
  const torsoTop = crouched ? -22 : -35;
  const torsoBot = crouched ? -7 : -12;

  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, torsoBot); ctx.lineTo(-4 - stride, -2);
  ctx.moveTo(4, torsoBot); ctx.lineTo(5 + stride, -2);
  ctx.stroke();

  // Maritime peacoat with crisp cool rim highlight when concealed
  ctx.fillStyle = p.hidden ? '#2F6180' : '#1E3D52';
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, torsoBot + 2); ctx.lineTo(-7, torsoTop); ctx.lineTo(8, torsoTop + (crouched ? 2 : 0)); ctx.lineTo(12, torsoBot + 2);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  if (p.hidden) {
    ctx.strokeStyle = '#B8F6F2'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-9, torsoBot); ctx.lineTo(-6, torsoTop); ctx.stroke();
  }

  // Radiant Marigold-Saffron Scarf (10:1 contrast in dark Prussian cabins!)
  const flutter = Math.sin(time * 5 + p.walkPhase) * 3;
  ctx.fillStyle = '#FFC83D'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-4, torsoTop + 1);
  ctx.quadraticCurveTo(-18, torsoTop + 5 + flutter, -30, torsoTop + 11 - flutter * 0.5);
  ctx.lineTo(-26, torsoTop + 18 - flutter * 0.5);
  ctx.quadraticCurveTo(-13, torsoTop + 11 + flutter, 7, torsoTop + 5);
  ctx.lineTo(7, torsoTop - 1);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#FFF1A8'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-4, torsoTop + 3); ctx.lineTo(-22, torsoTop + 10); ctx.stroke();

  // Head & Crisp Ivory Mariner Cap
  ctx.fillStyle = '#ECCAA4'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(2, headY, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF8E6';
  ctx.beginPath(); ctx.ellipse(1, headY - 5, 9.5, 4.2, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1A1816'; ctx.fillRect(3, headY - 4, 8, 2.5);
  ctx.restore();

  // Show crisp HIDDEN badge directly over crouched dark/shadow stowaway when not inside a cover bracket
  if (p.hidden && !p.inCoverId) {
    ctx.save();
    ctx.fillStyle = '#0D2E38'; ctx.strokeStyle = '#7AEAE2'; ctx.lineWidth = 1.2;
    ctx.fillRect(x - 24, y - (crouched ? 52 : 67), 48, 13); ctx.strokeRect(x - 24, y - (crouched ? 52 : 67), 48, 13);
    ctx.fillStyle = '#C4FFF8'; ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', x, y - (crouched ? 42.5 : 57.5));
    ctx.restore();
  }
}

function drawOfficer(ctx, g) {
  const x = g.x; const y = g.floorY; const dir = g.dir || 1;
  const stride = Math.sin(g.walkPhase) * 6.5;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.45)';
  ctx.beginPath(); ctx.ellipse(x, y - 1, 14, 4.2, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);

  // Sculpted trousers & boots (no stick legs!)
  ctx.strokeStyle = '#1B2330'; ctx.lineWidth = g.arch.heavyBoots ? 6.2 : 5.2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -17); ctx.lineTo(-5 - stride, -2);
  ctx.moveTo(4, -17); ctx.lineTo(5 + stride, -2);
  ctx.stroke();

  const broad = g.arch.heavyBoots ? 13 : 11;
  ctx.fillStyle = g.arch.coatColor; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-broad, -15); ctx.lineTo(-broad + 2, -41); ctx.lineTo(broad - 1, -41); ctx.lineTo(broad + 1, -15);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = g.arch.lapelColor ?? '#1B2330';
  ctx.fillRect(-broad + 2, -41, 6, 16);
  ctx.fillRect(-broad + 1, -25, broad * 2 - 1, 4);
  ctx.fillStyle = '#F2C14E';
  ctx.fillRect(-broad + 1, -24, broad * 2 - 1, 2.2);
  ctx.fillRect(-broad + 1, -42, 7, 3.5); ctx.fillRect(broad - 7, -42, 7, 3.5);
  for (const by of [-36, -30]) { ctx.fillRect(2, by, 2.6, 2.6); ctx.fillRect(6, by, 2.6, 2.6); }

  // Extended arm + glowing Brass Bullseye Lantern
  ctx.strokeStyle = g.arch.coatColor; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(4, -36); ctx.lineTo(13, -34); ctx.stroke();
  ctx.fillStyle = '#F4CC6B'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.6;
  ctx.fillRect(11, -39, 7, 10); ctx.strokeRect(11, -39, 7, 10);
  ctx.fillStyle = '#FFF7CE'; ctx.fillRect(16, -37, 3, 6);

  // Head & Crisp Peaked Officer Cap + Gold Crest
  ctx.fillStyle = '#E8C29C'; ctx.beginPath(); ctx.arc(1, -48, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = g.arch.capColor;
  ctx.beginPath(); ctx.moveTo(-9, -53); ctx.lineTo(11, -53); ctx.lineTo(8, -60); ctx.lineTo(-7, -59); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#161E2B'; ctx.fillRect(2, -54, 11, 3);
  ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ctx.arc(4, -56.5, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Brass-rimmed Radial Detection Gauge (? / ! / NEAR MISS) + Speech Callout
  if (g.suspicion > 0.05 || g.state === 'investigate' || g.state === 'alert') {
    const gy = y - 74;
    const fill = g.state === 'alert' ? 1 : Math.max(g.suspicion, g.state === 'investigate' ? 0.40 : 0);
    const col = g.state === 'alert' || g.suspicion >= 0.72 ? '#E82E26' : '#FFB026';

    ctx.fillStyle = 'rgba(20, 22, 28, 0.90)';
    ctx.beginPath(); ctx.arc(x, gy, 13.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(229, 172, 62, 0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(x, gy, 13.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * fill); ctx.stroke();

    ctx.fillStyle = '#FFF8E2'; ctx.font = '700 13.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(g.state === 'alert' || g.suspicion >= 0.60 ? '!' : '?', x, gy + 1);

    if (g.calloutText) {
      const tw = Math.max(82, g.calloutText.length * 6.8 + 16);
      const bx = x - tw * 0.5; const by = gy - 34;
      ctx.fillStyle = '#FAF2DF'; ctx.strokeStyle = '#4A3726'; ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, tw, 18); ctx.strokeRect(bx, by, tw, 18);
      ctx.beginPath(); ctx.moveTo(x - 4, by + 18); ctx.lineTo(x, by + 22); ctx.lineTo(x + 4, by + 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1A1816'; ctx.font = 'italic 700 10.5px Georgia, serif';
      ctx.fillText(g.calloutText, x, by + 9.5);
    }
  }
  ctx.restore();
}

function drawLastSeenGhost(ctx, guard, ghost) {
  ctx.save();
  ctx.globalAlpha = ghost.alpha;
  const x = ghost.x; const y = ghost.floorY;
  ctx.strokeStyle = 'rgba(255, 118, 96, 0.68)'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(guard.x, guard.floorY - 40); ctx.lineTo(x, y - 26); ctx.stroke();

  ctx.strokeStyle = '#BDF8F4'; ctx.fillStyle = 'rgba(174, 240, 236, 0.24)'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
  const h = ghost.crouched ? 30 : 46;
  ctx.beginPath(); ctx.roundRect(x - 10, y - h, 20, h - 2, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - h - 5, 6.5, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(14, 26, 40, 0.92)'; ctx.strokeStyle = '#7AEAE2'; ctx.lineWidth = 1.1;
  ctx.fillRect(x - 32, y - h - 25, 64, 14); ctx.strokeRect(x - 32, y - h - 25, 64, 14);
  ctx.fillStyle = '#D8FFF9'; ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText('LAST SEEN', x, y - h - 15);
  ctx.restore();
}

function drawAcousticsAndRipples(ctx, acoustics) {
  ctx.save();
  ctx.beginPath(); ctx.rect(118, 228, 1008, 444); ctx.clip();

  // 1. Floor sound rings (boot taps, coin CLINK!, surge BUZZ!) with dual-contrast dark halo
  for (const r of acoustics.floorRings) {
    const a = Math.max(0, r.life / r.maxLife);
    const lw = r.kind === 'coin' || r.kind === 'surge' || r.kind === 'alert' ? 2.5 : 1.8;
    if (r.kind === 'sprint') ctx.setLineDash([5, 4]);
    for (const [col, w, mult] of [['rgba(18, 22, 28, 0.55)', lw + 2, 0.65], [r.color, lw, 0.94]]) {
      ctx.strokeStyle = col; ctx.globalAlpha = a * mult; ctx.lineWidth = w;
      ctx.beginPath();
      if (r.kind === 'guard' || r.kind === 'sprint' || r.kind === 'creep') {
        ctx.ellipse(r.x, r.y, r.r, Math.max(3.5, r.r * 0.25), 0, 0, Math.PI * 2);
      } else {
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // 2. Bold Through-Slab Ceiling-Joist Footstep Ripples (unmistakable at 768x480 & 250x156!)
  for (const c of acoustics.ceilingRipples) {
    const prog = c.age / c.maxAge;
    const alpha = Math.max(0, 1 - prog);
    const count = c.urgent ? 4 : 3;
    for (let k = 0; k < count; k++) {
      const r = 12 + k * 14 + prog * (c.maxR - 22);
      ctx.globalAlpha = alpha * (0.96 - k * 0.16);
      ctx.strokeStyle = 'rgba(18, 24, 34, 0.72)'; ctx.lineWidth = 5.4;
      ctx.beginPath(); ctx.arc(c.x, c.y, r, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
      ctx.strokeStyle = c.urgent ? '#FF9838' : '#F6BE3C'; ctx.lineWidth = 3.4;
      ctx.stroke();
      ctx.strokeStyle = '#FFF8DC'; ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // 3. Falling plaster/rust dust flecks beneath patrolling boots
  for (const m of acoustics.dustMotes) {
    ctx.globalAlpha = Math.max(0, (m.life / m.maxLife) * 0.85);
    ctx.fillStyle = '#F7EAD0';
    ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
  }

  // 4. Arcing & landed Brass Coin Decoys
  ctx.globalAlpha = 1;
  for (const coin of acoustics.coins) {
    if (!coin.landed) {
      ctx.strokeStyle = 'rgba(255, 224, 122, 0.72)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(coin.startX, coin.startY);
      ctx.quadraticCurveTo((coin.startX + coin.targetX) * 0.5, Math.min(coin.startY, coin.floorY) - 44, coin.x, coin.y);
      ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#FFE07A'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(coin.x, coin.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawContextInteractHint(ctx, state) {
  if (state.mode !== 'playing' || !state.player.interactHint) return;
  const p = state.player;
  const tx = p.x; const ty = p.floorY - (p.crouched ? 54 : 70);
  ctx.save();
  ctx.font = '700 10px Consolas, monospace';
  const tw = ctx.measureText(p.interactHint).width + 14;
  ctx.fillStyle = 'rgba(26, 24, 22, 0.88)'; ctx.strokeStyle = '#E5AC3E'; ctx.lineWidth = 1.2;
  ctx.fillRect(tx - tw * 0.5, ty - 14, tw, 17); ctx.strokeRect(tx - tw * 0.5, ty - 14, tw, 17);
  ctx.fillStyle = '#FFF5D6'; ctx.textAlign = 'center';
  ctx.fillText(p.interactHint, tx, ty - 2);
  ctx.restore();
}
