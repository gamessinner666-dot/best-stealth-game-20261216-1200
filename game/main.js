// FUSEDECK v5 coordinator: 60Hz fixed-step 2.5D top-down deckplan stealth loop,
// 8-directional keyboard + mouse controls, conserved-power circuits, and voyage progression.

import { buildDeckLevel, findCoverAdjacent, getRoomAt, resolveCircleObstacles } from './deck-geometry.js';
import { createPowerCircuits, findCircuitAtPoint, findNearbyCircuit, toggleCircuitShunt, updatePowerCircuits } from './power-circuits.js';
import { castVisionCone } from './raycast-vision.js';
import { createOfficerRoster, updateOfficerRoster } from './officer-ai.js';
import { createAcousticState, emitCoinToss, emitPlayerFootstep, emitSurgeChime, updateAcoustics } from './acoustics.js';
import { createDeckplanRenderer } from './render-actors.js';
import { createMaritimeAudio } from './maritime-audio.js';
import { countTotalSeals, loadSavedSeals, populateManifestCard, renderVoyageDrawer, saveVoyageSeals } from './manifest-hud.js';
import { getDailyVoyageSeed, VOYAGE_CATALOG } from './vessel-catalog.js';

const canvas = document.getElementById('deckCanvas');
const renderer = createDeckplanRenderer(canvas);
const audio = createMaritimeAudio();
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries(
  ['btnGuide', 'btnVoyages', 'btnRetry', 'btnMute', 'guideSheet', 'btnCloseGuide', 'btnEmbark',
   'voyageDrawer', 'btnCloseVoyages', 'btnDailyVoyage', 'voyageList', 'sealSummary', 'manifestCard',
   'manifestVessel', 'manifestTitle', 'manifestStamp', 'manifestStats', 'manifestSeals',
   'routeMiniCanvas', 'btnNextVoyage', 'btnReplayManifest', 'caughtBanner', 'btnCaughtRetry', 'srStatus']
    .map((id) => [id, $(id)]),
);

const keys = new Set();
const edge = { crouch: false, interact: false, coin: false };
let sealsMap = loadSavedSeals();
let state = null;
let pausedLoop = false;
let lastTs = 0;

function clearEdges() { edge.crouch = edge.interact = edge.coin = false; }
function announce(msg) { if (els.srStatus) els.srStatus.textContent = msg; }
function isModalOpen() { return !els.guideSheet.classList.contains('hidden') || !els.voyageDrawer.classList.contains('hidden'); }

export function loadVoyage(voyageIndex, customSeed = null) {
  const level = buildDeckLevel(voyageIndex, customSeed);
  const grid = createPowerCircuits(level);
  const officers = createOfficerRoster(level);
  const acoustics = createAcousticState();
  const player = {
    x: level.spawn.x, y: level.spawn.y, angle: 0, vx: 0, vy: 0,
    crouched: false, hidden: true, walkPhase: 0, stepTimer: 0.28,
    coinsLeft: level.coins, coinsUsed: 0, hint: '',
    trail: [{ x: level.spawn.x, y: level.spawn.y }], trailTimer: 0,
  };
  clearEdges();

  state = {
    voyageIndex: level.meta.index, customSeed, level, grid, player, officers, acoustics,
    mode: 'playing', time: 0, shake: 0, transientHint: '', transientTimer: 0,
    stats: { elapsed: 0, alarms: 0, nearMissesRecovered: 0, maxSuspicion: 0, anyAlert: false },
  };
  refreshAllCones();
  els.guideSheet.classList.add('hidden');
  els.voyageDrawer.classList.add('hidden');
  els.manifestCard.classList.add('hidden');
  els.caughtBanner.classList.add('hidden');
  announce(`Boarded ${level.vessel.name}, Voyage ${level.meta.number}: ${level.meta.title}.`);
}

function refreshAllCones() {
  for (const o of state.officers) {
    const r = getRoomAt(state.level.rooms, o.x, o.y);
    o.cone = castVisionCone(o, state.level, r?.state ?? 'LIT');
  }
}

function triggerCircuit(circuit) {
  return toggleCircuitShunt(state.grid, circuit, state.level.rooms, {
    onSurge: (c) => {
      audio.playBreaker(true);
      emitSurgeChime(state.acoustics, c);
      announce(`Diverted Circuit ${c.id}: ${c.darkRoomName} darkened, ${c.surgeRoomName} surged.`);
    },
    onReset: (c) => {
      audio.playBreaker(false);
      announce(`Circuit ${c.id} restored.`);
    },
  });
}

function tossCoin(tx, ty) {
  if (!state || state.mode !== 'playing' || state.player.coinsLeft <= 0) return;
  state.player.coinsLeft -= 1;
  state.player.coinsUsed += 1;
  emitCoinToss(state.acoustics, state.player, tx, ty);
  announce('Tossed brass coin decoy.');
}

function updatePlayer(dt) {
  const { player, level, grid, acoustics } = state;
  if (edge.crouch) player.crouched = !player.crouched;
  if (edge.interact) {
    const nearC = findNearbyCircuit(grid, player.x, player.y, 60);
    if (nearC) triggerCircuit(nearC);
  }
  if (edge.coin) {
    tossCoin(player.x + Math.cos(player.angle) * 145, player.y + Math.sin(player.angle) * 145);
  }

  let ix = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let iy = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  const mag = Math.hypot(ix, iy);
  if (mag > 0) { ix /= mag; iy /= mag; }

  const sprinting = Boolean((keys.has('ShiftLeft') || keys.has('ShiftRight')) && mag > 0);
  if (sprinting) player.crouched = false;
  const speed = sprinting ? 186 : player.crouched ? 76 : 126;

  if (mag > 0) {
    player.angle = Math.atan2(iy, ix);
    const res = resolveCircleObstacles(player.x + ix * speed * dt, player.y + iy * speed * dt, 12, level);
    player.vx = (res.x - player.x) / (dt || 0.016);
    player.vy = (res.y - player.y) / (dt || 0.016);
    player.x = res.x; player.y = res.y;
    player.walkPhase += dt * (sprinting ? 13 : player.crouched ? 5.8 : 9);
    player.stepTimer -= dt;
    if (player.stepTimer <= 0) {
      player.stepTimer = sprinting ? 0.25 : player.crouched ? 0.56 : 0.38;
      emitPlayerFootstep(acoustics, player, sprinting);
      audio.playFootstep(player.x, player.y, player.x, player.y, sprinting);
    }
  } else {
    player.vx = player.vy = 0;
  }

  const room = getRoomAt(level.rooms, player.x, player.y);
  const nearCov = findCoverAdjacent(level.covers, player.x, player.y, 26);
  player.hidden = Boolean((room && room.state === 'DARK') || (player.crouched && nearCov));

  // Record 2D deckplan route breadcrumb
  player.trailTimer += dt;
  if (player.trailTimer >= 0.32) {
    player.trailTimer = 0;
    const last = player.trail[player.trail.length - 1];
    if (!last || Math.hypot(last.x - player.x, last.y - player.y) > 20) {
      player.trail.push({ x: Math.round(player.x), y: Math.round(player.y) });
      if (player.trail.length > 96) player.trail.shift();
    }
  }

  if (state.transientTimer > 0) {
    player.hint = state.transientHint;
  } else {
    const brk = findNearbyCircuit(grid, player.x, player.y, 58);
    if (brk) player.hint = brk.active ? `[E] Reclaim Shunt ${brk.id}` : `[E] Divert Circuit ${brk.id}`;
    else if (Math.hypot(player.x - level.exit.dockX, player.y - level.exit.dockY) < 72) player.hint = 'Board Lifeboat Exit →';
    else player.hint = '';
  }
}

export function stepSimulation(dt) {
  if (!state || pausedLoop) return;
  state.time += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 14);
  if (state.transientTimer > 0) state.transientTimer = Math.max(0, state.transientTimer - dt);

  if (state.mode !== 'playing' || isModalOpen()) {
    clearEdges();
    updateAcoustics(state.acoustics, dt);
    return;
  }

  state.stats.elapsed += dt;
  updatePlayer(dt);
  clearEdges();

  updatePowerCircuits(state.grid, state.level.rooms, dt, { onReset: () => audio.playBreaker(false) });
  updateAcoustics(state.acoustics, dt, { onCoinLand: (c) => audio.playCoin((c.x - state.player.x) / 420) });

  const res = updateOfficerRoster(state.officers, state.player, state.level, state.acoustics, dt, {
    onFootstep: (o) => audio.playFootstep(o.x, o.y, state.player.x, state.player.y, o.spec.heavy),
    onNearMiss: () => audio.playNearMiss(),
    onNearMissRecovered: () => { state.stats.nearMissesRecovered += 1; },
    onAlarmRaised: () => { state.stats.alarms += 1; state.shake = 4.0; audio.playAlarm(); },
  });
  state.stats.maxSuspicion = res.maxSuspicion;
  state.stats.anyAlert = res.anyAlert;

  if (res.caught) {
    state.mode = 'caught';
    els.caughtBanner.classList.remove('hidden');
    return;
  }

  // Check Sea-Emerald Lifeboat Exit extraction!
  const ex = state.level.exit;
  if (Math.hypot(state.player.x - ex.x, state.player.y - ex.y) <= 58
      || Math.hypot(state.player.x - ex.dockX, state.player.y - ex.dockY) <= 32) {
    state.mode = 'won';
    state.player.trail.push({ x: ex.x, y: ex.y });
    audio.playEscape();
    sealsMap = saveVoyageSeals(sealsMap, state.voyageIndex, populateManifestCard(els, state));
    els.manifestCard.classList.remove('hidden');
  }
}

export function bindControls() {
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 1280, y: ((e.clientY - r.top) / r.height) * 800 };
  };
  const toggleGuide = () => { els.voyageDrawer.classList.add('hidden'); els.guideSheet.classList.toggle('hidden'); };
  const toggleDrawer = () => {
    els.guideSheet.classList.add('hidden');
    if (els.voyageDrawer.classList.contains('hidden')) {
      renderVoyageDrawer(els.voyageList, state.voyageIndex, sealsMap, (idx) => loadVoyage(idx));
      els.sealSummary.textContent = `${countTotalSeals(sealsMap)} / 108 SEALS`;
    }
    els.voyageDrawer.classList.toggle('hidden');
  };
  const toggleMute = () => { els.btnMute.textContent = audio.toggleMute() ? 'MUTED [M]' : 'AUDIO [M]'; };

  window.addEventListener('blur', () => { keys.clear(); clearEdges(); });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('keydown', (e) => {
    audio.unlock();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) {
      if (e.code === 'Space' || e.code === 'KeyC') edge.crouch = true;
      if (e.code === 'KeyE') edge.interact = true;
      if (e.code === 'KeyQ') edge.coin = true;
      if (e.code === 'KeyR') loadVoyage(state.voyageIndex, state.customSeed);
      if (e.code === 'KeyH') toggleGuide();
      if (e.code === 'KeyV') toggleDrawer();
      if (e.code === 'KeyM') toggleMute();
      if (e.code === 'Escape') { els.guideSheet.classList.add('hidden'); els.voyageDrawer.classList.add('hidden'); }
    }
    keys.add(e.code);
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!state) return;
    const p = toCanvas(e);
    const hit = findCircuitAtPoint(state.grid, p.x, p.y);
    const inReach = hit && Math.hypot(state.player.x - hit.bx, state.player.y - hit.by) <= 140;
    state.grid.hoveredId = inReach ? hit.id : null;
  });
  canvas.addEventListener('click', (e) => {
    audio.unlock();
    if (!state || state.mode !== 'playing' || isModalOpen()) return;
    const p = toCanvas(e);
    const hit = findCircuitAtPoint(state.grid, p.x, p.y);
    if (!hit) return;
    if (Math.hypot(state.player.x - hit.bx, state.player.y - hit.by) <= 140) {
      triggerCircuit(hit);
    } else {
      state.transientHint = `Move closer to Fuse Box ${hit.id}`;
      state.transientTimer = 1.4;
      announce(state.transientHint);
    }
  });
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    audio.unlock();
    if (state && state.mode === 'playing' && !isModalOpen()) {
      const p = toCanvas(e);
      tossCoin(p.x, p.y);
    }
  });

  els.btnGuide.onclick = els.btnCloseGuide.onclick = els.btnEmbark.onclick = toggleGuide;
  els.btnVoyages.onclick = els.btnCloseVoyages.onclick = toggleDrawer;
  els.btnRetry.onclick = els.btnCaughtRetry.onclick = els.btnReplayManifest.onclick = () => loadVoyage(state.voyageIndex, state.customSeed);
  els.btnMute.onclick = toggleMute;
  els.btnNextVoyage.onclick = () => loadVoyage((state.voyageIndex + 1) % VOYAGE_CATALOG.length);
  els.btnDailyVoyage.onclick = () => { const s = getDailyVoyageSeed(); loadVoyage(s % VOYAGE_CATALOG.length, s); };
}

function frame(ts) {
  if (!lastTs) lastTs = ts;
  stepSimulation(Math.min(0.05, (ts - lastTs) / 1000));
  lastTs = ts;
  if (state) renderer.render(state);
  requestAnimationFrame(frame);
}

bindControls();
loadVoyage(0);
requestAnimationFrame(frame);
