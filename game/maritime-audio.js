// 100% offline procedural Web Audio maritime foley synthesizer:
// muffled wood footsteps (stereo-panned), heavy brass breaker ka-chunk, surge chime,
// coin decoy clink, tense heartbeat near-miss pulse, boatswain whistle, and wax-stamp chord.

export function createMaritimeAudio() {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function makePan(c, panVal) {
    if (typeof c.createStereoPanner === 'function') {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, panVal));
      return p;
    }
    const g = c.createGain();
    return g;
  }

  function playFootstepThud(guardX, playerX, sameDeck, heavy = false) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const dist = Math.abs(guardX - playerX);
    const vol = Math.max(0.02, Math.min(0.24, (1 - dist / 760) * (heavy ? 0.24 : 0.14)));

    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();
    const pan = makePan(c, (guardX - playerX) / 420);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 78 : 104, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.09);

    filter.type = 'lowpass';
    filter.frequency.value = sameDeck ? 620 : 240;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(pan);
    pan.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playBreakerClunk(activating) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // Mechanical knife-switch clunk
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(activating ? 180 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(activating ? 72 : 98, now + 0.075);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.09);

    if (activating) {
      // Surging brass filament chime
      const bell = c.createOscillator();
      const bGain = c.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(880, now + 0.06);
      bell.frequency.exponentialRampToValueAtTime(1174, now + 0.16);
      bGain.gain.setValueAtTime(0.0001, now + 0.06);
      bGain.gain.linearRampToValueAtTime(0.11, now + 0.08);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      bell.connect(bGain);
      bGain.connect(c.destination);
      bell.start(now + 0.06);
      bell.stop(now + 0.45);
    }
  }

  function playCoinClink(panVal = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const freqs = [2480, 3720];
    for (const f of freqs) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const pan = makePan(c, panVal);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 0.24);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(gain);
      gain.connect(pan);
      pan.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }

  function playNearMissSting() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.14;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(64, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  function playWhistleAlarm() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1680, now);
    osc.frequency.linearRampToValueAtTime(1920, now + 0.18);
    lfo.frequency.value = 32;
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.45);
    lfo.stop(now + 0.45);
  }

  function playExtractionFanfare() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.09;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  return {
    unlock: ensureCtx,
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    playFootstepThud,
    playBreakerClunk,
    playCoinClink,
    playNearMissSting,
    playWhistleAlarm,
    playExtractionFanfare,
  };
}
