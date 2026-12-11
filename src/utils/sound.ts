class SoundEffects {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('uc_zarf_muted');
      if (saved === 'true') {
        this.muted = true;
      }
    } catch {
      // ignore storage errors
    }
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
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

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
