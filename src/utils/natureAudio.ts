import { EnvironmentState, SpeciesId } from '../types/nature';

/**
 * Procedural Web Audio nature soundscape generator.
 * Synthesizes filtered pink noise for wind and rain, plus gentle pentatonic harmonic chimes.
 */
class NatureAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private chimeInterval: number | null = null;
  private isPlaying = false;
  private volume = 0.55;
  private currentEnv: EnvironmentState = {
    timeOfDay: 'amanhecer',
    windSpeed: 12,
    rainIntensity: 20,
    sunlight: 78,
  };

  private createNoiseBuffer(ctx: AudioContext, seconds = 3, brown = false): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (brown) {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      }
    } else {
      // Pink-ish noise
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(env: EnvironmentState): void {
    this.currentEnv = env;
    if (this.isPlaying) {
      this.update(env);
      return;
    }

    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.01, this.volume), now + 0.6);
    this.masterGain.connect(ctx.destination);

    // Wind layer (warm brown noise through modulated bandpass)
    const windSource = ctx.createBufferSource();
    windSource.buffer = this.createNoiseBuffer(ctx, 4, true);
    windSource.loop = true;

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 340;
    this.windFilter.Q.value = 1.4;

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.08;

    windSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    windSource.start();

    // Rain layer (pink noise through highpass + lowpass)
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = this.createNoiseBuffer(ctx, 3, false);
    rainSource.loop = true;

    this.rainFilter = ctx.createBiquadFilter();
    this.rainFilter.type = 'bandpass';
    this.rainFilter.frequency.value = 1800;
    this.rainFilter.Q.value = 0.6;

    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.0;

    rainSource.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSource.start();

    // Subtle warm harmonic earth drone
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 110; // A2
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.025;
    osc.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);
    osc.start();

    this.isPlaying = true;
    this.update(env);

    // Gentle ambient wind chime / bird-tone interval
    this.chimeInterval = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      if (Math.random() < 0.55) {
        this.triggerAmbientNote();
      }
    }, 3200);
  }

  private triggerAmbientNote(): void {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Pentatonic frequencies (D minor / F major natural feel)
    const dayNotes = [523.25, 587.33, 659.25, 783.99, 880.0];
    const nightNotes = [293.66, 349.23, 392.0, 440.0, 523.25];
    const pool = this.currentEnv.timeOfDay === 'noite' ? nightNotes : dayNotes;
    const freq = pool[Math.floor(Math.random() * pool.length)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.5);
  }

  public update(env: EnvironmentState): void {
    this.currentEnv = env;
    if (!this.isPlaying || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.windGain && this.windFilter) {
      const windNorm = Math.min(1, env.windSpeed / 40);
      this.windGain.gain.setTargetAtTime(0.04 + windNorm * 0.28, now, 0.35);
      this.windFilter.frequency.setTargetAtTime(240 + windNorm * 580, now, 0.4);
    }

    if (this.rainGain && this.rainFilter) {
      const rainNorm = Math.min(1, env.rainIntensity / 100);
      this.rainGain.gain.setTargetAtTime(rainNorm * 0.32, now, 0.35);
      this.rainFilter.frequency.setTargetAtTime(1400 + rainNorm * 1400, now, 0.4);
    }

    if (this.droneGain) {
      const droneLevel = env.timeOfDay === 'noite' ? 0.032 : 0.018;
      this.droneGain.gain.setTargetAtTime(droneLevel, now, 0.5);
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.15);
    }
  }

  public playPlantChime(species: SpeciesId): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    const noteBySpecies: Record<SpeciesId, number> = {
      ipe: 587.33,      // D5
      araucaria: 392.0, // G4
      bromelia: 659.25, // E5
      samambaia: 440.0, // A4
    };

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(noteBySpecies[species], now);
    osc.frequency.exponentialRampToValueAtTime(noteBySpecies[species] * 1.005, now + 0.6);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.chimeInterval !== null) {
      clearInterval(this.chimeInterval);
      this.chimeInterval = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.masterGain = null;
    this.windGain = null;
    this.windFilter = null;
    this.rainGain = null;
    this.rainFilter = null;
    this.droneGain = null;
  }
}

export const natureAudio = new NatureAudioEngine();
