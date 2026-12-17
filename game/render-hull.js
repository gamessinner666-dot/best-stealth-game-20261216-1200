// Exterior hull, painted sky atmospheres (Golden Hour, Polar Aurora, Bayou Dusk, Storm Beacon),
// 5-stop cylindrical shaded funnels, shimmering reflective ocean, and Sea-Emerald Lifeboat Exit.

import { drawInkedLine } from './surface-textures.js';

export const W = 1280;
export const H = 800;

export function drawSkyAndVesselExterior(g, level, atlas) {
  const v = level.vessel;
  const sky = g.createLinearGradient(0, 12, 0, 720);
  sky.addColorStop(0, v.sky[0]);
  sky.addColorStop(0.24, v.sky[1]);
  sky.addColorStop(0.56, v.sky[2]);
  sky.addColorStop(1, v.sky[2]);
  g.fillStyle = sky;
  g.fillRect(12, 12, W - 24, 708);

  // Biome-specific sky atmosphere: Polar Aurora & glaciers / Art Deco clouds / sunset glow
  if (v.silhouette === 'icebreaker') {
    drawPolarAuroraAndGlaciers(g);
  } else {
    drawArtDecoCloud(g, 188, 122, 168, 26);
    drawArtDecoCloud(g, 566, 106, 198, 30);
    drawArtDecoCloud(g, 896, 124, 152, 24);
  }

  // Distant sea base
  const sea = g.createLinearGradient(0, 696, 0, H - 12);
  sea.addColorStop(0, v.sea[0]);
  sea.addColorStop(0.5, v.sea[1]);
  sea.addColorStop(1, v.sea[2]);
  g.fillStyle = sea;
  g.fillRect(12, 696, W - 24, H - 708);

  // Superstructure bridge with warm backlit windows
  const bx = v.bridgeX;
  const bw = v.bridgeW;
  const bGrad = g.createLinearGradient(bx, 146, bx, 196);
  bGrad.addColorStop(0, '#F7EEDB');
  bGrad.addColorStop(1, '#D4C5A8');
  g.fillStyle = bGrad;
  g.strokeStyle = '#1A1816';
  g.lineWidth = 2.2;
  g.fillRect(bx, 146, bw, 50);
  g.strokeRect(bx, 146, bw, 50);
  for (let wx = bx + 16; wx <= bx + bw - 34; wx += 34) {
    const lit = (wx - bx) % 68 === 50;
    g.fillStyle = lit ? '#F7D272' : '#243C54';
    g.fillRect(wx, 158, 22, 17);
    g.strokeRect(wx, 158, 22, 17);
  }

  // Delicate 1929 poster guy-wire rigging
  g.save();
  g.strokeStyle = 'rgba(26, 24, 22, 0.34)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(64, 196); g.lineTo(bx + 18, 146);
  g.moveTo(bx + bw - 14, 146); g.lineTo(1206, 196);
  g.stroke();
  g.restore();

  // Vessel-specific shaded cylindrical funnels, masts, or cranes
  if (v.silhouette === 'liner') {
    drawCylindricalFunnel(g, 434, 76, 56, 120, v.funnel, v.funnelBand, -0.14);
    drawCylindricalFunnel(g, 604, 82, 54, 114, v.funnel, v.funnelBand, -0.14);
    drawDeckRailing(g, 358, 182, 660);
  } else if (v.silhouette === 'paddle') {
    drawCylindricalFunnel(g, 464, 68, 30, 128, v.funnel, v.funnelBand, -0.02);
    drawCylindricalFunnel(g, 522, 68, 30, 128, v.funnel, v.funnelBand, -0.02);
    drawDeckRailing(g, 404, 180, 610);
  } else if (v.silhouette === 'icebreaker') {
    drawCylindricalFunnel(g, 496, 80, 60, 116, v.funnel, v.funnelBand, -0.08);
    drawInkedLine(g, 672, 74, 672, 196, 3.2, '#1A1816');
    g.fillStyle = '#E5ECF0';
    g.fillRect(656, 94, 32, 17);
    g.strokeRect(656, 94, 32, 17);
    drawDeckRailing(g, 290, 182, 460);
  } else {
    drawCylindricalFunnel(g, 514, 82, 50, 114, v.funnel, v.funnelBand, -0.09);
    drawInkedLine(g, 764, 78, 764, 196, 3.4, '#1A1816');
    drawInkedLine(g, 764, 120, 868, 86, 3.0, '#1A1816');
    drawInkedLine(g, 868, 86, 868, 160, 1.4, '#5E4834');
    drawDeckRailing(g, 450, 182, 560);
  }

  // Stern hull wing (x: 42..92) with clipped riveted plate sheen
  g.save();
  g.beginPath();
  g.moveTo(92, 196); g.lineTo(48, 196);
  g.quadraticCurveTo(32, 430, 64, 724);
  g.lineTo(92, 724); g.closePath();
  g.fillStyle = v.hull; g.fill();
  g.save(); g.clip();
  g.globalAlpha = 0.2; g.fillStyle = atlas.ironPattern; g.fillRect(30, 196, 66, 532);
  g.globalAlpha = 1; g.fillStyle = v.hullStripe; g.fillRect(30, 212, 66, 9);
  g.restore();
  g.strokeStyle = '#1A1816'; g.lineWidth = 2.4; g.stroke();
  g.restore();

  // Bow prow wing (x: 1156..1254) with golden sunset specular ridge
  g.save();
  g.beginPath();
  g.moveTo(1156, 196);
  g.lineTo(v.silhouette === 'icebreaker' ? 1244 : 1252, 196);
  if (v.silhouette === 'icebreaker') { g.lineTo(1232, 540); g.lineTo(1184, 724); }
  else { g.quadraticCurveTo(1232, 466, 1190, 724); }
  g.lineTo(1156, 724); g.closePath();
  g.fillStyle = v.hull; g.fill();
  g.save(); g.clip();
  g.globalAlpha = 0.2; g.fillStyle = atlas.ironPattern; g.fillRect(1156, 196, 102, 532);
  g.globalAlpha = 1; g.fillStyle = v.hullStripe; g.fillRect(1156, 212, 102, 9);
  g.restore();
  g.strokeStyle = '#1A1816'; g.lineWidth = 2.4; g.stroke();
  g.restore();

  // Oxide waterline boot
  g.fillStyle = v.boot;
  g.fillRect(62, 712, 1132, 16);
  drawInkedLine(g, 60, 712, 1196, 712, 2.2, '#1A1816');
  drawInkedLine(g, 64, 728, 1190, 728, 1.8, '#1A1816');

  g.fillStyle = v.hull === '#E4D6BC' ? '#265344' : '#F5E7C8';
  g.font = '700 10.5px Georgia, serif';
  g.fillText(v.name.toUpperCase(), 1162, 240);
}

function drawPolarAuroraAndGlaciers(g) {
  // Glowing green-gold aurora borealis ribbons across the polar twilight sky
  g.save();
  for (let i = 0; i < 3; i++) {
    const ay = 78 + i * 22;
    const grad = g.createLinearGradient(80, ay, 1180, ay + 24);
    grad.addColorStop(0, 'rgba(64, 232, 178, 0)');
    grad.addColorStop(0.28, i === 1 ? 'rgba(130, 248, 186, 0.36)' : 'rgba(68, 224, 198, 0.28)');
    grad.addColorStop(0.65, 'rgba(244, 232, 152, 0.24)');
    grad.addColorStop(1, 'rgba(64, 232, 178, 0)');
    g.strokeStyle = grad;
    g.lineWidth = 18 - i * 3;
    g.beginPath();
    g.moveTo(80, ay + 16);
    g.bezierCurveTo(360, ay - 26, 740, ay + 34, 1180, ay - 8);
    g.stroke();
  }
  // Distant jagged glacier silhouette on the horizon
  g.fillStyle = 'rgba(218, 236, 244, 0.34)';
  g.beginPath();
  g.moveTo(12, 700); g.lineTo(12, 650); g.lineTo(54, 620); g.lineTo(100, 654);
  g.lineTo(1180, 654); g.lineTo(1224, 616); g.lineTo(1268, 646); g.lineTo(1268, 700);
  g.closePath();
  g.fill();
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
  g.fillStyle = 'rgba(255, 248, 232, 0.26)';
  g.fill();
  g.fillStyle = 'rgba(220, 156, 108, 0.18)';
  g.fillRect(cx - w * 0.48, baseY - 4, w * 0.96, 4);
  g.restore();
}

function drawCylindricalFunnel(g, x, y, w, h, bodyColor, bandColor, tilt) {
  g.save();
  g.translate(x, y + h);
  g.transform(1, 0, tilt, 1, 0, 0);

  // 5-stop directional cylindrical shading (kills flat trapezoid!)
  const cyl = g.createLinearGradient(0, 0, w, 0);
  cyl.addColorStop(0, 'rgba(18, 12, 16, 0.45)');
  cyl.addColorStop(0.28, 'rgba(255, 240, 210, 0.12)');
  cyl.addColorStop(0.55, 'rgba(255, 236, 198, 0.34)');
  cyl.addColorStop(0.84, 'rgba(16, 12, 18, 0.28)');
  cyl.addColorStop(1, 'rgba(130, 162, 190, 0.22)');

  g.fillStyle = bodyColor;
  g.fillRect(0, -h, w, h);
  g.fillStyle = bandColor;
  g.fillRect(0, -h, w, 22);
  g.fillStyle = '#F3E9D4';
  g.fillRect(0, -h + 22, w, 7);
  g.fillStyle = cyl;
  g.fillRect(0, -h, w, h);

  // Riveted collar lip
  g.strokeStyle = '#1A1816';
  g.lineWidth = 2.2;
  g.strokeRect(0, -h, w, h);
  g.restore();
}

function drawDeckRailing(g, x, y, width) {
  g.save();
  g.strokeStyle = '#3B2C20';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x, y); g.lineTo(x + width, y);
  g.moveTo(x, y + 7); g.lineTo(x + width, y + 7);
  for (let px = x; px <= x + width; px += 22) { g.moveTo(px, y); g.lineTo(px, y + 14); }
  g.stroke();
  g.restore();
}

export function drawAnimatedOceanAndAtmosphere(ctx, level, time) {
  const v = level.vessel;

  // Painterly curling funnel steam puffs
  const smokeX = v.silhouette === 'liner' ? [444, 614] : v.silhouette === 'paddle' ? [476, 534] : [526];
  ctx.save();
  for (const fx of smokeX) {
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.24 + i * 0.25) % 1;
      const sx = fx - p * 124;
      const sy = 76 - p * 28 + Math.sin(time * 2 + i) * 2.5;
      const r = 10 + p * 22;
      const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 1.4);
      grad.addColorStop(0, `rgba(252, 244, 228, ${((1 - p) * 0.34).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(252, 244, 228, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 1.5, r * 0.78, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Illuminated churning crimson stern paddlewheel (PS Magnolia)
  if (v.silhouette === 'paddle') {
    const px = 64;
    const py = 668;
    const r = 52;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-time * 1.4);
    ctx.strokeStyle = '#1A1816';
    ctx.fillStyle = '#C43B2B';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
      ctx.save(); ctx.rotate(a); ctx.fillRect(r - 13, -4, 15, 8); ctx.strokeRect(r - 13, -4, 15, 8); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r - 11, 0, Math.PI * 2); ctx.strokeStyle = '#EFE3C8'; ctx.lineWidth = 3.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fillStyle = '#F2C14E'; ctx.fill();
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // Dramatic diagonal revolving lighthouse searchlight beam (MV Eddystone)
  if (v.silhouette === 'tender') {
    ctx.save();
    const sweep = Math.sin(time * 0.7) * 0.16;
    const bx = 764;
    const by = 78;
    const grad = ctx.createRadialGradient(bx, by, 4, bx, by, 440);
    grad.addColorStop(0, 'rgba(255, 248, 206, 0.76)');
    grad.addColorStop(0.45, 'rgba(255, 224, 146, 0.34)');
    grad.addColorStop(1, 'rgba(255, 224, 146, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.arc(bx, by, 440, -0.34 + sweep, -0.02 + sweep);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFCE0';
    ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Shimmering reflective gouache ocean swells (y: 722..788)
  ctx.save();
  for (let row = 0; row < 3; row++) {
    const baseY = 722 + row * 19;
    ctx.fillStyle = v.sea[row];
    ctx.beginPath();
    ctx.moveTo(12, H - 12);
    for (let x = 12; x <= W - 12; x += 26) {
      const y = baseY + Math.sin(x * 0.022 + time * (1.2 + row * 0.35) + row * 2) * (3.8 + row * 1.1);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W - 12, H - 12);
    ctx.closePath();
    ctx.fill();

    // Staggered sunset/moonlight shimmer reflections on water crests
    ctx.strokeStyle = row === 0 ? 'rgba(255, 218, 152, 0.42)' : 'rgba(246, 237, 217, 0.28)';
    ctx.lineWidth = row === 0 ? 1.8 : 1.3;
    ctx.beginPath();
    for (let x = 32 + row * 24; x <= W - 40; x += 82) {
      const y = baseY + Math.sin(x * 0.022 + time * (1.2 + row * 0.35) + row * 2) * 3.8 + 1;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 18, y - 2.5, x + 38, y + 1);
    }
    ctx.stroke();
  }

  // Drifting pack-ice floes for IB Framling
  if (v.silhouette === 'icebreaker') {
    ctx.fillStyle = '#E8F3F7';
    ctx.strokeStyle = '#6B8CA0';
    ctx.lineWidth = 1.4;
    for (const [ix, iy, iw] of [[116, 734, 72], [386, 750, 90], [872, 738, 84], [1132, 746, 74]]) {
      const ox = ix + Math.sin(time * 0.6 + ix) * 5;
      ctx.beginPath();
      ctx.moveTo(ox, iy); ctx.lineTo(ox + iw * 0.24, iy - 5); ctx.lineTo(ox + iw * 0.85, iy - 4);
      ctx.lineTo(ox + iw, iy + 2); ctx.lineTo(ox + iw * 0.78, iy + 7); ctx.lineTo(ox + iw * 0.14, iy + 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawLifeboatExit(ctx, level, lowered, time) {
  const ex = level.exit.x;
  const ey = lowered ? 208 : 164;
  const pulse = 0.86 + 0.14 * Math.sin(time * 3.6);

  ctx.save();
  // Exclusive Sea-Emerald (#5CE0A8) boarding halo
  const beam = ctx.createRadialGradient(ex, ey - 8, 8, ex, ey - 8, 92);
  beam.addColorStop(0, `rgba(255, 244, 184, ${(0.58 * pulse).toFixed(3)})`);
  beam.addColorStop(0.45, `rgba(92, 224, 168, ${(0.40 * pulse).toFixed(3)})`);
  beam.addColorStop(1, 'rgba(92, 224, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.arc(ex, ey - 8, 92, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#1A1816';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ex - 42, 196); ctx.quadraticCurveTo(ex - 46, 134, ex - 26, 126);
  ctx.moveTo(ex + 42, 196); ctx.quadraticCurveTo(ex + 46, 134, ex + 26, 126);
  ctx.stroke();

  ctx.strokeStyle = '#5E4834';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ex - 26, 126); ctx.lineTo(ex - 26, ey - 4);
  ctx.moveTo(ex + 26, 126); ctx.lineTo(ex + 26, ey - 4);
  ctx.stroke();

  // Shaded white-and-crimson lifeboat hull
  const boatGrad = ctx.createLinearGradient(ex, ey - 4, ex, ey + 18);
  boatGrad.addColorStop(0, '#FFFDF6');
  boatGrad.addColorStop(1, '#D8CEB8');
  ctx.beginPath();
  ctx.moveTo(ex - 40, ey - 4); ctx.lineTo(ex + 40, ey - 4);
  ctx.quadraticCurveTo(ex + 32, ey + 19, ex + 20, ey + 19);
  ctx.lineTo(ex - 20, ey + 19);
  ctx.quadraticCurveTo(ex - 32, ey + 19, ex - 40, ey - 4);
  ctx.closePath();
  ctx.fillStyle = boatGrad; ctx.fill();
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#C84032'; ctx.fillRect(ex - 34, ey - 2, 68, 5);

  // Stowaway waving radiant saffron scarf aboard lowered lifeboat!
  if (lowered) {
    ctx.fillStyle = '#FFF8E6';
    ctx.beginPath(); ctx.arc(ex - 6, ey - 14, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 7.8;
    ctx.beginPath(); ctx.moveTo(ex - 2, ey - 9);
    ctx.quadraticCurveTo(ex + 14, ey - 18, ex + 30, ey - 11 + Math.sin(time * 6) * 3);
    ctx.stroke();
    ctx.strokeStyle = '#FFC838'; ctx.lineWidth = 4.6; ctx.stroke();
  }

  ctx.fillStyle = '#5CE0A8';
  ctx.beginPath(); ctx.arc(ex, 118, 6.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.6; ctx.stroke();

  ctx.fillStyle = '#104435';
  ctx.fillRect(ex - 54, 88, 108, 20);
  ctx.strokeStyle = '#5CE0A8'; ctx.lineWidth = 1.6;
  ctx.strokeRect(ex - 54, 88, 108, 20);
  ctx.fillStyle = '#F6FFF9';
  ctx.font = '700 10.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LIFEBOAT EXIT', ex, 102);
  ctx.restore();
}

export function drawParchmentBorder(ctx) {
  ctx.save();
  ctx.fillStyle = '#F3E9D4';
  ctx.fillRect(0, 0, W, 12); ctx.fillRect(0, H - 12, W, 12);
  ctx.fillRect(0, 0, 12, H); ctx.fillRect(W - 12, 0, 12, H);
  ctx.strokeStyle = '#5E4834'; ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.strokeStyle = '#B58E4C'; ctx.lineWidth = 1.2;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.fillStyle = '#B58E4C';
  for (const [rx, ry] of [[6, 6], [W - 6, 6], [6, H - 6], [W - 6, H - 6]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
