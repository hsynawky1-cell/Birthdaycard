export type AlarmSoundId =
  | 'bell_crystal'
  | 'melody_dawn'
  | 'reciter_wadee_fajr'
  | 'reciter_yasser_duha'
  | 'reciter_yasser_fajr'
  | 'reciter_maher_fajr';

export interface AlarmSoundOption {
  id: AlarmSoundId;
  title: string;
  subtitle: string;
  category: 'bell' | 'quran';
  audioUrl?: string;
}

export const ALARM_SOUND_OPTIONS: AlarmSoundOption[] = [
  {
    id: 'bell_crystal',
    title: 'أجراس الصباح الرنّانة',
    subtitle: 'صوت منبّه عالٍ وواضح للاستيقاظ السريع',
    category: 'bell',
  },
  {
    id: 'melody_dawn',
    title: 'نغمة فجر ديسمبر السعيدة',
    subtitle: 'ألحان مشرقة ومتصاعدة بصوت عالٍ لطيف',
    category: 'bell',
  },
  {
    id: 'reciter_wadee_fajr',
    title: 'سورة الفجر · وديع اليمني',
    subtitle: 'قارئ ميمي المفضل · استيقاظ بالقرآن الكريم',
    category: 'quran',
    audioUrl: 'https://cdn.mp3quran.net/audio/wadee-yamani/r1/089.mp3',
  },
  {
    id: 'reciter_yasser_duha',
    title: 'سورة الضحى · ياسر الدوسري',
    subtitle: 'شبيه صوت والد ميمي · تلاوة صباحية مبهجة',
    category: 'quran',
    audioUrl: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/093.mp3',
  },
  {
    id: 'reciter_yasser_fajr',
    title: 'سورة الفجر · ياسر الدوسري',
    subtitle: 'شبيه صوت والد ميمي · استيقاظ لصلاة الفجر',
    category: 'quran',
    audioUrl: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/089.mp3',
  },
  {
    id: 'reciter_maher_fajr',
    title: 'سورة الفجر · ماهر المعيقلي',
    subtitle: 'تلاوة قوية وخاشعة للاستيقاظ للصلاة',
    category: 'quran',
    audioUrl: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r3/089.mp3',
  },
];

class AlarmAudioManager {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private outputGain: GainNode | null = null;
  private repeatTimer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private isRinging = false;

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      const gain = ctx.createGain();
      gain.gain.value = 0.95;

      compressor.connect(gain);
      gain.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = compressor;
      this.outputGain = gain;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public unlock(): void {
    this.ensureAudioContext();
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    wave: OscillatorType,
    peakGain: number
  ): void {
    const ctx = this.ctx;
    const target = this.compressor;
    if (!ctx || !target) return;

    const t = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peakGain, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0005, t + duration);

    osc.connect(env);
    env.connect(target);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private playCrystalBellBurst(volumeRatio: number): void {
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.outputGain) return;
    this.outputGain.gain.setValueAtTime(Math.max(0.35, Math.min(1.0, volumeRatio)), ctx.currentTime);

    // Classic bright twin-bell chime sequence (high clarity & loud)
    const freqs = [1046.5, 1318.51, 1567.98, 2093.0];
    freqs.forEach((f, i) => {
      const off = i * 0.11;
      this.playTone(f, off, 0.45, 'triangle', 0.45);
      this.playTone(f * 2, off, 0.25, 'sine', 0.2);
    });
    freqs.forEach((f, i) => {
      const off = 0.62 + i * 0.11;
      this.playTone(f, off, 0.55, 'triangle', 0.5);
      this.playTone(f * 2, off, 0.28, 'sine', 0.24);
    });
  }

  private playDawnMelodyBurst(volumeRatio: number): void {
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.outputGain) return;
    this.outputGain.gain.setValueAtTime(Math.max(0.35, Math.min(1.0, volumeRatio)), ctx.currentTime);

    const notes = [587.33, 739.99, 880.0, 1174.66, 880.0, 1174.66, 1318.51, 1479.98];
    notes.forEach((f, i) => {
      const off = i * 0.16;
      this.playTone(f, off, 0.48, 'sine', 0.48);
      this.playTone(f * 1.5, off, 0.26, 'triangle', 0.16);
    });
  }

  public playStudyCompleteBell(): void {
    this.stop();
    this.isRinging = true;
    const ringOnce = () => {
      if (!this.isRinging) return;
      this.playDawnMelodyBurst(0.95);
    };
    ringOnce();
    this.repeatTimer = window.setInterval(ringOnce, 2100);
  }

  public startAlarmSound(soundId: AlarmSoundId, volumePercent = 100): void {
    this.stop();
    this.isRinging = true;
    const vol = Math.max(0.25, Math.min(1.0, volumePercent / 100));
    const option = ALARM_SOUND_OPTIONS.find((s) => s.id === soundId) ?? ALARM_SOUND_OPTIONS[0];

    if (option.category === 'quran' && option.audioUrl && typeof Audio !== 'undefined') {
      const audio = new Audio(option.audioUrl);
      audio.volume = vol;
      audio.loop = true;
      this.htmlAudio = audio;

      void audio.play().catch(() => {
        // Fallback to loud crystal bell if browser blocks un-gestured MP3 or network is offline
        if (this.isRinging) {
          this.playCrystalBellBurst(vol);
          this.repeatTimer = window.setInterval(() => {
            if (this.isRinging) this.playCrystalBellBurst(vol);
          }, 1800);
        }
      });
      return;
    }

    const burst = () => {
      if (!this.isRinging) return;
      if (soundId === 'melody_dawn') {
        this.playDawnMelodyBurst(vol);
      } else {
        this.playCrystalBellBurst(vol);
      }
    };

    burst();
    this.repeatTimer = window.setInterval(burst, soundId === 'melody_dawn' ? 2100 : 1650);
  }

  public stop(): void {
    this.isRinging = false;
    if (this.repeatTimer !== null) {
      window.clearInterval(this.repeatTimer);
      this.repeatTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
  }
}

export const alarmAudio = new AlarmAudioManager();

export function getNotificationSupport(): 'unsupported' | NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestAlarmNotificationPermission(): Promise<
  'unsupported' | NotificationPermission
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function fireExternalNotification(title: string, body: string): void {
  if (typeof window === 'undefined') return;

  if ('vibrate' in navigator) {
    try {
      navigator.vibrate([300, 150, 300, 150, 400]);
    } catch {
      // ignore vibration errors
    }
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      const notif = new Notification(title, {
        body,
        requireInteraction: true,
        tag: 'fajr-december-mimi-alert',
      });
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
    } catch {
      // fallback silently if browser restricts direct Notification constructor
    }
  }
}
