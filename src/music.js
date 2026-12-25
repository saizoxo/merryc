import { SONG_NOTES } from './songnotes.js';

const BPM = 72;
const BEAT = 60 / BPM;
const BAR = BEAT * 3;
const WISH_IDS = ['star', 'flame', 'heart', 'key', 'bell', 'snowflake', 'gift'];

const tone = (note, ref = 440) => ref * Math.pow(2, (note - 69) / 12);
const clampNum = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const VOICES = {
  box: { wave: 'triangle', attack: 0.008, partials: [[2.004, 0.26, 'sine'], [3.01, 0.07, 'sine']] },
  bell: { wave: 'sine', attack: 0.005, partials: [[2.01, 0.3, 'sine'], [3.98, 0.12, 'sine'], [5.43, 0.045, 'sine']] },
  glass: { wave: 'sine', attack: 0.022, partials: [[2.76, 0.18, 'sine'], [5.4, 0.055, 'sine']] },
  warm: { wave: 'triangle', attack: 0.014, partials: [[0.5, 0.14, 'sine'], [2, 0.16, 'sine']] },
};

const BARS = [
  { bass: 45, pad: [57, 60, 64, 71], mel: [[0, 76, 1.5], [1.5, 74, 0.5], [2, 72, 1]] },
  { bass: 41, pad: [53, 57, 60, 64], mel: [[0.5, 69, 1], [1.5, 72, 0.5], [2, 76, 1]] },
  { bass: 48, pad: [55, 59, 64, 67], mel: [[0, 74, 1], [1, 71, 1], [2, 67, 1]] },
  { bass: 40, pad: [52, 55, 59, 62], mel: [[0, 76, 1.5], [1.5, 74, 0.5], [2, 66, 1]] },
  { bass: 45, pad: [57, 60, 64, 71], mel: [[0, 72, 1], [1, 71, 1], [2, 76, 1]] },
  { bass: 38, pad: [53, 57, 60, 64], mel: [[0.5, 77, 1.5], [2, 76, 0.5], [2.5, 72, 0.5]] },
  { bass: 47, pad: [50, 53, 57, 59], mel: [[0, 74, 1], [1, 71, 1], [2, 69, 1]] },
  { bass: 40, pad: [52, 57, 59, 64], mel: [[0, 76, 2.25]] },
  { bass: 45, pad: [57, 60, 64, 71], mel: [[0, 72, 1.5], [1.5, 76, 0.5], [2, 79, 1]] },
  { bass: 41, pad: [53, 57, 60, 64], mel: [[0.5, 81, 1.5], [2, 76, 1]] },
  { bass: 38, pad: [53, 57, 60, 62], mel: [[0, 77, 1], [1, 74, 1], [2, 72, 1]] },
  { bass: 43, pad: [55, 60, 62, 65], mel: [[0, 74, 1.5], [1.5, 72, 0.5], [2, 67, 1]] },
  { bass: 41, pad: [53, 57, 60, 64], mel: [[0, 69, 1], [1, 72, 1], [2, 77, 1]] },
  { bass: 38, pad: [53, 57, 60, 62], mel: [[0.5, 76, 1.5], [2, 74, 1]] },
  { bass: 45, pad: [57, 60, 64, 71], mel: [[0, 72, 1], [1, 71, 1], [2, 76, 1]] },
  { bass: 40, pad: [52, 57, 59, 64], mel: [[0, 71, 2.5]] },
];

const WISH_MUSIC = {
  star: {
    ref: 448,
    bpm: 96,
    beats: 18.5,
    voice: 'bell',
    cutoff: 1700,
    seal: 81,
    pad: [[0, 6, [50, 57, 64, 66]], [6, 6, [52, 56, 62, 66]], [12, 6.5, [50, 57, 64, 66]]],
    bass: [[0, 38, 0.1], [6, 40, 0.1], [12, 38, 0.1]],
    notes: [
      [0, 74, 1.2, 0.125], [1, 78, 1, 0.12], [2, 81, 1, 0.13], [3, 80, 0.6, 0.1], [3.5, 81, 0.5, 0.105],
      [4, 83, 1.2, 0.12], [5, 81, 1, 0.1], [6, 78, 1, 0.115], [7, 81, 1, 0.12], [8, 85, 1.4, 0.125],
      [9.5, 83, 0.5, 0.1], [10, 81, 1.6, 0.105], [12, 74, 1, 0.115], [13, 78, 1, 0.12], [14, 80, 0.8, 0.095],
      [15, 83, 1, 0.11], [16, 88, 2.3, 0.105],
    ],
  },
  flame: {
    ref: 426,
    bpm: 72,
    beats: 16.5,
    voice: 'warm',
    cutoff: 600,
    seal: 83,
    pad: [[0, 4, [55, 58, 62, 69]], [4, 4, [51, 55, 58, 62]], [8, 4, [51, 55, 58, 62]], [12, 4.5, [50, 57, 60, 67]]],
    bass: [[0, 43, 0.115], [4, 39, 0.11], [8, 36, 0.11], [12, 38, 0.115]],
    notes: [
      [0, 74, 2, 0.125], [2, 70, 1, 0.1], [3, 69, 1, 0.1], [4, 67, 1.5, 0.115], [5.5, 69, 0.5, 0.08],
      [6, 74, 2, 0.115], [8, 72, 1, 0.105], [9, 70, 1, 0.1], [10, 67, 1, 0.1], [11, 65, 1, 0.095],
      [12, 69, 2, 0.115], [14, 72, 0.5, 0.085], [14.5, 67, 1.8, 0.1],
    ],
  },
  heart: {
    ref: 440,
    bpm: 80,
    beats: 16,
    voice: 'box',
    cutoff: 1000,
    seal: 84,
    pad: [[0, 3, [53, 57, 64, 67]], [3, 3, [52, 57, 60, 64]], [6, 3, [53, 58, 62, 69]], [9, 3, [55, 60, 65, 67]], [12, 4, [50, 57, 60, 65]]],
    bass: [[0, 41, 0.1], [3, 45, 0.1], [6, 46, 0.1], [9, 48, 0.1], [12, 38, 0.11]],
    notes: [
      [0, 72, 1, 0.115], [1, 76, 1, 0.115], [2, 81, 1.5, 0.125], [3, 79, 1, 0.105], [4, 74, 1, 0.1],
      [5, 76, 1, 0.1], [6, 77, 1, 0.115], [7, 74, 1, 0.1], [8, 70, 1.5, 0.105], [9, 72, 1, 0.105],
      [10, 74, 1, 0.1], [11, 77, 1.5, 0.115], [12, 76, 1, 0.105], [13, 74, 1, 0.1], [14, 71, 2, 0.105],
    ],
  },
  key: {
    ref: 415,
    bpm: 66,
    beats: 12.5,
    voice: 'glass',
    cutoff: 1150,
    seal: 86,
    pad: [[0, 3, [54, 59, 62, 73]], [3, 3, [55, 59, 62, 66]], [6, 3, [52, 55, 59, 66]], [9, 3.5, [54, 59, 61, 66]]],
    bass: [[0, 47, 0.105], [3, 43, 0.1], [6, 40, 0.1], [9, 42, 0.11]],
    notes: [
      [0, 71, 1, 0.115], [1, 74, 1, 0.105], [2, 78, 1, 0.115], [3, 76, 1.5, 0.115], [4.5, 73, 0.5, 0.085],
      [5, 74, 1, 0.1], [6, 79, 1, 0.11], [7, 78, 1, 0.105], [8, 76, 1, 0.1], [9, 73, 1, 0.105],
      [10, 78, 1, 0.11], [11, 76, 1.5, 0.095],
    ],
  },
  bell: {
    ref: 432,
    bpm: 64,
    beats: 16.5,
    voice: 'bell',
    cutoff: 680,
    seal: 88,
    pad: [[0, 4, [53, 57, 62, 64]], [4, 4, [53, 58, 62, 69]], [8, 4, [55, 58, 62, 65]], [12, 4.5, [57, 62, 64, 67]]],
    bass: [[0, 38, 0.12], [4, 46, 0.11], [8, 43, 0.11], [12, 45, 0.12]],
    notes: [
      [0, 74, 2, 0.125], [2, 72, 1, 0.1], [3, 69, 1, 0.1], [4, 70, 1.5, 0.105], [5.5, 69, 0.5, 0.08],
      [6, 65, 2, 0.105], [8, 67, 1, 0.105], [9, 69, 1, 0.1], [10, 74, 1, 0.115], [11, 72, 1, 0.1],
      [12, 76, 1.5, 0.115], [13.5, 74, 0.5, 0.085], [14, 67, 2, 0.1],
    ],
  },
  snowflake: {
    ref: 442,
    bpm: 104,
    beats: 16.25,
    voice: 'glass',
    cutoff: 2000,
    seal: 91,
    pad: [[0, 4, [52, 59, 64, 66]], [4, 4, [49, 56, 59, 64]], [8, 4, [54, 57, 61, 64]], [12, 4.25, [47, 54, 64, 69]]],
    bass: [[0, 40, 0.1], [4, 37, 0.1], [8, 42, 0.1], [12, 47, 0.11]],
    notes: [
      [0, 76, 0.5, 0.1], [0.5, 80, 0.5, 0.085], [1, 83, 0.5, 0.1], [1.5, 90, 0.5, 0.07], [2, 85, 1, 0.1],
      [3, 80, 1, 0.085], [4, 83, 0.5, 0.1], [4.5, 85, 0.5, 0.085], [5, 88, 1, 0.1], [6, 90, 0.5, 0.075],
      [6.5, 92, 0.5, 0.065], [7, 87, 1, 0.085], [8, 81, 0.5, 0.095], [8.5, 85, 0.5, 0.085], [9, 88, 1.5, 0.1],
      [10.5, 90, 0.5, 0.075], [11, 88, 1, 0.085], [12, 78, 0.5, 0.095], [12.5, 83, 0.5, 0.085], [13, 88, 1, 0.1],
      [14, 86, 0.5, 0.075], [14.5, 81, 1.7, 0.09],
    ],
  },
  gift: {
    ref: 424,
    bpm: 66,
    beats: 16,
    voice: 'box',
    cutoff: 720,
    seal: 93,
    pad: [[0, 4, [51, 55, 58, 65]], [4, 4, [48, 55, 58, 63]], [8, 4, [56, 60, 63, 67]], [12, 4, [53, 60, 63, 65]]],
    bass: [[0, 39, 0.115], [4, 36, 0.11], [8, 44, 0.115], [12, 46, 0.115]],
    notes: [
      [0, 67, 2, 0.115], [2, 74, 1, 0.11], [3, 70, 1, 0.1], [4, 72, 1.5, 0.11], [5.5, 74, 0.5, 0.08],
      [6, 67, 2, 0.1], [8, 75, 1.5, 0.115], [9.5, 72, 0.5, 0.085], [10, 68, 2, 0.1], [12, 65, 1.5, 0.105],
      [13.5, 67, 0.5, 0.085], [14, 72, 2.1, 0.105],
    ],
  },
};

export class MusicBox {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.fxBus = null;
    this.wishBus = null;
    this.wishTimer = null;
    this.reverb = null;
    this.started = false;
    this.muted = true;
    this.heldDuck = false;
    this.wind = null;
    this.bar = 0;
    this.nextBarTime = 0;
    this.timer = null;
    this.noiseBuffer = null;
    this.songBuffer = null;
    this.songRevBuffer = null;
    this.songLoad = null;
    this.songDuration = 0;
    this.mb = null;
    this.onVisibility = this.onVisibility.bind(this);
  }

  async start() {
    if (this.started) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return;
    }

    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;

    const ctx = new AudioCtor();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.makeImpulse(2.6);

    const wet = ctx.createGain();
    wet.gain.value = 0.34;
    this.reverb.connect(wet);
    wet.connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = this.heldDuck ? 0.015 : 1;
    this.musicBus.connect(this.master);
    this.musicBus.connect(this.reverb);

    this.fxBus = ctx.createGain();
    this.fxBus.connect(this.master);
    this.fxBus.connect(this.reverb);

    this.wishBus = null;
    this.noiseBuffer = this.makeNoise(1.5);
    this.wind = this.makeWind();
    this.started = true;
    this.bar = 0;
    this.nextBarTime = ctx.currentTime + 0.28;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (error) {
        this.started = false;
      }
    }

    this.timer = window.setInterval(() => this.schedule(), 85);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.schedule();
  }

  onVisibility() {
    if (!this.ctx || !this.started) return;
    if (document.hidden) {
      this.ctx.suspend();
    } else {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.68, now, 0.07);
  }

  makeImpulse(seconds) {
    const ctx = this.ctx;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        const decay = Math.pow(1 - t, 2.8);
        const early = i < rate * 0.03 ? 0.4 : 1;
        data[i] = (Math.random() * 2 - 1) * decay * early;
      }
    }
    return buffer;
  }

  makeNoise(seconds) {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  makeWind() {
    const ctx = this.ctx;
    const layer = (freq, q, offset) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(0, offset);
      return { src, filter, gain };
    };
    return { body: layer(430, 0.75, 0.12), air: layer(1450, 1.15, 0.68) };
  }

  schedule() {
    if (!this.started || !this.ctx) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') return;
    if (this.nextBarTime < ctx.currentTime - 0.4) {
      this.nextBarTime = ctx.currentTime + 0.12;
    }
    while (this.nextBarTime < ctx.currentTime + 0.55) {
      this.scheduleBar(BARS[this.bar % BARS.length], this.nextBarTime, this.bar);
      this.nextBarTime += BAR;
      this.bar += 1;
    }
  }

  scheduleBar(bar, time, index) {
    this.bass(bar.bass, time, 0.115);
    this.pad(bar.pad, time, BAR * 1.04, 0.046);
    bar.mel.forEach(([beat, note, length]) => {
      const ring = Math.max(1.25, length * BEAT * 2.1);
      this.pluck(note, time + beat * BEAT, 0.15, ring, this.musicBus, 440, 'box');
    });
    if (index % 4 === 3) {
      this.pluck(bar.pad[3] + 12, time + 2.46 * BEAT, 0.026, 2.1, this.musicBus, 440, 'glass');
    }
  }

  pluck(note, time, gain, duration = 1.7, bus = this.musicBus, ref = 440, voice = 'box') {
    const ctx = this.ctx;
    const f = tone(note, ref);
    const spec = VOICES[voice] || VOICES.box;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), time + spec.attack);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    g.connect(bus);

    const end = time + duration + 0.08;
    const startVoice = (ratio, level, wave) => {
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.value = f * ratio;
      const partial = ctx.createGain();
      partial.gain.value = level;
      osc.connect(partial);
      partial.connect(g);
      osc.start(time);
      osc.stop(end);
    };
    startVoice(1, 1, spec.wave);
    spec.partials.forEach(([ratio, level, wave]) => startVoice(ratio, level, wave));
  }

  pad(notes, time, duration, gain, bus = this.musicBus, ref = 440, cutoff = 760) {
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gain, time + 0.9);
    g.gain.setValueAtTime(gain, time + Math.max(1.0, duration - 0.9));
    g.gain.linearRampToValueAtTime(0.0001, time + duration + 0.55);

    filter.connect(g);
    g.connect(bus);

    notes.forEach((note, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'sine' : 'triangle';
      osc.frequency.value = tone(note, ref);
      osc.detune.value = (i - 1) * 4;
      const voice = ctx.createGain();
      voice.gain.value = i === 2 ? 0.35 : 0.5;
      osc.connect(voice);
      voice.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.7);
    });
  }

  bass(note, time, gain, bus = this.musicBus, ref = 440) {
    const ctx = this.ctx;
    const f = tone(note, ref);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(gain, time + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 2.1);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;

    const upper = ctx.createOscillator();
    upper.type = 'triangle';
    upper.frequency.value = f * 2;
    const upperGain = ctx.createGain();
    upperGain.gain.value = 0.18;

    osc.connect(filter);
    upper.connect(upperGain);
    upperGain.connect(filter);
    filter.connect(g);
    g.connect(bus);

    osc.start(time);
    upper.start(time);
    osc.stop(time + 2.2);
    upper.stop(time + 2.2);
  }

  setDuck(on, fade = 0.3) {
    if (!this.musicBus || !this.ctx) return;
    const now = this.ctx.currentTime;
    const busGain = this.musicBus.gain;
    busGain.cancelScheduledValues(now);
    busGain.setTargetAtTime(on || this.heldDuck ? 0.015 : 1, now, Math.max(0.04, fade / 3));
  }

  setHoldDuck(on, fade = 0.6) {
    this.heldDuck = Boolean(on);
    if (!this.ctx || !this.musicBus) return;
    if (!this.heldDuck) {
      this.setDuck(false, fade);
      return;
    }
    const now = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(0.015, now, Math.max(0.04, fade / 3));
  }

  setWind(level, dir = 0) {
    if (!this.started || !this.wind || !this.ctx) return;
    const now = this.ctx.currentTime;
    const v = Math.max(0, Math.min(1, Number(level) || 0));
    const d = dir < 0 ? -1 : 1;
    const set = (param, value, tau) => {
      param.cancelScheduledValues(now);
      param.setTargetAtTime(value, now, tau);
    };
    const body = this.wind.body;
    const air = this.wind.air;
    set(body.gain.gain, v * (0.012 + v * 0.1), 0.08);
    set(body.filter.frequency, 340 + v * 640 + d * v * 70, 0.1);
    set(air.gain.gain, Math.pow(v, 1.7) * 0.045, 0.07);
    set(air.filter.frequency, 1150 + v * 1350 + d * v * 200, 0.09);
  }

  whoosh(power = 1) {
    if (!this.started || !this.ctx || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.01;
    const p = Math.max(0.15, Math.min(1, Number(power) || 0.5));
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.95;
    band.frequency.setValueAtTime(460, now);
    band.frequency.exponentialRampToValueAtTime(1250, now + 0.22);
    band.frequency.exponentialRampToValueAtTime(540, now + 0.62);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.052 * p, now + 0.11);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.66);
    src.connect(band);
    band.connect(g);
    g.connect(this.master);
    src.start(now, 0.3);
    src.stop(now + 0.7);
  }

  fadeWish() {
    if (this.wishTimer) {
      window.clearTimeout(this.wishTimer);
      this.wishTimer = null;
    }
    if (!this.wishBus || !this.ctx) return;
    const old = this.wishBus;
    this.wishBus = null;
    const now = this.ctx.currentTime;
    old.gain.cancelScheduledValues(now);
    old.gain.setTargetAtTime(0.0001, now, 0.09);
    window.setTimeout(() => {
      try {
        old.disconnect();
      } catch (error) {
        return;
      }
    }, 550);
  }

  playWish(id) {
    const motif = WISH_MUSIC[id];
    if (!motif || !this.started || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.06;
    const beat = 60 / motif.bpm;
    this.fadeWish();
    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(this.master);
    this.wishBus = bus;
    this.setDuck(true, 0.22);
    motif.pad.forEach(([at, len, notes]) => {
      this.pad(notes, now + at * beat, len * beat * 1.04, 0.052, bus, motif.ref, motif.cutoff);
    });
    motif.bass.forEach(([at, note, gain]) => {
      this.bass(note, now + at * beat, gain, bus, motif.ref);
    });
    motif.notes.forEach(([at, note, len, gain = 0.12]) => {
      this.pluck(note, now + at * beat, gain, Math.max(1.25, len * beat * 2.05), bus, motif.ref, motif.voice);
    });
    const total = motif.beats * beat;
    this.wishTimer = window.setTimeout(() => {
      if (this.wishBus !== bus) return;
      this.setDuck(false, 2.6);
    }, Math.max(1000, (total - 0.9) * 1000));
  }

  chime(step) {
    if (!this.started || !this.ctx) return;
    const id = WISH_IDS[Math.min(Math.max(0, step), WISH_IDS.length - 1)];
    const note = WISH_MUSIC[id].seal;
    const now = this.ctx.currentTime + 0.03;
    this.pluck(note, now, 0.12, 2.8, this.fxBus, 440, 'bell');
    this.pluck(note - 12, now, 0.055, 2.4, this.fxBus, 440, 'box');
    this.pluck(note, now + 0.09, 0.03, 1.8, this.fxBus, 440, 'glass');
  }

  fanfare() {
    if (!this.started || !this.ctx) return;
    this.fadeWish();
    this.setDuck(false, 0.8);
    const now = this.ctx.currentTime + 0.05;
    WISH_IDS.forEach((id, i) => {
      const note = WISH_MUSIC[id].seal;
      this.pluck(note, now + i * 0.16, 0.115, 3.2, this.fxBus, 440, 'box');
      this.pluck(note, now + i * 0.16 + 0.05, 0.04, 2.2, this.fxBus, 440, 'bell');
    });
    const top = now + WISH_IDS.length * 0.16 + 0.24;
    this.pluck(93, top, 0.06, 4.2, this.fxBus, 440, 'box');
    this.pluck(95, top, 0.075, 4.4, this.fxBus, 440, 'glass');
    this.pad([57, 60, 64, 71], now, 4.8, 0.07, this.fxBus, 440, 900);
    this.bass(45, now, 0.14, this.fxBus, 440);
  }

  shake() {
    if (!this.started || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.02;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.85;
    band.frequency.setValueAtTime(420, now);
    band.frequency.exponentialRampToValueAtTime(1700, now + 0.34);
    band.frequency.exponentialRampToValueAtTime(520, now + 1.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.075, now + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
    src.connect(band);
    band.connect(g);
    g.connect(this.fxBus);
    src.start(now);
    src.stop(now + 1.35);

    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(96, now);
    thump.frequency.exponentialRampToValueAtTime(48, now + 0.3);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.0001, now);
    tg.gain.exponentialRampToValueAtTime(0.09, now + 0.03);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    thump.connect(tg);
    tg.connect(this.fxBus);
    thump.start(now);
    thump.stop(now + 0.46);
  }

  async ensureSong(url) {
    if (this.songBuffer) return this.songBuffer;
    if (!url) throw new Error('no song');
    if (!this.songLoad) {
      this.songLoad = (async () => {
        const res = await fetch(url);
        if (!res.ok) throw new Error('song request');
        const data = await res.arrayBuffer();
        let decodeCtx = this.ctx;
        try {
          const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
          if (Offline) decodeCtx = new Offline(1, 1, 32000);
        } catch (error) {
          decodeCtx = this.ctx;
        }
        const buffer = await new Promise((resolve, reject) => {
          let settled = false;
          const ok = (b) => {
            if (!settled) {
              settled = true;
              resolve(b);
            }
          };
          const bad = (e) => {
            if (!settled) {
              settled = true;
              reject(e);
            }
          };
          try {
            const p = decodeCtx.decodeAudioData(data, ok, bad);
            if (p && typeof p.then === 'function') p.then(ok, bad);
          } catch (error) {
            bad(error);
          }
        });
        const rev = this.ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
        for (let c = 0; c < buffer.numberOfChannels; c += 1) {
          const src = buffer.getChannelData(c);
          const dst = rev.getChannelData(c);
          for (let i = 0; i < src.length; i += 1) dst[i] = src[src.length - 1 - i];
        }
        this.songBuffer = buffer;
        this.songRevBuffer = rev;
        this.songDuration = buffer.duration;
        return buffer;
      })().catch((error) => {
        this.songLoad = null;
        throw error;
      });
    }
    return this.songLoad;
  }

  makeDriveCurve() {
    const n = 1024;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.tanh(2.4 * x) / Math.tanh(2.4);
    }
    return curve;
  }

  setupMusicBox() {
    const ctx = this.ctx;
    const input = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 18000;
    filter.Q.value = 0.7;
    const drive = ctx.createGain();
    drive.gain.value = 0.9;
    const shaper = ctx.createWaveShaper();
    shaper.curve = this.makeDriveCurve();
    shaper.oversample = '2x';
    const level = ctx.createGain();
    level.gain.value = 0.0001;
    input.connect(filter);
    filter.connect(drive);
    drive.connect(shaper);
    shaper.connect(level);
    level.connect(this.master);
    const send = ctx.createGain();
    send.gain.value = 0.16;
    level.connect(send);
    send.connect(this.reverb);
    this.mb = {
      input,
      filter,
      drive,
      shaper,
      level,
      send,
      pos: 0,
      speed: 0,
      dir: 1,
      active: false,
      source: null,
      reversed: false,
      anchorPos: 0,
      anchorTime: 0,
      played: 0,
      startOffset: 0,
      rate: 0,
      complete: false,
    };
  }

  async enterMusicBox(url) {
    if (!this.started) await this.start();
    if (!this.started || !this.ctx) return null;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (error) {
        return null;
      }
    }
    const buffer = await this.ensureSong(url);
    if (!buffer) return null;
    if (!this.mb) this.setupMusicBox();
    this.mbStop(0.03);
    const mb = this.mb;
    mb.pos = 0;
    mb.dir = 1;
    mb.speed = 0;
    mb.rate = 0;
    mb.played = 0;
    mb.complete = false;
    mb.level.gain.cancelScheduledValues(this.ctx.currentTime);
    mb.level.gain.value = 0.0001;
    this.setHoldDuck(true, 0.4);
    return { duration: this.songDuration };
  }

  mbStop(fade = 0.06) {
    const mb = this.mb;
    if (!mb || !this.ctx) return;
    const now = this.ctx.currentTime;
    const g = mb.level.gain;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(0.0001, now, Math.max(0.02, fade / 3));
    if (mb.source) {
      const old = mb.source;
      mb.source = null;
      try {
        old.stop(now);
      } catch (error) {
        mb.source = null;
      }
    }
    mb.active = false;
    mb.rate = 0;
  }

  mbStartSource(pos, reversed, rate) {
    const ctx = this.ctx;
    const mb = this.mb;
    const dur = this.songDuration;
    if (mb.source) {
      try {
        mb.source.stop(ctx.currentTime);
      } catch (error) {
        mb.source = null;
      }
      mb.source = null;
    }
    const src = ctx.createBufferSource();
    src.buffer = reversed ? this.songRevBuffer : this.songBuffer;
    const startAt = ctx.currentTime + 0.015;
    const offset = clampNum(reversed ? dur - pos : pos, 0, Math.max(0.001, dur - 0.02));
    const r = clampNum(rate, 0.03, 1);
    src.playbackRate.value = r;
    src.connect(mb.input);
    src.start(startAt, offset);
    mb.source = src;
    mb.reversed = reversed;
    mb.anchorPos = pos;
    mb.anchorTime = startAt;
    mb.startOffset = offset;
    mb.played = 0;
    mb.rate = r;
    mb.active = true;
    const g = mb.level.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setTargetAtTime(0.9, ctx.currentTime, 0.03);
  }

  mbPluck(prev, pos, forward, dt) {
    const mb = this.mb;
    if (!mb || !this.ctx) return;
    const now = this.ctx.currentTime + 0.02;
    const span = Math.abs(pos - prev);
    if (span < 0.00001) return;
    const lo = forward ? prev : pos;
    const hi = forward ? pos : prev;
    let played = 0;
    for (let i = 0; i < SONG_NOTES.length; i += 1) {
      const [t, midi, len] = SONG_NOTES[i];
      if (t < lo - 0.0001 || t > hi + 0.0001) continue;
      const frac = forward ? (t - prev) / span : (prev - t) / span;
      const at = now + clampNum(frac, 0, 1) * Math.max(0.01, Math.min(0.25, dt));
      const gain = 0.032 * clampNum(mb.speed + 0.15, 0.35, 1);
      this.pluck(midi, at, gain, Math.min(1.8, 0.75 + len), this.fxBus, 440, 'box');
      this.pluck(midi + 12, at, gain * 0.32, 1.15, this.fxBus, 440, 'glass');
      played += 1;
      if (played >= 5) break;
    }
  }

  musicBoxTick(deltaRevs, dt) {
    const mb = this.mb;
    if (!mb || !this.ctx || !this.songBuffer) return null;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = this.songDuration;
    const step = Number(deltaRevs) || 0;
    const delta = dt > 0 ? dt : 1 / 60;
    const rawSpeed = Math.abs(step) / delta;
    if (Math.abs(step) < 0.00005 || rawSpeed < 0.02) {
      mb.speed *= Math.exp(-delta * 9);
      if (mb.active) this.mbStop(0.1);
      return { pos: mb.pos, duration: dur, speed: 0, dir: mb.dir, active: false, complete: mb.complete };
    }
    const dir = step > 0 ? 1 : -1;
    const prev = mb.pos;
    let pos = clampNum(prev + step, 0, dur);
    if (dir < 0 && prev >= dur - 0.001) mb.complete = false;
    if (pos === prev && ((dir > 0 && prev >= dur) || (dir < 0 && prev <= 0))) {
      if (dir > 0 && pos >= dur) mb.complete = true;
      this.mbStop(0.14);
      mb.speed = 0;
      mb.dir = dir;
      return { pos, duration: dur, speed: 0, dir, active: false, complete: mb.complete && dir > 0 };
    }
    mb.dir = dir;
    mb.pos = pos;
    mb.speed = clampNum(rawSpeed, 0, 1);
    if (dir > 0 && pos >= dur - 0.001) {
      mb.pos = dur;
      mb.complete = true;
      mb.speed = 0;
      this.mbPluck(prev, dur, true, delta);
      this.mbStop(0.4);
      return { pos: dur, duration: dur, speed: 0, dir, active: false, complete: true };
    }
    const reversed = dir < 0;
    const rate = clampNum(rawSpeed, 0.03, 1);
    if (!mb.source || mb.reversed !== reversed) {
      this.mbStartSource(pos, reversed, rate);
    } else {
      mb.source.playbackRate.setTargetAtTime(rate, now, 0.04);
      mb.played += mb.rate * delta;
      mb.rate = rate;
      const targetOffset = reversed ? dur - pos : pos;
      const expectOffset = mb.startOffset + mb.played;
      if (Math.abs(targetOffset - expectOffset) > 0.24 || targetOffset <= 0.005 || targetOffset >= dur - 0.005) {
        this.mbStartSource(pos, reversed, rate);
      }
    }
    const eff = mb.speed;
    mb.filter.frequency.setTargetAtTime(340 + 17000 * Math.pow(eff, 1.25), now, 0.07);
    mb.drive.gain.setTargetAtTime(0.9 + Math.pow(1 - eff, 2) * 1.25, now, 0.07);
    mb.level.gain.cancelScheduledValues(now);
    mb.level.gain.setTargetAtTime(0.86 + 0.08 * eff, now, 0.05);
    this.mbPluck(prev, pos, dir > 0, delta);
    return { pos, duration: dur, speed: eff, dir, active: true, complete: false };
  }

  exitMusicBox() {
    const mb = this.mb;
    if (mb) {
      this.mbStop(0.09);
      mb.speed = 0;
    }
    this.setHoldDuck(false, 0.9);
  }

  ratchet(speed = 0.5, dir = 1) {
    if (!this.started || !this.ctx || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.005;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 2.4;
    band.frequency.value = 1900 + clampNum(speed, 0, 1) * 1300 + (dir < 0 ? -300 : 0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.018 + 0.028 * clampNum(speed, 0, 1), now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    src.connect(band);
    band.connect(g);
    g.connect(this.fxBus);
    src.start(now, Math.random() * 0.4);
    src.stop(now + 0.06);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(dir < 0 ? 520 : 720, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.035);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, now);
    og.gain.exponentialRampToValueAtTime(0.02, now + 0.005);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(og);
    og.connect(this.fxBus);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  filmLullaby(destination, when, intro, sceneDur, finale, order) {
    if (!this.ctx) return null;
    const ctx = this.ctx;
    const bus = ctx.createGain();
    bus.gain.value = 1;
    const rec = ctx.createGain();
    rec.gain.value = 0.86;
    bus.connect(rec);
    rec.connect(destination);
    const mon = ctx.createGain();
    mon.gain.value = 0.42;
    bus.connect(mon);
    mon.connect(this.master);
    const ids = (order || []).filter((id) => WISH_MUSIC[id]);
    const t = when;
    this.pad([57, 60, 64, 71], t, intro + 0.8, 0.04, bus, 440, 880);
    this.bass(45, t + 0.05, 0.075, bus, 440);
    ids.forEach((id, index) => {
      const motif = WISH_MUSIC[id];
      const start = when + intro + index * sceneDur;
      const beat = 60 / motif.bpm;
      const span = motif.beats * beat;
      const fit = Math.min(1.05, (sceneDur * 0.96) / span);
      const firstPad = motif.pad[0];
      this.pad(firstPad[2], start + 0.02, Math.min(sceneDur * 0.92, firstPad[1] * beat * fit), 0.045, bus, motif.ref, motif.cutoff);
      this.bass(motif.bass[0][1], start + 0.02, 0.07, bus, motif.ref);
      motif.notes.forEach(([at, note, len, gain = 0.1]) => {
        const atT = at * beat * fit;
        if (atT > sceneDur * 0.9) return;
        this.pluck(note, start + atT, Math.min(0.1, gain), Math.max(0.9, len * beat * fit * 1.9), bus, motif.ref, motif.voice);
      });
      motif.notes.slice(0, 6).forEach(([at, note, len, gain = 0.1]) => {
        const atT = at * beat * fit;
        if (atT > sceneDur * 0.9) return;
        this.pluck(note + 12, start + atT + 0.012, 0.02, 1.2, bus, motif.ref, 'glass');
      });
    });
    const fin = when + intro + ids.length * sceneDur;
    this.pad([50, 57, 60, 65, 69], fin + 0.1, finale - 1.4, 0.052, bus, 440, 900);
    this.bass(38, fin + 0.1, 0.085, bus, 440);
    ids.forEach((id, i) => {
      const note = WISH_MUSIC[id].seal;
      this.pluck(note, fin + 0.5 + i * 0.42, 0.085, 2.6, bus, 440, 'box');
      this.pluck(note + 12, fin + 0.51 + i * 0.42, 0.026, 1.7, bus, 440, 'glass');
    });
    const topAt = Math.min(when + intro + ids.length * sceneDur + finale - 1.1, fin + 0.5 + ids.length * 0.42 + 0.7);
    [86, 90, 93, 98].forEach((note, i) => this.pluck(note, topAt + i * 0.05, 0.06 - i * 0.006, 3.0, bus, 440, 'box'));
    return {
      stop: () => {
        try {
          rec.disconnect();
          mon.disconnect();
          bus.disconnect();
        } catch (error) {
          return;
        }
      },
    };
  }
}
