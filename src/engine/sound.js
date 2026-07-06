// Synthesized sound engine — no audio assets needed, everything generated
// via the Web Audio API. Supports multiple selectable "packs".

let ctx = null;
let noiseBufferCache = null;

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  return ctx;
}

function tone({ freq = 600, duration = 0.03, type = "sine", gain = 0.05, glideTo = null }) {
  const audioCtx = getCtx();
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, audioCtx.currentTime + duration);
  gainNode.gain.setValueAtTime(gain, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function getNoiseBuffer(audioCtx) {
  if (noiseBufferCache) return noiseBufferCache;
  const bufferSize = audioCtx.sampleRate * 0.05;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  noiseBufferCache = buffer;
  return buffer;
}

function noiseBurst({ duration = 0.02, gain = 0.06, filterFreq = 2200 }) {
  const audioCtx = getCtx();
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const source = audioCtx.createBufferSource();
  source.buffer = getNoiseBuffer(audioCtx);
  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const gainNode = audioCtx.createGain();
  gainNode.gain.setValueAtTime(gain, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  source.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  source.start();
  source.stop(audioCtx.currentTime + duration);
}

// Each pack exposes key(), error(), success() — called by the app on the
// matching event. "off" is a no-op pack so callers don't need to branch.
export const SOUND_PACKS = {
  off: {
    label: "Silent",
    key: () => {},
    error: () => {},
    success: () => {},
  },
  mechanical: {
    label: "Mechanical",
    key: () => tone({ freq: 700 + Math.random() * 120, duration: 0.025, type: "square", gain: 0.035 }),
    error: () => tone({ freq: 180, duration: 0.09, type: "sawtooth", gain: 0.05 }),
    success: () => {
      tone({ freq: 880, duration: 0.12, type: "sine", gain: 0.06 });
      setTimeout(() => tone({ freq: 1108, duration: 0.15, type: "sine", gain: 0.05 }), 90);
    },
  },
  soft: {
    label: "Soft Pop",
    key: () => tone({ freq: 420 + Math.random() * 60, duration: 0.045, type: "sine", gain: 0.045, glideTo: 260 }),
    error: () => tone({ freq: 220, duration: 0.08, type: "sine", gain: 0.04, glideTo: 140 }),
    success: () => {
      tone({ freq: 660, duration: 0.15, type: "sine", gain: 0.05 });
      setTimeout(() => tone({ freq: 880, duration: 0.18, type: "sine", gain: 0.045 }), 100);
    },
  },
  typewriter: {
    label: "Typewriter",
    key: () => {
      noiseBurst({ duration: 0.015, gain: 0.05, filterFreq: 3200 });
      tone({ freq: 140 + Math.random() * 20, duration: 0.03, type: "square", gain: 0.03 });
    },
    error: () => tone({ freq: 120, duration: 0.1, type: "square", gain: 0.06 }),
    success: () => {
      // little carriage-return flourish
      tone({ freq: 500, duration: 0.05, type: "square", gain: 0.05 });
      setTimeout(() => noiseBurst({ duration: 0.05, gain: 0.06, filterFreq: 1500 }), 60);
    },
  },
  arcade: {
    label: "Arcade",
    key: () => tone({ freq: 1000 + Math.random() * 200, duration: 0.02, type: "square", gain: 0.03 }),
    error: () => tone({ freq: 100, duration: 0.15, type: "sawtooth", gain: 0.06, glideTo: 60 }),
    success: () => {
      [660, 880, 1108, 1320].forEach((f, i) => setTimeout(() => tone({ freq: f, duration: 0.1, type: "square", gain: 0.05 }), i * 70));
    },
  },
};

export function playKeySound(pack = "mechanical") {
  (SOUND_PACKS[pack] || SOUND_PACKS.mechanical).key();
}

export function playErrorSound(pack = "mechanical") {
  (SOUND_PACKS[pack] || SOUND_PACKS.mechanical).error();
}

export function playSuccessChime(pack = "mechanical") {
  (SOUND_PACKS[pack] || SOUND_PACKS.mechanical).success();
}
