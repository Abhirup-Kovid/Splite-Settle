let audioCtx = null;
let masterGain = null;
let compressor = null;
let noiseBuffer = null;
let isMuted = false;

function getAudioGraph() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioCtx) {
    audioCtx = new AudioCtx();

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.2, audioCtx.currentTime);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(isMuted ? 0 : 0.75, audioCtx.currentTime);

    compressor.connect(masterGain);
    masterGain.connect(audioCtx.destination);
  }

  return { ctx: audioCtx, out: compressor };
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = ctx.sampleRate * 1.5;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function makeSoftClipCurve(amount = 35) {
  const samples = 256;
  const curve = new Float32Array(samples);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

/**
 * Call synchronously inside the Sign In / Register click handler
 * so browser autoplay policies unlock audio before the API call finishes.
 */
export function unlockIntroAudio() {
  const graph = getAudioGraph();
  if (!graph) return;
  if (graph.ctx.state === "suspended") {
    graph.ctx.resume().catch(() => {});
  }
  if (masterGain && !isMuted) {
    const now = graph.ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(0.75, now);
  }
}

export function setIntroMuted(muted) {
  isMuted = muted;
  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(muted ? 0 : 0.75, now, 0.02);
}

export function getIntroMuted() {
  return isMuted;
}

export function stopIntroAudio() {
  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(0, now, 0.03);
}

/**
 * Magnetic shard pull + heavy lock-in thump
 */
export function playAssembleSound({ isHero = false, durationMs = 380 } = {}) {
  const graph = getAudioGraph();
  if (!graph || graph.ctx.state !== "running" || isMuted) return;

  const { ctx, out } = graph;
  const now = ctx.currentTime;
  const dur = durationMs / 1000;

  // 1. Reverse-suction whoosh as shards pull inward
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.setValueAtTime(2.4, now);
  filter.frequency.setValueAtTime(280, now);
  filter.frequency.exponentialRampToValueAtTime(isHero ? 2600 : 1900, now + dur * 0.85);

  const whooshGain = ctx.createGain();
  whooshGain.gain.setValueAtTime(0.001, now);
  whooshGain.gain.exponentialRampToValueAtTime(isHero ? 0.34 : 0.22, now + dur * 0.78);
  whooshGain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.04);

  noise.connect(filter);
  filter.connect(whooshGain);
  whooshGain.connect(out);
  noise.start(now);
  noise.stop(now + dur + 0.06);

  // 2. Heavy sub-bass lock thump right as text snaps sharp
  const lockTime = now + dur * 0.78;
  const thumpOsc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thumpOsc.type = "sine";
  thumpOsc.frequency.setValueAtTime(isHero ? 125 : 105, lockTime);
  thumpOsc.frequency.exponentialRampToValueAtTime(isHero ? 32 : 40, lockTime + (isHero ? 0.28 : 0.16));

  thumpGain.gain.setValueAtTime(0.001, lockTime);
  thumpGain.gain.linearRampToValueAtTime(isHero ? 0.7 : 0.45, lockTime + 0.012);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, lockTime + (isHero ? 0.32 : 0.18));

  thumpOsc.connect(thumpGain);
  thumpGain.connect(out);
  thumpOsc.start(lockTime);
  thumpOsc.stop(lockTime + 0.36);

  // 3. Crisp glass lock resonance (richer chord on SplitSettle)
  const chimeFreqs = isHero ? [659.25, 987.77, 1479.98] : [987.77, 1318.5];
  chimeFreqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, lockTime);

    g.gain.setValueAtTime(0.001, lockTime);
    g.gain.linearRampToValueAtTime((isHero ? 0.08 : 0.045) / (i + 1), lockTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, lockTime + (isHero ? 0.55 : 0.22));

    osc.connect(g);
    g.connect(out);
    osc.start(lockTime);
    osc.stop(lockTime + 0.6);
  });
}

/**
 * Heavy cinematic glass shatter (sub-bass slam + crack burst + stereo glass shards)
 */
export function playShatterSound({ isHero = false } = {}) {
  const graph = getAudioGraph();
  if (!graph || graph.ctx.state !== "running" || isMuted) return;

  const { ctx, out } = graph;
  const now = ctx.currentTime;

  // 1. Heavy soft-clipped sub-bass impact boom
  const subOsc = ctx.createOscillator();
  const subShaper = ctx.createWaveShaper();
  const subGain = ctx.createGain();

  subOsc.type = "sine";
  subOsc.frequency.setValueAtTime(isHero ? 165 : 135, now);
  subOsc.frequency.exponentialRampToValueAtTime(isHero ? 24 : 34, now + (isHero ? 0.48 : 0.26));

  subShaper.curve = makeSoftClipCurve(isHero ? 50 : 30);

  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(isHero ? 0.95 : 0.65, now + 0.008);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + (isHero ? 0.55 : 0.3));

  subOsc.connect(subShaper);
  subShaper.connect(subGain);
  subGain.connect(out);
  subOsc.start(now);
  subOsc.stop(now + 0.6);

  // 2. Sharp mid-range fracture crunch (glass snapping)
  const crackNoise = ctx.createBufferSource();
  crackNoise.buffer = getNoiseBuffer(ctx);

  const crackFilter = ctx.createBiquadFilter();
  crackFilter.type = "bandpass";
  crackFilter.frequency.setValueAtTime(isHero ? 1450 : 1800, now);
  crackFilter.Q.setValueAtTime(1.1, now);

  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(isHero ? 0.72 : 0.5, now);
  crackGain.gain.exponentialRampToValueAtTime(0.001, now + (isHero ? 0.22 : 0.13));

  crackNoise.connect(crackFilter);
  crackFilter.connect(crackGain);
  crackGain.connect(out);
  crackNoise.start(now);
  crackNoise.stop(now + 0.25);

  // 3. High-frequency glass spray burst
  const sprayNoise = ctx.createBufferSource();
  sprayNoise.buffer = getNoiseBuffer(ctx);

  const sprayFilter = ctx.createBiquadFilter();
  sprayFilter.type = "highpass";
  sprayFilter.frequency.setValueAtTime(4200, now);

  const sprayGain = ctx.createGain();
  sprayGain.gain.setValueAtTime(isHero ? 0.45 : 0.32, now + 0.01);
  sprayGain.gain.exponentialRampToValueAtTime(0.001, now + (isHero ? 0.38 : 0.22));

  sprayNoise.connect(sprayFilter);
  sprayFilter.connect(sprayGain);
  sprayGain.connect(out);
  sprayNoise.start(now);
  sprayNoise.stop(now + 0.42);

  // 4. Staggered stereo crystalline shard tinkles
  const shardCount = isHero ? 24 : 13;
  const maxSpread = isHero ? 0.42 : 0.24;

  for (let i = 0; i < shardCount; i++) {
    const startOffset = Math.pow(Math.random(), 1.6) * maxSpread;
    const t = now + startOffset;
    const baseFreq = 2200 + Math.random() * 5600;
    const shardDur = 0.045 + Math.random() * (isHero ? 0.16 : 0.1);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = Math.random() < 0.65 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(baseFreq, t);
    // Slight pitch bend mimics spinning/falling glass shard
    osc.frequency.exponentialRampToValueAtTime(baseFreq * (0.94 + Math.random() * 0.1), t + shardDur);

    const peak = (0.04 + Math.random() * 0.08) * (1 - startOffset / (maxSpread + 0.15));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + shardDur);

    osc.connect(g);

    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.random() * 1.6 - 0.8, t);
      g.connect(panner);
      panner.connect(out);
    } else {
      g.connect(out);
    }

    osc.start(t);
    osc.stop(t + shardDur + 0.02);
  }
}