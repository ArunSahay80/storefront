let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({ freq = 440, endFreq = null, duration = 0.09, type = 'sine', gain = 0.08, delay = 0 }) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    }
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Audio playback blocked or unsupported
  }
}

export function playPop(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 520, endFreq: 760, duration: 0.055, type: 'triangle', gain: 0.07 });
}

export function playSuccess(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 523.25, duration: 0.09, type: 'triangle', gain: 0.08, delay: 0 });
  playTone({ freq: 659.25, duration: 0.11, type: 'triangle', gain: 0.08, delay: 0.07 });
  playTone({ freq: 783.99, duration: 0.16, type: 'triangle', gain: 0.09, delay: 0.14 });
}

export function playCombo(enabled = true, multiplier = 2) {
  if (!enabled) return;
  const boost = multiplier >= 3 ? 1.25 : 1.1;
  playTone({ freq: 587.33 * boost, duration: 0.08, type: 'sine', gain: 0.08, delay: 0 });
  playTone({ freq: 880 * boost, duration: 0.15, type: 'triangle', gain: 0.09, delay: 0.065 });
}

export function playError(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 210, endFreq: 135, duration: 0.18, type: 'sawtooth', gain: 0.06 });
}

export function playTick(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 880, duration: 0.03, type: 'square', gain: 0.03 });
}

export function playFanfare(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    playTone({ freq: f, duration: idx === notes.length - 1 ? 0.28 : 0.11, type: 'triangle', gain: 0.085, delay: idx * 0.08 });
  });
}
