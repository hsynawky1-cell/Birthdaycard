import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Headphones,
  List,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface QuranSurah {
  n: number;
  name: string;
  en: string;
  t: string;
  a: string[];
}

interface AyahTiming {
  ayah: number;
  start_time: number; // ms
  end_time: number; // ms
}

interface ReciterProfile {
  id: string;
  readId: number;
  name: string;
  note: string;
  isMimiFavorite?: boolean;
  server: string;
}

const RECITERS: ReciterProfile[] = [
  {
    id: 'wadee',
    readId: 219,
    name: 'وديع اليمني',
    note: 'قارئ ميمي المفضل',
    isMimiFavorite: true,
    server: 'https://cdn.mp3quran.net/audio/wadee-yamani/r1/',
  },
  {
    id: 'yasser',
    readId: 92,
    name: 'ياسر الدوسري',
    note: 'شبيه صوت والد ميمي',
    server: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/',
  },
  {
    id: 'maher',
    readId: 133,
    name: 'ماهر المعيقلي',
    note: 'تلاوة مجوّدة خاشعة',
    server: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r3/',
  },
  {
    id: 'mishary',
    readId: 123,
    name: 'مشاري راشد العفاسي',
    note: 'صوت نقيّ ومطمئن',
    server: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/',
  },
  {
    id: 'minshawi',
    readId: 112,
    name: 'محمد صديق المنشاوي',
    note: 'خشوع وأصالة التلاوة',
    server: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/',
  },
];

const QUICK_SURAH_NUMBERS = [1, 2, 18, 36, 55, 56, 67, 112];
const BASMALA_PREFIX = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ';
const QURAN_PREFS_KEY = 'fajr_december_quran_prefs_v1';

// In-memory cache of verse timings keyed by `${readId}:${surahNumber}`
const TIMING_CACHE = new Map<string, AyahTiming[]>();

function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\ufeff]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/^سوره\s+/i, '')
    .trim()
    .toLowerCase();
}

function toArabicDigits(num: number): string {
  return num.toLocaleString('ar-EG', { useGrouping: false });
}

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

function cleanAyahText(raw: string, surahNumber: number, ayahIndex: number): string {
  let cleaned = raw.replace(/^\ufeff/, '');
  if (ayahIndex === 0 && surahNumber !== 1 && surahNumber !== 9) {
    if (cleaned.startsWith(BASMALA_PREFIX)) {
      cleaned = cleaned.slice(BASMALA_PREFIX.length);
    }
  }
  return cleaned.trim();
}

function splitAyahWords(text: string): string[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  const merged: string[] = [];
  for (const tok of tokens) {
    // Attach standalone Quranic waqf/sajdah marks to the preceding word so they don't highlight alone
    if (merged.length > 0 && /^[\u06D6-\u06ED]+$/.test(tok)) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${tok}`;
    } else {
      merged.push(tok);
    }
  }
  return merged;
}

function computeWordWeights(words: string[]): number[] {
  const weights = words.map((word, idx) => {
    const baseLetters = word.replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED]/g, '').length;
    const maddCount = (word.match(/[اويىٰ]/g) || []).length;
    const heavyMaddCount = (word.match(/[آٓ]/g) || []).length;
    const shaddaCount = (word.match(/ّ/g) || []).length;
    const isLastWord = idx === words.length - 1;
    return Math.max(
      1.2,
      baseLetters * 1.0 + maddCount * 0.65 + heavyMaddCount * 1.5 + shaddaCount * 0.45 + (isLastWord ? 0.8 : 0)
    );
  });

  const total = weights.reduce((acc, w) => acc + w, 0) || 1;
  let cumulative = 0;
  return weights.map((w) => {
    cumulative += w / total;
    return cumulative;
  });
}

interface PreparedAyah {
  number: number; // 1-based
  text: string;
  words: string[];
  cumulativeWeights: number[];
}

interface StoredPrefs {
  surahNumber: number;
  reciterId: string;
  viewMode: 'mushaf' | 'verses';
  fontScale: number;
}

function loadPrefs(): StoredPrefs {
  try {
    const raw = localStorage.getItem(QURAN_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
      return {
        surahNumber:
          parsed.surahNumber && parsed.surahNumber >= 1 && parsed.surahNumber <= 114
            ? parsed.surahNumber
            : 1,
        reciterId:
          parsed.reciterId && RECITERS.some((r) => r.id === parsed.reciterId)
            ? parsed.reciterId
            : 'wadee',
        viewMode: parsed.viewMode === 'verses' ? 'verses' : 'mushaf',
        fontScale:
          parsed.fontScale && parsed.fontScale >= 1 && parsed.fontScale <= 3 ? parsed.fontScale : 2,
      };
    }
  } catch {
    // ignore storage failures
  }
  return { surahNumber: 1, reciterId: 'wadee', viewMode: 'mushaf', fontScale: 2 };
}

export function QuranSection() {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const [surahs, setSurahs] = useState<QuranSurah[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number>(initialPrefs.surahNumber);
  const [selectedReciterId, setSelectedReciterId] = useState<string>(initialPrefs.reciterId);
  const [viewMode, setViewMode] = useState<'mushaf' | 'verses'>(initialPrefs.viewMode);
  const [fontScale, setFontScale] = useState<number>(initialPrefs.fontScale);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileIndex, setShowMobileIndex] = useState(false);

  // Synced ayah timing + live active cursor state
  const [ayahTimings, setAyahTimings] = useState<AyahTiming[]>([]);
  const [activeAyahNumber, setActiveAyahNumber] = useState<number | null>(null);
  const [activeWordIndex, setActiveWordIndex] = useState<number>(-1);
  const [isBasmalaActive, setIsBasmalaActive] = useState(false);
  const [autoFollowRecitation, setAutoFollowRecitation] = useState(true);

  // Audio Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const readerTopRef = useRef<HTMLDivElement | null>(null);
  const ayahElsRef = useRef<Map<number, HTMLElement>>(new Map());
  const pendingSeekSecRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [autoPlayNext, setAutoPlayNext] = useState(true);

  const setAyahRef = useCallback((ayahNumber: number, el: HTMLElement | null) => {
    if (el) {
      ayahElsRef.current.set(ayahNumber, el);
    } else {
      ayahElsRef.current.delete(ayahNumber);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        QURAN_PREFS_KEY,
        JSON.stringify({
          surahNumber: selectedSurahNumber,
          reciterId: selectedReciterId,
          viewMode,
          fontScale,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [fontScale, selectedReciterId, selectedSurahNumber, viewMode]);

  // Load full 114-Surah text once
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    fetch('/data/quran.json')
      .then((res) => {
        if (!res.ok) throw new Error('تعذّر تحميل المصحف الشريف');
        return res.json() as Promise<QuranSurah[]>;
      })
      .then((data) => {
        if (!cancelled) {
          setSurahs(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('حدث خطأ أثناء تحميل السور، يرجى إعادة المحاولة.');
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const currentReciter = useMemo(
    () => RECITERS.find((r) => r.id === selectedReciterId) ?? RECITERS[0],
    [selectedReciterId]
  );

  const currentSurah = useMemo(
    () => surahs.find((s) => s.n === selectedSurahNumber) ?? surahs[0] ?? null,
    [selectedSurahNumber, surahs]
  );

  // Precompute cleaned ayahs, split words, and phonetic cumulative weights
  const preparedAyahs = useMemo<PreparedAyah[]>(() => {
    if (!currentSurah) return [];
    return currentSurah.a.map((raw, idx) => {
      const text = cleanAyahText(raw, currentSurah.n, idx);
      const words = splitAyahWords(text);
      return {
        number: idx + 1,
        text,
        words,
        cumulativeWeights: computeWordWeights(words),
      };
    });
  }, [currentSurah]);

  // Fetch exact millisecond ayah timings for the active Surah + Reciter
  useEffect(() => {
    const cacheKey = `${currentReciter.readId}:${selectedSurahNumber}`;
    const cached = TIMING_CACHE.get(cacheKey);
    if (cached) {
      setAyahTimings(cached);
      return;
    }

    let cancelled = false;
    setAyahTimings([]);

    fetch(
      `https://www.mp3quran.net/api/v3/ayat_timing?surah=${selectedSurahNumber}&read=${currentReciter.readId}`
    )
      .then((res) => {
        if (!res.ok) throw new Error('timing unavailable');
        return res.json() as Promise<Array<{ ayah?: number; start_time?: number; end_time?: number }>>;
      })
      .then((rows) => {
        if (cancelled || !Array.isArray(rows)) return;
        const clean: AyahTiming[] = rows
          .filter(
            (r) =>
              typeof r.ayah === 'number' &&
              r.ayah >= 1 &&
              typeof r.start_time === 'number' &&
              typeof r.end_time === 'number'
          )
          .map((r) => ({
            ayah: r.ayah as number,
            start_time: r.start_time as number,
            end_time: r.end_time as number,
          }))
          .sort((a, b) => a.ayah - b.ayah);

        TIMING_CACHE.set(cacheKey, clean);
        setAyahTimings(clean);
      })
      .catch(() => {
        // Fallback timings will be derived proportionally from duration if API is unavailable
        if (!cancelled) {
          setAyahTimings([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentReciter.readId, selectedSurahNumber]);

  // Effective timings: exact mp3quran timings, or proportional character-weight fallback when offline
  const effectiveTimings = useMemo<AyahTiming[]>(() => {
    if (ayahTimings.length > 0) return ayahTimings;
    if (!preparedAyahs.length || !duration || duration <= 0) return [];

    const totalMs = duration * 1000;
    const basmalaOffsetMs =
      selectedSurahNumber !== 1 && selectedSurahNumber !== 9 ? Math.min(3500, totalMs * 0.12) : 0;
    const usableMs = Math.max(1000, totalMs - basmalaOffsetMs);
    const ayahWeights = preparedAyahs.map((a) => Math.max(8, a.text.length));
    const totalWeight = ayahWeights.reduce((sum, w) => sum + w, 0) || 1;

    let cursorMs = basmalaOffsetMs;
    return preparedAyahs.map((a, idx) => {
      const sliceMs = (ayahWeights[idx] / totalWeight) * usableMs;
      const entry: AyahTiming = {
        ayah: a.number,
        start_time: cursorMs,
        end_time: cursorMs + sliceMs,
      };
      cursorMs += sliceMs;
      return entry;
    });
  }, [ayahTimings, duration, preparedAyahs, selectedSurahNumber]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        normalizeArabic(s.name).includes(q) ||
        s.en.toLowerCase().includes(q) ||
        String(s.n) === q ||
        toArabicDigits(s.n) === searchQuery.trim()
    );
  }, [searchQuery, surahs]);

  const audioSrc = useMemo(() => {
    const padded = String(selectedSurahNumber).padStart(3, '0');
    return `${currentReciter.server}${padded}.mp3`;
  }, [currentReciter.server, selectedSurahNumber]);

  // Helper to compute active ayah + word at a given millisecond timestamp
  const resolvePositionAtMs = useCallback(
    (ms: number) => {
      if (!effectiveTimings.length || !preparedAyahs.length) {
        return { ayahNum: null as number | null, wordIdx: -1, basmala: false };
      }

      const first = effectiveTimings[0];
      if (ms < first.start_time) {
        return {
          ayahNum: null as number | null,
          wordIdx: -1,
          basmala: selectedSurahNumber !== 1 && selectedSurahNumber !== 9,
        };
      }

      // Find matching ayah interval
      let found = effectiveTimings[effectiveTimings.length - 1];
      for (let i = 0; i < effectiveTimings.length; i++) {
        const t = effectiveTimings[i];
        if (ms >= t.start_time && ms < t.end_time) {
          found = t;
          break;
        }
        if (ms < t.start_time) {
          found = effectiveTimings[Math.max(0, i - 1)];
          break;
        }
      }

      const ayah = preparedAyahs.find((a) => a.number === found.ayah);
      if (!ayah || !ayah.words.length) {
        return { ayahNum: found.ayah, wordIdx: -1, basmala: false };
      }

      const span = Math.max(150, found.end_time - found.start_time);
      const progress = Math.max(0, Math.min(0.9999, (ms - found.start_time) / span));
      const wordIdx = ayah.cumulativeWeights.findIndex((cw) => progress <= cw);

      return {
        ayahNum: found.ayah,
        wordIdx: wordIdx === -1 ? ayah.words.length - 1 : wordIdx,
        basmala: false,
      };
    },
    [effectiveTimings, preparedAyahs, selectedSurahNumber]
  );

  // 60fps smooth word & ayah highlight tracking while playing
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;

    const tick = () => {
      const audio = audioRef.current;
      if (audio && pendingSeekSecRef.current === null) {
        const ms = (audio.currentTime || 0) * 1000;
        const { ayahNum, wordIdx, basmala } = resolvePositionAtMs(ms);
        setActiveAyahNumber((prev) => (prev === ayahNum ? prev : ayahNum));
        setActiveWordIndex((prev) => (prev === wordIdx ? prev : wordIdx));
        setIsBasmalaActive((prev) => (prev === basmala ? prev : basmala));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, resolvePositionAtMs]);

  // Smoothly scroll the currently recited Ayah into view when auto-follow is active
  useEffect(() => {
    if (!isPlaying || !autoFollowRecitation || activeAyahNumber === null) return;
    const el = ayahElsRef.current.get(activeAyahNumber);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeAyahNumber, autoFollowRecitation, isPlaying]);

  const playAudioUrl = useCallback(async (src: string, startAtSec?: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    soundEngine.fadeOutAndStopMusic();
    setAudioError(null);
    setIsAudioLoading(true);

    if (typeof startAtSec === 'number') {
      pendingSeekSecRef.current = startAtSec;
    }

    const needsLoad = audio.src !== src;
    if (needsLoad) {
      audio.src = src;
      audio.load();
    } else if (typeof startAtSec === 'number' && audio.readyState >= 1) {
      audio.currentTime = startAtSec;
      pendingSeekSecRef.current = null;
      setCurrentTime(startAtSec);
    }

    try {
      await audio.play();
      if (pendingSeekSecRef.current !== null && audio.readyState >= 1) {
        audio.currentTime = pendingSeekSecRef.current;
        setCurrentTime(pendingSeekSecRef.current);
        pendingSeekSecRef.current = null;
      }
      setIsPlaying(true);
      setIsAudioLoading(false);
    } catch {
      setIsPlaying(false);
      setIsAudioLoading(false);
      setAudioError('اضغطي على زر التشغيل للاستماع إلى التلاوة.');
    }
  }, []);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    await playAudioUrl(audioSrc);
  };

  // Start reciting directly from any clicked Ayah (or Basmala at 0)
  const handlePlayFromAyah = async (ayahNumber: number) => {
    if (ayahNumber === 0) {
      setActiveAyahNumber(null);
      setActiveWordIndex(-1);
      setIsBasmalaActive(true);
      await playAudioUrl(audioSrc, 0);
      return;
    }

    const timing = effectiveTimings.find((t) => t.ayah === ayahNumber);
    let targetSec = 0;

    if (timing) {
      targetSec = (timing.start_time + 25) / 1000;
    } else if (duration > 0 && preparedAyahs.length > 0) {
      const idx = Math.max(0, ayahNumber - 1);
      targetSec = (idx / preparedAyahs.length) * duration;
    }

    setActiveAyahNumber(ayahNumber);
    setActiveWordIndex(0);
    setIsBasmalaActive(false);

    await playAudioUrl(audioSrc, targetSec);
  };

  const handleSelectSurah = (surahNumber: number, shouldAutoPlay = isPlaying) => {
    setSelectedSurahNumber(surahNumber);
    setCurrentTime(0);
    setDuration(0);
    setActiveAyahNumber(null);
    setActiveWordIndex(-1);
    setIsBasmalaActive(false);
    pendingSeekSecRef.current = null;
    setAudioError(null);
    setShowMobileIndex(false);

    if (shouldAutoPlay) {
      const padded = String(surahNumber).padStart(3, '0');
      const nextSrc = `${currentReciter.server}${padded}.mp3`;
      window.setTimeout(() => {
        void playAudioUrl(nextSrc, 0);
      }, 30);
    } else if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }

    readerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleSelectReciter = (reciter: ReciterProfile) => {
    setSelectedReciterId(reciter.id);
    setAudioError(null);
    pendingSeekSecRef.current = null;

    if (isPlaying) {
      const padded = String(selectedSurahNumber).padStart(3, '0');
      const nextSrc = `${reciter.server}${padded}.mp3`;
      window.setTimeout(() => {
        void playAudioUrl(nextSrc, 0);
      }, 30);
    } else if (audioRef.current) {
      audioRef.current.pause();
      setCurrentTime(0);
      setDuration(0);
      setActiveAyahNumber(null);
      setActiveWordIndex(-1);
      setIsBasmalaActive(false);
    }
  };

  const handleSeek = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(nextTime)) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
    const { ayahNum, wordIdx, basmala } = resolvePositionAtMs(nextTime * 1000);
    setActiveAyahNumber(ayahNum);
    setActiveWordIndex(wordIdx);
    setIsBasmalaActive(basmala);
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !isAudioMuted;
    audio.muted = nextMuted;
    setIsAudioMuted(nextMuted);
  };

  // Sync audio element listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0);
      setIsAudioLoading(false);
      if (pendingSeekSecRef.current !== null) {
        audio.currentTime = pendingSeekSecRef.current;
        setCurrentTime(pendingSeekSecRef.current);
        pendingSeekSecRef.current = null;
      }
    };
    const onCanPlay = () => {
      setIsAudioLoading(false);
      if (pendingSeekSecRef.current !== null) {
        audio.currentTime = pendingSeekSecRef.current;
        setCurrentTime(pendingSeekSecRef.current);
        pendingSeekSecRef.current = null;
      }
    };
    const onWaiting = () => setIsAudioLoading(true);
    const onPause = () => setIsPlaying(false);
    const onPlay = () => {
      setIsPlaying(true);
      setIsAudioLoading(false);
    };
    const onError = () => {
      setIsPlaying(false);
      setIsAudioLoading(false);
      pendingSeekSecRef.current = null;
      setAudioError('تعذّر تشغيل هذا المقطع حالياً، جربي قارئاً آخر أو أعيدي المحاولة.');
    };
    const onEnded = () => {
      setIsPlaying(false);
      setActiveAyahNumber(null);
      setActiveWordIndex(-1);
      setIsBasmalaActive(false);
      if (autoPlayNext && selectedSurahNumber < 114) {
        handleSelectSurah(selectedSurahNumber + 1, true);
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  });

  // Pause Quran recitation when leaving this section
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  const readerFontClass =
    fontScale === 1
      ? 'text-lg leading-[2.4] sm:text-xl'
      : fontScale === 3
      ? 'text-2xl leading-[2.55] sm:text-[1.85rem]'
      : 'text-xl leading-[2.45] sm:text-2xl';

  return (
    <section
      id="quran"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14"
    >
      {/* Hidden native audio element */}
      <audio ref={audioRef} preload="metadata" src={audioSrc} />

      {/* Section Header */}
      <div className="mb-8 flex flex-col gap-3 sm:mb-10">
        <p className="text-xs font-medium text-[#EDD194] sm:text-sm">
          المصحف الشريف كاملاً · ١١٤ سورة قراءةً واستماعاً وتتبّعاً كلمة بكلمة
        </p>
        <h2 className="font-display text-3xl font-bold text-[#FAF3F5] text-balance sm:text-4xl">
          القرآن الكريم · سكينة قلب <span className="text-[#EDA9BE]">ميمي</span>
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#CBBAC2] sm:text-base">
          اقرئي أي سورة كاملة واضغطي على أي آية ليبدأ القارئ التلاوة من عندها مع تظليل الآية
          والكلمة المتلوّة لحظة بلحظة، بأصوات وديع اليمني قارئ ميمي المفضل وياسر الدوسري شبيه صوت
          والدها.
        </p>
      </div>

      {/* Reciter Selector & Audio Player Card */}
      <div className="mb-8 rounded-2xl border border-[#4E3B47] bg-[#34262F] p-4 shadow-[0_18px_48px_rgba(0,0,0,0.28)] sm:p-6">
        {/* Reciters Row */}
        <div className="mb-5">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#CBBAC2] sm:text-sm">
            <Headphones className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
            <span>اختاري القارئ للاستماع:</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {RECITERS.map((reciter) => {
              const active = reciter.id === selectedReciterId;
              return (
                <button
                  key={reciter.id}
                  type="button"
                  onClick={() => handleSelectReciter(reciter)}
                  className={`flex flex-col items-start justify-between rounded-xl border px-3.5 py-3 text-right transition-colors cursor-pointer ${
                    active
                      ? 'border-[#EDD194]/70 bg-[#473340] shadow-[0_6px_18px_rgba(237,209,148,0.12)]'
                      : 'border-[#4A3743] bg-[#2B2027]/85 hover:border-[#EDA9BE]/40 hover:bg-[#3A2B34]'
                  }`}
                >
                  <span
                    className={`font-display text-sm font-bold ${
                      active ? 'text-[#FAF3F5]' : 'text-[#E8DADF]'
                    }`}
                  >
                    {reciter.name}
                  </span>
                  <span
                    className={`mt-1 text-xs ${
                      reciter.isMimiFavorite
                        ? 'font-semibold text-[#EDD194]'
                        : reciter.id === 'yasser'
                        ? 'font-medium text-[#EDA9BE]'
                        : 'text-[#CBBAC2]'
                    }`}
                  >
                    {reciter.note}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Audio Controls Bar */}
        <div className="flex flex-col gap-4 rounded-xl border border-[#4A3843] bg-[#281D24] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-[#FAF3F5] sm:text-lg">
                {currentSurah ? currentSurah.name : `سورة رقم ${toArabicDigits(selectedSurahNumber)}`}
                {activeAyahNumber !== null && (
                  <span className="mr-2 text-xs font-semibold text-[#EDD194] tabular-nums sm:text-sm">
                    · الآية {toArabicDigits(activeAyahNumber)}
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-xs text-[#CBBAC2]">
                بصوت القارئ <span className="font-semibold text-[#EDD194]">{currentReciter.name}</span>
                {' · '}
                <span className="text-[#EDA9BE]">{currentReciter.note}</span>
              </p>
            </div>

            {/* Playback Buttons */}
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    selectedSurahNumber > 1 && handleSelectSurah(selectedSurahNumber - 1, isPlaying)
                  }
                  disabled={selectedSurahNumber <= 1}
                  aria-label="السورة السابقة"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4E3B47] bg-[#362831] text-[#FAF3F5] transition-colors hover:bg-[#463440] disabled:opacity-35 cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'إيقاف التلاوة مؤقتاً' : 'تشغيل التلاوة'}
                  className="inline-flex h-11 min-w-[128px] items-center justify-center gap-2 rounded-xl bg-[#EDD194] px-5 text-sm font-bold text-[#2B2027] shadow-[0_6px_20px_rgba(237,209,148,0.2)] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>إيقاف مؤقت</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>{isAudioLoading ? 'جاري التحميل...' : 'استماع للسورة'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    selectedSurahNumber < 114 && handleSelectSurah(selectedSurahNumber + 1, isPlaying)
                  }
                  disabled={selectedSurahNumber >= 114}
                  aria-label="السورة التالية"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4E3B47] bg-[#362831] text-[#FAF3F5] transition-colors hover:bg-[#463440] disabled:opacity-35 cursor-pointer"
                >
                  <SkipBack className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isAudioMuted ? 'إلغاء كتم التلاوة' : 'كتم التلاوة'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4E3B47] bg-[#362831] text-[#CBBAC2] transition-colors hover:text-[#FAF3F5] cursor-pointer"
              >
                {isAudioMuted ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Scrubber & Time */}
          <div className="flex flex-col gap-2">
            <div dir="ltr" className="flex items-center gap-3">
              <span className="w-12 text-right text-xs text-[#CBBAC2] tabular-nums">
                {formatAudioTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={duration ? Math.min(currentTime, duration) : 0}
                onChange={(e) => handleSeek(Number(e.target.value))}
                disabled={!duration}
                aria-label="تقديم أو تأخير التلاوة"
                className="h-1.5 flex-1 cursor-pointer accent-[#EDA9BE] disabled:opacity-45"
              />
              <span className="w-12 text-left text-xs text-[#CBBAC2] tabular-nums">
                {formatAudioTime(duration)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#CBBAC2]">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoPlayNext}
                    onChange={(e) => setAutoPlayNext(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#EDA9BE] cursor-pointer"
                  />
                  <span>تشغيل السورة التالية تلقائياً</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoFollowRecitation}
                    onChange={(e) => setAutoFollowRecitation(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#EDD194] cursor-pointer"
                  />
                  <span>تتبع الآية المقروءة تلقائياً</span>
                </label>
              </div>

              {audioError && <span className="text-[#EDA9BE]">{audioError}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Surah Jump Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#CBBAC2] ml-1">سور مألوفة:</span>
        {QUICK_SURAH_NUMBERS.map((num) => {
          const item = surahs.find((s) => s.n === num);
          const isCurrent = selectedSurahNumber === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => handleSelectSurah(num)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isCurrent
                  ? 'bg-[#EDA9BE] text-[#2B2027]'
                  : 'border border-[#4A3843] bg-[#34262F] text-[#E6D6DD] hover:border-[#EDA9BE]/45'
              }`}
            >
              {item ? item.name : `سورة ${toArabicDigits(num)}`}
            </button>
          );
        })}

        {/* Mobile Index Drawer Toggle */}
        <button
          type="button"
          onClick={() => setShowMobileIndex((prev) => !prev)}
          className="mr-auto inline-flex items-center gap-1.5 rounded-lg border border-[#EDD194]/45 bg-[#3A2B34] px-3 py-1.5 text-xs font-bold text-[#EDD194] lg:hidden cursor-pointer"
        >
          <List className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showMobileIndex ? 'إخفاء فهرس السور' : 'فهرس السور (١١٤)'}</span>
        </button>
      </div>

      {/* Main 2-Column Mushaf Workspace: Surah Index + Reading Pane */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Surah Directory (114 Surahs) */}
        <aside className={`lg:col-span-4 ${showMobileIndex ? 'block' : 'hidden lg:block'}`}>
          <div className="rounded-2xl border border-[#4E3B47] bg-[#32252D] p-4 shadow-[0_14px_38px_rgba(0,0,0,0.24)]">
            <div className="relative mb-3">
              <Search
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#CBBAC2]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحثي باسم السورة أو رقمها (مثلاً: الكهف، ١٨)..."
                className="w-full rounded-xl border border-[#4E3B47] bg-[#271C23] py-2.5 pr-9 pl-3 text-sm text-[#FAF3F5] placeholder-[#9E8A94] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>

            <div className="max-h-[420px] space-y-1.5 overflow-y-auto pl-1 lg:max-h-[680px]">
              {isLoading ? (
                <p className="py-8 text-center text-sm text-[#CBBAC2]">
                  جاري تحميل فهرس السور...
                </p>
              ) : filteredSurahs.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#CBBAC2]">
                  لم يتم العثور على سورة مطابقة للبحث.
                </p>
              ) : (
                filteredSurahs.map((surah) => {
                  const active = surah.n === selectedSurahNumber;
                  return (
                    <button
                      key={surah.n}
                      type="button"
                      onClick={() => handleSelectSurah(surah.n)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-right transition-colors cursor-pointer ${
                        active
                          ? 'border border-[#EDD194]/60 bg-[#463340] text-[#FAF3F5]'
                          : 'border border-transparent bg-[#2B2027]/70 text-[#E6D6DD] hover:bg-[#3B2C35]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                            active
                              ? 'bg-[#EDD194] text-[#2B2027]'
                              : 'bg-[#3D2E37] text-[#EDA9BE]'
                          }`}
                        >
                          {toArabicDigits(surah.n)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold">{surah.name}</p>
                          <p className="text-[11px] text-[#CBBAC2] tabular-nums">
                            {surah.t} · {toArabicDigits(surah.a.length)} آية
                          </p>
                        </div>
                      </div>

                      {active && isPlaying && (
                        <Volume2 className="h-4 w-4 shrink-0 text-[#EDD194]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* Mushaf Reading Pane */}
        <div ref={readerTopRef} className="lg:col-span-8">
          <div className="rounded-2xl border border-[#52404B] bg-gradient-to-b from-[#362831] to-[#2B2027] p-5 shadow-[0_22px_55px_rgba(0,0,0,0.34)] sm:p-8">
            {/* Reader Controls Toolbar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#4A3843] pb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#CBBAC2] sm:text-sm">
                  {currentSurah
                    ? `سورة رقم ${toArabicDigits(currentSurah.n)} · ${currentSurah.t} · ${toArabicDigits(
                        currentSurah.a.length
                      )} آية`
                    : 'جاري التحميل...'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Reading Mode Switch */}
                <div className="flex items-center rounded-lg border border-[#4A3843] bg-[#261B22] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('mushaf')}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      viewMode === 'mushaf'
                        ? 'bg-[#EDA9BE] text-[#2B2027] font-bold'
                        : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                    }`}
                  >
                    نص متصل
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('verses')}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      viewMode === 'verses'
                        ? 'bg-[#EDA9BE] text-[#2B2027] font-bold'
                        : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                    }`}
                  >
                    آية بآية
                  </button>
                </div>

                {/* Font Size Controls */}
                <div className="flex items-center gap-1 rounded-lg border border-[#4A3843] bg-[#261B22] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setFontScale((s) => Math.max(1, s - 1))}
                    disabled={fontScale <= 1}
                    aria-label="تصغير الخط"
                    className="rounded-md px-2 py-1 text-[#CBBAC2] hover:text-[#FAF3F5] disabled:opacity-35 cursor-pointer"
                  >
                    أ-
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontScale((s) => Math.min(3, s + 1))}
                    disabled={fontScale >= 3}
                    aria-label="تكبير الخط"
                    className="rounded-md px-2 py-1 text-[#CBBAC2] hover:text-[#FAF3F5] disabled:opacity-35 cursor-pointer"
                  >
                    أ+
                  </button>
                </div>
              </div>
            </div>

            <p className="mb-5 text-center text-xs text-[#CBBAC2]">
              اضغطي على أي آية لبدء الاستماع من عندها مباشرةً مع تحديد الكلمة المتلوّة
            </p>

            {loadError ? (
              <div className="py-12 text-center text-sm text-[#EDA9BE]">{loadError}</div>
            ) : isLoading || !currentSurah ? (
              <div className="py-16 text-center text-sm text-[#CBBAC2]">
                جاري تجهيز آيات السورة الكريمة...
              </div>
            ) : (
              <>
                {/* Ornamental Surah Banner */}
                <div className="mb-6 rounded-xl border border-[#EDD194]/35 bg-[#281C24]/90 px-4 py-5 text-center">
                  <h3 className="font-display text-2xl font-bold text-[#EDD194] sm:text-3xl">
                    {currentSurah.name}
                  </h3>
                  {currentSurah.n !== 1 && currentSurah.n !== 9 && (
                    <button
                      type="button"
                      onClick={() => void handlePlayFromAyah(0)}
                      title="اضغطي لبدء السورة من البسملة"
                      className={`mt-3 inline-block rounded-lg px-3 py-1 font-display text-lg font-medium transition-colors cursor-pointer sm:text-2xl ${
                        isBasmalaActive
                          ? 'bg-[#EDD194] text-[#2B2027] shadow-[0_0_20px_rgba(237,209,148,0.35)]'
                          : 'text-[#FAF3F5] hover:bg-[#3A2B34]'
                      }`}
                    >
                      بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                    </button>
                  )}
                </div>

                {/* Surah Verses with Word-by-Word Highlighting + Click-to-Recite */}
                {viewMode === 'mushaf' ? (
                  <div
                    dir="rtl"
                    className={`rounded-xl bg-[#271C23]/55 px-4 py-6 text-justify font-normal text-[#FAF3F5] sm:px-8 sm:py-8 ${readerFontClass}`}
                  >
                    {preparedAyahs.map((ayah) => {
                      const isAyahActive = activeAyahNumber === ayah.number;
                      return (
                        <span
                          key={ayah.number}
                          ref={(el) => setAyahRef(ayah.number, el)}
                          role="button"
                          tabIndex={0}
                          onClick={() => void handlePlayFromAyah(ayah.number)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              void handlePlayFromAyah(ayah.number);
                            }
                          }}
                          title={`اضغطي لبدء التلاوة من الآية ${toArabicDigits(ayah.number)}`}
                          className={`rounded-lg px-1 transition-colors duration-150 cursor-pointer ${
                            isAyahActive
                              ? 'bg-[#4D3443]/90 text-[#FAF3F5]'
                              : 'hover:bg-[#3C2B35]/70'
                          }`}
                        >
                          {ayah.words.map((word, wIdx) => {
                            const isCurrentWord = isAyahActive && activeWordIndex === wIdx;
                            const isAlreadyReadWord =
                              isAyahActive && activeWordIndex > -1 && wIdx < activeWordIndex;
                            return (
                              <span
                                key={wIdx}
                                className={
                                  isCurrentWord
                                    ? 'mx-0.5 inline-block rounded-md bg-[#EDD194] px-1.5 text-[#2B2027] font-semibold shadow-[0_0_16px_rgba(237,209,148,0.45)]'
                                    : isAlreadyReadWord
                                    ? 'text-[#F5CEDB]'
                                    : undefined
                                }
                              >
                                {word}{' '}
                              </span>
                            );
                          })}
                          <span
                            className={`mx-1 inline-block font-display text-[0.78em] font-semibold tabular-nums ${
                              isAyahActive ? 'text-[#EDA9BE]' : 'text-[#EDD194]'
                            }`}
                          >
                            ﴿{toArabicDigits(ayah.number)}﴾
                          </span>{' '}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div dir="rtl" className="space-y-3">
                    {preparedAyahs.map((ayah) => {
                      const isAyahActive = activeAyahNumber === ayah.number;
                      return (
                        <div
                          key={ayah.number}
                          ref={(el) => setAyahRef(ayah.number, el)}
                          role="button"
                          tabIndex={0}
                          onClick={() => void handlePlayFromAyah(ayah.number)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              void handlePlayFromAyah(ayah.number);
                            }
                          }}
                          title={`اضغطي لبدء التلاوة من الآية ${toArabicDigits(ayah.number)}`}
                          className={`group flex items-start justify-between gap-4 rounded-xl border px-4 py-4 transition-colors cursor-pointer sm:px-6 ${
                            isAyahActive
                              ? 'border-[#EDD194]/70 bg-[#432F3B] shadow-[0_8px_24px_rgba(237,209,148,0.12)]'
                              : 'border-[#473640] bg-[#271C23]/65 hover:border-[#EDA9BE]/45 hover:bg-[#33252E]'
                          }`}
                        >
                          <p className={`flex-1 text-[#FAF3F5] ${readerFontClass}`}>
                            {ayah.words.map((word, wIdx) => {
                              const isCurrentWord = isAyahActive && activeWordIndex === wIdx;
                              const isAlreadyReadWord =
                                isAyahActive && activeWordIndex > -1 && wIdx < activeWordIndex;
                              return (
                                <span
                                  key={wIdx}
                                  className={
                                    isCurrentWord
                                      ? 'mx-0.5 inline-block rounded-md bg-[#EDD194] px-1.5 text-[#2B2027] font-semibold shadow-[0_0_16px_rgba(237,209,148,0.45)]'
                                      : isAlreadyReadWord
                                      ? 'text-[#F5CEDB]'
                                      : undefined
                                  }
                                >
                                  {word}{' '}
                                </span>
                              );
                            })}
                          </p>

                          <div className="mt-1 flex shrink-0 flex-col items-center gap-1.5">
                            <span
                              className={`font-display text-sm font-bold tabular-nums ${
                                isAyahActive ? 'text-[#EDA9BE]' : 'text-[#EDD194]'
                              }`}
                            >
                              ﴿{toArabicDigits(ayah.number)}﴾
                            </span>
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                                isAyahActive && isPlaying
                                  ? 'bg-[#EDD194] text-[#2B2027]'
                                  : 'bg-[#382932] text-[#CBBAC2] group-hover:bg-[#EDA9BE] group-hover:text-[#2B2027]'
                              }`}
                              aria-hidden="true"
                            >
                              {isAyahActive && isPlaying ? (
                                <Volume2 className="h-3.5 w-3.5" />
                              ) : (
                                <Play className="h-3 w-3 fill-current" />
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Prev / Next Surah Footer Navigation */}
                <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#4A3843] pt-5">
                  <button
                    type="button"
                    onClick={() =>
                      selectedSurahNumber > 1 && handleSelectSurah(selectedSurahNumber - 1)
                    }
                    disabled={selectedSurahNumber <= 1}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#4E3B47] bg-[#2E2129] px-4 py-2 text-xs font-semibold text-[#FAF3F5] transition-colors hover:bg-[#3E2E38] disabled:opacity-35 cursor-pointer sm:text-sm"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    <span>السورة السابقة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      selectedSurahNumber < 114 && handleSelectSurah(selectedSurahNumber + 1)
                    }
                    disabled={selectedSurahNumber >= 114}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#EDD194] px-4 py-2 text-xs font-bold text-[#2B2027] transition-colors hover:bg-[#F4DCA6] disabled:opacity-35 cursor-pointer sm:text-sm"
                  >
                    <span>السورة التالية</span>
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
