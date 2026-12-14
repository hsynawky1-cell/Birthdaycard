import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BellRing,
  CheckCircle2,
  Droplets,
  Flame,
  Flower2,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Sprout,
  Star,
  Timer,
  Trash2,
} from 'lucide-react';
import {
  getStudyRank,
  PlantTypeId,
  SHOP_PLANTS,
  SHOP_REWARDS,
  StudyGardenData,
  StudyTimerState,
  TimerMode,
} from '../hooks/useStudyAndAlarms';
import {
  getNotificationSupport,
  requestAlarmNotificationPermission,
} from '../utils/alarmAudio';

interface StudyGardenSectionProps {
  nowMs: number;
  garden: StudyGardenData;
  timer: StudyTimerState;
  onStartTimer: () => void;
  onPauseTimer: () => void;
  onResetTimer: () => void;
  onFinishOpenTimer: () => void;
  onUpdateTimerSettings: (
    patch: Partial<
      Pick<
        StudyTimerState,
        'mode' | 'phase' | 'focusMinutes' | 'breakMinutes' | 'customMinutes' | 'subject'
      >
    >
  ) => void;
  onBuyPlantSeed: (plantId: PlantTypeId) => boolean;
  onPlantSeedInPlot: (plotIndex: number, plantId: PlantTypeId) => void;
  onWaterPlot: (plotIndex: number) => void;
  onClearPlot: (plotIndex: number) => void;
  onBuyRewardItem: (rewardId: string) => void;
}

const SUBJECT_PRESETS = [
  'القرآن والمراجعة',
  'الرياضيات والعلوم',
  'اللغات والقراءة',
  'الواجبات والامتحانات',
];

const QUICK_MINUTE_PRESETS = [15, 25, 45, 60, 90];

function formatClockMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`;
}

function PlantIllustrationSVG({
  plantId,
  stage,
  accentColor,
}: {
  plantId: PlantTypeId | null;
  stage: 0 | 1 | 2 | 3;
  accentColor: string;
}) {
  if (!plantId || stage === 0) {
    return (
      <svg viewBox="0 0 120 110" className="h-24 w-28" aria-hidden="true">
        {/* Cozy soil mound */}
        <ellipse cx="60" cy="88" rx="40" ry="10" fill="#4E343F" />
        <ellipse cx="60" cy="85" rx="34" ry="7" fill="#634351" />
        <circle cx="48" cy="84" r="2" fill="#8A6173" />
        <circle cx="71" cy="86" r="2" fill="#8A6173" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 110" className="h-24 w-28" aria-hidden="true">
      {/* Soil mound */}
      <ellipse cx="60" cy="92" rx="40" ry="9.5" fill="#4E343F" />
      <ellipse cx="60" cy="89" rx="34" ry="6.5" fill="#684654" />

      {/* Stage 1: Cute little sprout */}
      {stage === 1 && (
        <g>
          <path
            d="M60 89 Q60 70 60 62"
            stroke="#82C994"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M60 68 C48 64 44 52 54 52 C59 52 60 60 60 68 Z" fill="#94D9A4" />
          <path d="M60 65 C72 60 76 49 66 49 C61 49 60 57 60 65 Z" fill="#77BE89" />
        </g>
      )}

      {/* Stage 2: Taller leafy stem + closed colorful flower bud */}
      {stage === 2 && (
        <g>
          <path
            d="M60 89 Q58 66 60 44"
            stroke="#75BE88"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M59 73 C44 69 39 55 51 56 C57 56 59 64 59 73 Z" fill="#8CD49D" />
          <path d="M60 64 C75 60 80 46 68 47 C62 47 60 56 60 64 Z" fill="#71B883" />
          <path
            d="M60 28 C51 33 50 45 60 48 C70 45 69 33 60 28 Z"
            fill={accentColor}
          />
          <path d="M55 44 Q60 50 65 44" stroke="#64A876" strokeWidth="3" fill="none" />
        </g>
      )}

      {/* Stage 3: Full radiant bloom tailored to plant type */}
      {stage === 3 && (
        <g>
          <path
            d="M60 89 Q57 64 60 40"
            stroke="#75BE88"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M59 74 C41 69 36 54 50 55 C56 55 59 65 59 74 Z" fill="#8FD8A0" />
          <path d="M60 63 C78 59 83 44 69 45 C63 45 60 54 60 63 Z" fill="#70BA83" />

          {plantId === 'sunflower' ? (
            <g transform="translate(60, 34)">
              {Array.from({ length: 12 }, (_, idx) => (
                <ellipse
                  key={idx}
                  cx="0"
                  cy="-15"
                  rx="4.5"
                  ry="10"
                  transform={`rotate(${idx * 30})`}
                  fill="#F4CB68"
                />
              ))}
              <circle cx="0" cy="0" r="10" fill="#6D4337" />
              <circle cx="-3" cy="-3" r="1.5" fill="#A67461" />
              <circle cx="3" cy="2" r="1.5" fill="#A67461" />
            </g>
          ) : plantId === 'lavender' ? (
            <g>
              <path d="M53 50 L49 26" stroke="#75BE88" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M67 50 L71 26" stroke="#75BE88" strokeWidth="2.5" strokeLinecap="round" />
              {[20, 26, 32, 38].map((y, idx) => (
                <g key={y}>
                  <ellipse cx="60" cy={y} rx="5" ry="3.5" fill={idx % 2 === 0 ? '#CFA9F2' : '#B78BE6'} />
                  <ellipse cx="49" cy={y + 6} rx="3.8" ry="2.8" fill="#C59EE8" />
                  <ellipse cx="71" cy={y + 6} rx="3.8" ry="2.8" fill="#B284E0" />
                </g>
              ))}
            </g>
          ) : (
            <g transform="translate(60, 34)">
              {/* Lush multi-petal bloom */}
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-12"
                  rx="8"
                  ry="12"
                  transform={`rotate(${deg})`}
                  fill={accentColor}
                  opacity="0.92"
                />
              ))}
              {[30, 90, 150, 210, 270, 330].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-9"
                  rx="6"
                  ry="9"
                  transform={`rotate(${deg})`}
                  fill="#FCE4EC"
                  opacity="0.55"
                />
              ))}
              <circle cx="0" cy="0" r="7" fill="#EDD194" />
              <circle cx="0" cy="0" r="3.5" fill="#FFF7DF" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

export function StudyGardenSection({
  nowMs,
  garden,
  timer,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  onFinishOpenTimer,
  onUpdateTimerSettings,
  onBuyPlantSeed,
  onPlantSeedInPlot,
  onWaterPlot,
  onClearPlot,
  onBuyRewardItem,
}: StudyGardenSectionProps) {
  const [activeShopTab, setActiveShopTab] = useState<'seeds' | 'rewards' | 'bag'>('seeds');
  const [plantingPlotIndex, setPlantingPlotIndex] = useState<number | null>(null);
  const [notifPermission, setNotifPermission] = useState<'unsupported' | NotificationPermission>(() =>
    getNotificationSupport()
  );
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!feedbackMsg) return;
    const t = window.setTimeout(() => setFeedbackMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [feedbackMsg]);

  const rank = useMemo(() => getStudyRank(garden.totalMinutes), [garden.totalMinutes]);

  // Compute live display ms & ring progress
  const { displayMs, totalDurationMs, progressRatio } = useMemo(() => {
    if (timer.mode === 'open') {
      const elapsed =
        timer.status === 'running' && timer.openStartedAt
          ? timer.openAccumulatedMs + Math.max(0, nowMs - timer.openStartedAt)
          : timer.openAccumulatedMs;
      const cycle = ((elapsed % 3600000) / 3600000) || 0;
      return { displayMs: elapsed, totalDurationMs: 0, progressRatio: cycle };
    }

    const totalMs =
      timer.mode === 'pomodoro'
        ? (timer.phase === 'focus' ? timer.focusMinutes : timer.breakMinutes) * 60 * 1000
        : timer.customMinutes * 60 * 1000;

    let remaining = totalMs;
    if (timer.status === 'running' && timer.targetEndAt) {
      remaining = Math.max(0, timer.targetEndAt - nowMs);
    } else if (timer.status === 'paused') {
      remaining = timer.remainingMsAtPause;
    } else if (timer.status === 'ringing') {
      remaining = 0;
    }

    const done = totalMs > 0 ? Math.max(0, Math.min(1, 1 - remaining / totalMs)) : 0;
    return { displayMs: remaining, totalDurationMs: totalMs, progressRatio: done };
  }, [
    nowMs,
    timer.breakMinutes,
    timer.customMinutes,
    timer.focusMinutes,
    timer.mode,
    timer.openAccumulatedMs,
    timer.openStartedAt,
    timer.phase,
    timer.remainingMsAtPause,
    timer.status,
    timer.targetEndAt,
  ]);

  const availableSeedsList = useMemo(
    () =>
      SHOP_PLANTS.filter((p) => (garden.seedInventory[p.id] || 0) > 0).map((p) => ({
        ...p,
        count: garden.seedInventory[p.id] || 0,
      })),
    [garden.seedInventory]
  );

  const unlockedRewardsCount = useMemo(
    () => Object.values(garden.unlockedRewards).reduce((s, n) => s + n, 0),
    [garden.unlockedRewards]
  );

  const handleRequestNotifications = async () => {
    const res = await requestAlarmNotificationPermission();
    setNotifPermission(res);
    if (res === 'granted') {
      setFeedbackMsg('تم تفعيل التنبيهات بنجاح! سيصلُكِ إشعار عند انتهاء الوقت حتى خارج البرنامج.');
    } else if (res === 'denied') {
      setFeedbackMsg('يرجى السماح بالإشعارات من إعدادات المتصفح ليصلكِ التنبيه خارج البرنامج.');
    }
  };

  const handleBuySeed = (plant: (typeof SHOP_PLANTS)[number]) => {
    if (garden.points < plant.price) {
      setFeedbackMsg(`تحتاجين ${plant.price} نقطة لشراء ${plant.name} — واصلي الدراسة!`);
      return;
    }
    const ok = onBuyPlantSeed(plant.id);
    if (ok) {
      setFeedbackMsg(`أُضيفت بذرة «${plant.name}» إلى حقيبتكِ! ازرعيها في الحديقة.`);
    }
  };

  const handleBuyReward = (reward: (typeof SHOP_REWARDS)[number]) => {
    if (garden.points < reward.price) {
      setFeedbackMsg(`تحتاجين ${reward.price} نقطة لفتح «${reward.title}»!`);
      return;
    }
    onBuyRewardItem(reward.id);
    setFeedbackMsg(`مبارك يا شطورتي! استمتعي بمكافأة «${reward.title}» ✨`);
  };

  const ringRadius = 96;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  return (
    <section id="study" className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
      {/* Section Header */}
      <div className="mb-8 flex flex-col gap-3 sm:mb-10">
        <p className="text-xs font-medium text-[#EDD194] sm:text-sm">
          نادي اجتهاد شطورتي · دراسة بمتعة ونقاط ومكافآت وحديقة متفتّحة
        </p>
        <h2 className="font-display text-3xl font-bold text-[#FAF3F5] text-balance sm:text-4xl">
          تنظيم الوقت والدراسة · حديقة <span className="text-[#EDA9BE]">سعادة ميمي</span>
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#CBBAC2] sm:text-base">
          حدّدي وقت مذاكرتكِ بنظام بومودورو أو وقت مخصّص أو مؤقت مفتوح، واجمعي النقاط وقطرات الماء
          مع كل جلسة لتزرعي نباتاتكِ الجميلة وتحصدي جوائزكِ اللطيفة.
        </p>
      </div>

      {/* Top Gamified Stats Strip */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-[#4E3B47] bg-[#34262F] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#CBBAC2]">نقاط ميمي</span>
            <Star className="h-4 w-4 fill-[#EDD194] text-[#EDD194]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#EDD194] tabular-nums sm:text-3xl">
            {garden.points.toLocaleString('ar-EG')}
          </p>
        </div>

        <div className="rounded-2xl border border-[#4E3B47] bg-[#34262F] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#CBBAC2]">قطرات الماء</span>
            <Droplets className="h-4 w-4 text-[#8ED3F4]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#FAF3F5] tabular-nums sm:text-3xl">
            {garden.waterDrops.toLocaleString('ar-EG')}
          </p>
        </div>

        <div className="rounded-2xl border border-[#4E3B47] bg-[#34262F] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#CBBAC2]">دقائق الاجتهاد</span>
            <Flame className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#FAF3F5] tabular-nums sm:text-3xl">
            {garden.totalMinutes.toLocaleString('ar-EG')}{' '}
            <span className="text-xs font-normal text-[#CBBAC2]">دقيقة</span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#4E3B47] bg-[#34262F] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#CBBAC2]">المستوى {rank.level.toLocaleString('ar-EG')}</span>
            <Award className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
          </div>
          <p className="mt-2 truncate font-display text-sm font-bold text-[#F5CEDB] sm:text-base">
            {rank.title}
          </p>
        </div>
      </div>

      {feedbackMsg && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-[#EDD194]/45 bg-[#3D2C36] px-4 py-3 text-center text-sm font-medium text-[#FAF3F5]"
        >
          {feedbackMsg}
        </div>
      )}

      {/* Main Workspace Grid: Left = Study Timer Studio, Right = Garden + Shop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Study Timer Card (5 cols on lg) */}
        <div className="rounded-2xl border border-[#52404B] bg-gradient-to-b from-[#362831] to-[#2B2027] p-5 shadow-[0_20px_55px_rgba(0,0,0,0.34)] sm:p-7 lg:col-span-5">
          {/* Timer Mode Switcher */}
          <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-xl border border-[#4A3843] bg-[#251A21] p-1">
            {(
              [
                { id: 'pomodoro', label: 'بومودورو' },
                { id: 'custom', label: 'وقت مخصّص' },
                { id: 'open', label: 'مؤقت مفتوح' },
              ] as Array<{ id: TimerMode; label: string }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={timer.status === 'running'}
                onClick={() => onUpdateTimerSettings({ mode: m.id, phase: 'focus' })}
                className={`min-h-[40px] rounded-lg px-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 sm:text-sm ${
                  timer.mode === m.id
                    ? 'bg-[#EDD194] text-[#2B2027]'
                    : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Pomodoro Focus/Break Switch when in Pomodoro */}
          {timer.mode === 'pomodoro' && (
            <div className="mb-4 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={timer.status === 'running'}
                onClick={() => onUpdateTimerSettings({ phase: 'focus' })}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  timer.phase === 'focus'
                    ? 'bg-[#EDA9BE] text-[#2B2027]'
                    : 'border border-[#4A3843] text-[#CBBAC2] hover:text-[#FAF3F5]'
                }`}
              >
                جلسة تركيز ({timer.focusMinutes.toLocaleString('ar-EG')} د)
              </button>
              <button
                type="button"
                disabled={timer.status === 'running'}
                onClick={() => onUpdateTimerSettings({ phase: 'break' })}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  timer.phase === 'break'
                    ? 'bg-[#8ED3F4] text-[#2B2027]'
                    : 'border border-[#4A3843] text-[#CBBAC2] hover:text-[#FAF3F5]'
                }`}
              >
                استراحة ({timer.breakMinutes.toLocaleString('ar-EG')} د)
              </button>
            </div>
          )}

          {/* Circular Progress Clock */}
          <div className="relative mx-auto my-4 flex h-56 w-56 items-center justify-center">
            <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="110"
                cy="110"
                r={ringRadius}
                fill="none"
                stroke="#43323C"
                strokeWidth="10"
              />
              <circle
                cx="110"
                cy="110"
                r={ringRadius}
                fill="none"
                stroke={
                  timer.mode === 'pomodoro' && timer.phase === 'break' ? '#8ED3F4' : '#EDA9BE'
                }
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={
                  timer.mode === 'open' && timer.status === 'idle' ? ringCircumference : strokeDashoffset
                }
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium text-[#CBBAC2]">
                {timer.mode === 'open'
                  ? 'الوقت المنقضي'
                  : timer.mode === 'pomodoro' && timer.phase === 'break'
                  ? 'استراحة لطيفة'
                  : 'وقت التركيز'}
              </span>
              <span
                dir="ltr"
                className="mt-1 font-display text-4xl font-bold tracking-tight text-[#FAF3F5] tabular-nums sm:text-5xl"
              >
                {formatClockMs(displayMs)}
              </span>
              {totalDurationMs > 0 && (
                <span className="mt-1.5 text-[11px] text-[#EDD194] tabular-nums">
                  المكافأة: +
                  {(
                    (timer.mode === 'pomodoro' && timer.phase === 'break'
                      ? 5
                      : 15 +
                        (timer.mode === 'pomodoro' ? timer.focusMinutes : timer.customMinutes) * 2)
                  ).toLocaleString('ar-EG')}{' '}
                  نقطة
                </span>
              )}
            </div>
          </div>

          {/* Primary Timer Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {timer.status !== 'running' ? (
              <button
                type="button"
                onClick={onStartTimer}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#EDD194] px-5 py-3 text-sm font-bold text-[#2B2027] shadow-[0_8px_24px_rgba(237,209,148,0.22)] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{timer.status === 'paused' ? 'متابعة الدراسة' : 'ابدئي الآن'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPauseTimer}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#EDA9BE] px-5 py-3 text-sm font-bold text-[#2B2027] transition-colors hover:bg-[#F4BDD0] cursor-pointer"
              >
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>إيقاف مؤقت</span>
              </button>
            )}

            {timer.mode === 'open' &&
              (timer.status === 'running' || timer.status === 'paused') && (
                <button
                  type="button"
                  onClick={onFinishOpenTimer}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#EDD194]/60 bg-[#46333F] px-4 py-3 text-xs font-bold text-[#EDD194] hover:bg-[#563E4D] cursor-pointer sm:text-sm"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>إنهاء وحصد النقاط</span>
                </button>
              )}

            <button
              type="button"
              onClick={onResetTimer}
              aria-label="إعادة ضبط المؤقت"
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#4E3B47] bg-[#362831] text-[#CBBAC2] transition-colors hover:text-[#FAF3F5] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Custom Time Controls (only for Pomodoro & Custom) */}
          {timer.mode !== 'open' && (
            <div className="mt-6 space-y-3 border-t border-[#4A3843] pt-5">
              <div className="flex items-center justify-between text-xs text-[#CBBAC2]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Timer className="h-3.5 w-3.5 text-[#EDA9BE]" aria-hidden="true" />
                  تحديد مدة الدراسة (بالدقائق):
                </span>
                <span className="tabular-nums text-[#EDD194]">
                  {timer.mode === 'pomodoro'
                    ? `${timer.focusMinutes} د تركيز / ${timer.breakMinutes} د راحة`
                    : `${timer.customMinutes} دقيقة`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_MINUTE_PRESETS.map((mins) => {
                  const currentTarget =
                    timer.mode === 'pomodoro' ? timer.focusMinutes : timer.customMinutes;
                  return (
                    <button
                      key={mins}
                      type="button"
                      disabled={timer.status === 'running'}
                      onClick={() =>
                        timer.mode === 'pomodoro'
                          ? onUpdateTimerSettings({ focusMinutes: mins })
                          : onUpdateTimerSettings({ customMinutes: mins })
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer disabled:opacity-50 ${
                        currentTarget === mins
                          ? 'bg-[#EDA9BE] text-[#2B2027]'
                          : 'border border-[#4A3843] bg-[#281D24] text-[#E6D6DD] hover:border-[#EDA9BE]/45'
                      }`}
                    >
                      {mins.toLocaleString('ar-EG')} د
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="flex flex-col gap-1 text-xs text-[#CBBAC2]">
                  <span>
                    {timer.mode === 'pomodoro' ? 'دقائق التركيز (مخصّص)' : 'عدد الدقائق (١–٢٤٠)'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={240}
                    disabled={timer.status === 'running'}
                    value={timer.mode === 'pomodoro' ? timer.focusMinutes : timer.customMinutes}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(240, Number(e.target.value) || 1));
                      if (timer.mode === 'pomodoro') {
                        onUpdateTimerSettings({ focusMinutes: val });
                      } else {
                        onUpdateTimerSettings({ customMinutes: val });
                      }
                    }}
                    className="rounded-xl border border-[#4E3B47] bg-[#261B22] px-3 py-2 text-sm text-[#FAF3F5] tabular-nums focus:border-[#EDA9BE] focus:outline-none disabled:opacity-50"
                  />
                </label>

                {timer.mode === 'pomodoro' ? (
                  <label className="flex flex-col gap-1 text-xs text-[#CBBAC2]">
                    <span>دقائق الاستراحة</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      disabled={timer.status === 'running'}
                      value={timer.breakMinutes}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(60, Number(e.target.value) || 1));
                        onUpdateTimerSettings({ breakMinutes: val });
                      }}
                      className="rounded-xl border border-[#4E3B47] bg-[#261B22] px-3 py-2 text-sm text-[#FAF3F5] tabular-nums focus:border-[#EDA9BE] focus:outline-none disabled:opacity-50"
                    />
                  </label>
                ) : (
                  <div className="flex flex-col justify-end text-xs text-[#CBBAC2] pb-2">
                    اضغطي ابدئي ليبدأ العد التنازلي ويخبركِ عند الانتهاء.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Subject Tag Input */}
          <div className="mt-5 border-t border-[#4A3843] pt-4">
            <label className="block text-xs font-medium text-[#CBBAC2]">
              ماذا تدرسين الآن يا شطورتي؟
            </label>
            <input
              type="text"
              value={timer.subject}
              onChange={(e) => onUpdateTimerSettings({ subject: e.target.value })}
              placeholder="اكتبي المادة أو المهمة..."
              className="mt-2 w-full rounded-xl border border-[#4E3B47] bg-[#261B22] px-3.5 py-2 text-sm text-[#FAF3F5] placeholder-[#9E8A94] focus:border-[#EDA9BE] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SUBJECT_PRESETS.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => onUpdateTimerSettings({ subject: sub })}
                  className={`rounded-lg px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                    timer.subject === sub
                      ? 'bg-[#4D3744] text-[#EDD194] font-semibold'
                      : 'bg-[#281D24] text-[#CBBAC2] hover:text-[#FAF3F5]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          {/* Outside-App Browser Notifications Card */}
          <div className="mt-5 rounded-xl border border-[#4E3B47] bg-[#271C23] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#FAF3F5]">
                  {notifPermission === 'granted' ? (
                    <BellRing className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                  ) : (
                    <Bell className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
                  )}
                  <span>التنبيه خارج البرنامج</span>
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#CBBAC2]">
                  {notifPermission === 'granted'
                    ? 'مفعّل — سيصلكِ إشعار ورنين منبّه فور انتهاء الوقت حتى لو خرجتِ لصفحة أخرى.'
                    : notifPermission === 'denied'
                    ? 'الإشعارات محظورة من المتصفح، لكن الرنين سيعمل وتظهر رسالة تنبيه هنا.'
                    : 'فعّلي الإشعارات ليخبركِ المنبّه بانتهاء الوقت حتى أثناء تصفح برامج أخرى.'}
                </p>
              </div>

              {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleRequestNotifications}
                  className="shrink-0 rounded-lg bg-[#EDA9BE] px-3 py-2 text-xs font-bold text-[#2B2027] hover:bg-[#F4BDD0] cursor-pointer whitespace-nowrap"
                >
                  تفعيل الآن
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Garden & Gamified Shop (7 cols on lg) */}
        <div className="space-y-6 lg:col-span-7">
          {/* Interactive Cozy Garden */}
          <div className="rounded-2xl border border-[#4E3B47] bg-[#34262F] p-5 shadow-[0_18px_48px_rgba(0,0,0,0.28)] sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-display text-xl font-bold text-[#FAF3F5]">
                  <Flower2 className="h-5 w-5 text-[#EDA9BE]" aria-hidden="true" />
                  حديقة ميمي السعيدة
                </h3>
                <p className="mt-0.5 text-xs text-[#CBBAC2]">
                  ازرعي البذور في الأحواض واسقيها بقطرات الماء (+٢٥ نقطة عند إزهار كل نبتة!)
                </p>
              </div>

              <span className="text-xs font-semibold text-[#8ED3F4] tabular-nums">
                لديكِ {garden.waterDrops.toLocaleString('ar-EG')} قطرة ماء ·{' '}
                {availableSeedsList.reduce((sum, s) => sum + s.count, 0).toLocaleString('ar-EG')} بذرة
                جاهزة
              </span>
            </div>

            {/* 6 Garden Plots Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {garden.gardenPlots.map((plot) => {
                const plantInfo = plot.plantId
                  ? SHOP_PLANTS.find((p) => p.id === plot.plantId) ?? SHOP_PLANTS[0]
                  : null;
                const isPickingSeed = plantingPlotIndex === plot.plotIndex;

                return (
                  <div
                    key={plot.plotIndex}
                    className="relative flex flex-col items-center justify-between rounded-2xl border border-[#4A3843] bg-[#281D24] p-3.5 text-center"
                  >
                    <div className="flex w-full items-center justify-between text-[11px] text-[#CBBAC2]">
                      <span>حوض {(plot.plotIndex + 1).toLocaleString('ar-EG')}</span>
                      {plot.plantId && (
                        <button
                          type="button"
                          onClick={() => onClearPlot(plot.plotIndex)}
                          title="تفريغ الحوض"
                          aria-label="تفريغ الحوض"
                          className="text-[#9E8A94] hover:text-[#EDA9BE] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <PlantIllustrationSVG
                      plantId={plot.plantId}
                      stage={plot.stage}
                      accentColor={plantInfo?.accentColor || '#EDA9BE'}
                    />

                    {!plot.plantId ? (
                      <div className="w-full">
                        {isPickingSeed ? (
                          <div className="space-y-1.5 text-right">
                            {availableSeedsList.length === 0 ? (
                              <p className="text-[11px] text-[#CBBAC2] text-center">
                                اشتري بذرة من المتجر بالأسفل أولاً!
                              </p>
                            ) : (
                              availableSeedsList.map((seed) => (
                                <button
                                  key={seed.id}
                                  type="button"
                                  onClick={() => {
                                    onPlantSeedInPlot(plot.plotIndex, seed.id);
                                    setPlantingPlotIndex(null);
                                  }}
                                  className="flex w-full items-center justify-between rounded-lg bg-[#3C2B35] px-2.5 py-1.5 text-[11px] font-medium text-[#FAF3F5] hover:bg-[#4E3845] cursor-pointer"
                                >
                                  <span className="truncate">{seed.name}</span>
                                  <span className="text-[#EDD194] tabular-nums">×{seed.count}</span>
                                </button>
                              ))
                            )}
                            <button
                              type="button"
                              onClick={() => setPlantingPlotIndex(null)}
                              className="w-full pt-1 text-center text-[11px] text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPlantingPlotIndex(plot.plotIndex)}
                            className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#EDA9BE]/40 bg-[#362831] px-3 py-1.5 text-xs font-semibold text-[#F5CEDB] hover:bg-[#463340] cursor-pointer"
                          >
                            <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>زراعة بذرة</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="w-full">
                        <p className="truncate font-display text-xs font-bold text-[#FAF3F5]">
                          {plantInfo?.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#CBBAC2]">
                          {plot.stage === 1 && 'برعم صغير (١/٣)'}
                          {plot.stage === 2 && 'بانتظار التفتّح (٢/٣)'}
                          {plot.stage === 3 && 'مزهرة بالكامل ✨'}
                        </p>

                        {plot.stage < 3 && (
                          <button
                            type="button"
                            disabled={garden.waterDrops <= 0}
                            onClick={() => {
                              onWaterPlot(plot.plotIndex);
                              if (plot.stage === 2) {
                                setFeedbackMsg(`تفتّحت «${plantInfo?.name}» بالكامل! +٢٥ نقطة هدية 🌸`);
                              }
                            }}
                            className="mt-2 inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#8ED3F4]/20 border border-[#8ED3F4]/45 px-2.5 py-1 text-xs font-bold text-[#BCE7FB] hover:bg-[#8ED3F4]/30 disabled:opacity-40 cursor-pointer"
                          >
                            <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>اسقي (١ قطرة)</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Shop & Rewards Panel */}
          <div className="rounded-2xl border border-[#4E3B47] bg-[#34262F] p-5 shadow-[0_18px_48px_rgba(0,0,0,0.28)] sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold text-[#FAF3F5]">
                <ShoppingBag className="h-5 w-5 text-[#EDD194]" aria-hidden="true" />
                متجر الجوائز والنباتات
              </h3>

              <div className="flex items-center gap-1 rounded-xl border border-[#4A3843] bg-[#261B22] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveShopTab('seeds')}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                    activeShopTab === 'seeds'
                      ? 'bg-[#EDA9BE] text-[#2B2027] font-bold'
                      : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                  }`}
                >
                  بذور الحديقة
                </button>
                <button
                  type="button"
                  onClick={() => setActiveShopTab('rewards')}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                    activeShopTab === 'rewards'
                      ? 'bg-[#EDD194] text-[#2B2027] font-bold'
                      : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                  }`}
                >
                  جوائز ميمي
                </button>
                <button
                  type="button"
                  onClick={() => setActiveShopTab('bag')}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                    activeShopTab === 'bag'
                      ? 'bg-[#4D3744] text-[#FAF3F5] font-bold'
                      : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                  }`}
                >
                  جوائزي ({unlockedRewardsCount.toLocaleString('ar-EG')})
                </button>
              </div>
            </div>

            {activeShopTab === 'seeds' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SHOP_PLANTS.map((plant) => {
                  const ownedCount = garden.seedInventory[plant.id] || 0;
                  const canAfford = garden.points >= plant.price;
                  return (
                    <div
                      key={plant.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#4A3843] bg-[#281D24] p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: plant.accentColor }}
                            aria-hidden="true"
                          />
                          <p className="truncate font-display text-sm font-bold text-[#FAF3F5]">
                            {plant.name}
                          </p>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBBAC2]">
                          {plant.description}
                        </p>
                        <p className="mt-1.5 text-[11px] font-semibold text-[#EDD194] tabular-nums">
                          السعر: {plant.price.toLocaleString('ar-EG')} نقطة
                          {ownedCount > 0 && ` · بالحقيبة: ${ownedCount.toLocaleString('ar-EG')}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBuySeed(plant)}
                        className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                          canAfford
                            ? 'bg-[#EDA9BE] text-[#2B2027] hover:bg-[#F4BDD0]'
                            : 'border border-[#4E3B47] bg-[#34262F] text-[#9E8A94]'
                        }`}
                      >
                        شراء
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {activeShopTab === 'rewards' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SHOP_REWARDS.map((reward) => {
                  const unlockedTimes = garden.unlockedRewards[reward.id] || 0;
                  const canAfford = garden.points >= reward.price;
                  return (
                    <div
                      key={reward.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#4A3843] bg-[#281D24] p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#EDA9BE]">{reward.badgeText}</p>
                        <p className="mt-0.5 truncate font-display text-sm font-bold text-[#FAF3F5]">
                          {reward.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBBAC2]">
                          {reward.description}
                        </p>
                        <p className="mt-1.5 text-[11px] font-semibold text-[#EDD194] tabular-nums">
                          {reward.price.toLocaleString('ar-EG')} نقطة
                          {unlockedTimes > 0 &&
                            ` · مفتوحة ${unlockedTimes.toLocaleString('ar-EG')} مرة`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBuyReward(reward)}
                        className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                          canAfford
                            ? 'bg-[#EDD194] text-[#2B2027] hover:bg-[#F4DCA6]'
                            : 'border border-[#4E3B47] bg-[#34262F] text-[#9E8A94]'
                        }`}
                      >
                        استبدال
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {activeShopTab === 'bag' && (
              <div className="space-y-4">
                {unlockedRewardsCount === 0 ? (
                  <div className="rounded-xl border border-[#4A3843] bg-[#281D24] p-6 text-center text-sm text-[#CBBAC2]">
                    لم تستبدلي جوائز بعد — أتمّي جلسة مذاكرة واحصلي على أول جائزة من المتجر!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {SHOP_REWARDS.filter((r) => (garden.unlockedRewards[r.id] || 0) > 0).map(
                      (reward) => (
                        <div
                          key={reward.id}
                          className="flex items-center justify-between rounded-xl border border-[#EDD194]/35 bg-[#2A1F26] px-4 py-3"
                        >
                          <div>
                            <p className="font-display text-sm font-bold text-[#EDD194]">
                              {reward.title}
                            </p>
                            <p className="text-xs text-[#CBBAC2]">{reward.badgeText}</p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EDA9BE] tabular-nums">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />×
                            {(garden.unlockedRewards[reward.id] || 0).toLocaleString('ar-EG')}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}

                {garden.history.length > 0 && (
                  <div className="border-t border-[#4A3843] pt-4">
                    <h4 className="mb-2.5 text-xs font-bold text-[#CBBAC2]">
                      أحدث جلسات المذاكرة المنجزة:
                    </h4>
                    <div className="space-y-1.5">
                      {garden.history.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-lg bg-[#281D24] px-3 py-2 text-xs"
                        >
                          <span className="font-medium text-[#FAF3F5]">
                            {item.subject} · {item.dateLabel}
                          </span>
                          <span className="font-semibold text-[#EDD194] tabular-nums">
                            {item.minutes.toLocaleString('ar-EG')} د (+
                            {item.pointsEarned.toLocaleString('ar-EG')} نقطة)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
