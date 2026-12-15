export type AlarmToneStyle = 'temporal3' | 'sweep' | 'klaxon' | 'chirp';

export const ALARM_TONE_OPTIONS: { id: AlarmToneStyle; label: string }[] = [
  { id: 'temporal3', label: 'Temporal-3 Smoke Beep' },
  { id: 'sweep', label: 'Evacuation Sweep Siren' },
  { id: 'klaxon', label: 'Dual-Tone Klaxon' },
  { id: 'chirp', label: 'High-Pitch Detector Chirp' },
];

class FireAlarmAudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private intervalId: number | null = null;
  private isPlaying = false;
  private volume = 0.85;
  private toneStyle: AlarmToneStyle = 'temporal3';
  private stepIndex = 0;

  private ensureContext(): { ctx: AudioContext; output: AudioNode } | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.15, this.ctx.currentTime);
      this.compressor.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay block until user interacts
      });
    }
    return { ctx: this.ctx, output: this.compressor || this.ctx.destination };
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0.1, Math.min(1.0, vol));
  }

  public getVolume(): number {
    return this.volume;
  }

  public setToneStyle(style: AlarmToneStyle) {
    const wasPlaying = this.isPlaying;
    this.toneStyle = style;
    if (wasPlaying) {
      this.stopSiren();
      this.startSiren();
    }
  }

  public getToneStyle(): AlarmToneStyle {
    return this.toneStyle;
  }

  private playCleanBeep(freq: number, durationSec: number, type: OscillatorType = 'triangle', overtone = true) {
    const audio = this.ensureContext();
    if (!audio) return;

    const { ctx, output } = audio;
    const now = ctx.currentTime;
    const peakGain = 0.65 * this.volume;

    const osc1 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = type;
    osc1.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.setValueAtTime(peakGain, now + Math.max(0.02, durationSec - 0.03));
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc1.connect(gain);

    if (overtone) {
      const osc2 = ctx.createOscillator();
      const subGain = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 1.5, now);
      subGain.gain.setValueAtTime(0.28, now);
      osc2.connect(subGain);
      subGain.connect(gain);
      osc2.start(now);
      osc2.stop(now + durationSec + 0.02);
    }

    gain.connect(output);
    osc1.start(now);
    osc1.stop(now + durationSec + 0.02);
  }

  private playSweepCycle(durationSec = 0.72) {
    const audio = this.ensureContext();
    if (!audio) return;

    const { ctx, output } = audio;
    const now = ctx.currentTime;
    const peakGain = 0.6 * this.volume;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + durationSec * 0.52);
    osc.frequency.exponentialRampToValueAtTime(640, now + durationSec);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.04);
    gain.gain.setValueAtTime(peakGain, now + durationSec - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(output);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playTonePulse(frequency?: number, durationSec?: number) {
    if (this.toneStyle === 'sweep') {
      this.playSweepCycle(0.65);
      return;
    }
    if (this.toneStyle === 'klaxon') {
      this.playCleanBeep(frequency ?? 880, durationSec ?? 0.22, 'sawtooth', true);
      return;
    }
    if (this.toneStyle === 'chirp') {
      this.playCleanBeep(frequency ?? 2750, durationSec ?? 0.14, 'sine', false);
      return;
    }
    // Default: Temporal-3 crisp smoke detector beep
    this.playCleanBeep(frequency ?? 2150, durationSec ?? 0.22, 'triangle', true);
  }

  public startSiren() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.stepIndex = 0;

    if (this.toneStyle === 'temporal3') {
      // Standard Temporal-3 pattern: Beep - Beep - Beep - Rest (4-step cycle every 450ms)
      const tickTemporal = () => {
        const beat = this.stepIndex % 4;
        if (beat < 3) {
          this.playCleanBeep(2150, 0.24, 'triangle', true);
        }
        this.stepIndex++;
      };
      tickTemporal();
      this.intervalId = window.setInterval(tickTemporal, 420);
      return;
    }

    if (this.toneStyle === 'sweep') {
      this.playSweepCycle(0.75);
      this.intervalId = window.setInterval(() => {
        this.playSweepCycle(0.75);
      }, 780);
      return;
    }

    if (this.toneStyle === 'klaxon') {
      const tickKlaxon = () => {
        const high = this.stepIndex % 2 === 0;
        this.playCleanBeep(high ? 880 : 660, 0.26, 'sawtooth', true);
        this.stepIndex++;
      };
      tickKlaxon();
      this.intervalId = window.setInterval(tickKlaxon, 340);
      return;
    }

    // High-pitch detector chirp
    const tickChirp = () => {
      this.playCleanBeep(2750, 0.14, 'sine', false);
    };
    tickChirp();
    this.intervalId = window.setInterval(tickChirp, 280);
  }

  public stopSiren() {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const alarmAudio = new FireAlarmAudioEngine();
