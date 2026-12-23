import {
  deleteSavedCustomTrack,
  loadAmbientSelectionPrefs,
  loadSavedCustomTracks,
  saveAmbientSelectionPrefs,
  saveCustomTrackFile,
  SavedCustomAmbientTrack,
} from './ambientMusicStorage';

import { getInteractiveTheme } from '../data/interactiveThemes';

// Pure Web Audio API Sound Effects Engine — Zero external audio files, zero latency

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterBus: GainNode | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private muted = false;
  private themeId = 'default';
  private themeVolume = 0.7;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
  }

  public setThemeSoundVolume(v: number): void {
    this.themeVolume = Math.max(0, Math.min(1, v));
  }

  public getThemeSoundVolume(): number {
    return this.themeVolume;
  }

  public setThemeSoundProfile(themeId: string): void {
    this.themeId = themeId || 'default';
  }

  public getThemeSoundProfile(): string {
    return this.themeId;
  }

  public playThemePreview(themeId?: string) {
    if (this.themeVolume <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const theme = getInteractiveTheme(themeId || this.themeId);
    const { scaleHz, waveform, noteSpacingMs } = theme.sound;
    const spacingSec = noteSpacingMs / 1000;
    const peak = Math.max(0.005, 0.2 * this.themeVolume);
    scaleHz.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * spacingSec;
      osc.type = waveform;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx && !this.masterBus) {
        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.value = 1;
        this.masterBus.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getOut(ctx: AudioContext): AudioNode {
    if (!this.masterBus) {
      this.masterBus = ctx.createGain();
      this.masterBus.gain.value = 1;
      this.masterBus.connect(ctx.destination);
    }
    return this.masterBus;
  }

  public getRecordStream(): MediaStream | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (!this.ctx) return null;
      if (!this.masterBus) {
        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.value = 1;
        this.masterBus.connect(this.ctx.destination);
      }
      if (!this.recordDest) {
        this.recordDest = this.ctx.createMediaStreamDestination();
        this.masterBus.connect(this.recordDest);
      }
      return this.recordDest.stream;
    } catch {
      return null;
    }
  }

  public releaseRecordStream(): void {
    if (this.masterBus && this.recordDest) {
      try {
        this.masterBus.disconnect(this.recordDest);
      } catch {
        // ignore
      }
    }
    this.recordDest = null;
  }

  public playClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const theme = getInteractiveTheme(this.themeId);
    const baseHz = theme.sound.baseClickHz || 620;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = theme.id === 'default' ? 'sine' : theme.sound.waveform;
    osc.frequency.setValueAtTime(baseHz, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(180, baseHz * 0.42), ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.getOut(ctx));
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  }

  public playWheelTick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(900, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.03);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(this.getOut(ctx));
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
  }

  public playAbacusBead(isHeaven = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Wooden clack body (bandpassed short noise + resonant woodblock sine)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const fStart = isHeaven ? 1120 : 860 + Math.random() * 90;
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fStart * 0.48, now + 0.038);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.getOut(ctx));
    osc.start(now);
    osc.stop(now + 0.05);

    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'sine';
    clickOsc.frequency.setValueAtTime(isHeaven ? 2100 : 1650, now);
    clickOsc.frequency.exponentialRampToValueAtTime(620, now + 0.018);
    clickGain.gain.setValueAtTime(0.09, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    clickOsc.connect(clickGain);
    clickGain.connect(this.getOut(ctx));
    clickOsc.start(now);
    clickOsc.stop(now + 0.025);
  }

  public playCelebration() {
    const ctx = this.getContext();
    if (!ctx) return;
    const theme = getInteractiveTheme(this.themeId);
    const notes =
      theme.id === 'default'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : theme.sound.scaleHz;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.075;
      osc.type = theme.id === 'default' ? 'triangle' : theme.sound.waveform;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }

  public playApplause() {
    const ctx = this.getContext();
    if (!ctx) return;
    const duration = 1.6;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 1.1));
    }

    // Layer staggered bursts to sound like a lively classroom clapping
    for (let burst = 0; burst < 14; burst++) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950 + Math.random() * 1400;
      filter.Q.value = 1.5;

      const gain = ctx.createGain();
      const t = ctx.currentTime + burst * 0.08 + Math.random() * 0.03;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOut(ctx));
      src.start(t);
      src.stop(t + 0.22);
    }
  }

  public playBalloon() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(640, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(this.getOut(ctx));
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  }

  public playMagicWand() {
    const ctx = this.getContext();
    if (!ctx) return;
    const pentatonic = [587.33, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    pentatonic.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.42);
    });
  }

  public playGavel() {
    const ctx = this.getContext();
    if (!ctx) return;
    [0, 0.22].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + offset;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.12);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  public playHeart() {
    const ctx = this.getContext();
    if (!ctx) return;
    [440, 554.37, 659.25].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.08;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  public playStar() {
    const ctx = this.getContext();
    if (!ctx) return;
    const theme = getInteractiveTheme(this.themeId);
    const scale = theme.sound.scaleHz;
    const notes =
      theme.id === 'default'
        ? [880, 1174.66, 1760]
        : [scale[1] ?? 880, scale[2] ?? 1174.66, (scale[scale.length - 1] ?? 880) * 1.5];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.06;
      osc.type = theme.id === 'default' ? 'triangle' : theme.sound.waveform;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playCheck() {
    const ctx = this.getContext();
    if (!ctx) return;
    const theme = getInteractiveTheme(this.themeId);
    const scale = theme.sound.scaleHz;
    const notes =
      theme.id === 'default' ? [523.25, 783.99] : [scale[0] ?? 523.25, scale[2] ?? 783.99];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.09;
      osc.type = theme.id === 'default' ? 'sine' : theme.sound.waveform;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playWhistle() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2750, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(2950, ctx.currentTime + 0.2);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(38, ctx.currentTime);
    lfoGain.gain.setValueAtTime(140, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.14, ctx.currentTime + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);

    osc.connect(gain);
    gain.connect(this.getOut(ctx));
    osc.start();
    lfo.start();
    osc.stop(ctx.currentTime + 0.68);
    lfo.stop(ctx.currentTime + 0.68);
  }

  public playTimerAlarm() {
    const ctx = this.getContext();
    if (!ctx) return;
    [0, 0.25, 0.5, 0.85, 1.1].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + offset;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  public speakText(text: string, lang: 'ar' | 'en', rate = 0.88) {
    if (this.muted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.playClick();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      utter.rate = Math.max(0.4, Math.min(1.4, rate));
      const voices = window.speechSynthesis.getVoices();
      const prefix = lang === 'ar' ? 'ar' : 'en';
      const preferred = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (preferred) utter.voice = preferred;
      window.speechSynthesis.speak(utter);
    } catch {
      this.playClick();
    }
  }

  public playTone(freq: number, timbre: 'piano' | 'xylophone' = 'piano', duration = 0.55) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    if (timbre === 'piano') {
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    } else {
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 4, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.75);
    }

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(timbre === 'piano' ? 0.25 : 0.14, now);
    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.getOut(ctx));

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  public playGentleWrong() {
    const ctx = this.getContext();
    if (!ctx) return;
    [330, 262].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.12;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playLevelUp() {
    const ctx = this.getContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.065;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playFireworks() {
    const ctx = this.getContext();
    if (!ctx) return;
    const bursts = [0, 0.28, 0.56];
    bursts.forEach((delay) => {
      const t0 = ctx.currentTime + delay;
      // Launch whistle
      const wOsc = ctx.createOscillator();
      const wGain = ctx.createGain();
      wOsc.type = 'sine';
      wOsc.frequency.setValueAtTime(320, t0);
      wOsc.frequency.exponentialRampToValueAtTime(1280, t0 + 0.14);
      wGain.gain.setValueAtTime(0.08, t0);
      wGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      wOsc.connect(wGain);
      wGain.connect(this.getOut(ctx));
      wOsc.start(t0);
      wOsc.stop(t0 + 0.17);

      // Explosion boom + crackle noise
      const dur = 0.65;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.18));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t0 + 0.14);
      filter.frequency.exponentialRampToValueAtTime(240, t0 + 0.72);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, t0 + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.75);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOut(ctx));
      src.start(t0 + 0.14);
      src.stop(t0 + 0.78);
    });
  }

  public playTrophyFanfare() {
    const ctx = this.getContext();
    if (!ctx) return;
    const seq = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 523.25, t: 0.14, d: 0.14 },
      { f: 523.25, t: 0.28, d: 0.14 },
      { f: 659.25, t: 0.44, d: 0.22 },
      { f: 783.99, t: 0.66, d: 0.22 },
      { f: 1046.5, t: 0.88, d: 0.65 },
    ];
    seq.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + n.t;
      osc.type = 'sawtooth';
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(2200, start);
      osc.frequency.setValueAtTime(n.f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + n.d);
      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(start);
      osc.stop(start + n.d + 0.03);
    });
  }

  public playDrumRoll() {
    const ctx = this.getContext();
    if (!ctx) return;
    const hits = 16;
    for (let i = 0; i < hits; i++) {
      const t = ctx.currentTime + i * 0.065;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let k = 0; k < ch.length; k++) {
        ch[k] = (Math.random() * 2 - 1) * Math.exp(-k / (ctx.sampleRate * 0.025));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08 + (i / hits) * 0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.getOut(ctx));
      src.start(t);
      src.stop(t + 0.08);
    }
    // Finale cymbal crash
    const tc = ctx.currentTime + hits * 0.065;
    const cBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.7), ctx.sampleRate);
    const cCh = cBuf.getChannelData(0);
    for (let k = 0; k < cCh.length; k++) {
      cCh[k] = (Math.random() * 2 - 1) * Math.exp(-k / (ctx.sampleRate * 0.25));
    }
    const cSrc = ctx.createBufferSource();
    cSrc.buffer = cBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3400;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.24, tc);
    cg.gain.exponentialRampToValueAtTime(0.001, tc + 0.68);
    cSrc.connect(hp);
    hp.connect(cg);
    cg.connect(this.getOut(ctx));
    cSrc.start(tc);
    cSrc.stop(tc + 0.7);
  }

  public playBell() {
    const ctx = this.getContext();
    if (!ctx) return;
    [0, 0.36].forEach((offset) => {
      const t = ctx.currentTime + offset;
      [1046.5, 1567.98, 2093].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.16 / (idx + 1), t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        osc.connect(g);
        g.connect(this.getOut(ctx));
        osc.start(t);
        osc.stop(t + 0.48);
      });
    });
  }

  public playBubblePop() {
    const ctx = this.getContext();
    if (!ctx) return;
    [0, 0.11, 0.22, 0.34].forEach((delay, idx) => {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const base = 360 + idx * 120;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.08);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  public playChimeSnow() {
    const ctx = this.getContext();
    if (!ctx) return;
    [1318.5, 1567.98, 1975.53, 2093, 2637].forEach((f, idx) => {
      const t = ctx.currentTime + idx * 0.09;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playUndo() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [659.25, 523.25];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  public playCarHonkZoom() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Engine vroom sweep
    const eng = ctx.createOscillator();
    const engFilter = ctx.createBiquadFilter();
    const engGain = ctx.createGain();
    eng.type = 'sawtooth';
    eng.frequency.setValueAtTime(95, now);
    eng.frequency.exponentialRampToValueAtTime(240, now + 0.35);
    eng.frequency.exponentialRampToValueAtTime(140, now + 0.72);
    engFilter.type = 'lowpass';
    engFilter.frequency.setValueAtTime(580, now);
    engGain.gain.setValueAtTime(0.001, now);
    engGain.gain.linearRampToValueAtTime(0.12, now + 0.08);
    engGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    eng.connect(engFilter);
    engFilter.connect(engGain);
    engGain.connect(this.getOut(ctx));
    eng.start(now);
    eng.stop(now + 0.78);

    // Friendly twin horn: beep-beep!
    [0.06, 0.24].forEach((delay) => {
      const t = now + delay;
      [440, 554.37].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.09, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        osc.connect(g);
        g.connect(this.getOut(ctx));
        osc.start(t);
        osc.stop(t + 0.14);
      });
    });
  }

  public playMonsterGiggle() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const steps = [260, 390, 310, 470, 580];
    steps.forEach((f, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.28, t + 0.06);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  public playDollChime() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playPartInspect(pitchIdx = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const freq = scale[Math.abs(pitchIdx) % scale.length];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.075, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(g);
    g.connect(this.getOut(ctx));
    osc.start(t);
    osc.stop(t + 0.13);
  }

  public playWindChime() {
    const ctx = this.getContext();
    if (!ctx) return;
    [783.99, 987.77, 1174.66, 1479.98, 1760].forEach((f, idx) => {
      const t = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.55);
    });
  }

  public playPowerBoost() {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.32);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(2600, t);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(filt);
    filt.connect(g);
    g.connect(this.getOut(ctx));
    osc.start(t);
    osc.stop(t + 0.45);
  }

  public playBalloonsLift() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Playful bouncing balloon squeaks/pops + warm uplifting chord
    [0, 0.14, 0.28, 0.42].forEach((delay, idx) => {
      const t = now + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const base = 310 + idx * 85;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, t + 0.11);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  public playRocketLaunch() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 1.45;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(1350, now + 1.15);
    filter.Q.value = 1.1;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.2);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.getOut(ctx));
    src.start(now);
    src.stop(now + dur + 0.02);

    // Thruster upward tonal whistle + apex star ping
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 1.05);
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.11, now + 0.15);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    osc.connect(oscGain);
    oscGain.connect(this.getOut(ctx));
    osc.start(now);
    osc.stop(now + 1.18);

    [1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
      const s = ctx.createOscillator();
      const sg = ctx.createGain();
      const t = now + 0.92 + idx * 0.07;
      s.type = 'sine';
      s.frequency.setValueAtTime(freq, t);
      sg.gain.setValueAtTime(0.11, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      s.connect(sg);
      sg.connect(this.getOut(ctx));
      s.start(t);
      s.stop(t + 0.3);
    });
  }

  public playAirplaneFlyby() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 1.4;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const norm = i / len;
      const bellEnv = Math.sin(norm * Math.PI);
      data[i] = (Math.random() * 2 - 1) * bellEnv * 0.7;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1250, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(260, now + dur);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut(ctx));
    src.start(now);
    src.stop(now + dur + 0.03);

    // Friendly twin cabin chime
    [659.25, 880].forEach((freq, idx) => {
      const ch = ctx.createOscillator();
      const cg = ctx.createGain();
      const t = now + 0.1 + idx * 0.16;
      ch.type = 'sine';
      ch.frequency.setValueAtTime(freq, t);
      cg.gain.setValueAtTime(0.09, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      ch.connect(cg);
      cg.connect(this.getOut(ctx));
      ch.start(t);
      ch.stop(t + 0.4);
    });
  }

  public playShootingStars() {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [880, 1046.5, 1318.5, 1567.98, 1760, 2093];
    notes.forEach((f, idx) => {
      const t = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.42);
    });
  }

  public playButterfliesChime() {
    const ctx = this.getContext();
    if (!ctx) return;
    [659.25, 783.99, 987.77, 1174.66, 1318.5, 1567.98].forEach((f, idx) => {
      const t = ctx.currentTime + idx * 0.09;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  private stampMuted = false;
  private stickerMuted = false;

  public isStampMuted(): boolean {
    return this.stampMuted;
  }

  public setStampMuted(m: boolean): void {
    this.stampMuted = m;
  }

  public isStickerMuted(): boolean {
    return this.stickerMuted;
  }

  public setStickerMuted(m: boolean): void {
    this.stickerMuted = m;
  }

  // Realistic soft book page flip rustle
  public playPageFlip() {
    const ctx = this.getContext();
    if (!ctx) return;
    const dur = 0.28;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.7;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3200, ctx.currentTime + 0.14);
    filter.frequency.exponentialRampToValueAtTime(950, ctx.currentTime + dur);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut(ctx));
    src.start();
    src.stop(ctx.currentTime + dur);
  }

  // Tactile rubber ink stamp thump + chime feedback
  public playStampSound(variant: 'reward' | 'check' | 'encourage' | 'wrong' | 'star' = 'reward') {
    if (this.stampMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Physical stamp pad thud
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(175, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(58, now + 0.09);
    thumpGain.gain.setValueAtTime(0.32, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(this.getOut(ctx));
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.12);

    // Ink pad crisp tap
    const tapBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.04), ctx.sampleRate);
    const tapData = tapBuf.getChannelData(0);
    for (let i = 0; i < tapData.length; i++) {
      tapData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.008));
    }
    const tapSrc = ctx.createBufferSource();
    tapSrc.buffer = tapBuf;
    const tapFilter = ctx.createBiquadFilter();
    tapFilter.type = 'bandpass';
    tapFilter.frequency.value = 1800;
    const tapGain = ctx.createGain();
    tapGain.gain.setValueAtTime(0.18, now);
    tapSrc.connect(tapFilter);
    tapFilter.connect(tapGain);
    tapGain.connect(this.getOut(ctx));
    tapSrc.start(now);
    tapSrc.stop(now + 0.045);

    // Expressive musical response
    window.setTimeout(() => {
      if (this.stampMuted) return;
      if (variant === 'reward') this.playCelebration();
      else if (variant === 'star') this.playStar();
      else if (variant === 'check') this.playCheck();
      else if (variant === 'encourage') this.playHeart();
      else this.playGentleWrong();
    }, 55);
  }

  public playStickerEffect(
    kind: 'celebrate' | 'star' | 'magic' | 'whistle' | 'laugh' | 'boost' | 'gentleWrong'
  ) {
    if (this.stickerMuted) return;
    if (kind === 'celebrate') this.playCelebration();
    else if (kind === 'star') this.playStar();
    else if (kind === 'magic') this.playMagicWand();
    else if (kind === 'whistle') this.playWhistle();
    else if (kind === 'laugh') this.playBubblePop();
    else if (kind === 'gentleWrong') this.playGentleWrong();
    else this.playPowerBoost();
  }

  public playStickerSound(
    kind: 'celebrate' | 'star' | 'magic' | 'whistle' | 'laugh' | 'boost' | 'gentleWrong' = 'star'
  ) {
    this.playStickerEffect(kind);
  }

  // Serene ascending harp-chime melody for Start of Study Du'a
  public playDuaStartMelody() {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.11;
      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      harm.frequency.setValueAtTime(freq * 2, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.15, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.72);
      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.04, start);
      harmGain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.getOut(ctx));
      osc.start(start);
      harm.start(start);
      osc.stop(start + 0.75);
      harm.stop(start + 0.5);
    });
  }

  // Joyful, warm closing chime & triumph cadence for End of Study Du'a
  public playDuaEndFinale() {
    const ctx = this.getContext();
    if (!ctx) return;
    const melody = [
      { f: 523.25, t: 0, d: 0.25 },
      { f: 659.25, t: 0.12, d: 0.28 },
      { f: 783.99, t: 0.24, d: 0.3 },
      { f: 1046.5, t: 0.38, d: 0.5 },
      { f: 987.77, t: 0.58, d: 0.25 },
      { f: 1046.5, t: 0.74, d: 0.75 },
      { f: 1318.5, t: 0.74, d: 0.75 },
      { f: 1567.98, t: 0.78, d: 0.85 },
    ];
    melody.forEach((n) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const start = ctx.currentTime + n.t;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.16, start + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, start + n.d);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(start);
      osc.stop(start + n.d + 0.04);
    });
  }

  public playThemeInteractionSound(kind: 'rain' | 'snow' | 'ocean' | 'leaf' | 'blossom' | 'sparkle') {
    if (this.themeVolume <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = this.themeVolume;
    if (kind === 'rain' || kind === 'ocean') {
      // Soft realistic water droplet plop
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const base = kind === 'rain' ? 620 + Math.random() * 480 : 420 + Math.random() * 260;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.85, now + 0.085);
      g.gain.setValueAtTime(Math.max(0.002, 0.085 * volScale), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (kind === 'snow') {
      // Delicate icy crystal chime
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const f = [1318.5, 1567.98, 1760, 2093][Math.floor(Math.random() * 4)];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(Math.max(0.002, 0.072 * volScale), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(now);
      osc.stop(now + 0.34);
    } else if (kind === 'leaf') {
      // Soft wooden marimba/leaf rustle tap
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const f = [440, 523.25, 587.33][Math.floor(Math.random() * 3)];
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.85, now + 0.09);
      g.gain.setValueAtTime(Math.max(0.002, 0.078 * volScale), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(now);
      osc.stop(now + 0.13);
    } else {
      // Blossom / Sparkle soft chime
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const f = [783.99, 880, 1046.5, 1174.66][Math.floor(Math.random() * 4)];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(Math.max(0.002, 0.078 * volScale), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(this.getOut(ctx));
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  public playEraserScrub(durationSec = 1.65, rows = 5): { stop: () => void } {
    const noop = { stop: () => {} };
    if (this.muted) return noop;
    const ctx = this.getContext();
    if (!ctx) return noop;
    try {
      const safeDur = Math.max(0.4, Math.min(6, durationSec));
      const bufferSize = Math.max(1024, Math.floor(ctx.sampleRate * safeDur));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      // Soft pink-ish felt friction noise
      let b0 = 0;
      let b1 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.08;
        b1 = 0.95 * b1 + white * 0.14;
        data[i] = (b0 + b1 + white * 0.22) * 0.9;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1050, ctx.currentTime);
      filter.Q.setValueAtTime(0.85, ctx.currentTime);

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.001, now);

      // Rhythmic swell per horizontal sweep row
      const rowDur = safeDur / Math.max(1, rows);
      for (let r = 0; r < rows; r++) {
        const start = now + r * rowDur;
        const mid = start + rowDur * 0.5;
        const end = start + rowDur;
        const fCenter = r % 2 === 0 ? 1120 : 940;
        filter.frequency.linearRampToValueAtTime(fCenter, mid);
        gain.gain.linearRampToValueAtTime(0.11, start + rowDur * 0.18);
        gain.gain.linearRampToValueAtTime(0.095, end - rowDur * 0.18);
        gain.gain.linearRampToValueAtTime(0.025, end);
      }
      gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOut(ctx));
      src.start(now);
      src.stop(now + safeDur + 0.04);

      let stopped = false;
      return {
        stop: () => {
          if (stopped) return;
          stopped = true;
          try {
            const t = ctx.currentTime;
            gain.gain.cancelScheduledValues(t);
            gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), t);
            gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
            src.stop(t + 0.06);
          } catch {
            // ignore already stopped
          }
        },
      };
    } catch {
      return noop;
    }
  }
}

export const soundEngine = new SoundEngine();

export type AmbientChannelId =
  | 'calmMusic'
  | 'calmNay'
  | 'kidsLullaby'
  | 'kidsKalimba'
  | 'pianoStory'
  | 'arabicOud'
  | 'spaceDream'
  | 'rain'
  | 'thunderRain'
  | 'ocean'
  | 'forest'
  | 'winterWind'
  | 'pinkNoise';

export interface CustomAmbientTrackMeta {
  id: string;
  name: string;
  size: number;
  addedAt: number;
}

export interface AmbientStatusSnapshot {
  isPlaying: boolean;
  activeChannels: AmbientChannelId[];
  activeCustomTrackIds: string[];
  savedTracks: CustomAmbientTrackMeta[];
  volume: number; // 0..1
  manualDuck: boolean;
  micAutoDuck: boolean;
  micActive: boolean;
  isCurrentlyDucked: boolean;
  micPermissionError: string | null;
}

interface CustomTrackRuntime {
  meta: CustomAmbientTrackMeta;
  blob: Blob;
  objectUrl?: string;
  audioEl?: HTMLAudioElement;
  sourceNode?: MediaElementAudioSourceNode;
  gainNode?: GainNode;
  usesDirectVolume?: boolean;
}

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private isPlaying = false;
  private activeChannels = new Set<AmbientChannelId>(['calmMusic']);
  private activeCustomTrackIds = new Set<string>();
  private customTracks = new Map<string, CustomTrackRuntime>();
  private customTrackOrder: string[] = [];
  private volume = 0.4;
  private manualDuck = false;
  private micAutoDuck = false;
  private micActive = false;
  private isSpeechDetected = false;
  private micPermissionError: string | null = null;
  private micStream: MediaStream | null = null;
  private micAnalyser: AnalyserNode | null = null;
  private micTimer: number | null = null;
  private lastSpeechAt = 0;

  // Running Web Audio nodes per channel
  private runningStoppers = new Map<AmbientChannelId, () => void>();
  private listeners = new Set<(snap: AmbientStatusSnapshot) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      const prefs = loadAmbientSelectionPrefs();
      if (typeof prefs.volume === 'number' && Number.isFinite(prefs.volume)) {
        this.volume = Math.max(0, Math.min(1, prefs.volume));
      }
      if (Array.isArray(prefs.activeChannels)) {
        const validIds: AmbientChannelId[] = [
          'calmMusic',
          'calmNay',
          'kidsLullaby',
          'kidsKalimba',
          'pianoStory',
          'arabicOud',
          'spaceDream',
          'rain',
          'thunderRain',
          'ocean',
          'forest',
          'winterWind',
          'pinkNoise',
        ];
        const valid = prefs.activeChannels.filter((c): c is AmbientChannelId =>
          validIds.includes(c as AmbientChannelId)
        );
        if (valid.length > 0 || (prefs.activeCustomTrackIds && prefs.activeCustomTrackIds.length > 0)) {
          this.activeChannels = new Set(valid);
        }
      }
      if (Array.isArray(prefs.activeCustomTrackIds)) {
        this.activeCustomTrackIds = new Set(prefs.activeCustomTrackIds);
      }
      this.hydrateSavedTracks();
    }
  }

  private async hydrateSavedTracks() {
    const saved = await loadSavedCustomTracks();
    if (saved.length === 0) {
      if (this.activeCustomTrackIds.size > 0) {
        this.activeCustomTrackIds.clear();
        if (this.activeChannels.size === 0) this.activeChannels.add('calmMusic');
        this.persistSelection();
        this.emit();
      }
      return;
    }

    const validIds = new Set<string>();
    for (const item of saved) {
      validIds.add(item.id);
      if (!this.customTracks.has(item.id)) {
        this.customTracks.set(item.id, {
          meta: { id: item.id, name: item.name, size: item.size, addedAt: item.addedAt },
          blob: item.blob,
        });
        this.customTrackOrder.push(item.id);
      }
    }

    // Prune any stale active custom IDs that no longer exist
    let changed = false;
    this.activeCustomTrackIds.forEach((id) => {
      if (!validIds.has(id)) {
        this.activeCustomTrackIds.delete(id);
        changed = true;
      }
    });
    if (this.activeChannels.size === 0 && this.activeCustomTrackIds.size === 0) {
      this.activeChannels.add('calmMusic');
      changed = true;
    }
    if (changed) this.persistSelection();
    this.emit();
  }

  private persistSelection() {
    saveAmbientSelectionPrefs({
      activeChannels: Array.from(this.activeChannels),
      activeCustomTrackIds: Array.from(this.activeCustomTrackIds),
      volume: this.volume,
    });
  }

  public subscribe(cb: (snap: AmbientStatusSnapshot) => void): () => void {
    this.listeners.add(cb);
    cb(this.getSnapshot());
    return () => {
      this.listeners.delete(cb);
    };
  }

  public getSnapshot(): AmbientStatusSnapshot {
    return {
      isPlaying: this.isPlaying,
      activeChannels: Array.from(this.activeChannels),
      activeCustomTrackIds: Array.from(this.activeCustomTrackIds),
      savedTracks: this.customTrackOrder
        .map((id) => this.customTracks.get(id)?.meta)
        .filter((m): m is CustomAmbientTrackMeta => Boolean(m)),
      volume: this.volume,
      manualDuck: this.manualDuck,
      micAutoDuck: this.micAutoDuck,
      micActive: this.micActive,
      isCurrentlyDucked: this.manualDuck || (this.micAutoDuck && this.isSpeechDetected),
      micPermissionError: this.micPermissionError,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.masterGain) {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.computeEffectiveGain(), this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public getRecordStream(): MediaStream | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    try {
      if (!this.recordDest) {
        this.recordDest = ctx.createMediaStreamDestination();
        this.masterGain.connect(this.recordDest);
      }
      return this.recordDest.stream;
    } catch {
      return null;
    }
  }

  public releaseRecordStream(): void {
    if (this.masterGain && this.recordDest) {
      try {
        this.masterGain.disconnect(this.recordDest);
      } catch {
        // ignore
      }
    }
    this.recordDest = null;
  }

  private computeEffectiveGain(): number {
    if (!this.isPlaying) return 0;
    const ducked = this.manualDuck || (this.micAutoDuck && this.isSpeechDetected);
    return ducked ? this.volume * 0.12 : this.volume;
  }

  private updateMasterGain(smoothSec = 0.25) {
    const effGain = this.computeEffectiveGain();
    this.customTracks.forEach((entry) => {
      if (entry.usesDirectVolume && entry.audioEl) {
        entry.audioEl.volume = Math.max(0, Math.min(1, effGain));
      }
    });
    if (!this.ctx || !this.masterGain) return;
    const target = Math.max(0.0001, effGain);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + smoothSec);
  }

  private startChannelNodes(ch: AmbientChannelId) {
    if (this.runningStoppers.has(ch)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (ch === 'calmMusic') {
      // Gentle warm ambient chord progression + delicate soft chime notes
      const chordGain = ctx.createGain();
      chordGain.gain.value = 0.22;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 680;
      chordGain.connect(filter);
      filter.connect(this.masterGain);

      const chords = [
        [261.63, 329.63, 392.0], // C major
        [220.0, 261.63, 329.63], // A minor
        [174.61, 220.0, 261.63], // F major
        [196.0, 246.94, 293.66], // G major
      ];
      let step = 0;

      const spawnChord = () => {
        if (!this.isPlaying) return;
        const notes = chords[step % chords.length];
        step += 1;
        const now = ctx.currentTime;
        notes.forEach((freq) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.24, now + 1.2);
          g.gain.setValueAtTime(0.22, now + 3.2);
          g.gain.exponentialRampToValueAtTime(0.001, now + 4.8);
          osc.connect(g);
          g.connect(chordGain);
          osc.start(now);
          osc.stop(now + 4.9);
        });

        // Subtle delicate shimmer piano-bell note
        const bell = ctx.createOscillator();
        const bg = ctx.createGain();
        bell.type = 'triangle';
        bell.frequency.setValueAtTime(notes[step % notes.length] * 2, now + 0.6);
        bg.gain.setValueAtTime(0.001, now + 0.6);
        bg.gain.linearRampToValueAtTime(0.08, now + 0.65);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
        bell.connect(bg);
        bg.connect(this.masterGain!);
        bell.start(now + 0.6);
        bell.stop(now + 2.5);
      };

      spawnChord();
      const iv = window.setInterval(spawnChord, 4400);
      this.runningStoppers.set(ch, () => {
        window.clearInterval(iv);
        try {
          chordGain.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'rain') {
      // Continuous soft rainfall noise loop + delicate rain droplets
      const dur = 4;
      const len = ctx.sampleRate * dur;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.14) * 0.35;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1350;
      hp.Q.value = 0.65;

      const g = ctx.createGain();
      g.gain.value = 0.45;

      src.connect(hp);
      hp.connect(g);
      g.connect(this.masterGain);
      src.start();

      // Gentle occasional droplet plinks
      const dropIv = window.setInterval(() => {
        if (!this.isPlaying) return;
        if (Math.random() > 0.6) {
          const osc = ctx.createOscillator();
          const dg = ctx.createGain();
          const t = ctx.currentTime;
          osc.type = 'sine';
          const base = 900 + Math.random() * 900;
          osc.frequency.setValueAtTime(base, t);
          osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.07);
          dg.gain.setValueAtTime(0.025, t);
          dg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
          osc.connect(dg);
          dg.connect(this.masterGain!);
          osc.start(t);
          osc.stop(t + 0.09);
        }
      }, 420);

      this.runningStoppers.set(ch, () => {
        window.clearInterval(dropIv);
        try {
          src.stop();
          g.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'ocean') {
      // Rhythmic Ocean Waves swell (Pink noise + LFO modulated lowpass & gain)
      const dur = 5;
      const len = ctx.sampleRate * dur;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.992 * b0 + w * 0.055;
        data[i] = b0 * 0.9;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12; // ~8 second wave cycle

      const lfoFreqGain = ctx.createGain();
      lfoFreqGain.gain.value = 290;
      lfo.connect(lfoFreqGain);
      lfoFreqGain.connect(filter.frequency);

      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.45;
      const lfoAmpGain = ctx.createGain();
      lfoAmpGain.gain.value = 0.25;
      lfo.connect(lfoAmpGain);
      lfoAmpGain.connect(waveGain.gain);

      src.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(this.masterGain);

      src.start();
      lfo.start();

      this.runningStoppers.set(ch, () => {
        try {
          src.stop();
          lfo.stop();
          waveGain.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'forest') {
      // Soft forest wind + soothing bird chirps
      const dur = 4;
      const len = ctx.sampleRate * dur;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.994 * b0 + w * 0.035;
        data[i] = b0 * 0.65;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 0.9;

      const g = ctx.createGain();
      g.gain.value = 0.32;
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      src.start();

      const birdIv = window.setInterval(() => {
        if (!this.isPlaying || Math.random() < 0.35) return;
        const notesCount = 2 + Math.floor(Math.random() * 2);
        for (let n = 0; n < notesCount; n++) {
          const osc = ctx.createOscillator();
          const bg = ctx.createGain();
          const t = ctx.currentTime + n * 0.14;
          const fStart = 1850 + Math.random() * 900;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(fStart, t);
          osc.frequency.exponentialRampToValueAtTime(fStart * 1.28, t + 0.06);
          osc.frequency.exponentialRampToValueAtTime(fStart * 0.92, t + 0.11);
          bg.gain.setValueAtTime(0.001, t);
          bg.gain.linearRampToValueAtTime(0.04, t + 0.02);
          bg.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
          osc.connect(bg);
          bg.connect(this.masterGain!);
          osc.start(t);
          osc.stop(t + 0.13);
        }
      }, 2200);

      this.runningStoppers.set(ch, () => {
        window.clearInterval(birdIv);
        try {
          src.stop();
          g.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'pinkNoise') {
      // Smooth warm pink noise masking distractions
      const dur = 4;
      const len = ctx.sampleRate * dur;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const out = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;

      const g = ctx.createGain();
      g.gain.value = 0.42;

      src.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      src.start();

      this.runningStoppers.set(ch, () => {
        try {
          src.stop();
          g.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'calmNay') {
      // Serene Bamboo Flute / Nay with soft breath tone, vibrato & calm eastern intervals
      const masterBus = ctx.createGain();
      masterBus.gain.value = 0.24;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1450;
      masterBus.connect(lp);
      lp.connect(this.masterGain);

      // Gentle breath noise buffer for natural wooden flute airiness
      const bLen = ctx.sampleRate * 2;
      const bBuf = ctx.createBuffer(1, bLen, ctx.sampleRate);
      const bData = bBuf.getChannelData(0);
      for (let i = 0; i < bLen; i++) bData[i] = Math.random() * 2 - 1;
      const breathSrc = ctx.createBufferSource();
      breathSrc.buffer = bBuf;
      breathSrc.loop = true;
      const breathBp = ctx.createBiquadFilter();
      breathBp.type = 'bandpass';
      breathBp.frequency.value = 900;
      breathBp.Q.value = 2.8;
      const breathGain = ctx.createGain();
      breathGain.gain.value = 0.015;
      breathSrc.connect(breathBp);
      breathBp.connect(breathGain);
      breathGain.connect(masterBus);
      breathSrc.start();

      // Gentle drone pad beneath the flute
      const drone = ctx.createOscillator();
      const droneGain = ctx.createGain();
      drone.type = 'sine';
      drone.frequency.value = 146.83; // D3
      droneGain.gain.value = 0.14;
      drone.connect(droneGain);
      droneGain.connect(masterBus);
      drone.start();

      // Calm meditative Nay phrases (D4, E4, F4, G4, A4, Bb4, C5, D5)
      const phraseNotes = [
        { f: 293.66, d: 2.4 },
        { f: 349.23, d: 2.0 },
        { f: 329.63, d: 1.8 },
        { f: 293.66, d: 2.8 },
        { f: 392.0, d: 2.2 },
        { f: 440.0, d: 2.6 },
        { f: 392.0, d: 1.9 },
        { f: 349.23, d: 2.2 },
        { f: 329.63, d: 2.0 },
        { f: 293.66, d: 3.1 },
      ];
      let idx = 0;

      const playPhraseNote = () => {
        if (!this.isPlaying) return;
        const item = phraseNotes[idx % phraseNotes.length];
        idx += 1;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const vibrato = ctx.createOscillator();
        const vibGain = ctx.createGain();
        const ng = ctx.createGain();
        const og = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(item.f * 0.985, now);
        osc.frequency.linearRampToValueAtTime(item.f, now + 0.18);

        over.type = 'triangle';
        over.frequency.setValueAtTime(item.f * 2, now);

        vibrato.type = 'sine';
        vibrato.frequency.value = 5.1;
        vibGain.gain.value = 3.2;
        vibrato.connect(vibGain);
        vibGain.connect(osc.frequency);

        breathBp.frequency.setTargetAtTime(item.f * 1.4, now, 0.2);

        ng.gain.setValueAtTime(0.001, now);
        ng.gain.linearRampToValueAtTime(0.45, now + 0.42);
        ng.gain.setValueAtTime(0.38, now + item.d - 0.65);
        ng.gain.exponentialRampToValueAtTime(0.001, now + item.d);

        og.gain.setValueAtTime(0.05, now);

        osc.connect(ng);
        over.connect(og);
        og.connect(ng);
        ng.connect(masterBus);

        osc.start(now);
        over.start(now);
        vibrato.start(now);
        osc.stop(now + item.d + 0.08);
        over.stop(now + item.d + 0.08);
        vibrato.stop(now + item.d + 0.08);
      };

      playPhraseNote();
      const iv = window.setInterval(playPhraseNote, 2600);
      this.runningStoppers.set(ch, () => {
        window.clearInterval(iv);
        try {
          breathSrc.stop();
          drone.stop();
          masterBus.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'kidsLullaby') {
      // Gentle Children's Music Box / Glockenspiel Lullaby
      const boxGain = ctx.createGain();
      boxGain.gain.value = 0.22;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      boxGain.connect(lp);
      lp.connect(this.masterGain);

      // Soft warm lullaby melody sequence
      const melody = [
        523.25, 659.25, 783.99, 659.25,
        880.0, 783.99, 659.25, 587.33,
        523.25, 659.25, 783.99, 1046.5,
        880.0, 783.99, 659.25, 523.25,
      ];
      let step = 0;

      const tickBell = () => {
        if (!this.isPlaying) return;
        const f = melody[step % melody.length];
        const isPhraseStart = step % 4 === 0;
        step += 1;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const g = ctx.createGain();
        const og = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        over.type = 'sine';
        over.frequency.setValueAtTime(f * 3, now);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.32, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

        og.gain.setValueAtTime(0.001, now);
        og.gain.linearRampToValueAtTime(0.05, now + 0.01);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(g);
        over.connect(og);
        og.connect(boxGain);
        g.connect(boxGain);
        osc.start(now);
        over.start(now);
        osc.stop(now + 1.6);
        over.stop(now + 0.4);

        // Warm bass cushion every 4 beats
        if (isPhraseStart) {
          const bass = ctx.createOscillator();
          const bg = ctx.createGain();
          bass.type = 'sine';
          bass.frequency.setValueAtTime(f / 2, now);
          bg.gain.setValueAtTime(0.001, now);
          bg.gain.linearRampToValueAtTime(0.14, now + 0.35);
          bg.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
          bass.connect(bg);
          bg.connect(boxGain);
          bass.start(now);
          bass.stop(now + 2.9);
        }
      };

      tickBell();
      const iv = window.setInterval(tickBell, 720);
      this.runningStoppers.set(ch, () => {
        window.clearInterval(iv);
        try {
          boxGain.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'kidsKalimba') {
      // Warm Playful Kids Kalimba (Thumb Piano)
      const kGain = ctx.createGain();
      kGain.gain.value = 0.25;
      kGain.connect(this.masterGain);

      const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33];
      let step = 0;

      const pluckTine = () => {
        if (!this.isPlaying) return;
        const f = scale[step % scale.length];
        step += 1;
        const now = ctx.currentTime;

        const body = ctx.createOscillator();
        const tine = ctx.createOscillator();
        const g = ctx.createGain();
        const tg = ctx.createGain();

        body.type = 'triangle';
        body.frequency.setValueAtTime(f, now);
        tine.type = 'sine';
        tine.frequency.setValueAtTime(f * 2.0, now);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.34, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

        tg.gain.setValueAtTime(0.14, now);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        body.connect(g);
        tine.connect(tg);
        tg.connect(kGain);
        g.connect(kGain);
        body.start(now);
        tine.start(now);
        body.stop(now + 1.0);
        tine.stop(now + 0.16);
      };

      pluckTine();
      const iv = window.setInterval(pluckTine, 540);
      this.runningStoppers.set(ch, () => {
        window.clearInterval(iv);
        try {
          kGain.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'pianoStory') {
      // Warm Soft Felt Storytelling Piano
      const pGain = ctx.createGain();
      pGain.gain.value = 0.22;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      pGain.connect(lp);
      lp.connect(this.masterGain);

      const arp = [
        261.63, 392.0, 493.88, 523.25,
        220.0, 329.63, 440.0, 523.25,
        174.61, 261.63, 349.23, 440.0,
        196.0, 293.66, 392.0, 493.88,
      ];
      let step = 0;

      const strikeKey = () => {
        if (!this.isPlaying) return;
        const f = arp[step % arp.length];
        step += 1;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const harm = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        harm.type = 'sine';
        harm.frequency.setValueAtTime(f * 2, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.32, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);

        const hg = ctx.createGain();
        hg.gain.setValueAtTime(0.08, now);
        hg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

        osc.connect(g);
        harm.connect(hg);
        hg.connect(g);
        g.connect(pGain);
        osc.start(now);
        harm.start(now);
        osc.stop(now + 2.2);
        harm.stop(now + 0.6);
      };

      strikeKey();
      const iv = window.setInterval(strikeKey, 680);
      this.runningStoppers.set(ch, () => {
        window.clearInterval(iv);
        try {
          pGain.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'arabicOud') {
      // Gentle Warm Plucked Acoustic Strings (Oud/Harp serenity)
      const oGain = ctx.createGain();
      oGain.gain.value = 0.22;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1250;
      oGain.connect(lp);
      lp.connect(this.masterGain);

      const motif = [293.66, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66];
      let step = 0;

      const pluckString = () => {
        if (!this.isPlaying) return;
        const f = motif[step % motif.length];
        step += 1;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        sub.type = 'sine';
        sub.frequency.setValueAtTime(f * 0.5, now);

        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(1900, now);
        filt.frequency.exponentialRampToValueAtTime(420, now + 1.2);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.018);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

        osc.connect(filt);
        sub.connect(filt);
        filt.connect(g);
        g.connect(oGain);
        osc.start(now);
        sub.start(now);
        osc.stop(now + 1.9);
        sub.stop(now + 1.9);
      };

      pluckString();
      const iv = window.setInterval(pluckString, 950);
      this.runningStoppers.set(ch, () => {
        window.clearInterval(iv);
        try {
          oGain.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'spaceDream') {
      // Ethereal Dreamy Space Ambient Pad + Cosmic Chimes
      const sGain = ctx.createGain();
      sGain.gain.value = 0.2;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 820;
      sGain.connect(lp);
      lp.connect(this.masterGain);

      const pads = [
        [130.81, 196.0, 293.66],
        [146.83, 220.0, 329.63],
        [164.81, 246.94, 392.0],
      ];
      let step = 0;

      const driftChord = () => {
        if (!this.isPlaying) return;
        const notes = pads[step % pads.length];
        step += 1;
        const now = ctx.currentTime;
        notes.forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.22, now + 1.6);
          g.gain.exponentialRampToValueAtTime(0.001, now + 5.6);
          osc.connect(g);
          g.connect(sGain);
          osc.start(now);
          osc.stop(now + 5.7);
        });
      };

      driftChord();
      const iv = window.setInterval(driftChord, 4800);
      this.runningStoppers.set(ch, () => {
        window.clearInterval(iv);
        try {
          sGain.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'thunderRain') {
      // Cozy Rainfall + Warm Distant Rolling Thunder
      const dur = 4;
      const len = ctx.sampleRate * dur;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.996 * b0 + w * 0.04;
        b1 = 0.98 * b1 + w * 0.045;
        data[i] = (b0 + b1 + w * 0.18) * 0.35;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 0.55;

      const g = ctx.createGain();
      g.gain.value = 0.48;
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      src.start();

      // Gentle distant low thunder rumble every ~9s
      const thunderIv = window.setInterval(() => {
        if (!this.isPlaying) return;
        const tLen = ctx.sampleRate * 3;
        const tBuf = ctx.createBuffer(1, tLen, ctx.sampleRate);
        const tData = tBuf.getChannelData(0);
        let r0 = 0;
        for (let i = 0; i < tLen; i++) {
          r0 = 0.995 * r0 + (Math.random() * 2 - 1) * 0.08;
          tData[i] = r0;
        }
        const tSrc = ctx.createBufferSource();
        tSrc.buffer = tBuf;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 140;
        const tg = ctx.createGain();
        const now = ctx.currentTime;
        tg.gain.setValueAtTime(0.001, now);
        tg.gain.linearRampToValueAtTime(0.32, now + 0.5);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 2.9);
        tSrc.connect(lp);
        lp.connect(tg);
        tg.connect(this.masterGain!);
        tSrc.start(now);
        tSrc.stop(now + 3.0);
      }, 9500);

      this.runningStoppers.set(ch, () => {
        window.clearInterval(thunderIv);
        try {
          src.stop();
          g.disconnect();
        } catch {
          // ignore
        }
      });
    } else if (ch === 'winterWind') {
      // Cozy Winter Breeze + Sparkling Snow Chimes
      const dur = 4;
      const len = ctx.sampleRate * dur;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < len; i++) {
        b0 = 0.993 * b0 + (Math.random() * 2 - 1) * 0.04;
        data[i] = b0 * 0.65;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 460;
      filter.Q.value = 1.6;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.15;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 210;
      lfo.connect(lfoG);
      lfoG.connect(filter.frequency);

      const g = ctx.createGain();
      g.gain.value = 0.34;
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start();
      lfo.start();

      const snowChimeNotes = [1046.5, 1174.66, 1318.5, 1567.98, 2093];
      const chimeIv = window.setInterval(() => {
        if (!this.isPlaying) return;
        const osc = ctx.createOscillator();
        const cg = ctx.createGain();
        const now = ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.value = snowChimeNotes[Math.floor(Math.random() * snowChimeNotes.length)];
        cg.gain.setValueAtTime(0.001, now);
        cg.gain.linearRampToValueAtTime(0.06, now + 0.03);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
        osc.connect(cg);
        cg.connect(this.masterGain!);
        osc.start(now);
        osc.stop(now + 1.45);
      }, 1600);

      this.runningStoppers.set(ch, () => {
        window.clearInterval(chimeIv);
        try {
          src.stop();
          lfo.stop();
          g.disconnect();
        } catch {
          // ignore
        }
      });
    }
  }

  private startCustomTrackNode(trackId: string) {
    const entry = this.customTracks.get(trackId);
    if (!entry) return;
    const ctx = this.ensureContext();
    if (!entry.audioEl) {
      const objectUrl = URL.createObjectURL(entry.blob);
      const audio = new Audio(objectUrl);
      audio.loop = true;
      audio.preload = 'auto';
      entry.objectUrl = objectUrl;
      entry.audioEl = audio;
    }

    if (ctx && this.masterGain && !entry.sourceNode && !entry.usesDirectVolume) {
      try {
        const src = ctx.createMediaElementSource(entry.audioEl);
        const gain = ctx.createGain();
        gain.gain.value = 0.9;
        src.connect(gain);
        gain.connect(this.masterGain);
        entry.sourceNode = src;
        entry.gainNode = gain;
        entry.audioEl.volume = 1;
      } catch {
        entry.usesDirectVolume = true;
        entry.audioEl.volume = Math.max(0, Math.min(1, this.computeEffectiveGain()));
      }
    } else if (entry.usesDirectVolume && entry.audioEl) {
      entry.audioEl.volume = Math.max(0, Math.min(1, this.computeEffectiveGain()));
    }

    if (entry.audioEl.paused) {
      entry.audioEl.play().catch(() => {});
    }
  }

  private stopCustomTrackNode(trackId: string) {
    const entry = this.customTracks.get(trackId);
    if (!entry?.audioEl) return;
    try {
      entry.audioEl.pause();
    } catch {
      // ignore
    }
  }

  private stopAllCustomTracks() {
    this.customTracks.forEach((_entry, id) => this.stopCustomTrackNode(id));
  }

  private stopAllChannels() {
    this.runningStoppers.forEach((stop) => stop());
    this.runningStoppers.clear();
    this.stopAllCustomTracks();
  }

  public start() {
    if (this.activeChannels.size === 0 && this.activeCustomTrackIds.size === 0) {
      this.activeChannels.add('calmMusic');
    }
    this.isPlaying = true;
    this.ensureContext();
    this.activeChannels.forEach((ch) => this.startChannelNodes(ch));
    this.activeCustomTrackIds.forEach((id) => this.startCustomTrackNode(id));
    this.updateMasterGain(0.35);
    this.persistSelection();
    this.emit();
  }

  public stop() {
    this.isPlaying = false;
    this.stopAllChannels();
    this.updateMasterGain(0.15);
    this.emit();
  }

  public togglePlay() {
    if (this.isPlaying) this.stop();
    else this.start();
  }

  public toggleChannel(ch: AmbientChannelId) {
    if (this.activeChannels.has(ch)) {
      if (this.activeChannels.size === 1 && this.activeCustomTrackIds.size === 0 && this.isPlaying) {
        this.stop();
        return;
      }
      this.activeChannels.delete(ch);
      const stopper = this.runningStoppers.get(ch);
      if (stopper) {
        stopper();
        this.runningStoppers.delete(ch);
      }
      if (this.activeChannels.size === 0 && this.activeCustomTrackIds.size === 0 && !this.isPlaying) {
        this.activeChannels.add(ch);
      }
    } else {
      this.activeChannels.add(ch);
      if (this.isPlaying) {
        this.startChannelNodes(ch);
      } else {
        this.start();
        return;
      }
    }
    this.persistSelection();
    this.emit();
  }

  public selectSoloChannel(ch: AmbientChannelId) {
    this.stopAllChannels();
    this.activeChannels.clear();
    this.activeCustomTrackIds.clear();
    this.activeChannels.add(ch);
    if (!this.isPlaying) {
      this.start();
    } else {
      this.startChannelNodes(ch);
      this.updateMasterGain(0.25);
      this.persistSelection();
      this.emit();
    }
  }

  public async addCustomTrack(file: File): Promise<SavedCustomAmbientTrack> {
    const saved = await saveCustomTrackFile(file);
    this.customTracks.set(saved.id, {
      meta: { id: saved.id, name: saved.name, size: saved.size, addedAt: saved.addedAt },
      blob: saved.blob,
    });
    this.customTrackOrder.push(saved.id);
    this.emit();
    return saved;
  }

  public selectSoloCustomTrack(trackId: string) {
    if (!this.customTracks.has(trackId)) return;
    this.stopAllChannels();
    this.activeChannels.clear();
    this.activeCustomTrackIds.clear();
    this.activeCustomTrackIds.add(trackId);
    if (!this.isPlaying) {
      this.start();
    } else {
      this.startCustomTrackNode(trackId);
      this.updateMasterGain(0.25);
      this.persistSelection();
      this.emit();
    }
  }

  public toggleCustomTrack(trackId: string) {
    if (!this.customTracks.has(trackId)) return;
    if (this.activeCustomTrackIds.has(trackId)) {
      if (this.activeCustomTrackIds.size === 1 && this.activeChannels.size === 0 && this.isPlaying) {
        this.stop();
        return;
      }
      this.activeCustomTrackIds.delete(trackId);
      this.stopCustomTrackNode(trackId);
      if (this.activeChannels.size === 0 && this.activeCustomTrackIds.size === 0) {
        this.activeChannels.add('calmMusic');
      }
    } else {
      this.activeCustomTrackIds.add(trackId);
      if (this.isPlaying) {
        this.startCustomTrackNode(trackId);
      } else {
        this.start();
        return;
      }
    }
    this.persistSelection();
    this.emit();
  }

  public async removeCustomTrack(trackId: string) {
    const entry = this.customTracks.get(trackId);
    if (entry) {
      this.stopCustomTrackNode(trackId);
      try {
        entry.sourceNode?.disconnect();
        entry.gainNode?.disconnect();
      } catch {
        // ignore
      }
      if (entry.objectUrl) {
        URL.revokeObjectURL(entry.objectUrl);
      }
      this.customTracks.delete(trackId);
      this.customTrackOrder = this.customTrackOrder.filter((id) => id !== trackId);
    }
    const wasActive = this.activeCustomTrackIds.delete(trackId);
    if (wasActive && this.activeChannels.size === 0 && this.activeCustomTrackIds.size === 0) {
      if (this.isPlaying) {
        this.stop();
      }
      this.activeChannels.add('calmMusic');
    }
    this.persistSelection();
    this.emit();
    await deleteSavedCustomTrack(trackId).catch(() => {});
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.updateMasterGain(0.08);
    this.persistSelection();
    this.emit();
  }

  public setManualDuck(ducked: boolean) {
    this.manualDuck = ducked;
    this.updateMasterGain(0.14);
    this.emit();
  }

  public async setMicAutoDuck(enabled: boolean) {
    this.micPermissionError = null;
    if (!enabled) {
      this.micAutoDuck = false;
      this.micActive = false;
      this.isSpeechDetected = false;
      if (this.micTimer) {
        window.clearInterval(this.micTimer);
        this.micTimer = null;
      }
      if (this.micStream) {
        this.micStream.getTracks().forEach((tr) => tr.stop());
        this.micStream = null;
      }
      this.micAnalyser = null;
      this.updateMasterGain(0.25);
      this.emit();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      const ctx = this.ensureContext();
      if (!ctx) return;

      this.micStream = stream;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      this.micAnalyser = analyser;
      this.micAutoDuck = true;
      this.micActive = true;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      if (this.micTimer) window.clearInterval(this.micTimer);
      this.micTimer = window.setInterval(() => {
        if (!this.micAnalyser) return;
        this.micAnalyser.getByteTimeDomainData(dataArray);
        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const norm = (dataArray[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        const now = performance.now();
        if (rms > 0.032) {
          this.lastSpeechAt = now;
          if (!this.isSpeechDetected) {
            this.isSpeechDetected = true;
            this.updateMasterGain(0.12);
            this.emit();
          }
        } else if (this.isSpeechDetected && now - this.lastSpeechAt > 950) {
          this.isSpeechDetected = false;
          this.updateMasterGain(0.45);
          this.emit();
        }
      }, 65);

      this.emit();
    } catch {
      this.micAutoDuck = false;
      this.micActive = false;
      this.micPermissionError = 'denied';
      this.emit();
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();

