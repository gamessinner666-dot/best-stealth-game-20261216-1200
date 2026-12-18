// 100% offline procedural Web Audio maritime foley synthesizer:
// stereo-panned teak footsteps, brass breaker clunk + surge bell, coin clink,
// heartbeat near-miss sting, alarm whistle, and extraction fanfare.

export function createMaritimeAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function panner(c, val) {
    if (typeof c.createStereoPanner === 'function') {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, val));
      return p;
    }
    return c.createGain();
  }

  function playFootstep(srcX, srcY, px, py, heavy = false) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const dist = Math.hypot(srcX - px, srcY - py);
    const vol = Math.max(0.02, Math.min(0.22, (1 - dist / 640) * (heavy ? 0.22 : 0.13)));
    const osc = c.createOscillator();
    const filt = c.createBiquadFilter();
    const gain = c.createGain();
    const pan = panner(c, (srcX - px) / 420);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 76 : 108, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.085);
    filt.type = 'lowpass';
    filt.frequency.value = dist > 180 ? 280 : 640;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(filt); filt.connect(gain); gain.connect(pan); pan.connect(c.destination);
    osc.start(now); osc.stop(now + 0.12);
  }

  function playBreaker(on) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 185 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 70 : 96, now + 0.075);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(now); osc.stop(now + 0.09);

    if (on) {
      const bell = c.createOscillator();
      const bg = c.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(880, now + 0.06);
      bell.frequency.exponentialRampToValueAtTime(1180, now + 0.17);
      bg.gain.setValueAtTime(0.0001, now + 0.06);
      bg.gain.linearRampToValueAtTime(0.11, now + 0.08);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      bell.connect(bg); bg.connect(c.destination);
      bell.start(now + 0.06); bell.stop(now + 0.44);
    }
  }

  function playCoin(panVal = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    for (const f of [2460, 3680]) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const pan = panner(c, panVal);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 0.24);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(gain); gain.connect(pan); pan.connect(c.destination);
      osc.start(now); osc.stop(now + 0.28);
    }
  }

  function playNearMiss() {
    const c = ensure();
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
      osc.connect(gain); gain.connect(c.destination);
      osc.start(t); osc.stop(t + 0.13);
    }
  }

  function playAlarm() {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const lfo = c.createOscillator();
    const lg = c.createGain();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1660, now);
    osc.frequency.linearRampToValueAtTime(1920, now + 0.18);
    lfo.frequency.value = 32; lg.gain.value = 55;
    lfo.connect(lg); lg.connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(now); lfo.start(now); osc.stop(now + 0.45); lfo.stop(now + 0.45);
  }

  function playEscape() {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((f, idx) => {
      const t = now + idx * 0.09;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain); gain.connect(c.destination);
      osc.start(t); osc.stop(t + 0.58);
    });
  }

  return {
    unlock: ensure,
    toggleMute: () => { muted = !muted; return muted; },
    playFootstep, playBreaker, playCoin, playNearMiss, playAlarm, playEscape,
  };
}
