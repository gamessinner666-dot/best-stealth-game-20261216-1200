// Shimmering ocean viewport, wake foam, vessel setpieces (ice floes, spinning stern paddlewheel,
// revolving lighthouse beam, bow crane), sculpted 2.5D curved hull freeboard & Sea-Emerald Lifeboat.

export const W = 1280;
export const H = 800;

export function traceHullPath(ctx, silhouette) {
  ctx.beginPath();
  ctx.moveTo(186, 98);
  ctx.bezierCurveTo(440, 86, 740, 88, 946, 108);
  if (silhouette === 'icebreaker') {
    ctx.quadraticCurveTo(1110, 146, 1200, 412);
    ctx.quadraticCurveTo(1110, 678, 946, 716);
  } else {
    ctx.bezierCurveTo(1078, 128, 1170, 274, 1208, 412);
    ctx.bezierCurveTo(1170, 550, 1078, 696, 946, 716);
  }
  ctx.bezierCurveTo(740, 736, 440, 738, 186, 726);
  if (silhouette === 'paddle') {
    ctx.lineTo(126, 686);
    ctx.lineTo(126, 138);
  } else {
    ctx.bezierCurveTo(90, 712, 74, 578, 74, 412);
    ctx.bezierCurveTo(74, 246, 90, 112, 186, 98);
  }
  ctx.closePath();
}

export function drawOceanBackdrop(ctx, level, time) {
  const v = level.vessel;

  // Bathymetric radial sea gradient
  const sea = ctx.createRadialGradient(640, 412, 120, 640, 412, 760);
  sea.addColorStop(0, v.sea[0]);
  sea.addColorStop(0.58, v.sea[1]);
  sea.addColorStop(1, v.sea[2]);
  ctx.fillStyle = sea;
  ctx.fillRect(12, 56, W - 24, H - 68);

  // Subtle aurora shimmer bands across glacial water (IB Framling)
  if (v.silhouette === 'icebreaker') {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const ay = 104 + i * 255;
      const g = ctx.createLinearGradient(40, ay, 1220, ay + 40);
      g.addColorStop(0, 'rgba(72, 232, 198, 0)');
      g.addColorStop(0.4, 'rgba(84, 236, 202, 0.14)');
      g.addColorStop(0.75, 'rgba(240, 224, 148, 0.10)');
      g.addColorStop(1, 'rgba(72, 232, 198, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.moveTo(20, ay);
      ctx.bezierCurveTo(420, ay - 36, 820, ay + 44, 1260, ay - 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Animated gouache caustic ripples across water
  ctx.save();
  ctx.strokeStyle = v.caustic;
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 13; row++) {
    const ry = 76 + row * 54;
    for (let col = 0; col < 10; col++) {
      const rx = 28 + col * 128 + ((row % 2) * 56) + Math.sin(time * 0.9 + row + col) * 9;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 22, ry - 4, rx + 44, ry);
      ctx.stroke();
    }
  }

  // Layered white stern wake foam trailing left
  ctx.strokeStyle = 'rgba(244, 240, 226, 0.34)';
  for (let i = 0; i < 6; i++) {
    const y = 260 + i * 60 + Math.sin(time * 1.8 + i) * 5;
    ctx.lineWidth = 3.2 - (i % 2);
    ctx.beginPath();
    ctx.moveTo(12, y + (i - 2.5) * 14);
    ctx.quadraticCurveTo(56, y, 108, y);
    ctx.stroke();
  }

  // Diagonal V-shaped white bow spray waves fanning aft from prow
  ctx.strokeStyle = 'rgba(248, 244, 232, 0.44)';
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      ctx.lineWidth = 3 - k;
      ctx.beginPath();
      ctx.moveTo(1208 - k * 14, 412);
      ctx.quadraticCurveTo(1148 - k * 16, 412 + s * (162 + k * 24), 1024 - k * 24, 412 + s * (334 + k * 24));
      ctx.stroke();
    }
  }

  // 6 Angular 2.5D Polar Ice Floes with extruded glacial shelf (IB Framling)
  if (v.silhouette === 'icebreaker') {
    const floes = [
      [58, 128, 72, 42], [1166, 134, 68, 44], [64, 678, 86, 48],
      [1156, 686, 78, 44], [520, 748, 70, 26], [360, 74, 64, 24],
    ];
    for (const [fx, fy, fw, fh] of floes) {
      const dx = Math.sin(time * 0.5 + fx) * 3;
      const pts = [
        [fx + dx - fw * 0.48, fy], [fx + dx - fw * 0.18, fy - fh * 0.48],
        [fx + dx + fw * 0.36, fy - fh * 0.36], [fx + dx + fw * 0.50, fy + fh * 0.12],
        [fx + dx + fw * 0.14, fy + fh * 0.48], [fx + dx - fw * 0.38, fy + fh * 0.34],
      ];
      ctx.fillStyle = 'rgba(6, 20, 32, 0.38)';
      ctx.beginPath(); ctx.ellipse(fx + dx + 4, fy + 9, fw * 0.52, fh * 0.46, 0, 0, Math.PI * 2); ctx.fill();
      // 6px extruded glacial-teal vertical ice shelf
      ctx.fillStyle = '#73BACB'; ctx.strokeStyle = '#3B6F80'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py + 6) : ctx.lineTo(px, py + 6)));
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Crisp sunlit snow-ice top face
      ctx.fillStyle = '#E4F4F7'; ctx.strokeStyle = '#6A94A6'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(pts[0][0] + 4, pts[0][1] - 1); ctx.lineTo(pts[1][0], pts[1][1] + 2); ctx.lineTo(pts[2][0] - 2, pts[2][1] + 2); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawShipHullAndDeck(ctx, level, atlas, time) {
  const v = level.vessel;

  // 1. Deep ocean contact shadow under hull (gives floating 2.5D elevation!)
  ctx.save();
  ctx.translate(6, 22);
  traceHullPath(ctx, v.silhouette);
  ctx.fillStyle = 'rgba(5, 14, 22, 0.48)';
  ctx.fill();
  ctx.restore();

  // 2. Visible 2.5D south exterior hull freeboard (hull + gold stripe + crimson waterline boot)
  for (const [dy, col] of [[14, v.boot], [10, v.hull], [6, v.stripe], [3, v.hull]]) {
    ctx.save();
    ctx.translate(0, dy);
    traceHullPath(ctx, v.silhouette);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }

  // 3. Spinning crimson stern paddlewheel on PS Magnolia (left of transom!)
  if (v.silhouette === 'paddle') {
    drawSternPaddlewheel(ctx, time);
  }

  // 4. Main planked teak / steel promenade deck inside curved hull silhouette
  ctx.save();
  traceHullPath(ctx, v.silhouette);
  ctx.fillStyle = v.deckWood;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = v.silhouette === 'icebreaker' ? atlas.steel : atlas.teak;
  ctx.fillRect(60, 80, 1160, 660);
  ctx.restore();

  // Inset 10px caulked waterway margin plank along hull contour
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = v.silhouette === 'icebreaker' ? 'rgba(42, 54, 66, 0.42)' : 'rgba(92, 56, 26, 0.36)';
  ctx.lineWidth = 16;
  traceHullPath(ctx, v.silhouette);
  ctx.stroke();
  ctx.restore();

  // Outer gunwale timber rail + ink outline
  ctx.strokeStyle = v.hull;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = '#141C24';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Brass rail stanchion dots sampled along the ACTUAL curved gunwale Bezier curves
  const bezPt = (t, p0, p1, p2, p3) => {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ];
  };
  ctx.fillStyle = '#F2C14E';
  ctx.strokeStyle = '#1B2632';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 11; i++) {
    const t = 0.04 + (i / 11) * 0.92;
    const [tx, ty] = bezPt(t, [186, 98], [440, 86], [740, 88], [946, 108]);
    const [bx, by] = bezPt(t, [186, 726], [440, 738], [740, 736], [946, 716]);
    ctx.beginPath(); ctx.arc(tx, ty + 3, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by - 3, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Crimson/ivory lifebuoys mounted flush on curved gunwales
  for (const t of [0.16, 0.84]) {
    for (const [lx, ly] of [
      bezPt(t, [186, 98], [440, 86], [740, 88], [946, 108]),
      bezPt(t, [186, 726], [440, 738], [740, 736], [946, 716]),
    ]) {
      ctx.fillStyle = '#F7F1E2'; ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#C43B2B'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(lx, ly, 4.2, 0.2, 1.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(lx, ly, 4.2, 3.3, 4.4); ctx.stroke();
      ctx.strokeStyle = '#1B2632'; ctx.lineWidth = 1.2;
    }
  }

  // Foredeck brass anchor windlass, twin coiled hemp mooring ropes, hawsepipes & bow nameplate
  for (const ry of [380, 444]) {
    ctx.strokeStyle = '#A8824C'; ctx.lineWidth = 1.8;
    for (let r = 3; r <= 9; r += 3) { ctx.beginPath(); ctx.arc(1098, ry, r, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.fillStyle = '#C9933A'; ctx.strokeStyle = '#1B2632'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(1130, 412, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#364350';
  ctx.beginPath(); ctx.arc(1130, 412, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222E3A';
  ctx.beginPath(); ctx.arc(1170, 380, 5, 0, Math.PI * 2); ctx.arc(1170, 444, 5, 0, Math.PI * 2); ctx.fill();

  // Subtle archival gold vessel name cleanly out on open starboard foredeck timber
  ctx.save();
  ctx.translate(1134, 492);
  ctx.rotate(-0.62);
  ctx.fillStyle = v.silhouette === 'icebreaker' ? 'rgba(244, 240, 224, 0.72)' : 'rgba(42, 28, 16, 0.62)';
  ctx.font = '700 8px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(v.name.toUpperCase(), 0, 0);
  ctx.restore();

  // Signal-ochre bow crane derrick cleanly mounted on open foredeck (MV Eddystone)
  if (v.silhouette === 'tender') {
    ctx.strokeStyle = 'rgba(8, 16, 24, 0.36)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(1098, 352); ctx.lineTo(1178, 294); ctx.stroke();
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(1096, 344); ctx.lineTo(1176, 286); ctx.stroke();
    ctx.strokeStyle = '#E2A438'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(1096, 344); ctx.lineTo(1176, 286); ctx.stroke();
    ctx.fillStyle = '#3A4A58'; ctx.strokeStyle = '#141C24'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(1096, 344, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E2A438'; ctx.beginPath(); ctx.arc(1096, 344, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Hanging steel crane hook at boom tip
    ctx.fillStyle = '#E8B244'; ctx.beginPath(); ctx.arc(1176, 286, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawSternPaddlewheel(ctx, time) {
  ctx.save();
  // Churning white riverboat wake behind wheel
  const foam = ctx.createRadialGradient(84, 412, 20, 62, 412, 118);
  foam.addColorStop(0, 'rgba(248, 246, 236, 0.56)');
  foam.addColorStop(0.6, 'rgba(220, 240, 234, 0.22)');
  foam.addColorStop(1, 'rgba(220, 240, 234, 0)');
  ctx.fillStyle = foam;
  ctx.fillRect(14, 224, 120, 376);

  // Crimson paddlewheel housing arms & animated rotating wooden paddle slats
  ctx.fillStyle = '#8F2D26';
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 2.2;
  ctx.fillRect(58, 252, 68, 320);
  ctx.strokeRect(58, 252, 68, 320);

  const shift = (time * 38) % 24;
  for (let y = 258 + shift; y < 566; y += 24) {
    ctx.fillStyle = '#C84032';
    ctx.fillRect(62, y - 5, 58, 10);
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 1.4;
    ctx.strokeRect(62, y - 5, 58, 10);
    ctx.fillStyle = 'rgba(255, 246, 224, 0.36)';
    ctx.fillRect(64, y - 4, 54, 3);
  }
  // Ornate steel axle caps
  ctx.fillStyle = '#E8B244';
  ctx.fillRect(72, 242, 40, 12); ctx.strokeRect(72, 242, 40, 12);
  ctx.fillRect(72, 570, 40, 12); ctx.strokeRect(72, 570, 40, 12);
  ctx.restore();
}

export function drawLighthouseBeamOverlay(ctx, level, time) {
  if (level.vessel.silhouette !== 'tender') return;
  ctx.save();
  // Mounted octagonal brass searchlight turret cleanly on open foredeck
  const bx = 1094; const by = 228;
  const a = -0.30 + Math.sin(time * 0.55) * 0.24;
  const grad = ctx.createRadialGradient(bx, by, 8, bx, by, 340);
  grad.addColorStop(0, 'rgba(255, 250, 206, 0.58)');
  grad.addColorStop(0.45, 'rgba(255, 224, 138, 0.22)');
  grad.addColorStop(1, 'rgba(255, 224, 138, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(bx, by);
  ctx.arc(bx, by, 340, a - 0.19, a + 0.19);
  ctx.closePath(); ctx.fill();
  // Physical brass turret housing + lens bezel
  ctx.fillStyle = '#2B3A48'; ctx.strokeStyle = '#141C24'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E2A438';
  ctx.beginPath(); ctx.arc(bx, by, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFCE0';
  ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawLifeboatExit(ctx, level, lowered, time) {
  const { x, y } = level.exit;
  const isPort = level.vessel.exitSide === 'port';
  const offset = lowered ? (isPort ? -24 : 26) : 0;
  const by = y + offset;
  const pulse = 0.85 + 0.15 * Math.sin(time * 3.8);

  ctx.save();
  // Exclusive high-chroma Sea-Emerald boarding halo
  const halo = ctx.createRadialGradient(x, by, 8, x, by, 84);
  halo.addColorStop(0, `rgba(216, 255, 236, ${(0.62 * pulse).toFixed(3)})`);
  halo.addColorStop(0.45, `rgba(37, 182, 136, ${(0.44 * pulse).toFixed(3)})`);
  halo.addColorStop(1, 'rgba(37, 182, 136, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(x, by, 84, 0, Math.PI * 2); ctx.fill();

  // Emerald wake ripples when lowered into sea!
  if (lowered) {
    ctx.strokeStyle = 'rgba(136, 244, 206, 0.72)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, by, 54, 24, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Twin curved ivory davit arms connecting gunwale to boat
  const gunY = isPort ? y + 18 : y - 18;
  ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 32, gunY); ctx.lineTo(x - 32, by);
  ctx.moveTo(x + 32, gunY); ctx.lineTo(x + 32, by);
  ctx.stroke();
  ctx.strokeStyle = '#F5EFE0'; ctx.lineWidth = 2;
  ctx.stroke();

  // Top-down pointed Sea-Emerald Lifeboat hull with thwarts
  ctx.fillStyle = '#25B688'; ctx.strokeStyle = '#122620'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 44, by);
  ctx.quadraticCurveTo(x - 26, by - 16, x, by - 15);
  ctx.quadraticCurveTo(x + 28, by - 16, x + 46, by);
  ctx.quadraticCurveTo(x + 28, by + 16, x, by + 15);
  ctx.quadraticCurveTo(x - 26, by + 16, x - 44, by);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#D8F7EA';
  ctx.fillRect(x - 22, by - 9, 6, 18);
  ctx.fillRect(x + 14, by - 9, 6, 18);

  // Stowaway aboard waving radiant twin-tail saffron scarf on win!
  if (lowered) {
    ctx.fillStyle = '#223244'; ctx.beginPath(); ctx.arc(x - 4, by, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#1A1816'; ctx.lineWidth = 7.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 6, by); ctx.quadraticCurveTo(x - 22, by - 9, x - 36, by - 2 + Math.sin(time * 6) * 3); ctx.stroke();
    ctx.strokeStyle = '#FFC838'; ctx.lineWidth = 4.6; ctx.stroke();
    ctx.fillStyle = '#182838'; ctx.strokeStyle = '#0D151E'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x - 3, by, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D94234'; ctx.beginPath(); ctx.arc(x - 3, by, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  // Crisp EXIT placard (flips cleanly above boat if lowered near bottom frame!)
  const py = isPort ? by - 28 : (lowered ? by - 28 : by + 27);
  ctx.fillStyle = '#0D4636'; ctx.strokeStyle = '#5EEAD4'; ctx.lineWidth = 1.5;
  ctx.fillRect(x - 54, py - 9, 108, 18); ctx.strokeRect(x - 54, py - 9, 108, 18);
  ctx.fillStyle = '#F4FFF9'; ctx.font = '700 10px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText('EXIT · LIFEBOAT', x, py + 3.5);
  ctx.restore();
}

export function drawCompassAndParchmentFrame(ctx) {
  // 4-point nautical star compass rose + archival drafting scale bottom-left over sea
  ctx.save();
  const cx = 48; const cy = 744;
  ctx.strokeStyle = 'rgba(244, 235, 220, 0.62)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5 - Math.PI * 0.5;
    ctx.fillStyle = i === 0 ? '#F2B838' : 'rgba(244, 235, 220, 0.72)';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16);
    ctx.lineTo(cx + Math.cos(a + 0.35) * 4.5, cy + Math.sin(a + 0.35) * 4.5);
    ctx.lineTo(cx, cy);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = i === 0 ? '#B87C1C' : 'rgba(28, 44, 58, 0.78)';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16);
    ctx.lineTo(cx + Math.cos(a - 0.35) * 4.5, cy + Math.sin(a - 0.35) * 4.5);
    ctx.lineTo(cx, cy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(244, 235, 220, 0.84)';
  ctx.font = '700 9px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - 22);
  ctx.font = '700 8.5px Consolas, monospace'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(244, 235, 220, 0.58)';
  ctx.fillText('SCALE 1:96 · DECK B', cx + 26, cy + 16);
  ctx.restore();

  // Outer 12px archival parchment mat & double hairline frame
  ctx.save();
  ctx.fillStyle = '#F4EBDC';
  ctx.fillRect(0, 0, W, 12); ctx.fillRect(0, H - 12, W, 12);
  ctx.fillRect(0, 0, 12, H); ctx.fillRect(W - 12, 0, 12, H);
  ctx.strokeStyle = '#263442'; ctx.lineWidth = 2; ctx.strokeRect(9, 9, W - 18, H - 18);
  ctx.strokeStyle = '#C89B54'; ctx.lineWidth = 1.2; ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.restore();
}
