import { CelebrationEffectId, getCelebrationEffectMeta, loadEffectsAudioMuted, saveEffectsAudioMuted } from '../data/celebrationEffects';

/**
 * Independent 3D Effects Audio Engine
 * - Completely separate AudioContext / GainNode from microphone & screen-share audio tracks.
 * - On-demand synthesis per effect using OfflineAudioContext (zero startup cost).
 * - Two-tier cache: in-memory AudioBuffer map + Browser Cache API (offline-ready WAV).
 */

const SFX_CACHE_NAME = 'rhs-effects3d-sfx-v1';
const SAMPLE_RATE = 22050; // Crisp, compact, fast to decode & cache offline

class Effects3DAudioEngine {
  private ctx: AudioContext | null = null;
  private outGain: GainNode | null = null;
  private muted = loadEffectsAudioMuted();
  private memCache = new Map<CelebrationEffectId, AudioBuffer>();
  private pending = new Map<CelebrationEffectId, Promise<AudioBuffer | null>>();

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    saveEffectsAudioMuted(m);
    if (this.outGain && this.ctx) {
      this.outGain.gain.setValueAtTime(m ? 0 : 0.85, this.ctx.currentTime);
    }
  }

  public isCached(id: CelebrationEffectId): boolean {
    return this.memCache.has(id);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.outGain) {
        this.outGain = this.ctx.createGain();
        this.outGain.gain.value = this.muted ? 0 : 0.85;
        this.outGain.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Renders a crisp mono WAV Blob from an AudioBuffer for offline Cache API storage. */
  private encodeWav(buffer: AudioBuffer): Blob {
    const channel = buffer.getChannelData(0);
    const numSamples = channel.length;
    const arrayBuffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(arrayBuffer);
    const writeStr = (offset: number, s: string) => {
      for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);
    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      const s = Math.max(-1, Math.min(1, channel[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
    return new Blob([arrayBuffer], { type: 'audio/wav' });
  }

  private async tryReadOfflineCache(id: CelebrationEffectId, ctx: AudioContext): Promise<AudioBuffer | null> {
    if (typeof caches === 'undefined') return null;
    try {
      const cache = await caches.open(SFX_CACHE_NAME);
      const res = await cache.match(`/__rhs-fx-cache__/sfx-${id}.wav`);
      if (!res) return null;
      const arr = await res.arrayBuffer();
      return await ctx.decodeAudioData(arr.slice(0));
    } catch {
      return null;
    }
  }

  private async tryWriteOfflineCache(id: CelebrationEffectId, buffer: AudioBuffer): Promise<void> {
    if (typeof caches === 'undefined') return;
    try {
      const blob = this.encodeWav(buffer);
      const cache = await caches.open(SFX_CACHE_NAME);
      await cache.put(
        `/__rhs-fx-cache__/sfx-${id}.wav`,
        new Response(blob, { headers: { 'Content-Type': 'audio/wav' } })
      );
    } catch {
      // ignore quota / restricted cache failures
    }
  }

  private buildNoise(ctx: BaseAudioContext, durSec: number, decay = 0.25): AudioBuffer {
    const len = Math.max(128, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * decay));
    }
    return buf;
  }

  private synthEffectIntoContext(ctx: BaseAudioContext, id: CelebrationEffectId): void {
    const meta = getCelebrationEffectMeta(id);
    const out = ctx.destination;

    const note = (
      freq: number,
      start: number,
      dur: number,
      type: OscillatorType = 'triangle',
      peak = 0.2,
      endFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
      }
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(peak, start + Math.min(0.02, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(g);
      g.connect(out);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    };

    const noiseBurst = (
      start: number,
      dur: number,
      freq: number,
      filterType: BiquadFilterType,
      peak = 0.22,
      endFreq?: number,
      Q = 1.2
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = this.buildNoise(ctx, dur, dur * 0.45);
      const filt = ctx.createBiquadFilter();
      filt.type = filterType;
      filt.Q.value = Q;
      filt.frequency.setValueAtTime(freq, start);
      if (endFreq !== undefined) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), start + dur);
      }
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(peak, start + Math.min(0.025, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(out);
      src.start(start);
      src.stop(start + dur + 0.03);
    };

    switch (meta.family) {
      case 'applause':
        for (let i = 0; i < 18; i++) {
          noiseBurst(i * 0.065 + (i % 3) * 0.014, 0.13, 950 + (i % 5) * 300, 'bandpass', 0.21, undefined, 1.4);
        }
        note(523.25, 0.05, 0.22, 'triangle', 0.1);
        note(659.25, 0.18, 0.26, 'triangle', 0.1);
        note(783.99, 0.32, 0.42, 'triangle', 0.12);
        return;

      case 'firework':
        [0, 0.32, 0.64].forEach((d, idx) => {
          note(300 + idx * 45, d, 0.16, 'sine', 0.12, 1380 + idx * 120);
          noiseBurst(d + 0.14, 0.6, 1850, 'lowpass', 0.32, 240);
          note(1046 + idx * 210, d + 0.2, 0.18, 'sine', 0.06, 620);
        });
        return;

      case 'trophy':
      case 'crown':
      case 'medal':
      case 'perfect100':
        [
          { f: 523.25, t: 0, d: 0.13 },
          { f: 523.25, t: 0.13, d: 0.13 },
          { f: 659.25, t: 0.28, d: 0.18 },
          { f: 783.99, t: 0.48, d: 0.22 },
          { f: 1046.5, t: 0.72, d: 0.62 },
        ].forEach((n) => {
          const osc = ctx.createOscillator();
          const f = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(n.f, n.t);
          f.type = 'lowpass';
          f.frequency.setValueAtTime(2200, n.t);
          g.gain.setValueAtTime(0.001, n.t);
          g.gain.linearRampToValueAtTime(0.18, n.t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, n.t + n.d);
          osc.connect(f);
          f.connect(g);
          g.connect(out);
          osc.start(n.t);
          osc.stop(n.t + n.d + 0.04);
        });
        return;

      case 'countdown':
        [0, 0.36, 0.72].forEach((t) => {
          note(660, t, 0.16, 'triangle', 0.2);
          note(880, t, 0.14, 'sine', 0.09);
        });
        note(1046.5, 1.08, 0.5, 'triangle', 0.24);
        noiseBurst(1.08, 0.3, 2400, 'highpass', 0.14);
        return;

      case 'soroban':
        for (let i = 0; i < 8; i++) {
          const t = i * 0.09;
          note(820 + (i % 4) * 140, t, 0.045, 'triangle', 0.2, 420);
          noiseBurst(t, 0.035, 1800, 'bandpass', 0.16, undefined, 2.5);
        }
        note(1046.5, 0.8, 0.32, 'sine', 0.14);
        return;

      case 'numberRain':
      case 'mathSymbols':
      case 'mathEquations':
      case 'geoShapes':
        [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66].forEach((f, idx) => {
          note(f, idx * 0.075, 0.26, 'triangle', 0.16);
        });
        return;

      case 'gears':
        for (let i = 0; i < 12; i++) {
          noiseBurst(i * 0.09, 0.04, 1400 + (i % 2) * 300, 'bandpass', 0.16, undefined, 3.0);
          note(190 + (i % 3) * 28, i * 0.09, 0.05, 'sawtooth', 0.06);
        }
        return;

      case 'certificate':
        noiseBurst(0, 0.25, 1600, 'bandpass', 0.2, 3200, 1.2);
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => note(f, 0.22 + idx * 0.09, 0.4, 'triangle', 0.16));
        return;

      case 'drum':
        for (let i = 0; i < 14; i++) {
          noiseBurst(i * 0.06, 0.075, 1150, 'bandpass', 0.1 + (i / 14) * 0.2, undefined, 1.3);
        }
        noiseBurst(14 * 0.06, 0.6, 3400, 'highpass', 0.26);
        note(130, 14 * 0.06, 0.28, 'sine', 0.28, 52);
        return;

      case 'rocket':
      case 'comet':
        noiseBurst(0, 1.35, 180, 'bandpass', 0.28, 1450, 1.0);
        note(150, 0, 1.05, 'triangle', 0.14, 920);
        [1046.5, 1318.5, 1567.98].forEach((f, idx) => note(f, 0.92 + idx * 0.07, 0.3, 'sine', 0.14));
        return;

      case 'airplane':
      case 'birds':
      case 'kites':
        noiseBurst(0, 1.3, 300, 'bandpass', 0.22, 1350, 1.7);
        [659.25, 880, 1174.66].forEach((f, idx) => note(f, 0.1 + idx * 0.16, 0.36, 'sine', 0.12));
        return;

      case 'train':
        // Playful steam whistle + rhythmic chug
        note(587.33, 0, 0.32, 'triangle', 0.18);
        note(739.99, 0, 0.32, 'triangle', 0.15);
        note(587.33, 0.38, 0.42, 'triangle', 0.18);
        note(739.99, 0.38, 0.42, 'triangle', 0.15);
        for (let i = 0; i < 6; i++) {
          noiseBurst(0.15 + i * 0.19, 0.09, 650, 'bandpass', 0.16, 380, 1.4);
        }
        return;

      case 'car':
        note(95, 0, 0.72, 'sawtooth', 0.12, 260);
        [0.06, 0.25].forEach((d) => {
          note(440, d, 0.13, 'triangle', 0.13);
          note(554.37, d, 0.13, 'triangle', 0.12);
        });
        return;

      case 'balloon':
      case 'bubbles':
      case 'candy':
        [0, 0.12, 0.24, 0.37, 0.5].forEach((d, idx) => {
          const b = 330 + idx * 105;
          note(b, d, 0.11, 'sine', 0.19, b * 2.1);
        });
        return;

      case 'stars':
      case 'magicBurst':
        [587.33, 659.25, 783.99, 987.77, 1174.66, 1567.98, 1975.53].forEach((f, idx) => {
          note(f, idx * 0.065, 0.42, 'sine', 0.14);
        });
        return;

      case 'butterfly':
      case 'petals':
      case 'leaves':
      case 'watercolors':
        [659.25, 783.99, 987.77, 1174.66, 1318.5, 1567.98].forEach((f, idx) => {
          note(f, idx * 0.085, 0.48, 'triangle', 0.12);
        });
        return;

      case 'beesFlowers':
        note(185, 0, 0.85, 'sawtooth', 0.07, 235);
        [783.99, 987.77, 1174.66, 1318.5].forEach((f, idx) => note(f, 0.12 + idx * 0.12, 0.34, 'sine', 0.12));
        return;

      case 'snow':
      case 'clouds':
        [1318.5, 1567.98, 1975.53, 2093, 2637].forEach((f, idx) => {
          note(f, idx * 0.095, 0.55, 'sine', 0.1);
        });
        return;

      case 'springRain':
        noiseBurst(0, 1.35, 1600, 'bandpass', 0.16, 950, 0.9);
        [523.25, 783.99, 1046.5, 880, 1174.66].forEach((f, idx) => {
          note(f, idx * 0.14, 0.24, 'sine', 0.11, f * 0.88);
        });
        return;

      case 'fish':
      case 'paperBoat':
        noiseBurst(0, 1.15, 420, 'bandpass', 0.22, 980, 1.2);
        [440, 587.33, 659.25].forEach((f, idx) => note(f, 0.18 + idx * 0.16, 0.25, 'sine', 0.13, f * 1.4));
        return;

      case 'lightning':
        noiseBurst(0, 0.55, 2200, 'lowpass', 0.36, 180);
        note(120, 0.04, 0.45, 'sawtooth', 0.12, 48);
        noiseBurst(0.28, 0.72, 650, 'lowpass', 0.25, 120);
        return;

      case 'laughFaces':
        [340, 460, 400, 560, 660].forEach((f, idx) => note(f, idx * 0.08, 0.11, 'triangle', 0.18, f * 1.32));
        return;

      case 'bunting':
      case 'gift':
      case 'ribbon':
      case 'music':
      case 'rainbow':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => note(f, idx * 0.075, 0.38, 'triangle', 0.17));
        return;

      case 'hearts':
        [440, 554.37, 659.25, 880].forEach((f, idx) => note(f, idx * 0.08, 0.36, 'sine', 0.16));
        return;

      case 'check':
      case 'thumbsUp':
        note(523.25, 0, 0.2, 'sine', 0.2);
        note(783.99, 0.09, 0.32, 'triangle', 0.2);
        note(1046.5, 0.18, 0.35, 'sine', 0.16);
        return;

      case 'wrong':
        note(330, 0, 0.22, 'sine', 0.16, 290);
        note(262, 0.14, 0.26, 'sine', 0.16, 220);
        return;

      case 'confetti':
      case 'planet':
      default:
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => note(f, idx * 0.07, 0.42, 'triangle', 0.19));
        noiseBurst(0, 0.22, 2400, 'highpass', 0.14);
        return;
    }
  }

  private async loadOrRenderBuffer(id: CelebrationEffectId, ctx: AudioContext): Promise<AudioBuffer | null> {
    const cached = this.memCache.get(id);
    if (cached) return cached;

    const inflight = this.pending.get(id);
    if (inflight) return inflight;

    const job = (async () => {
      try {
        // 1. Try offline Cache API first
        const offlineBuf = await this.tryReadOfflineCache(id, ctx);
        if (offlineBuf) {
          this.memCache.set(id, offlineBuf);
          return offlineBuf;
        }
        // 2. Render crisp procedural AudioBuffer on-demand with OfflineAudioContext
        const OfflineCtx =
          window.OfflineAudioContext ||
          (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
        if (!OfflineCtx) return null;
        const durationSec = 1.65;
        const off = new OfflineCtx(1, Math.floor(SAMPLE_RATE * durationSec), SAMPLE_RATE);
        this.synthEffectIntoContext(off, id);
        const rendered = await off.startRendering();
        this.memCache.set(id, rendered);
        // Save asynchronously to Cache API for offline reuse
        this.tryWriteOfflineCache(id, rendered).catch(() => {});
        return rendered;
      } catch {
        return null;
      } finally {
        this.pending.delete(id);
      }
    })();

    this.pending.set(id, job);
    return job;
  }

  /** Plays the crisp procedural sound for any of the 50 effects (respecting independent mute!). */
  public play(id: CelebrationEffectId): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.outGain) return;

    const mem = this.memCache.get(id);
    if (mem) {
      try {
        const src = ctx.createBufferSource();
        src.buffer = mem;
        src.connect(this.outGain);
        src.start();
      } catch {
        // ignore
      }
      return;
    }

    // First-time on-demand play: load from offline cache or synthesize & store
    this.loadOrRenderBuffer(id, ctx).then((buf) => {
      if (!buf || this.muted || !this.ctx || !this.outGain) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.outGain);
        src.start();
      } catch {
        // ignore
      }
    });
  }
}

export const effects3DAudio = new Effects3DAudioEngine();
