class SoundFX {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playPickup() {
    this.tone(420, 0.055, 'triangle', 0.055, 0, 560);
  }

  public playPlace() {
    this.tone(240, 0.08, 'sine', 0.09, 0, 340);
    this.tone(480, 0.05, 'triangle', 0.04, 0.01, 520);
  }

  public playInvalid() {
    this.tone(170, 0.09, 'triangle', 0.06, 0, 120);
  }

  public playClear(linesCleared: number, comboStreak: number) {
    const base = 440 + Math.min(comboStreak, 5) * 55;
    const notes = linesCleared > 1 ? [base, base * 1.25, base * 1.5, base * 2] : [base, base * 1.25, base * 1.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.16, 'triangle', 0.08, idx * 0.045, n * 1.03);
    });
  }

  public playGameOver() {
    this.tone(330, 0.16, 'triangle', 0.08, 0, 290);
    this.tone(262, 0.22, 'triangle', 0.08, 0.14, 220);
    this.tone(196, 0.34, 'sine', 0.09, 0.28, 165);
  }

  public playNewBest() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.22, 'triangle', 0.085, idx * 0.075, n * 1.02);
    });
  }
}

export const soundFX = new SoundFX();
