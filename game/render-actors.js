// Master 2.5D top-down renderer: orchestrates ocean/hull, deckplan, volumetric 360-deg vision cones,
// cover shadow wedges, through-wall acoustic ripples, sculpted Stowaway (Verlet saffron scarf + seafoam halo),
// sculpted Officers (peaked white caps + bullseye lanterns), and chalk LAST SEEN ghosts.

import { createSurfaceAtlas } from './surface-textures.js';
import { W, H, drawOceanBackdrop, drawShipHullAndDeck, drawLighthouseBeamOverlay, drawLifeboatExit, drawCompassAndParchmentFrame } from './render-ocean-hull.js';
import { drawRoomFloorsAndLighting, drawFloorConduitsAndBreakers, drawExtrudedBulkheadWalls, drawCoverIslands } from './render-deckplan.js';
import { renderHeaderOnCanvas } from './manifest-hud.js';

export function createDeckplanRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const atlas = createSurfaceAtlas(ctx);

  function render(state) {
    ctx.save();
    if (state.shake > 0.1) {
      ctx.translate(Math.sin(state.time * 58) * state.shake, Math.cos(state.time * 47) * state.shake * 0.6);
    }

    ctx.save();
    ctx.beginPath(); ctx.rect(12, 12, W - 24, H - 24); ctx.clip();

    // Layer 1: Shimmering ocean, wake foam, ice floes, paddlewheel & curved 2.5D ship hull
    drawOceanBackdrop(ctx, state.level, state.time);
    drawShipHullAndDeck(ctx, state.level, atlas, state.time);

    // Layer 2: Textured rooms, DARK/SURGE lighting, recessed brass conduits & learnable patrol tracks
    drawRoomFloorsAndLighting(ctx, state.level, atlas, state.mode, state.time, state.grid, state.officers);
    drawFloorConduitsAndBreakers(ctx, state.grid, state.player, state.time);
    drawPatrolRoutes(ctx, state.officers);

    // Layer 3: 360-deg volumetric raycast vision cones + crisp dark shadow wedges behind cover
    drawVolumetricCones(ctx, state.officers, atlas);

    // Layer 4: 2.5D extruded bulkhead walls & sculpted cover islands
    drawExtrudedBulkheadWalls(ctx, state.level);
    drawCoverIslands(ctx, state.level, state.time);

    // Layer 5: Through-wall acoustic ripples, coins, LAST SEEN ghosts, Stowaway & Officers
    drawAcousticRipplesAndCoins(ctx, state.acoustics);
    for (const o of state.officers) {
      if (o.lastSeen && o.lastSeen.alpha > 0.05) drawLastSeenGhost(ctx, o, o.lastSeen);
    }
    if (state.mode !== 'won') drawStowaway(ctx, state.player, state.time);
    for (const o of state.officers) drawOfficer(ctx, o);
    drawContextHint(ctx, state);

    // Layer 6: Sea-Emerald Lifeboat Exit & MV Eddystone revolving lighthouse beam
    drawLifeboatExit(ctx, state.level, state.mode === 'won', state.time);
    drawLighthouseBeamOverlay(ctx, state.level, state.time);

    // Subtle near-miss crimson-amber edge vignette
    if (state.stats.maxSuspicion >= 0.35 && state.mode === 'playing') {
      const a = Math.min(0.24, (state.stats.maxSuspicion - 0.3) * 0.35) * (0.75 + 0.25 * Math.sin(state.time * 9));
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, 340, W * 0.5, H * 0.5, 760);
      vg.addColorStop(0, 'rgba(255, 92, 42, 0)');
      vg.addColorStop(1, `rgba(220, 48, 36, ${a.toFixed(3)})`);
      ctx.fillStyle = vg; ctx.fillRect(12, 56, W - 24, H - 68);
    }

    // Archival cotton-paper grain multiply + matte black-lift
    ctx.save();
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.10;
    ctx.fillStyle = atlas.paper; ctx.fillRect(12, 12, W - 24, H - 24);
    ctx.restore();

    ctx.restore(); // end inner viewport clip
    drawCompassAndParchmentFrame(ctx);
    renderHeaderOnCanvas(ctx, state);
    ctx.restore();
  }

  return { render };
}

function drawPatrolRoutes(ctx, officers) {
  ctx.save();
  for (const o of officers) {
    if (o.pts.length < 2) continue;
    const trace = () => {
      ctx.beginPath();
      o.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.closePath();
    };
    // Dual-contrast archival patrol tracks (legible on BOTH dark salons & sunlit decks at 768x480!)
    ctx.strokeStyle = 'rgba(18, 22, 28, 0.36)';
    ctx.lineWidth = 3.2; ctx.setLineDash([6, 8]); trace(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 224, 128, 0.62)';
    ctx.lineWidth = 1.6; ctx.setLineDash([6, 8]); trace(); ctx.stroke();
    ctx.setLineDash([]);

    // Waypoint studs + directional brass patrol arrowheads along legs
    for (let i = 0; i < o.pts.length; i++) {
      const a = o.pts[i];
      const b = o.pts[(i + 1) % o.pts.length];
      ctx.fillStyle = '#18222C'; ctx.beginPath(); ctx.arc(a.x, a.y, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F5C44C'; ctx.beginPath(); ctx.arc(a.x, a.y, 2.2, 0, Math.PI * 2); ctx.fill();
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len >= 96) {
        const mx = (a.x + b.x) * 0.5; const my = (a.y + b.y) * 0.5;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
        ctx.fillStyle = '#F5C44C'; ctx.strokeStyle = '#18222C'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-4, -3.5); ctx.lineTo(-4, 3.5); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

function drawVolumetricCones(ctx, officers, atlas) {
  for (const o of officers) {
    if (!o.cone || o.cone.points.length < 2) continue;
    const { origin, points, range, shadowWedges } = o.cone;
    const isAlert = o.state === 'alert';
    const isSusp = o.state === 'suspicious' || o.suspicion >= 0.25;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    for (const p of points) ctx.lineTo(p.x, p.y);
    ctx.closePath();

    const grad = ctx.createRadialGradient(origin.x, origin.y, 4, origin.x, origin.y, range);
    if (isAlert) {
      grad.addColorStop(0, 'rgba(255, 224, 184, 0.78)');
      grad.addColorStop(0.28, 'rgba(255, 72, 62, 0.56)');
      grad.addColorStop(0.75, 'rgba(236, 48, 42, 0.28)');
      grad.addColorStop(1, 'rgba(236, 48, 42, 0.05)');
    } else if (isSusp) {
      grad.addColorStop(0, 'rgba(255, 240, 186, 0.74)');
      grad.addColorStop(0.28, 'rgba(255, 148, 34, 0.50)');
      grad.addColorStop(0.75, 'rgba(244, 118, 26, 0.26)');
      grad.addColorStop(1, 'rgba(244, 118, 26, 0.05)');
    } else {
      grad.addColorStop(0, 'rgba(255, 248, 190, 0.78)');
      grad.addColorStop(0.32, 'rgba(255, 194, 52, 0.48)');
      grad.addColorStop(0.76, 'rgba(236, 152, 26, 0.28)');
      grad.addColorStop(1, 'rgba(220, 132, 18, 0.08)');
    }
    ctx.fillStyle = grad; ctx.fill();

    // Dual-contrast cone boundary rays (pops cleanly on BOTH dark salons & pale sunlit teak!)
    ctx.strokeStyle = isAlert ? 'rgba(130, 18, 14, 0.65)' : isSusp ? 'rgba(140, 56, 8, 0.60)' : 'rgba(138, 82, 12, 0.56)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y); ctx.lineTo(points[0].x, points[0].y);
    ctx.moveTo(origin.x, origin.y); ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    ctx.stroke();
    ctx.strokeStyle = isAlert ? 'rgba(255, 84, 68, 0.94)' : isSusp ? 'rgba(255, 162, 42, 0.92)' : 'rgba(255, 232, 126, 0.90)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Cool dark cast shadow-pocket wedges behind occluding cover islands
    for (const w of shadowWedges) {
      ctx.beginPath();
      ctx.moveTo(w.poly[0].x, w.poly[0].y);
      for (let i = 1; i < w.poly.length; i++) ctx.lineTo(w.poly[i].x, w.poly[i].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(8, 18, 36, 0.44)'; ctx.fill();
      ctx.fillStyle = atlas.hatch; ctx.fill();
    }
    ctx.restore();
  }
}

function drawStowaway(ctx, p, time) {
  ctx.save();
  // Grounded AO shadow
  ctx.fillStyle = 'rgba(8, 14, 22, 0.48)';
  ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 5, 16, 13, 0, 0, Math.PI * 2); ctx.fill();

  // Luminous Seafoam HIDDEN rim halo when concealed in dark room or behind cover!
  if (p.hidden) {
    const aura = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 34);
    aura.addColorStop(0, 'rgba(94, 234, 212, 0.36)');
    aura.addColorStop(1, 'rgba(94, 234, 212, 0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5EEAD4'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, Math.PI * 2); ctx.stroke();
  }

  // Unmistakable top-down Stowaway figure: broad trench-coat shoulders, forward crouched arms,
  // crisp tapered saffron shoulder scarf & distinct knit watch cap with crimson pom-pom!
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  const sc = p.crouched ? 0.94 : 1.02;
  ctx.scale(sc, sc);
  const sw = Math.sin(time * 5.2 + p.walkPhase) * 4;

  // Tapered saffron scarf fluttering neatly off left shoulder (crisp fabric silhouette, never abstract arc)
  ctx.fillStyle = '#FFC838'; ctx.strokeStyle = '#141C24'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-4, -5);
  ctx.quadraticCurveTo(-18, -10 + sw * 0.5, -32, -5 + sw);
  ctx.lineTo(-27, 2 + sw * 0.7);
  ctx.quadraticCurveTo(-15, -1 + sw * 0.4, -4, 3);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#E28A1B'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-6, -1); ctx.quadraticCurveTo(-18, -4 + sw * 0.5, -28, -1 + sw * 0.8); ctx.stroke();

  // Crouched hands/forearms tucked forward (instantly reads as sneaking person!)
  ctx.fillStyle = '#2B3E52'; ctx.strokeStyle = '#0E1620'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(9, -9.5, 6.2, 3.6, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(9, 9.5, 6.2, 3.6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F2CBA0';
  ctx.beginPath(); ctx.arc(13.5, -7.5, 2.7, 0, Math.PI * 2); ctx.arc(13.5, 7.5, 2.7, 0, Math.PI * 2); ctx.fill();

  // Tailored slate-navy peacoat torso & broad shoulders + crisp collar lapels
  ctx.fillStyle = '#24384D'; ctx.strokeStyle = '#0E1620'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38526E';
  ctx.beginPath(); ctx.moveTo(4, -7); ctx.lineTo(10, -4); ctx.lineTo(6, 0); ctx.lineTo(10, 4); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill();

  // Distinct Deep-Navy Knit Watch Cap + Saffron Rib Band + Crimson Pom-Pom
  ctx.fillStyle = '#182838'; ctx.strokeStyle = '#0E1620'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(1.5, 0, 8.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#FFC838'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(1.5, 0, 6.0, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();
  ctx.fillStyle = '#D94234'; ctx.strokeStyle = '#141C24'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(-0.5, 0, 2.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  if (p.hidden) {
    ctx.fillStyle = 'rgba(13, 46, 52, 0.90)'; ctx.strokeStyle = '#5EEAD4'; ctx.lineWidth = 1.2;
    ctx.fillRect(p.x - 24, p.y - 34, 48, 13); ctx.strokeRect(p.x - 24, p.y - 34, 48, 13);
    ctx.fillStyle = '#C6FFF4'; ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', p.x, p.y - 24.5);
  }
  ctx.restore();
}

function drawOfficer(ctx, o) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 22, 0.48)';
  ctx.beginPath(); ctx.ellipse(o.x + 2, o.y + 5, 17, 14, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(o.angle);

  // Extended brass bullseye lantern with glowing halo
  const lx = 15; const ly = 8;
  const bloom = ctx.createRadialGradient(lx, ly, 2, lx, ly, 20);
  bloom.addColorStop(0, 'rgba(255, 250, 210, 0.90)');
  bloom.addColorStop(0.5, 'rgba(255, 198, 72, 0.36)');
  bloom.addColorStop(1, 'rgba(255, 198, 72, 0)');
  ctx.fillStyle = bloom; ctx.beginPath(); ctx.arc(lx, ly, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F5C44C'; ctx.strokeStyle = '#141C24'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(lx, ly, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Double-breasted officer shoulders + gold epaulettes
  ctx.fillStyle = o.spec.coat; ctx.strokeStyle = '#121820'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 17.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.spec.trim;
  ctx.fillRect(-3, -15.5, 6, 5); ctx.fillRect(-3, 10.5, 6, 5);

  // Peaked White Officer Cap + glossy patent visor pointing along facing angle
  ctx.fillStyle = '#11161E'; ctx.beginPath(); ctx.arc(8, 0, 7.5, -Math.PI * 0.48, Math.PI * 0.48); ctx.fill();
  ctx.fillStyle = '#FBF7EE'; ctx.beginPath(); ctx.arc(1, 0, 9.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ctx.arc(6.5, 0, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Diegetic suspicion ring + ? / ! medallion + speech callout
  if (o.suspicion > 0.05 || o.state === 'investigate' || o.state === 'alert') {
    const gy = o.y - 28;
    const fill = o.state === 'alert' ? 1 : Math.max(o.suspicion, o.state === 'investigate' ? 0.36 : 0);
    const col = o.state === 'alert' ? '#FF4D4D' : '#FFB026';

    ctx.fillStyle = 'rgba(18, 22, 28, 0.88)';
    ctx.beginPath(); ctx.arc(o.x, gy, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(o.x, gy, 12.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * fill); ctx.stroke();
    ctx.fillStyle = '#FFF9E6'; ctx.font = '700 13.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.state === 'alert' || o.suspicion >= 0.55 ? '!' : '?', o.x, gy + 1);

    if (o.callout) {
      const tw = Math.max(82, o.callout.length * 6.8 + 14);
      const bx = o.x - tw * 0.5; const by = gy - 33;
      ctx.fillStyle = '#FAF2DF'; ctx.strokeStyle = '#3E2E1E'; ctx.lineWidth = 1.4;
      ctx.fillRect(bx, by, tw, 18); ctx.strokeRect(bx, by, tw, 18);
      ctx.fillStyle = '#18222C'; ctx.font = 'italic 700 10.5px Georgia, serif';
      ctx.fillText(o.callout, o.x, by + 9.5);
    }
  }
  ctx.restore();
}

function drawLastSeenGhost(ctx, o, ghost) {
  ctx.save();
  ctx.globalAlpha = ghost.alpha;
  ctx.strokeStyle = 'rgba(255, 110, 96, 0.65)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(ghost.x, ghost.y); ctx.stroke();

  ctx.strokeStyle = '#E8F7FA'; ctx.fillStyle = 'rgba(196, 240, 248, 0.22)'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.arc(ghost.x, ghost.y, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(14, 24, 36, 0.90)'; ctx.fillRect(ghost.x - 32, ghost.y - 31, 64, 13);
  ctx.fillStyle = '#D8FAFF'; ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText('LAST SEEN', ghost.x, ghost.y - 21.5);
  ctx.restore();
}

function drawAcousticRipplesAndCoins(ctx, acoustics) {
  ctx.save();
  for (const r of acoustics.ripples) {
    const a = r.alpha !== undefined ? r.alpha : Math.max(0, r.life / r.maxLife);
    const lw = r.width ?? (r.kind === 'coin' || r.kind === 'surge' || r.kind === 'alert' ? 2.6 : 2.1);
    if (r.kind === 'sprint') ctx.setLineDash([5, 4]);
    // Dual-contrast outer dark halo + crisp bright inner sound ring (reads cleanly through walls at 768x480!)
    ctx.strokeStyle = 'rgba(12, 18, 26, 0.52)'; ctx.globalAlpha = a * 0.72; ctx.lineWidth = lw + 2.2;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = r.color; ctx.globalAlpha = Math.min(1, a * 0.96); ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    if (r.kind === 'footstep' || r.kind === 'coin') {
      ctx.globalAlpha = a * 0.62; ctx.lineWidth = Math.max(1.4, lw - 0.5);
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.62, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  for (const c of acoustics.coins) {
    if (!c.landed) {
      ctx.strokeStyle = 'rgba(255, 224, 122, 0.68)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(c.startX, c.startY); ctx.lineTo(c.x, c.y - c.z); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#FFD166'; ctx.strokeStyle = '#141C24'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(c.x, c.y - c.z, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawContextHint(ctx, state) {
  if (state.mode !== 'playing' || !state.player.hint) return;
  const p = state.player;
  ctx.save();
  ctx.font = '700 10px Consolas, monospace';
  const tw = ctx.measureText(p.hint).width + 14;
  ctx.fillStyle = 'rgba(18, 24, 32, 0.88)'; ctx.strokeStyle = '#F2B838'; ctx.lineWidth = 1.2;
  ctx.fillRect(p.x - tw * 0.5, p.y - 46, tw, 17); ctx.strokeRect(p.x - tw * 0.5, p.y - 46, tw, 17);
  ctx.fillStyle = '#FFF6D8'; ctx.textAlign = 'center';
  ctx.fillText(p.hint, p.x, p.y - 34);
  ctx.restore();
}
