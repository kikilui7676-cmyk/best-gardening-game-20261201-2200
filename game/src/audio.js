// Synthesised sound for Sunnybrook Acres: no audio files, every effect is built
// with the Web Audio API, so the game stays fully offline and self-contained.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.12, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  function noise(dur, gain, low) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = low ? 'lowpass' : 'highpass';
    filter.frequency.value = low ? 800 : 2000;
    const g = ac.createGain();
    g.gain.value = gain || 0.1;
    src.connect(filter).connect(g).connect(ac.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    plant() { tone(420, 0.12, 'triangle', 0.12, 640); },
    water() { noise(0.35, 0.12, true); tone(300, 0.2, 'sine', 0.05, 180); },
    harvest() { tone(660, 0.1, 'triangle', 0.12); setTimeout(() => tone(880, 0.14, 'triangle', 0.12), 90); },
    coin() { tone(990, 0.09, 'square', 0.06); setTimeout(() => tone(1320, 0.16, 'square', 0.06), 80); },
    pest() { tone(220, 0.25, 'sawtooth', 0.07, 110); },
    quest() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.11), i * 100)); },
    click() { tone(700, 0.05, 'square', 0.05); },
    chirp() { tone(2400 + Math.random() * 800, 0.12, 'sine', 0.03, 3200); },
    festival() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.12), i * 130)); },
  };
}
