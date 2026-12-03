/**
 * Ambiance sonore synthétisée avec Web Audio : aucun fichier audio.
 * - brew()  : bruit d'infusion doux (bruit filtré, modulé lentement)
 * - chime() : petite sonnerie à deux notes à la fin
 * - error() : signal grave descendant en cas d'erreur
 * Le contexte audio n'est créé qu'au premier besoin (jamais à l'import).
 */
export function createSound() {
  let ctx = null;
  let master = null;
  let brewNodes = null;
  let volume = 0.4;

  function ensure() {
    if (ctx) return ctx;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function resume() {
    if (ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
  }

  function tone(freq, start, dur, type, peak, endFreq) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(master);
    o.start(start);
    o.stop(start + dur + 0.05);
  }

  return {
    get available() {
      return !!(typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext));
    },
    setVolume(v) {
      volume = Math.max(0, Math.min(1, Number(v) || 0));
      if (master) master.gain.value = volume;
    },
    brew() {
      if (brewNodes || !ensure()) return;
      resume();
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900;
      filter.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.6);
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.35;
      lfoGain.gain.value = 350;
      lfo.connect(lfoGain).connect(filter.frequency);
      src.connect(filter).connect(g).connect(master);
      src.start();
      lfo.start();
      brewNodes = { src, lfo, g };
    },
    stopBrew() {
      if (!brewNodes || !ctx) return;
      const { src, lfo, g } = brewNodes;
      brewNodes = null;
      const t = ctx.currentTime;
      try {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(g.gain.value || 0.05, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        src.stop(t + 0.35);
        lfo.stop(t + 0.35);
      } catch (e) {
        /* déjà arrêté */
      }
    },
    chime() {
      if (!ensure()) return;
      resume();
      const t = ctx.currentTime + 0.02;
      tone(880, t, 0.5, 'sine', 0.25);
      tone(1318.5, t + 0.16, 0.7, 'sine', 0.22);
    },
    error() {
      if (!ensure()) return;
      resume();
      const t = ctx.currentTime + 0.02;
      tone(220, t, 0.45, 'triangle', 0.3, 110);
    },
    close() {
      this.stopBrew();
      if (ctx && ctx.close) ctx.close().catch(() => {});
      ctx = null;
      master = null;
    },
  };
}