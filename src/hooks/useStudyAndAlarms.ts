import { useCallback, useEffect, useRef, useState } from 'react';
import {
  alarmAudio,
  AlarmSoundId,
  fireExternalNotification,
} from '../utils/alarmAudio';

export type TimerMode = 'pomodoro' | 'custom' | 'open';
export type TimerPhase = 'focus' | 'break';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'ringing';

export type PlantTypeId =
  | 'rose_december'
  | 'pink_tulip'
  | 'sunflower'
  | 'lavender'
  | 'sakura'
  | 'golden_orchid';

export interface ShopPlantItem {
  id: PlantTypeId;
  name: string;
  description: string;
  price: number;
  accentColor: string;
}

export interface ShopRewardItem {
  id: string;
  title: string;
  description: string;
  price: number;
  badgeText: string;
}

export interface GardenPlot {
  plotIndex: number;
  plantId: PlantTypeId | null;
  stage: 0 | 1 | 2 | 3; // 0=empty, 1=seedling, 2=growing, 3=full bloom
  plantedAt?: string;
}

export interface StudySessionRecord {
  id: string;
  subject: string;
  minutes: number;
  pointsEarned: number;
  dateLabel: string;
}

export interface StudyGardenData {
  points: number;
  waterDrops: number;
  totalMinutes: number;
  completedSessions: number;
  seedInventory: Partial<Record<PlantTypeId, number>>;
  unlockedRewards: Record<string, number>; // rewardId -> count
  gardenPlots: GardenPlot[];
  history: StudySessionRecord[];
}

export interface StudyTimerState {
  mode: TimerMode;
  phase: TimerPhase;
  status: TimerStatus;
  focusMinutes: number;
  breakMinutes: number;
  customMinutes: number;
  subject: string;
  targetEndAt: number | null;
  remainingMsAtPause: number;
  openStartedAt: number | null;
  openAccumulatedMs: number;
  lastSummary: {
    title: string;
    pointsEarned: number;
    waterEarned: number;
    minutesStudied: number;
    wasBreak: boolean;
  } | null;
}

export type AlarmRepeatMode = 'daily' | 'once' | 'weekdays';

export interface AlarmItem {
  id: string;
  label: string;
  hour24: number; // 0..23
  minute: number; // 0..59
  enabled: boolean;
  soundId: AlarmSoundId;
  volume: number; // 50..100
  repeat: AlarmRepeatMode;
}

export const SHOP_PLANTS: ShopPlantItem[] = [
  {
    id: 'rose_december',
    name: 'وردة فجر ديسمبر',
    description: 'وردة دافئة بلون الوردي الخمري الخاص بميمي',
    price: 45,
    accentColor: '#EDA9BE',
  },
  {
    id: 'pink_tulip',
    name: 'توليب السعادة الوردي',
    description: 'زهرة أنيقة تتفتّح مع كل جلسة مذاكرة ناجحة',
    price: 40,
    accentColor: '#F59BB8',
  },
  {
    id: 'sunflower',
    name: 'دوار الشمس المشرق',
    description: 'يملأ الحديقة بالبهجة والنشاط الصباحي',
    price: 60,
    accentColor: '#EDD194',
  },
  {
    id: 'lavender',
    name: 'لافندر السكينة والهدوء',
    description: 'يمنح أجواءً مريحة للتركيز العميق والطمأنينة',
    price: 75,
    accentColor: '#C59EE8',
  },
  {
    id: 'sakura',
    name: 'غصن أزهار الكرز',
    description: 'بتلات ناعمة تتراقص في حديقة شطورتي',
    price: 95,
    accentColor: '#F7B9D0',
  },
  {
    id: 'golden_orchid',
    name: 'أوركيد التفوّق الذهبية',
    description: 'أندر زهرة في الحديقة لملكة الاجتهاد والنجاح',
    price: 130,
    accentColor: '#F4CE74',
  },
];

export const SHOP_REWARDS: ShopRewardItem[] = [
  {
    id: 'cocoa_break',
    title: 'كوب كاكاو وشوكولاتة دافئة',
    description: 'استراحة مدلّلة بأحلى مشروب دافئ بعد التعب',
    price: 50,
    badgeText: 'استراحة لذيذة',
  },
  {
    id: 'movie_rest',
    title: 'استراحة حلقة لطيفة أو فيلم',
    description: 'مكافأة مشاهدة مريحة بعد إنجاز واجباتكِ',
    price: 70,
    badgeText: 'وقت ترفيه',
  },
  {
    id: 'smart_medal',
    title: 'وسام شطورتي المجتهدة',
    description: 'شهادة فخر من عبد الرحمن على إصراركِ الرائع',
    price: 85,
    badgeText: 'وسام تميّز',
  },
  {
    id: 'gazelle_crown',
    title: 'تاج الغزالة المتفوّقة',
    description: 'تكريم خاص لأجمل غزالة مجتهدة في الدنيا',
    price: 120,
    badgeText: 'تاج ملكي',
  },
  {
    id: 'pamper_voucher',
    title: 'قسيمة دلع وهدية من عبد الرحمن',
    description: 'تُصرف بطلب لطيف أو مفاجأة جميلة من صديقكِ',
    price: 140,
    badgeText: 'هدية خاصة',
  },
  {
    id: 'star_certificate',
    title: 'وسام نجمة ديسمبر الذهبية',
    description: 'أعلى وسام في برنامج الدراسة والسعادة',
    price: 165,
    badgeText: 'أعلى وسام',
  },
];

export function getStudyRank(totalMinutes: number): { level: number; title: string; nextAt: number } {
  if (totalMinutes < 60) return { level: 1, title: 'برعم الاجتهاد اللطيف', nextAt: 60 };
  if (totalMinutes < 180) return { level: 2, title: 'فراشة التركيز المتألقة', nextAt: 180 };
  if (totalMinutes < 360) return { level: 3, title: 'نجمة المذاكرة الهادئة', nextAt: 360 };
  if (totalMinutes < 720) return { level: 4, title: 'شطورة ديسمبر المتميّزة', nextAt: 720 };
  return { level: 5, title: 'ملكة التفوّق والنجاح', nextAt: 1200 };
}

const GARDEN_KEY = 'fajr_december_study_garden_v1';
const TIMER_KEY = 'fajr_december_study_timer_v1';
const ALARMS_KEY = 'fajr_december_alarms_v1';

const DEFAULT_GARDEN_DATA: StudyGardenData = {
  points: 85,
  waterDrops: 2,
  totalMinutes: 0,
  completedSessions: 0,
  seedInventory: {
    pink_tulip: 1,
  },
  unlockedRewards: {},
  gardenPlots: [
    { plotIndex: 0, plantId: 'rose_december', stage: 2, plantedAt: 'هدية البداية' },
    { plotIndex: 1, plantId: null, stage: 0 },
    { plotIndex: 2, plantId: null, stage: 0 },
    { plotIndex: 3, plantId: null, stage: 0 },
    { plotIndex: 4, plantId: null, stage: 0 },
    { plotIndex: 5, plantId: null, stage: 0 },
  ],
  history: [],
};

const DEFAULT_TIMER_STATE: StudyTimerState = {
  mode: 'pomodoro',
  phase: 'focus',
  status: 'idle',
  focusMinutes: 25,
  breakMinutes: 5,
  customMinutes: 45,
  subject: 'مراجعة ومذاكرة مركّزة',
  targetEndAt: null,
  remainingMsAtPause: 25 * 60 * 1000,
  openStartedAt: null,
  openAccumulatedMs: 0,
  lastSummary: null,
};

const DEFAULT_ALARMS: AlarmItem[] = [
  {
    id: 'alarm-fajr',
    label: 'استيقاظ لصلاة الفجر 🤍',
    hour24: 5,
    minute: 0,
    enabled: false,
    soundId: 'reciter_wadee_fajr',
    volume: 100,
    repeat: 'daily',
  },
  {
    id: 'alarm-morning',
    label: 'صباح الخير يا وردة الدنيا · وقت الدراسة',
    hour24: 7,
    minute: 30,
    enabled: false,
    soundId: 'reciter_yasser_duha',
    volume: 100,
    repeat: 'daily',
  },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

function loadAlarms(): AlarmItem[] {
  try {
    const raw = localStorage.getItem(ALARMS_KEY);
    if (!raw) return DEFAULT_ALARMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ALARMS;
  } catch {
    return DEFAULT_ALARMS;
  }
}

export function useStudyAndAlarms() {
  const [garden, setGarden] = useState<StudyGardenData>(() =>
    loadJson(GARDEN_KEY, DEFAULT_GARDEN_DATA)
  );
  const [timer, setTimer] = useState<StudyTimerState>(() =>
    loadJson(TIMER_KEY, DEFAULT_TIMER_STATE)
  );
  const [alarms, setAlarms] = useState<AlarmItem[]>(() => loadAlarms());
  const [ringingAlarm, setRingingAlarm] = useState<AlarmItem | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const originalTitleRef = useRef<string>(
    typeof document !== 'undefined' ? document.title : 'فجر ديسمبر (مباركة ربنا)'
  );
  const lastTriggeredMinuteRef = useRef<string>('');
  const snoozeTimeoutRef = useRef<number | null>(null);

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(GARDEN_KEY, JSON.stringify(garden));
    } catch {
      // ignore storage failures
    }
  }, [garden]);

  useEffect(() => {
    try {
      localStorage.setItem(TIMER_KEY, JSON.stringify(timer));
    } catch {
      // ignore storage failures
    }
  }, [timer]);

  useEffect(() => {
    try {
      localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
    } catch {
      // ignore storage failures
    }
  }, [alarms]);

  // Real-time clock ticker driven by Date.now() (survives background tab throttling accurately)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(interval);
  }, []);

  // Watch for Study Timer completion
  useEffect(() => {
    if (timer.status !== 'running') return;
    if (timer.mode === 'open') return;
    if (!timer.targetEndAt || nowMs < timer.targetEndAt) return;

    const isBreak = timer.mode === 'pomodoro' && timer.phase === 'break';
    const minutesStudied = isBreak
      ? timer.breakMinutes
      : timer.mode === 'pomodoro'
      ? timer.focusMinutes
      : timer.customMinutes;

    const pointsEarned = isBreak ? 5 : 15 + minutesStudied * 2;
    const waterEarned = isBreak ? 0 : Math.max(1, Math.floor(minutesStudied / 15));

    setGarden((prev) => ({
      ...prev,
      points: prev.points + pointsEarned,
      waterDrops: prev.waterDrops + waterEarned,
      totalMinutes: prev.totalMinutes + (isBreak ? 0 : minutesStudied),
      completedSessions: prev.completedSessions + (isBreak ? 0 : 1),
      history: isBreak
        ? prev.history
        : [
            {
              id: `sess-${Date.now()}`,
              subject: timer.subject || 'جلسة دراسة',
              minutes: minutesStudied,
              pointsEarned,
              dateLabel: new Date().toLocaleTimeString('ar-EG', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
            ...prev.history.slice(0, 14),
          ],
    }));

    setTimer((prev) => ({
      ...prev,
      status: 'ringing',
      targetEndAt: null,
      remainingMsAtPause: 0,
      lastSummary: {
        title: isBreak
          ? 'انتهت الاستراحة اللطيفة!'
          : `أحسنتِ يا شطورتي ميمي! أنهيتِ ${minutesStudied.toLocaleString('ar-EG')} دقيقة دراسة`,
        pointsEarned,
        waterEarned,
        minutesStudied,
        wasBreak: isBreak,
      },
    }));

    alarmAudio.playStudyCompleteBell();
    fireExternalNotification(
      isBreak ? 'انتهى وقت الاستراحة 🌸' : 'انتهى وقت الدراسة يا شطورتي! 🌟',
      isBreak
        ? 'حان وقت العودة لجلسة تركيز جديدة بكل نشاط.'
        : `أتممتِ ${minutesStudied} دقيقة وحصلتِ على +${pointsEarned} نقطة و${waterEarned} قطرة ماء لحديقتكِ!`
    );
  }, [nowMs, timer.breakMinutes, timer.customMinutes, timer.focusMinutes, timer.mode, timer.phase, timer.status, timer.subject, timer.targetEndAt]);

  // Watch for scheduled Wake-Up Alarms
  useEffect(() => {
    if (ringingAlarm) return;
    const d = new Date(nowMs);
    const minuteKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}-${d.getMinutes()}`;
    if (lastTriggeredMinuteRef.current === minuteKey) return;

    const currentHour = d.getHours();
    const currentMin = d.getMinutes();
    const dayOfWeek = d.getDay(); // 0=Sun..6=Sat

    const matched = alarms.find((a) => {
      if (!a.enabled) return false;
      if (a.hour24 !== currentHour || a.minute !== currentMin) return false;
      if (a.repeat === 'weekdays' && (dayOfWeek === 5 || dayOfWeek === 6)) return false;
      return true;
    });

    if (matched) {
      lastTriggeredMinuteRef.current = minuteKey;
      setRingingAlarm(matched);
      alarmAudio.startAlarmSound(matched.soundId, matched.volume);
      fireExternalNotification(
        `منبّه ميمي: ${matched.label}`,
        'اضغطي لإيقاف المنبه أو أخذ غفوة لمدة ٥ دقائق.'
      );
    }
  }, [alarms, nowMs, ringingAlarm]);

  // Update browser tab title while ringing
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (timer.status === 'ringing' || ringingAlarm) {
      document.title = ringingAlarm
        ? `⏰ ${ringingAlarm.label}`
        : '⏰ انتهى وقت الدراسة يا ميمي!';
    } else {
      document.title = originalTitleRef.current;
    }
  }, [ringingAlarm, timer.status]);

  // --- Timer Actions ---
  const getInitialDurationMs = useCallback((t: StudyTimerState) => {
    if (t.mode === 'pomodoro') {
      return (t.phase === 'focus' ? t.focusMinutes : t.breakMinutes) * 60 * 1000;
    }
    if (t.mode === 'custom') {
      return t.customMinutes * 60 * 1000;
    }
    return 0;
  }, []);

  const startTimer = useCallback(() => {
    alarmAudio.unlock();
    const now = Date.now();
    setTimer((prev) => {
      if (prev.mode === 'open') {
        return {
          ...prev,
          status: 'running',
          openStartedAt: now,
          lastSummary: null,
        };
      }
      const durationMs =
        prev.status === 'paused' && prev.remainingMsAtPause > 0
          ? prev.remainingMsAtPause
          : getInitialDurationMs(prev);
      return {
        ...prev,
        status: 'running',
        targetEndAt: now + durationMs,
        remainingMsAtPause: durationMs,
        lastSummary: null,
      };
    });
  }, [getInitialDurationMs]);

  const pauseTimer = useCallback(() => {
    const now = Date.now();
    setTimer((prev) => {
      if (prev.status !== 'running') return prev;
      if (prev.mode === 'open') {
        const extra = prev.openStartedAt ? now - prev.openStartedAt : 0;
        return {
          ...prev,
          status: 'paused',
          openStartedAt: null,
          openAccumulatedMs: prev.openAccumulatedMs + extra,
        };
      }
      const remaining = prev.targetEndAt ? Math.max(0, prev.targetEndAt - now) : 0;
      return {
        ...prev,
        status: 'paused',
        targetEndAt: null,
        remainingMsAtPause: remaining,
      };
    });
  }, []);

  const resetTimer = useCallback(() => {
    alarmAudio.stop();
    setTimer((prev) => {
      const freshMs = getInitialDurationMs(prev);
      return {
        ...prev,
        status: 'idle',
        targetEndAt: null,
        remainingMsAtPause: freshMs,
        openStartedAt: null,
        openAccumulatedMs: 0,
        lastSummary: null,
      };
    });
  }, [getInitialDurationMs]);

  const finishOpenTimer = useCallback(() => {
    const now = Date.now();
    let totalMs = timer.openAccumulatedMs;
    if (timer.status === 'running' && timer.openStartedAt) {
      totalMs += now - timer.openStartedAt;
    }
    const minutesStudied = Math.max(1, Math.round(totalMs / 60000));
    const pointsEarned = 10 + minutesStudied * 2;
    const waterEarned = Math.max(1, Math.floor(minutesStudied / 15));

    setGarden((prev) => ({
      ...prev,
      points: prev.points + pointsEarned,
      waterDrops: prev.waterDrops + waterEarned,
      totalMinutes: prev.totalMinutes + minutesStudied,
      completedSessions: prev.completedSessions + 1,
      history: [
        {
          id: `sess-${Date.now()}`,
          subject: timer.subject || 'مذاكرة مفتوحة',
          minutes: minutesStudied,
          pointsEarned,
          dateLabel: new Date().toLocaleTimeString('ar-EG', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
        ...prev.history.slice(0, 14),
      ],
    }));

    alarmAudio.playStudyCompleteBell();
    setTimer((prev) => ({
      ...prev,
      status: 'ringing',
      openStartedAt: null,
      openAccumulatedMs: 0,
      lastSummary: {
        title: `رائعة يا ميمي! أنهيتِ ${minutesStudied.toLocaleString('ar-EG')} دقيقة من الوقت المفتوح`,
        pointsEarned,
        waterEarned,
        minutesStudied,
        wasBreak: false,
      },
    }));
  }, [timer.openAccumulatedMs, timer.openStartedAt, timer.status, timer.subject]);

  const dismissStudyRing = useCallback(() => {
    alarmAudio.stop();
    setTimer((prev) => {
      const nextPhase: TimerPhase =
        prev.mode === 'pomodoro' ? (prev.phase === 'focus' ? 'break' : 'focus') : 'focus';
      const nextDurationMs =
        prev.mode === 'pomodoro'
          ? (nextPhase === 'focus' ? prev.focusMinutes : prev.breakMinutes) * 60 * 1000
          : prev.mode === 'custom'
          ? prev.customMinutes * 60 * 1000
          : 0;
      return {
        ...prev,
        status: 'idle',
        phase: nextPhase,
        targetEndAt: null,
        remainingMsAtPause: nextDurationMs,
      };
    });
  }, []);

  const updateTimerSettings = useCallback(
    (patch: Partial<Pick<StudyTimerState, 'mode' | 'phase' | 'focusMinutes' | 'breakMinutes' | 'customMinutes' | 'subject'>>) => {
      setTimer((prev) => {
        const next: StudyTimerState = { ...prev, ...patch };
        if (prev.status === 'idle') {
          next.remainingMsAtPause = getInitialDurationMs(next);
          next.openAccumulatedMs = 0;
        }
        return next;
      });
    },
    [getInitialDurationMs]
  );

  // --- Garden & Shop Actions ---
  const buyPlantSeed = useCallback((plantId: PlantTypeId) => {
    const item = SHOP_PLANTS.find((p) => p.id === plantId);
    if (!item) return false;
    let purchased = false;
    setGarden((prev) => {
      if (prev.points < item.price) return prev;
      purchased = true;
      return {
        ...prev,
        points: prev.points - item.price,
        seedInventory: {
          ...prev.seedInventory,
          [plantId]: (prev.seedInventory[plantId] || 0) + 1,
        },
      };
    });
    return purchased;
  }, []);

  const plantSeedInPlot = useCallback((plotIndex: number, plantId: PlantTypeId) => {
    setGarden((prev) => {
      const count = prev.seedInventory[plantId] || 0;
      if (count <= 0) return prev;
      const targetPlot = prev.gardenPlots[plotIndex];
      if (!targetPlot || targetPlot.plantId !== null) return prev;

      const updatedPlots = prev.gardenPlots.map((p) =>
        p.plotIndex === plotIndex
          ? {
              ...p,
              plantId,
              stage: 1 as const,
              plantedAt: new Date().toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' }),
            }
          : p
      );

      return {
        ...prev,
        seedInventory: {
          ...prev.seedInventory,
          [plantId]: count - 1,
        },
        gardenPlots: updatedPlots,
      };
    });
  }, []);

  const waterPlot = useCallback((plotIndex: number) => {
    setGarden((prev) => {
      if (prev.waterDrops <= 0) return prev;
      const plot = prev.gardenPlots[plotIndex];
      if (!plot || !plot.plantId || plot.stage >= 3) return prev;

      const nextStage = (plot.stage + 1) as 1 | 2 | 3;
      const bloomBonus = nextStage === 3 ? 25 : 0;

      return {
        ...prev,
        waterDrops: prev.waterDrops - 1,
        points: prev.points + bloomBonus,
        gardenPlots: prev.gardenPlots.map((p) =>
          p.plotIndex === plotIndex ? { ...p, stage: nextStage } : p
        ),
      };
    });
  }, []);

  const clearPlot = useCallback((plotIndex: number) => {
    setGarden((prev) => ({
      ...prev,
      gardenPlots: prev.gardenPlots.map((p) =>
        p.plotIndex === plotIndex ? { plotIndex, plantId: null, stage: 0 } : p
      ),
    }));
  }, []);

  const buyRewardItem = useCallback((rewardId: string) => {
    const reward = SHOP_REWARDS.find((r) => r.id === rewardId);
    if (!reward) return;
    setGarden((prev) => {
      if (prev.points < reward.price) return prev;
      return {
        ...prev,
        points: prev.points - reward.price,
        unlockedRewards: {
          ...prev.unlockedRewards,
          [rewardId]: (prev.unlockedRewards[rewardId] || 0) + 1,
        },
      };
    });
  }, []);

  // --- Alarm Actions ---
  const addAlarm = useCallback(
    (input: Omit<AlarmItem, 'id' | 'enabled'>) => {
      const created: AlarmItem = {
        ...input,
        id: `alarm-${Date.now()}`,
        enabled: true,
      };
      setAlarms((prev) => [created, ...prev]);
    },
    []
  );

  const toggleAlarm = useCallback((id: string) => {
    alarmAudio.unlock();
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  }, []);

  const deleteAlarm = useCallback((id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const triggerTestAlarm = useCallback((alarm: AlarmItem) => {
    setRingingAlarm(alarm);
    alarmAudio.startAlarmSound(alarm.soundId, alarm.volume);
    fireExternalNotification(
      `تجربة منبّه ميمي: ${alarm.label}`,
      'هذا هو صوت المنبه الذي سيوقظكِ بكل حيوية.'
    );
  }, []);

  const dismissWakeAlarm = useCallback(() => {
    alarmAudio.stop();
    setRingingAlarm((current) => {
      if (current && current.repeat === 'once') {
        setAlarms((prev) =>
          prev.map((a) => (a.id === current.id ? { ...a, enabled: false } : a))
        );
      }
      return null;
    });
  }, []);

  const snoozeWakeAlarm = useCallback(() => {
    alarmAudio.stop();
    const snoozed = ringingAlarm;
    setRingingAlarm(null);
    if (!snoozed) return;

    if (snoozeTimeoutRef.current !== null) {
      window.clearTimeout(snoozeTimeoutRef.current);
    }
    snoozeTimeoutRef.current = window.setTimeout(() => {
      setRingingAlarm(snoozed);
      alarmAudio.startAlarmSound(snoozed.soundId, snoozed.volume);
      fireExternalNotification(
        `غفوة منبّه ميمي: ${snoozed.label}`,
        'انتهت الـ ٥ دقائق، حان وقت الاستيقاظ يا شطورتي!'
      );
    }, 5 * 60 * 1000);
  }, [ringingAlarm]);

  useEffect(() => {
    return () => {
      if (snoozeTimeoutRef.current !== null) {
        window.clearTimeout(snoozeTimeoutRef.current);
      }
    };
  }, []);

  return {
    nowMs,
    garden,
    timer,
    alarms,
    ringingAlarm,
    startTimer,
    pauseTimer,
    resetTimer,
    finishOpenTimer,
    dismissStudyRing,
    updateTimerSettings,
    buyPlantSeed,
    plantSeedInPlot,
    waterPlot,
    clearPlot,
    buyRewardItem,
    addAlarm,
    toggleAlarm,
    deleteAlarm,
    triggerTestAlarm,
    dismissWakeAlarm,
    snoozeWakeAlarm,
  };
}
