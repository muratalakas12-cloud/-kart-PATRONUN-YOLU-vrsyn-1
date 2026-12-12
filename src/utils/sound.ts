interface BarChordSpec {
  bassRoot: number;
  bassFifth: number;
  padNotes: number[];
  rhodesNotes: number[];
  melody: Array<{ step: number; freq: number; durSteps: number; sparkle?: boolean }>;
}

// 16-bar soft luxury velvet lounge progression in D Major / B Minor (54 BPM)
const LUXURY_PROGRESSION: BarChordSpec[] = [
  {
    bassRoot: 73.42, // D2
    bassFifth: 110.0, // A2
    padNotes: [146.83, 220.0, 277.18, 369.99], // D3 A3 C#4 F#4
    rhodesNotes: [293.66, 369.99, 440.0, 554.37, 659.25], // Dmaj9
    melody: [
      { step: 1, freq: 587.33, durSteps: 3 }, // D5
      { step: 5, freq: 554.37, durSteps: 2.5, sparkle: true }, // C#5
    ],
  },
  {
    bassRoot: 61.74, // B1
    bassFifth: 92.5, // F#2
    padNotes: [123.47, 185.0, 277.18, 293.66], // B2 F#3 C#4 D4
    rhodesNotes: [246.94, 293.66, 369.99, 440.0, 554.37], // Bm9
    melody: [
      { step: 0, freq: 493.88, durSteps: 3.5 }, // B4
      { step: 4, freq: 440.0, durSteps: 3, sparkle: true }, // A4
    ],
  },
  {
    bassRoot: 98.0, // G2
    bassFifth: 146.83, // D3
    padNotes: [146.83, 220.0, 246.94, 369.99], // D3 A3 B3 F#4
    rhodesNotes: [196.0, 246.94, 293.66, 369.99, 440.0], // Gmaj9
    melody: [
      { step: 1, freq: 587.33, durSteps: 3 }, // D5
      { step: 5, freq: 493.88, durSteps: 2.8 }, // B4
    ],
  },
  {
    bassRoot: 110.0, // A2
    bassFifth: 82.41, // E2
    padNotes: [164.81, 196.0, 293.66, 369.99], // E3 G3 D4 F#4
    rhodesNotes: [220.0, 293.66, 369.99, 392.0, 493.88], // A13sus4
    melody: [
      { step: 0, freq: 440.0, durSteps: 3.5 }, // A4
      { step: 5, freq: 554.37, durSteps: 2.5, sparkle: true }, // C#5
    ],
  },
  {
    bassRoot: 73.42, // D2
    bassFifth: 110.0, // A2
    padNotes: [146.83, 220.0, 277.18, 369.99],
    rhodesNotes: [293.66, 369.99, 440.0, 554.37, 659.25],
    melody: [
      { step: 0, freq: 659.25, durSteps: 2.8 }, // E5
      { step: 4, freq: 587.33, durSteps: 3.2, sparkle: true }, // D5
    ],
  },
  {
    bassRoot: 92.5, // F#2
    bassFifth: 138.59, // C#3
    padNotes: [185.0, 220.0, 277.18, 329.63], // F#3 A3 C#4 E4
    rhodesNotes: [185.0, 277.18, 329.63, 440.0, 493.88], // F#m11
    melody: [
      { step: 1, freq: 659.25, durSteps: 2.5 }, // E5
      { step: 4, freq: 554.37, durSteps: 3 }, // C#5
    ],
  },
  {
    bassRoot: 82.41, // E2
    bassFifth: 123.47, // B2
    padNotes: [164.81, 196.0, 246.94, 369.99], // E3 G3 B3 F#4
    rhodesNotes: [196.0, 246.94, 293.66, 369.99, 493.88], // Em9
    melody: [
      { step: 0, freq: 587.33, durSteps: 2 }, // D5
      { step: 3, freq: 493.88, durSteps: 2 }, // B4
      { step: 5, freq: 587.33, durSteps: 2.5, sparkle: true }, // D5
    ],
  },
  {
    bassRoot: 110.0, // A2
    bassFifth: 82.41, // E2
    padNotes: [164.81, 196.0, 277.18, 329.63], // E3 G3 C#4 E4
    rhodesNotes: [220.0, 277.18, 329.63, 392.0, 493.88], // A9
    melody: [
      { step: 1, freq: 659.25, durSteps: 3 }, // E5
      { step: 5, freq: 554.37, durSteps: 2.5 }, // C#5
    ],
  },
  {
    bassRoot: 98.0, // G2
    bassFifth: 146.83, // D3
    padNotes: [146.83, 220.0, 246.94, 369.99],
    rhodesNotes: [196.0, 246.94, 293.66, 369.99, 440.0], // Gmaj9
    melody: [
      { step: 0, freq: 659.25, durSteps: 3 }, // E5
      { step: 4, freq: 587.33, durSteps: 3, sparkle: true }, // D5
    ],
  },
  {
    bassRoot: 98.0, // G2
    bassFifth: 146.83, // D3
    padNotes: [146.83, 196.0, 233.08, 329.63], // D3 G3 Bb3 E4 (Gm6 cinematic color)
    rhodesNotes: [196.0, 233.08, 293.66, 329.63, 440.0], // Gm6/9
    melody: [
      { step: 1, freq: 587.33, durSteps: 3 }, // D5
      { step: 5, freq: 466.16, durSteps: 2.8 }, // Bb4
    ],
  },
  {
    bassRoot: 92.5, // F#2
    bassFifth: 138.59, // C#3
    padNotes: [185.0, 220.0, 277.18, 329.63],
    rhodesNotes: [185.0, 220.0, 277.18, 329.63, 440.0], // F#m7
    melody: [
      { step: 0, freq: 440.0, durSteps: 3.5 }, // A4
      { step: 4, freq: 554.37, durSteps: 3, sparkle: true }, // C#5
    ],
  },
  {
    bassRoot: 61.74, // B1
    bassFifth: 123.47, // B2
    padNotes: [123.47, 185.0, 220.0, 293.66], // Bm7
    rhodesNotes: [246.94, 293.66, 329.63, 369.99, 440.0], // Bm11
    melody: [
      { step: 1, freq: 587.33, durSteps: 3 }, // D5
      { step: 5, freq: 659.25, durSteps: 2.5, sparkle: true }, // E5
    ],
  },
  {
    bassRoot: 82.41, // E2
    bassFifth: 123.47, // B2
    padNotes: [164.81, 196.0, 246.94, 369.99],
    rhodesNotes: [196.0, 246.94, 293.66, 369.99, 440.0],
    melody: [
      { step: 0, freq: 659.25, durSteps: 3 }, // E5
      { step: 4, freq: 587.33, durSteps: 3 }, // D5
    ],
  },
  {
    bassRoot: 110.0, // A2
    bassFifth: 164.81, // E3
    padNotes: [146.83, 196.0, 246.94, 329.63], // G/A
    rhodesNotes: [220.0, 293.66, 392.0, 493.88, 587.33],
    melody: [
      { step: 1, freq: 587.33, durSteps: 3.2 }, // D5
      { step: 5, freq: 493.88, durSteps: 2.8 }, // B4
    ],
  },
  {
    bassRoot: 73.42, // D2
    bassFifth: 110.0, // A2
    padNotes: [146.83, 220.0, 277.18, 369.99],
    rhodesNotes: [293.66, 369.99, 440.0, 554.37],
    melody: [
      { step: 0, freq: 554.37, durSteps: 3.2 }, // C#5
      { step: 4, freq: 587.33, durSteps: 3.5, sparkle: true }, // D5
    ],
  },
  {
    bassRoot: 110.0, // A2
    bassFifth: 82.41, // E2
    padNotes: [164.81, 196.0, 277.18, 369.99],
    rhodesNotes: [220.0, 293.66, 329.63, 392.0, 554.37],
    melody: [
      { step: 2, freq: 659.25, durSteps: 3 }, // E5
      { step: 6, freq: 554.37, durSteps: 2.5, sparkle: true }, // C#5
    ],
  },
];

const MUSIC_STEP_SEC = 60 / 54 / 2; // 54 BPM relaxed eighth-note step (~0.5556s)

class SoundEffects {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private musicEnabled: boolean = true;
  private musicVolume: number = 0.55;
  private sfxEnabled: boolean = true;
  private sfxVolume: number = 0.85;

  private musicMasterGain: GainNode | null = null;
  private musicInputNode: AudioNode | null = null;
  private musicTimerId: number | null = null;
  private musicPlaying: boolean = false;
  private nextStepTime: number = 0;
  private currentStepIndex: number = 0;
  private listeners: Set<() => void> = new Set();

  constructor() {
    try {
      const saved = localStorage.getItem('uc_zarf_muted');
      if (saved === 'true') {
        this.muted = true;
      }
      const savedMusic = localStorage.getItem('uc_zarf_music_enabled');
      if (savedMusic === 'false') {
        this.musicEnabled = false;
      }
      const savedVol = localStorage.getItem('uc_zarf_music_volume');
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          this.musicVolume = parsed;
        }
      }
      const savedSfx = localStorage.getItem('uc_zarf_sfx_enabled');
      if (savedSfx === 'false') {
        this.sfxEnabled = false;
      }
      const savedSfxVol = localStorage.getItem('uc_zarf_sfx_volume');
      if (savedSfxVol !== null) {
        const parsed = Number(savedSfxVol);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          this.sfxVolume = parsed;
        }
      }
    } catch {
      // ignore storage errors
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const unlockAndPlay = () => {
        if (!this.muted && this.musicEnabled) {
          this.ensureMusicStarted();
        }
      };
      window.addEventListener('pointerdown', unlockAndPlay, { capture: true, passive: true });
      window.addEventListener('keydown', unlockAndPlay, { capture: true, passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          this.pauseMusicScheduler();
        } else if (!this.muted && this.musicEnabled) {
          this.ensureMusicStarted();
        }
      });
    }
  }

  private emitChange(): void {
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem('uc_zarf_muted', String(mute));
    } catch {
      // ignore storage errors
    }
    this.syncMusicOutputState();
    this.emitChange();
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    try {
      localStorage.setItem('uc_zarf_music_enabled', String(enabled));
    } catch {
      // ignore storage errors
    }
    if (enabled && !this.muted) {
      this.ensureMusicStarted();
    } else {
      this.syncMusicOutputState();
    }
    this.emitChange();
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.55));
    this.musicVolume = clamped;
    try {
      localStorage.setItem('uc_zarf_music_volume', String(clamped));
    } catch {
      // ignore storage errors
    }
    this.syncMusicOutputState();
    this.emitChange();
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    try {
      localStorage.setItem('uc_zarf_sfx_enabled', String(enabled));
    } catch {
      // ignore storage errors
    }
    this.emitChange();
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setSfxVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.85));
    this.sfxVolume = clamped;
    try {
      localStorage.setItem('uc_zarf_sfx_volume', String(clamped));
    } catch {
      // ignore storage errors
    }
    this.emitChange();
  }

  private ensureAudioContext(ignoreMute = false): AudioContext | null {
    if ((!ignoreMute && this.muted) || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getContext(): AudioContext | null {
    return this.ensureAudioContext(false);
  }

  private ensureMusicBus(ctx: AudioContext): AudioNode {
    if (this.musicInputNode && this.musicMasterGain) {
      return this.musicInputNode;
    }

    const inputGain = ctx.createGain();
    inputGain.gain.setValueAtTime(1, ctx.currentTime);

    const masterGain = ctx.createGain();
    const targetLevel = !this.muted && this.musicEnabled ? this.musicVolume * 0.21 : 0;
    masterGain.gain.setValueAtTime(targetLevel, ctx.currentTime);

    // Gentle low-mid warmth & soft high-cut filter (cozy felt-piano & velvet lounge tone)
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.setValueAtTime(220, ctx.currentTime);
    lowShelf.gain.setValueAtTime(2.0, ctx.currentTime);

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(1280, ctx.currentTime);
    warmthFilter.Q.setValueAtTime(0.35, ctx.currentTime);

    // Lush cross-delay stereo ambient reverb network
    const delayL = ctx.createDelay(1.2);
    delayL.delayTime.setValueAtTime(0.34, ctx.currentTime);
    const delayR = ctx.createDelay(1.2);
    delayR.delayTime.setValueAtTime(0.51, ctx.currentTime);

    const dampL = ctx.createBiquadFilter();
    dampL.type = 'lowpass';
    dampL.frequency.setValueAtTime(860, ctx.currentTime);
    const dampR = ctx.createBiquadFilter();
    dampR.type = 'lowpass';
    dampR.frequency.setValueAtTime(780, ctx.currentTime);

    const fbL = ctx.createGain();
    fbL.gain.setValueAtTime(0.34, ctx.currentTime);
    const fbR = ctx.createGain();
    fbR.gain.setValueAtTime(0.31, ctx.currentTime);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.46, ctx.currentTime);

    // Dry path
    inputGain.connect(lowShelf);
    // Wet ambient tail path
    inputGain.connect(delayL);
    delayL.connect(dampL);
    dampL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(dampR);
    dampR.connect(fbR);
    fbR.connect(delayL);

    if (typeof ctx.createStereoPanner === 'function') {
      const panL = ctx.createStereoPanner();
      panL.pan.setValueAtTime(-0.42, ctx.currentTime);
      const panR = ctx.createStereoPanner();
      panR.pan.setValueAtTime(0.42, ctx.currentTime);
      dampL.connect(panL);
      dampR.connect(panR);
      panL.connect(wetGain);
      panR.connect(wetGain);
    } else {
      dampL.connect(wetGain);
      dampR.connect(wetGain);
    }

    wetGain.connect(lowShelf);
    lowShelf.connect(warmthFilter);
    warmthFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.musicInputNode = inputGain;
    this.musicMasterGain = masterGain;
    return inputGain;
  }

  private syncMusicOutputState(): void {
    const ctx = this.ctx;
    if (ctx && this.musicMasterGain) {
      const shouldPlay = !this.muted && this.musicEnabled;
      const target = shouldPlay ? this.musicVolume * 0.21 : 0;
      this.musicMasterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.14);
    }

    if (this.muted || !this.musicEnabled) {
      this.pauseMusicScheduler();
    }
  }

  private pauseMusicScheduler(): void {
    if (this.musicTimerId !== null) {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
    this.musicPlaying = false;
  }

  public ensureMusicStarted(): void {
    if (this.muted || !this.musicEnabled || typeof window === 'undefined') return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    const ctx = this.ensureAudioContext(false);
    if (!ctx) return;

    this.ensureMusicBus(ctx);
    this.syncMusicOutputState();

    if (this.musicPlaying && this.musicTimerId !== null) return;

    this.musicPlaying = true;
    this.nextStepTime = Math.max(ctx.currentTime + 0.08, this.nextStepTime || ctx.currentTime + 0.08);
    this.scheduleMusicAhead();

    this.musicTimerId = window.setInterval(() => {
      this.scheduleMusicAhead();
    }, 220);
  }

  private scheduleMusicAhead(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicPlaying || this.muted || !this.musicEnabled) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
      return;
    }

    const lookAheadUntil = ctx.currentTime + 0.72;
    if (this.nextStepTime < ctx.currentTime - 0.5) {
      this.nextStepTime = ctx.currentTime + 0.08;
    }

    while (this.nextStepTime < lookAheadUntil) {
      this.scheduleStep(ctx, this.currentStepIndex, this.nextStepTime);
      this.nextStepTime += MUSIC_STEP_SEC;
      this.currentStepIndex = (this.currentStepIndex + 1) % (LUXURY_PROGRESSION.length * 8);
    }
  }

  private scheduleStep(ctx: AudioContext, totalStep: number, time: number): void {
    const bus = this.ensureMusicBus(ctx);
    const barIdx = Math.floor(totalStep / 8) % LUXURY_PROGRESSION.length;
    const stepInBar = totalStep % 8;
    const chord = LUXURY_PROGRESSION[barIdx];

    // 1. Silky warm string/velvet pad at start of each bar with overlapping crossfade tail
    if (stepInBar === 0) {
      const barDur = MUSIC_STEP_SEC * 8.45;
      chord.padNotes.forEach((freq, idx) => {
        this.schedulePadVoice(ctx, bus, freq, time, barDur, idx === 0 ? 0.068 : 0.044);
      });
    }

    // 2. Soft warm acoustic upright bass on beats 1 and 3 (steps 0 and 4)
    if (stepInBar === 0) {
      this.scheduleBassNote(ctx, bus, chord.bassRoot, time, MUSIC_STEP_SEC * 3.9, 0.17);
    } else if (stepInBar === 4) {
      this.scheduleBassNote(ctx, bus, chord.bassFifth, time, MUSIC_STEP_SEC * 3.5, 0.13);
    }

    // 3. Soft felt-piano / warm Rhodes rolled chord on step 0 and subtle echo on alternating bars
    if (stepInBar === 0) {
      chord.rhodesNotes.forEach((freq, idx) => {
        this.scheduleRhodesNote(ctx, bus, freq, time + idx * 0.044, MUSIC_STEP_SEC * 4.2, 0.056);
      });
    } else if (stepInBar === 5 && barIdx % 2 === 1) {
      chord.rhodesNotes.slice(1, 3).forEach((freq, idx) => {
        this.scheduleRhodesNote(ctx, bus, freq, time + idx * 0.038, MUSIC_STEP_SEC * 2.4, 0.024);
      });
    }

    // 4. Gentle lyrical melody & dreamy warm harp shimmer (no harsh upper-octave pings)
    for (const m of chord.melody) {
      if (m.step === stepInBar) {
        this.scheduleRhodesNote(
          ctx,
          bus,
          m.freq,
          time,
          MUSIC_STEP_SEC * (m.durSteps + 0.6),
          m.sparkle ? 0.048 : 0.058
        );
        if (m.sparkle) {
          this.scheduleCelestaNote(ctx, bus, m.freq, time + 0.06, MUSIC_STEP_SEC * 3.4, 0.018);
        }
      }
    }
  }

  private schedulePadVoice(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const oscBody = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(freq * 0.9985, startTime);
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(freq * 1.0015, startTime);
    oscBody.type = 'triangle';
    oscBody.frequency.setValueAtTime(freq, startTime);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.28, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, startTime);

    const attackEnd = startTime + Math.min(1.35, duration * 0.34);
    const sustainEnd = startTime + duration * 0.68;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, attackEnd);
    gain.gain.setValueAtTime(peakGain * 0.88, sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscA.connect(filter);
    oscB.connect(filter);
    oscBody.connect(bodyGain);
    bodyGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    oscA.start(startTime);
    oscB.start(startTime);
    oscBody.start(startTime);
    oscA.stop(startTime + duration + 0.06);
    oscB.stop(startTime + duration + 0.06);
    oscBody.stop(startTime + duration + 0.06);
  }

  private scheduleBassNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const overtoneOsc = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    const subOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq, startTime);
    overtoneOsc.type = 'sine';
    overtoneOsc.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.setValueAtTime(0.22, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.085);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    subOsc.connect(filter);
    overtoneOsc.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    subOsc.start(startTime);
    overtoneOsc.start(startTime);
    subOsc.stop(startTime + duration + 0.06);
    overtoneOsc.stop(startTime + duration + 0.06);
  }

  private scheduleRhodesNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const bodyOsc = ctx.createOscillator();
    const tineOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    const tineGain = ctx.createGain();

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(freq, startTime);

    // Ultra-gentle felt-piano / warm Rhodes overtone bloom (no sharp attack ping)
    tineOsc.type = 'sine';
    tineOsc.frequency.setValueAtTime(freq * 2, startTime);

    bodyGain.gain.setValueAtTime(0.0001, startTime);
    bodyGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.048);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    tineGain.gain.setValueAtTime(0.0001, startTime);
    tineGain.gain.linearRampToValueAtTime(peakGain * 0.08, startTime + 0.032);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.45, duration * 0.45));

    bodyOsc.connect(bodyGain);
    tineOsc.connect(tineGain);
    bodyGain.connect(dest);
    tineGain.connect(dest);

    bodyOsc.start(startTime);
    tineOsc.start(startTime);
    bodyOsc.stop(startTime + duration + 0.06);
    tineOsc.stop(startTime + Math.min(0.5, duration + 0.06));
  }

  private scheduleCelestaNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.065);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.06);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    if (this.muted || !this.sfxEnabled || this.sfxVolume <= 0.001) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const scaledVolume = Math.max(0.0002, volume * this.sfxVolume);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVolume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(540, 0.06, 'triangle', 0.04);
  }

  public playEnvelopeOpen(): void {
    this.playTone(320, 0.08, 'triangle', 0.06, 0);
    this.playTone(480, 0.1, 'sine', 0.06, 0.05);
  }

  public playCashGain(): void {
    this.playTone(587.33, 0.12, 'sine', 0.08, 0.05);
    this.playTone(880, 0.18, 'sine', 0.09, 0.13);
  }

  public playItemSold(): void {
    this.playTone(523.25, 0.1, 'triangle', 0.07, 0.05);
    this.playTone(659.25, 0.1, 'triangle', 0.07, 0.12);
    this.playTone(1046.5, 0.22, 'sine', 0.08, 0.19);
  }

  public playTreasureChime(): void {
    // Sparkling crystal arpeggio for valuable items
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.18, idx % 2 === 0 ? 'triangle' : 'sine', 0.075, idx * 0.065);
    });
    // Coin shimmer overtones
    this.playTone(1760, 0.24, 'sine', 0.05, 0.34);
    this.playTone(2093, 0.28, 'sine', 0.045, 0.41);
  }

  public playJackpotFanfare(): void {
    // Triumphant chord fanfare + coin cascade for huge rewards
    const melody = [
      { freq: 523.25, dur: 0.11, delay: 0 },
      { freq: 659.25, dur: 0.11, delay: 0.08 },
      { freq: 783.99, dur: 0.12, delay: 0.16 },
      { freq: 1046.5, dur: 0.28, delay: 0.24 },
      { freq: 1318.51, dur: 0.32, delay: 0.34 },
      { freq: 1567.98, dur: 0.36, delay: 0.44 },
    ];
    melody.forEach((n) => {
      this.playTone(n.freq, n.dur, 'triangle', 0.08, n.delay);
      this.playTone(n.freq * 1.5, n.dur * 0.8, 'sine', 0.035, n.delay + 0.02);
    });
    // Rapid golden coin pings
    [0.52, 0.59, 0.66, 0.74].forEach((d, idx) => {
      this.playTone(1864 + idx * 140, 0.12, 'sine', 0.05, d);
    });
  }

  public playDebtAlert(): void {
    this.playTone(220, 0.18, 'sawtooth', 0.05, 0.04);
    this.playTone(175, 0.25, 'sawtooth', 0.05, 0.16);
  }

  public playSurprise(): void {
    this.playTone(523.25, 0.1, 'sine', 0.08, 0.04);
    this.playTone(659.25, 0.1, 'sine', 0.08, 0.11);
    this.playTone(783.99, 0.12, 'sine', 0.08, 0.18);
    this.playTone(1046.5, 0.26, 'sine', 0.09, 0.25);
  }

  public playDayEnd(): void {
    this.playTone(440, 0.16, 'triangle', 0.07, 0);
    this.playTone(554.37, 0.22, 'triangle', 0.07, 0.14);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'sine', 0.085, idx * 0.09);
    });
  }

  public playAuctionBid(): void {
    this.playTone(620, 0.07, 'triangle', 0.055, 0);
  }

  public playAuctionGavel(): void {
    this.playTone(190, 0.09, 'triangle', 0.09, 0);
    this.playTone(150, 0.14, 'triangle', 0.08, 0.11);
  }
}

export const soundFX = new SoundEffects();
