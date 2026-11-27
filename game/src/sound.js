// Sound, synthesised with WebAudio — no audio files, no network.
// Every effect is a short oscillator phrase with an envelope. The context is
// created lazily on the first user gesture (browsers block autoplay).

export function createSound() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, at, dur, type = 'sine', vol = 1) {
    if (!ensure() || muted || !ctx) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function slide(from, to, at, dur, type = 'sine', vol = 1) {
    if (!ensure() || muted || !ctx) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      slide(280, 620, 0, 0.14, 'sine', 0.7);
    },
    doubleJump() {
      slide(420, 840, 0, 0.12, 'sine', 0.6);
    },
    corn() {
      tone(880, 0, 0.09, 'sine', 0.7);
      tone(1318, 0.07, 0.14, 'sine', 0.6);
    },
    feather() {
      [660, 880, 1100, 1320].forEach((f, i) => tone(f, i * 0.06, 0.16, 'triangle', 0.55));
    },
    hit() {
      slide(220, 60, 0, 0.22, 'sawtooth', 0.8);
      tone(90, 0, 0.18, 'square', 0.5);
    },
    whistle() {
      slide(1800, 900, 0, 0.45, 'sine', 0.35);
    },
    stage() {
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.18, 'triangle', 0.55));
    },
    win() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.6));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.14, 0.3, 'sawtooth', 0.4));
    },
    click() {
      tone(700, 0, 0.05, 'square', 0.35);
    },
  };
}
