let muted = false;
let sharedCtx = null;

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function resetAudioContext() {
  sharedCtx = null;
}

function getAudioContext() {
  if (sharedCtx) return sharedCtx;
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return null;
  sharedCtx = new Ctx();
  return sharedCtx;
}

function tone(ctx, { freq, endFreq, duration, type = "sawtooth", gain = 0.08, delay = 0 }) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

const SOUNDS = {
  laser: (ctx) => tone(ctx, { freq: 920, endFreq: 180, duration: 0.16, type: "sawtooth", gain: 0.09 }),
  guard: (ctx) => {
    tone(ctx, { freq: 520, endFreq: 880, duration: 0.12, type: "square", gain: 0.08 });
    tone(ctx, { freq: 880, endFreq: 1180, duration: 0.15, type: "square", gain: 0.08, delay: 0.1 });
  },
  wall: (ctx) => tone(ctx, { freq: 150, endFreq: 65, duration: 0.18, type: "triangle", gain: 0.1 }),
  door: (ctx) => {
    tone(ctx, { freq: 340, endFreq: 510, duration: 0.14, type: "sine", gain: 0.08 });
    tone(ctx, { freq: 510, endFreq: 420, duration: 0.14, type: "sine", gain: 0.07, delay: 0.12 });
  },
  hurt: (ctx) => tone(ctx, { freq: 260, endFreq: 110, duration: 0.25, type: "sawtooth", gain: 0.1 }),
  jackpot: (ctx) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      tone(ctx, { freq, duration: 0.16, type: "triangle", gain: 0.09, delay: i * 0.09 });
    });
  },
  win: (ctx) => {
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      tone(ctx, { freq, duration: 0.2, type: "sine", gain: 0.09, delay: i * 0.1 });
    });
  },
};

export function playSound(name) {
  if (muted) return false;
  const cue = SOUNDS[name];
  if (!cue) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended" && typeof ctx.resume === "function") {
    ctx.resume();
  }
  cue(ctx);
  return true;
}