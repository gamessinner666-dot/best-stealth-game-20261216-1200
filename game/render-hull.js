// Vessel exterior silhouettes, bright Wes Anderson gouache sky & sea backdrop,
// 5-stop cylindrical shaded funnels, Biesty deck girders, Sea-Emerald Lifeboat Exit,
// and archival parchment drafting frame.

import { drawInkedLine } from './surface-textures.js';
import { drawRecessedCabinStatic } from './render-cabins.js';

export const W = 1280;
export const H = 800;

export function bakeStaticBackdrop(g, level, atlas) {
  const v = level.vessel;

  g.save();
  g.beginPath();
  g.rect(16, 16, W - 32, H - 32);
  g.clip();

  // Bright archival sky gradient (golden-hour / arctic blue / plum-rose dusk / dawn)
  const skyGrad = g.createLinearGradient(0, 16, 0, 680);
  skyGrad.addColorStop(0, v.sky[0]);
  skyGrad.addColorStop(0.24, v.sky[1]);
  skyGrad.addColorStop(0.56, v.sky[2]);
  skyGrad.addColorStop(1, v.sky[2]);
  g.fillStyle = skyGrad;
  g.fillRect(16, 16, W - 32, 666);

  // Stylized 1929 Art Deco flat-bottomed poster clouds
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

  // Exterior vessel silhouette: wheelhouse, funnels, masts, stern, raked prow, waterline boot
  drawVesselExteriorHull(g, level, atlas);

  // 3 Tall 2.5D Recessed Cutaway Interior Decks (bright, crisp sunlit readability!)
  for (const cab of level.cabins) {
    drawRecessedCabinStatic(g, cab, level, atlas);
  }

  // Biesty 16px structural riveted girder slabs between decks
  for (const dm of [228, 376, 524, 672]) {
    drawGirderSlab(g, 114, dm, 1016, dm === 672 ? 14 : 16);
  }

  // Crisp sepia outer cutaway perimeter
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
  g.fillStyle = 'rgba(255, 249, 234, 0.34)';
  g.fill();
  g.fillStyle = 'rgba(222, 168, 118, 0.16)';
  g.fillRect(cx - w * 0.48, baseY - 4, w * 0.96, 4);
  g.restore();
}

function drawVesselExteriorHull(g, level, atlas) {
  const v = level.vessel;

  // Superstructure wheelhouse bridge (y: 174..228)
  const bx = v.bridgeX ?? 172;
  const bw = v.bridgeW ?? 210;
  g.fillStyle = '#EFE5D0';
  g.strokeStyle = '#1A1816';
  g.lineWidth = 2.2;
  g.fillRect(bx, 174, bw, 54);
  g.strokeRect(bx, 174, bw, 54);
  g.fillStyle = '#D7C7A8';
  g.fillRect(bx, 174, bw, 6);
  for (let wx = bx + 16; wx <= bx + bw - 34; wx += 34) {
    g.fillStyle = (wx - bx) % 68 === 50 ? '#F5D684' : '#2B4861';
    g.fillRect(wx, 186, 22, 18);
    g.strokeRect(wx, 186, 22, 18);
  }

  // Delicate 1929 poster guy-wire rigging lines
  g.save();
  g.strokeStyle = 'rgba(26, 24, 22, 0.32)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(86, 228); g.lineTo(bx + 20, 174);
  g.moveTo(bx + bw - 16, 174); g.lineTo(1168, 228);
  g.stroke();
  g.restore();

  // Vessel-class funnels, masts, derrick & promenade railings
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

  // Stern hull wing (left side x: 46..118)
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

  // Bow prow wing (right side x: 1126..1246)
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

  // Subtle cylindrical 3D gouache highlight & shadow edge
  const cyl = g.createLinearGradient(0, 0, w, 0);
  cyl.addColorStop(0, 'rgba(20, 14, 12, 0.22)');
  cyl.addColorStop(0.24, 'rgba(255, 246, 222, 0.28)');
  cyl.addColorStop(0.55, 'rgba(255, 246, 222, 0.04)');
  cyl.addColorStop(1, 'rgba(18, 12, 10, 0.30)');
  g.fillStyle = cyl;
  g.fillRect(0, -h, w, h);

  g.fillStyle = bandColor;
  g.fillRect(0, -h, w, 24);
  g.fillStyle = '#F3E9D4';
  g.fillRect(0, -h + 24, w, 8);
  g.strokeRect(0, -h, w, h);
  g.restore();
}

function drawDeckRailing(g, x, y, width) {
  g.save();
  g.strokeStyle = '#3B2C20';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x, y); g.lineTo(x + width, y);
  g.moveTo(x, y + 8); g.lineTo(x + width, y + 8);
  for (let px = x; px <= x + width; px += 22) {
    g.moveTo(px, y); g.lineTo(px, y + 16);
  }
  g.stroke();
  g.restore();
}

function drawGirderSlab(g, x, y, width, height) {
  g.fillStyle = '#252E38';
  g.fillRect(x, y, width, height);
  g.fillStyle = '#4B5968';
  g.fillRect(x, y, width, 2.5);
  g.fillStyle = '#161C24';
  for (let gx = x + 16; gx < x + width - 16; gx += 48) {
    g.fillRect(gx, y + 3, 8, height - 5);
  }
  g.strokeStyle = '#1A1816';
  g.lineWidth = 1.6;
  g.strokeRect(x, y, width, height);
}

export function drawAnimatedSkyAndSea(ctx, level, time) {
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

  // Spinning crimson stern paddlewheel (PS Magnolia)
  if (v.silhouette === 'paddle') {
    const px = 78; const py = 626; const r = 56;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-time * 1.4);
    ctx.strokeStyle = '#1A1816'; ctx.fillStyle = '#B83A2A'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
      ctx.save(); ctx.rotate(a);
      ctx.fillRect(r - 14, -4, 16, 8); ctx.strokeRect(r - 14, -4, 16, 8);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r - 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#E5D8BF'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#E5AC3E'; ctx.fill(); ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // Rotating lighthouse beacon beam (MV Eddystone)
  if (v.silhouette === 'tender') {
    ctx.save();
    const sweep = Math.sin(time * 0.8) * 0.22;
    const bx = 760; const by = 104;
    const grad = ctx.createRadialGradient(bx, by, 4, bx, by, 260);
    grad.addColorStop(0, 'rgba(255, 240, 178, 0.54)');
    grad.addColorStop(1, 'rgba(255, 240, 178, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.arc(bx, by, 260, -0.25 + sweep, 0.14 + sweep); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFCE0'; ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Layered gouache ocean swells + 2.5D polar ice floes (IB Framling)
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
    ctx.lineTo(W - 16, H - 16); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = 'rgba(246, 237, 217, 0.44)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 36; x <= W - 40; x += 96) {
      const y = baseY + Math.sin(x * 0.02 + time * (1.2 + row * 0.35) + row * 2) * 4.5 + 1;
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 3, x + 42, y + 1);
    }
    ctx.stroke();
  }

  if (v.silhouette === 'icebreaker') {
    for (const [ix, iy, iw] of [[126, 706, 74], [380, 728, 92], [860, 712, 86], [1124, 724, 78]]) {
      const ox = ix + Math.sin(time * 0.6 + ix) * 6;
      ctx.fillStyle = '#7CC4D4'; ctx.strokeStyle = '#3B6F80'; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(ox, iy + 4); ctx.lineTo(ox + iw, iy + 5); ctx.lineTo(ox + iw * 0.8, iy + 12); ctx.lineTo(ox + iw * 0.12, iy + 11);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E6F4F8'; ctx.strokeStyle = '#6E8EA0'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ox, iy); ctx.lineTo(ox + iw * 0.25, iy - 6); ctx.lineTo(ox + iw * 0.85, iy - 5);
      ctx.lineTo(ox + iw, iy + 2); ctx.lineTo(ox + iw * 0.8, iy + 8); ctx.lineTo(ox + iw * 0.12, iy + 7);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawLifeboatExit(ctx, level, lowered, time) {
  const ex = level.exit.x;
  const ey = lowered ? 242 : 196;
  const pulse = 0.86 + 0.14 * Math.sin(time * 3.6);

  ctx.save();
  // Exclusive Sea-Emerald (#5CE0A8) boarding halo
  const beam = ctx.createRadialGradient(ex, ey - 8, 8, ex, ey - 8, 96);
  beam.addColorStop(0, `rgba(255, 244, 184, ${(0.55 * pulse).toFixed(3)})`);
  beam.addColorStop(0.45, `rgba(92, 224, 168, ${(0.38 * pulse).toFixed(3)})`);
  beam.addColorStop(1, 'rgba(92, 224, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.arc(ex, ey - 8, 96, 0, Math.PI * 2); ctx.fill();

  // Curved steel davit cranes
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(ex - 44, 228); ctx.quadraticCurveTo(ex - 48, 164, ex - 28, 156);
  ctx.moveTo(ex + 44, 228); ctx.quadraticCurveTo(ex + 48, 164, ex + 28, 156);
  ctx.stroke();

  // Suspension ropes
  ctx.strokeStyle = '#5E4834'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ex - 28, 156); ctx.lineTo(ex - 28, ey - 4);
  ctx.moveTo(ex + 28, 156); ctx.lineTo(ex + 28, ey - 4);
  ctx.stroke();

  // Crisp White & Crimson Lifeboat Hull
  ctx.beginPath();
  ctx.moveTo(ex - 42, ey - 4); ctx.lineTo(ex + 42, ey - 4);
  ctx.quadraticCurveTo(ex + 34, ey + 20, ex + 22, ey + 20);
  ctx.lineTo(ex - 22, ey + 20); ctx.quadraticCurveTo(ex - 34, ey + 20, ex - 42, ey - 4);
  ctx.closePath();
  ctx.fillStyle = '#F7F1E2'; ctx.fill();
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#C84032'; ctx.fillRect(ex - 36, ey - 2, 72, 5);

  if (lowered) {
    ctx.fillStyle = '#FFF8E6';
    ctx.beginPath(); ctx.arc(ex - 6, ey - 14, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex - 2, ey - 9); ctx.quadraticCurveTo(ex + 14, ey - 17, ex + 28, ey - 11 + Math.sin(time * 6) * 3); ctx.stroke();
    ctx.strokeStyle = '#FFC83D'; ctx.lineWidth = 4.5; ctx.stroke();
  }

  ctx.fillStyle = '#5CE0A8';
  ctx.beginPath(); ctx.arc(ex, 148, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.6; ctx.stroke();

  ctx.fillStyle = '#124637'; ctx.fillRect(ex - 54, 118, 108, 20);
  ctx.strokeStyle = '#5CE0A8'; ctx.lineWidth = 1.6; ctx.strokeRect(ex - 54, 118, 108, 20);
  ctx.fillStyle = '#F6FFF9'; ctx.font = '700 10.5px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText('LIFEBOAT EXIT', ex, 132);
  ctx.restore();
}

export function drawParchmentPlateBorder(ctx) {
  ctx.save();
  ctx.fillStyle = '#F3E9D4';
  ctx.fillRect(0, 0, W, 16); ctx.fillRect(0, H - 16, W, 16);
  ctx.fillRect(0, 0, 16, H); ctx.fillRect(W - 16, 0, 16, H);

  ctx.strokeStyle = '#5E4834'; ctx.lineWidth = 2; ctx.strokeRect(11, 11, W - 22, H - 22);
  ctx.strokeStyle = '#B58E4C'; ctx.lineWidth = 1.2; ctx.strokeRect(16, 16, W - 32, H - 32);

  ctx.fillStyle = '#B58E4C';
  for (const [rx, ry] of [[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
