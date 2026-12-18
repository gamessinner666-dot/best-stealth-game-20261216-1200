// FUSEDECK coordinator: binds stealth simulation, keyboard/mouse controls, audio, and cutaway renderer.
// Imports core stealth systems first; level catalog and audio live in focused modules.

import { createCircuitGrid, findNearbyBreaker, findBreakerAtPoint, toggleBreakerShunt, updateCircuitGrid } from './power-grid.js';
import { castVisionPolygon } from './vision-cones.js';
import { createGuardRoster, updateGuardRoster } from './guard-ai.js';
import { createAcousticState, emitCoinDecoy, emitSurgeChime, updateAcoustics } from './acoustics.js';
import { createStowaway, findNearbyCover, findNearbyDoor, findNearbyLink, moveStowaway, checkLifeboatExtraction } from './stealth-physics.js';
import { createCutawayRenderer } from './render-actors.js';
import { createMaritimeAudio } from './maritime-audio.js';
import { countTotalSeals, loadSavedSeals, populateManifestCard, renderVoyageDrawer, saveVoyageSeals } from './hud-manifest.js';
import { buildVoyageLevel, getDailyVoyageSeed, VOYAGE_CATALOG } from './voyages.js';

const canvas = document.getElementById('deckCanvas');
const renderer = createCutawayRenderer(canvas);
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
const edge = { up: false, down: false, hide: false, interact: false, coin: false };
let sealsMap = loadSavedSeals();
let state = null;
let lastTs = 0;

function clearEdges() {
  edge.up = edge.down = edge.hide = edge.interact = edge.coin = false;
}

export function loadVoyage(voyageIndex, customSeed = null) {
  const level = buildVoyageLevel(voyageIndex, customSeed);
  const grid = createCircuitGrid(level, level.cabins);
  const player = createStowaway(level);
  const guards = createGuardRoster(level);
  const acoustics = createAcousticState();
  clearEdges();

  state = {
    voyageIndex: level.meta.index, customSeed, level, grid, player, guards, acoustics,
    mode: 'playing', time: 0, shake: 0, transientHint: '', transientTimer: 0,
    stats: { elapsed: 0, alarms: 0, nearMissesRecovered: 0, maxSuspicion: 0, anyAlert: false },
  };
  for (const g of guards) {
    const cab = level.cabins.find((c) => c.deck === g.deck && g.x >= c.x0 && g.x <= c.x1);
    g.cone = castVisionPolygon(g, level, cab ? cab.state : 'LIT');
  }
  els.guideSheet.classList.add('hidden');
  els.voyageDrawer.classList.add('hidden');
  els.manifestCard.classList.add('hidden');
  els.caughtBanner.classList.add('hidden');
  announce(`Boarded ${level.vessel.name}, Voyage ${level.meta.number}: ${level.meta.title}.`);
}

function announce(msg) {
  if (els.srStatus) els.srStatus.textContent = msg;
}

function isModalOpen() {
  return !els.guideSheet.classList.contains('hidden') || !els.voyageDrawer.classList.contains('hidden');
}

function triggerBreaker(circuit) {
  return toggleBreakerShunt(state.grid, circuit, state.level.cabins, {
    onPowerSurge: (c, _darkCab, surgeCab) => {
      audio.playBreakerClunk(true);
      emitSurgeChime(state.acoustics, surgeCab, c);
      announce(`Diverted Circuit ${c.id}: cabin darkened, linked cabin surged.`);
    },
    onBreakerReset: (c) => {
      audio.playBreakerClunk(false);
      announce(`Circuit ${c.id} restored.`);
    },
  });
}

function handleInteract() {
  if (!state || state.mode !== 'playing') return;
  const brk = findNearbyBreaker(state.grid, state.player.deck, state.player.x, 54);
  const door = findNearbyDoor(state.level, state.player.deck, state.player.x);
  const dBrk = brk ? Math.abs(state.player.x - brk.breakerX) : Infinity;
  const dDoor = door && !door.locked ? Math.abs(state.player.x - door.x) : Infinity;
  if (dDoor < dBrk && door && !door.locked) {
    door.open = !door.open;
    audio.playBreakerClunk(false);
    return;
  }
  if (brk && triggerBreaker(brk).changed) return;
  if (door && !door.locked) {
    door.open = !door.open;
    audio.playBreakerClunk(false);
  }
}

function tossCoinToward(targetX) {
  if (!state || state.mode !== 'playing' || state.player.coinsLeft <= 0 || state.player.deck < 0) return;
  state.player.coinsLeft -= 1;
  state.player.coinsUsed += 1;
  emitCoinDecoy(state.acoustics, state.player, targetX, state.level);
  announce('Tossed brass coin decoy.');
}

function refreshHint() {
  const { level, grid, player } = state;
  if (state.transientTimer > 0) {
    player.interactHint = state.transientHint;
    return;
  }
  if (player.deck === -1) { player.interactHint = 'Board Lifeboat Exit →'; return; }
  const brk = findNearbyBreaker(grid, player.deck, player.x, 52);
  const door = findNearbyDoor(level, player.deck, player.x);
  if (door && !door.locked && (!brk || Math.abs(player.x - door.x) < Math.abs(player.x - brk.breakerX))) {
    player.interactHint = door.open ? '[E] Close Bulkhead Door' : '[E] Open Bulkhead Door';
    return;
  }
  if (brk) { player.interactHint = brk.active ? `[E] Reclaim Shunt ${brk.id}` : `[E] Divert Circuit ${brk.id}`; return; }
  const up = findNearbyLink(level, player.deck, player.x, -1);
  if (up) { player.interactHint = up.toDeck === -1 ? '[W] Climb to Boat Deck' : '[W] Climb Up'; return; }
  const dn = findNearbyLink(level, player.deck, player.x, 1);
  if (dn) { player.interactHint = dn.kind === 'hatch' ? '[S] Drop Hatch' : '[S] Climb Down'; return; }
  const cov = findNearbyCover(level, player.deck, player.x);
  player.interactHint = (cov && !player.inCoverId) ? '[Space] Hide in Cover' : '';
}

export function stepSimulation(dt) {
  if (!state) return;
  state.time += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 14);
  if (state.transientTimer > 0) state.transientTimer = Math.max(0, state.transientTimer - dt);

  if (state.mode !== 'playing' || isModalOpen()) {
    clearEdges();
    updateAcoustics(state.acoustics, dt);
    return;
  }

  state.stats.elapsed += dt;
  if (edge.interact) handleInteract();
  if (edge.coin) tossCoinToward(state.player.x + state.player.dir * 165);

  const input = {
    left: keys.has('KeyA') || keys.has('ArrowLeft'),
    right: keys.has('KeyD') || keys.has('ArrowRight'),
    sprint: keys.has('ShiftLeft') || keys.has('ShiftRight'),
    justUp: edge.up, justDown: edge.down, justHide: edge.hide,
  };
  clearEdges();

  moveStowaway(state.player, input, state.level, state.acoustics, dt, {
    onPlayerStep: (run) => audio.playFootstepThud(state.player.x, state.player.x, true, run),
  });
  updateCircuitGrid(state.grid, state.level.cabins, dt, { onBreakerReset: () => audio.playBreakerClunk(false) });
  updateAcoustics(state.acoustics, dt, { onCoinLand: (c) => audio.playCoinClink((c.x - state.player.x) / 400) });

  const res = updateGuardRoster(state.guards, state.player, state.level, state.grid, state.acoustics, dt, {
    onGuardFootstep: (g) => audio.playFootstepThud(g.x, state.player.x, g.deck === state.player.deck, g.arch.heavyBoots),
    onNearMiss: () => audio.playNearMissSting(),
    onNearMissRecovered: () => { state.stats.nearMissesRecovered += 1; },
    onAlarmRaised: () => { state.stats.alarms += 1; state.shake = 3.8; audio.playWhistleAlarm(); },
  });
  state.stats.maxSuspicion = res.maxSuspicion;
  state.stats.anyAlert = res.anyAlert;
  refreshHint();

  if (res.caught) {
    state.mode = 'caught';
    els.caughtBanner.classList.remove('hidden');
    return;
  }
  if (checkLifeboatExtraction(state.player, state.level)) {
    state.mode = 'won';
    state.player.trail.push({ x: state.level.exit.x, deck: -1 });
    audio.playExtractionFanfare();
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
      if (e.code === 'KeyW' || e.code === 'ArrowUp') edge.up = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') edge.down = true;
      if (e.code === 'Space') edge.hide = true;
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
    const hit = findBreakerAtPoint(state.grid, state.level.cabins, p.x, p.y);
    const inReach = hit && state.player.deck === hit.breakerDeck && Math.abs(state.player.x - hit.breakerX) <= 130;
    state.grid.hoveredCircuitId = inReach ? hit.id : null;
  });
  canvas.addEventListener('click', (e) => {
    audio.unlock();
    if (!state || state.mode !== 'playing' || isModalOpen()) return;
    const p = toCanvas(e);
    const hit = findBreakerAtPoint(state.grid, state.level.cabins, p.x, p.y);
    if (!hit) return;
    if (state.player.deck === hit.breakerDeck && Math.abs(state.player.x - hit.breakerX) <= 130) {
      triggerBreaker(hit);
    } else {
      state.transientHint = `Move closer to Circuit ${hit.id}`;
      state.transientTimer = 1.4;
      announce(state.transientHint);
    }
  });
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    audio.unlock();
    if (state && state.mode === 'playing' && !isModalOpen()) tossCoinToward(toCanvas(e).x);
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

export function bootstrapGame() {
  bindControls();
  loadVoyage(0);
  requestAnimationFrame(frame);
}

bootstrapGame();
