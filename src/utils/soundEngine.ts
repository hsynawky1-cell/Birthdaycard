type Listener = (muted: boolean) => void;

const NOTE_FREQ: Record<string, number> = {
  Eb3: 155.56,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  C6: 1046.5,
  E6: 1318.51,
  F6: 1396.91,
};

interface MelodyEvent {
  note: keyof typeof NOTE_FREQ;
  beats: number;
  chord?: Array<keyof typeof NOTE_FREQ>;
}

// Gentle instrumental felt-piano / music-box arrangement of "Rewrite the Stars"
// Starting from the pre-chorus: "You think it's easy..." -> "What if we rewrite the stars"
const REWRITE_THE_STARS_MELODY: MelodyEvent[] = [
  // "You think it's easy" (Gm7)
  { note: 'D5', beats: 0.5, chord: ['G3', 'Bb3', 'D4'] },
  { note: 'D5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'F5', beats: 0.75 },
  { note: 'Eb5', beats: 1.75 },

  // "You think I don't wanna run to you" (EbMaj7)
  { note: 'D5', beats: 0.5, chord: ['Eb3', 'G3', 'Bb3', 'D4'] },
  { note: 'D5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 0.5 },
  { note: 'Bb4', beats: 0.5 },
  { note: 'C5', beats: 0.75 },
  { note: 'Bb4', beats: 1.75 },

  // "But there are mountains" (Bb)
  { note: 'D5', beats: 0.5, chord: ['Bb3', 'D4', 'F4'] },
  { note: 'D5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'F5', beats: 0.75 },
  { note: 'Eb5', beats: 1.75 },

  // "And there are doors that we can't walk through" (F)
  { note: 'D5', beats: 0.5, chord: ['F3', 'A3', 'C4'] },
  { note: 'D5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 0.5 },
  { note: 'Bb4', beats: 0.5 },
  { note: 'C5', beats: 0.75 },
  { note: 'A4', beats: 1.75 },

  // "I know you're wondering why" (Gm7)
  { note: 'G4', beats: 0.5, chord: ['G3', 'Bb3', 'D4'] },
  { note: 'Bb4', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 0.5 },
  { note: 'Bb4', beats: 1.5 },

  // "Because we're able to be" (EbMaj7)
  { note: 'G4', beats: 0.5, chord: ['Eb3', 'G3', 'Bb3', 'D4'] },
  { note: 'Bb4', beats: 0.5 },
  { note: 'Eb5', beats: 0.5 },
  { note: 'Eb5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 1.5 },

  // "Just you and me inside these walls" (Bb)
  { note: 'Bb4', beats: 0.5, chord: ['Bb3', 'D4', 'F4'] },
  { note: 'D5', beats: 0.5 },
  { note: 'F5', beats: 0.75 },
  { note: 'F5', beats: 0.75 },
  { note: 'Eb5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 1.5 },

  // "But when we go outside you're gonna wake up and see..." (F)
  { note: 'Bb4', beats: 0.45, chord: ['F3', 'A3', 'C4'] },
  { note: 'C5', beats: 0.45 },
  { note: 'D5', beats: 0.5 },
  { note: 'Eb5', beats: 0.5 },
  { note: 'F5', beats: 0.75 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 0.75 },
  { note: 'Bb4', beats: 0.5 },
  { note: 'C5', beats: 1.75 },

  // Chorus: "What if we rewrite the stars?" (EbMaj7)
  { note: 'F5', beats: 0.5, chord: ['Eb3', 'G3', 'Bb3', 'D4'] },
  { note: 'F5', beats: 0.5 },
  { note: 'F5', beats: 0.5 },
  { note: 'G5', beats: 0.75 },
  { note: 'F5', beats: 0.5 },
  { note: 'D5', beats: 1.75 },

  // "Say you were made to be mine" (Bb)
  { note: 'F5', beats: 0.5, chord: ['Bb3', 'D4', 'F4'] },
  { note: 'F5', beats: 0.5 },
  { note: 'F5', beats: 0.5 },
  { note: 'G5', beats: 0.75 },
  { note: 'F5', beats: 0.5 },
  { note: 'Bb5', beats: 1.75 },

  // "Nothing could keep us apart" (F)
  { note: 'A5', beats: 0.5, chord: ['F3', 'A3', 'C4'] },
  { note: 'G5', beats: 0.5 },
  { note: 'F5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 0.5 },
  { note: 'D5', beats: 1.75 },

  // "You'd be the one I was meant to find" (Gm)
  { note: 'Bb4', beats: 0.5, chord: ['G3', 'Bb3', 'D4'] },
  { note: 'C5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'F5', beats: 0.5 },
  { note: 'Eb5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 0.5 },
  { note: 'Bb4', beats: 1.75 },

  // "It's up to you, and it's up to me" (Eb -> Bb)
  { note: 'D5', beats: 0.5, chord: ['Eb3', 'G3', 'Bb3'] },
  { note: 'Eb5', beats: 0.5 },
  { note: 'F5', beats: 1.0 },
  { note: 'D5', beats: 0.5, chord: ['Bb3', 'D4', 'F4'] },
  { note: 'Eb5', beats: 0.5 },
  { note: 'F5', beats: 1.0 },

  // "No one can say what we get to be" (F)
  { note: 'G5', beats: 0.5, chord: ['F3', 'A3', 'C4'] },
  { note: 'F5', beats: 0.5 },
  { note: 'Eb5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'Eb5', beats: 0.5 },
  { note: 'D5', beats: 1.5 },

  // "So why don't we rewrite the stars?" (Gm -> Eb)
  { note: 'C5', beats: 0.5, chord: ['G3', 'Bb3', 'D4'] },
  { note: 'Bb4', beats: 0.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'F5', beats: 0.5 },
  { note: 'G5', beats: 0.75, chord: ['Eb3', 'G3', 'Bb3'] },
  { note: 'F5', beats: 0.5 },
  { note: 'D5', beats: 1.75 },

  // "Maybe the world could be ours... tonight" (Bb -> F -> Gm)
  { note: 'F5', beats: 0.5, chord: ['Bb3', 'D4', 'F4'] },
  { note: 'F5', beats: 0.5 },
  { note: 'G5', beats: 0.75 },
  { note: 'F5', beats: 0.75 },
  { note: 'Eb5', beats: 0.75, chord: ['F3', 'A3', 'C4'] },
  { note: 'D5', beats: 1.0 },
  { note: 'C5', beats: 0.75 },
  { note: 'Bb4', beats: 2.5, chord: ['G3', 'Bb3', 'D4'] },
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private isMuted = false;
  private isMusicPlaying = false;
  private musicStoppedByCompletion = false;
  private loopTimer: number | null = null;
  private fadeTimer: number | null = null;
  private noteIndex = 0;
  private listeners = new Set<Listener>();
  private autoStartAttached = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.isMuted ? 0 : 0.78;

      // Dedicated gain bus for background song so it can fade out independently of SFX
      const musicBus = ctx.createGain();
      musicBus.gain.value = 1.0;

      // Warm lowpass master filter for soft felt-piano / music-box warmth
      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.value = 2600;
      masterFilter.Q.value = 0.5;

      // Gentle ambient echo delay
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.32;
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.value = 0.25;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.22;

      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(masterFilter);

      musicBus.connect(masterFilter);
      masterFilter.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.musicGain = musicBus;
      this.delayNode = delay;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public initAutoStartOnSiteOpen(): void {
    if (typeof window === 'undefined' || this.autoStartAttached) return;
    this.autoStartAttached = true;

    // Attempt immediate start (succeeds if browser allows autoplay)
    if (!this.musicStoppedByCompletion && !this.isMuted) {
      this.unlockAndStartBirthdayMusic();
    }

    // Also bind to the very first user gesture anywhere on the page
    const handleFirstGesture = () => {
      if (!this.musicStoppedByCompletion && !this.isMuted) {
        this.unlockAndStartBirthdayMusic();
      }
      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', handleFirstGesture);
        window.removeEventListener('keydown', handleFirstGesture);
      }
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.isMuted);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.78, ctx.currentTime, 0.06);
    }
    if (!this.isMuted && !this.isMusicPlaying && !this.musicStoppedByCompletion) {
      this.unlockAndStartBirthdayMusic();
    }
    this.listeners.forEach((fn) => fn(this.isMuted));
    return this.isMuted;
  }

  public unlockAndStartBirthdayMusic(): void {
    if (this.musicStoppedByCompletion) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    if (this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
      this.musicGain.gain.setValueAtTime(1.0, ctx.currentTime);
    }

    if (!this.isMusicPlaying) {
      this.isMusicPlaying = true;
      this.noteIndex = 0;
      this.scheduleNextMelodyNote();
    }
  }

  public restartMusic(): void {
    this.musicStoppedByCompletion = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.isMusicPlaying = false;
    this.noteIndex = 0;

    if (!this.isMuted) {
      this.unlockAndStartBirthdayMusic();
    }
  }

  public fadeOutAndStopMusic(): void {
    this.musicStoppedByCompletion = true;

    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.isMusicPlaying = false;

    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    const ctx = this.ctx;
    const musicBus = this.musicGain;
    if (ctx && musicBus) {
      const now = ctx.currentTime;
      musicBus.gain.cancelScheduledValues(now);
      musicBus.gain.setValueAtTime(musicBus.gain.value, now);
      musicBus.gain.linearRampToValueAtTime(0.0001, now + 1.35);

      this.fadeTimer = window.setTimeout(() => {
        if (this.musicStoppedByCompletion && this.musicGain && this.ctx) {
          this.musicGain.gain.setValueAtTime(0, this.ctx.currentTime);
        }
        this.fadeTimer = null;
      }, 1450);
    }
  }

  private playWarmCelestaNote(
    freq: number,
    durationSec: number,
    volume = 0.14,
    destination?: AudioNode
  ): void {
    const ctx = this.ctx;
    const target = destination || this.masterGain;
    const delay = this.delayNode;
    if (!ctx || !target) return;

    const now = ctx.currentTime;

    // Fundamental pure sine tone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle soft octave harmonic shimmer
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const env1 = ctx.createGain();
    env1.gain.setValueAtTime(0.0001, now);
    env1.gain.linearRampToValueAtTime(volume, now + 0.03);
    env1.gain.exponentialRampToValueAtTime(0.0005, now + Math.max(0.42, durationSec * 1.35));

    const env2 = ctx.createGain();
    env2.gain.setValueAtTime(0.0001, now);
    env2.gain.linearRampToValueAtTime(volume * 0.16, now + 0.02);
    env2.gain.exponentialRampToValueAtTime(0.0003, now + Math.max(0.24, durationSec * 0.55));

    const noteFilter = ctx.createBiquadFilter();
    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(1850, now);

    osc1.connect(env1);
    osc2.connect(env2);
    env1.connect(noteFilter);
    env2.connect(noteFilter);

    noteFilter.connect(target);
    if (delay && target === this.musicGain) {
      noteFilter.connect(delay);
    }

    const stopAt = now + Math.max(0.55, durationSec * 1.45);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  private playSoftPadChord(notes: Array<keyof typeof NOTE_FREQ>, durationSec: number): void {
    const ctx = this.ctx;
    const musicBus = this.musicGain;
    if (!ctx || !musicBus) return;

    const now = ctx.currentTime;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(640, now);
    padFilter.connect(musicBus);

    notes.forEach((n) => {
      const freq = NOTE_FREQ[n];
      if (!freq) return;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0003, now + durationSec * 1.55);

      osc.connect(gain);
      gain.connect(padFilter);
      osc.start(now);
      osc.stop(now + durationSec * 1.6);
    });
  }

  private scheduleNextMelodyNote(): void {
    if (!this.isMusicPlaying || this.musicStoppedByCompletion) return;

    const event = REWRITE_THE_STARS_MELODY[this.noteIndex];
    const beatMs = 490; // ~122 BPM gentle lyrical ballad cadence
    const durationMs = event.beats * beatMs;

    if (!this.isMuted && this.ctx && this.ctx.state === 'running' && this.musicGain) {
      const freq = NOTE_FREQ[event.note];
      if (freq) {
        this.playWarmCelestaNote(freq, durationMs / 1000, 0.135, this.musicGain);
      }
      if (event.chord) {
        this.playSoftPadChord(event.chord, (durationMs / 1000) * 2.2);
      }
    }

    const isEnd = this.noteIndex === REWRITE_THE_STARS_MELODY.length - 1;
    this.noteIndex = (this.noteIndex + 1) % REWRITE_THE_STARS_MELODY.length;

    const pauseBeforeLoopMs = isEnd ? 950 : 0;
    this.loopTimer = window.setTimeout(() => {
      this.scheduleNextMelodyNote();
    }, durationMs + pauseBeforeLoopMs);
  }

  public playSoftChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted || !this.masterGain) return;

    this.playWarmCelestaNote(NOTE_FREQ.A5, 0.55, 0.08, this.masterGain);
    window.setTimeout(() => {
      if (!this.isMuted && this.masterGain) {
        this.playWarmCelestaNote(NOTE_FREQ.C6, 0.75, 0.085, this.masterGain);
      }
    }, 110);
  }

  public playBlowCandlesSound(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;

    // Gentle airy breath whoosh
    const bufferSize = Math.floor(ctx.sampleRate * 0.65);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(550, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.6);
    filter.Q.value = 1.2;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    noiseGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.62);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.65);

    // Gentle celebratory sparkle arpeggio
    const sparkleNotes: Array<keyof typeof NOTE_FREQ> = ['F5', 'A5', 'C6', 'E6', 'F6'];
    sparkleNotes.forEach((n, idx) => {
      window.setTimeout(() => {
        if (!this.isMuted && this.masterGain) {
          this.playWarmCelestaNote(NOTE_FREQ[n], 0.9, 0.09, this.masterGain);
        }
      }, 170 + idx * 85);
    });
  }

  public playTypewriterTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;

    // Soft warm key tap (gentle wooden / mechanical click, subtle volume)
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const baseFreq = 290 + (Math.random() * 70 - 35);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.025);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.036);
  }

  public destroy(): void {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.isMusicPlaying = false;
  }
}

export const soundEngine = new SoundEngine();
