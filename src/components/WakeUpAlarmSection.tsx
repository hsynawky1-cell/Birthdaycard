import { useEffect, useMemo, useState } from 'react';
import {
  AlarmClock,
  Bell,
  BellRing,
  BookOpen,
  CheckCircle2,
  MoonStar,
  Play,
  Plus,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Volume2,
} from 'lucide-react';
import { AlarmItem, AlarmRepeatMode } from '../hooks/useStudyAndAlarms';
import {
  ALARM_SOUND_OPTIONS,
  alarmAudio,
  AlarmSoundId,
  getNotificationSupport,
  requestAlarmNotificationPermission,
} from '../utils/alarmAudio';

interface WakeUpAlarmSectionProps {
  nowMs: number;
  alarms: AlarmItem[];
  ringingAlarm: AlarmItem | null;
  onAddAlarm: (input: Omit<AlarmItem, 'id' | 'enabled'>) => void;
  onToggleAlarm: (id: string) => void;
  onDeleteAlarm: (id: string) => void;
  onTriggerTestAlarm: (alarm: AlarmItem) => void;
  onDismissAlarm: () => void;
  onSnoozeAlarm: () => void;
}

const ALARM_PRESETS: Array<{
  title: string;
  hour24: number;
  minute: number;
  label: string;
  soundId: AlarmSoundId;
  repeat: AlarmRepeatMode;
}> = [
  {
    title: 'صلاة الفجر ٠٥:٠٠ ص',
    hour24: 5,
    minute: 0,
    label: 'استيقاظ لصلاة الفجر 🤍',
    soundId: 'reciter_wadee_fajr',
    repeat: 'daily',
  },
  {
    title: 'دراسة مبكرة ٠٦:٣٠ ص',
    hour24: 6,
    minute: 30,
    label: 'مذاكرة الصباح النشيطة 🌸',
    soundId: 'reciter_yasser_duha',
    repeat: 'weekdays',
  },
  {
    title: 'صباح الخير ٠٨:٠٠ ص',
    hour24: 8,
    minute: 0,
    label: 'صباح الخير يا أميرة ديسمبر ✨',
    soundId: 'melody_dawn',
    repeat: 'daily',
  },
  {
    title: 'قيلولة الظهر ٠٢:٣٠ م',
    hour24: 14,
    minute: 30,
    label: 'استيقاظ من القيلولة للدراسة',
    soundId: 'bell_crystal',
    repeat: 'once',
  },
];

function format12HourParts(hour24: number, minute: number) {
  const isPm = hour24 >= 12;
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hh = String(h12).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return {
    hh,
    mm,
    period: isPm ? 'م' : 'ص',
    periodFull: isPm ? 'مساءً' : 'صباحاً',
  };
}

function getCountdownText(alarm: AlarmItem, nowMs: number): string {
  if (!alarm.enabled) return 'متوقف حالياً';

  const now = new Date(nowMs);
  for (let offsetDays = 0; offsetDays <= 7; offsetDays += 1) {
    const candidate = new Date(now);
    candidate.setDate(now.getDate() + offsetDays);
    candidate.setHours(alarm.hour24, alarm.minute, 0, 0);

    if (candidate.getTime() <= nowMs) continue;
    const dow = candidate.getDay();
    if (alarm.repeat === 'weekdays' && (dow === 5 || dow === 6)) continue;

    const diffMs = candidate.getTime() - nowMs;
    const totalMins = Math.ceil(diffMs / 60000);
    if (totalMins <= 1) return 'يرن خلال أقل من دقيقة';
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hrs === 0) return `يرن بعد ${mins.toLocaleString('ar-EG')} دقيقة`;
    if (mins === 0) return `يرن بعد ${hrs.toLocaleString('ar-EG')} ساعة`;
    return `يرن بعد ${hrs.toLocaleString('ar-EG')} س و ${mins.toLocaleString('ar-EG')} د`;
  }
  return 'مجدول';
}

function getRepeatLabel(repeat: AlarmRepeatMode): string {
  if (repeat === 'daily') return 'كل يوم';
  if (repeat === 'weekdays') return 'أيام الدراسة';
  return 'مرة واحدة';
}

function KawaiiAlarmClockSVG({ isRinging }: { isRinging: boolean }) {
  return (
    <div
      className={`relative mx-auto flex h-36 w-36 items-center justify-center transition-transform duration-300 ${
        isRinging ? 'animate-bounce' : ''
      }`}
    >
      <svg viewBox="0 0 180 180" className="h-full w-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.4)]" aria-hidden="true">
        {/* Soft aura glow */}
        <circle cx="90" cy="94" r="68" fill="#EDA9BE" opacity="0.14" />

        {/* Twin Bells */}
        <g transform={isRinging ? 'rotate(-8 46 44)' : undefined}>
          <path
            d="M28 52 C24 30 48 18 64 34 Z"
            fill="#EDD194"
            stroke="#FAF3F5"
            strokeWidth="2"
          />
          <circle cx="40" cy="26" r="4" fill="#FAF3F5" opacity="0.7" />
        </g>
        <g transform={isRinging ? 'rotate(8 134 44)' : undefined}>
          <path
            d="M152 52 C156 30 132 18 116 34 Z"
            fill="#EDD194"
            stroke="#FAF3F5"
            strokeWidth="2"
          />
          <circle cx="140" cy="26" r="4" fill="#FAF3F5" opacity="0.7" />
        </g>

        {/* Top Hammer */}
        <rect x="86" y="20" width="8" height="16" rx="4" fill="#EDD194" />
        <circle cx="90" cy="18" r="6" fill="#EDA9BE" />

        {/* Cute Bunny Ears tucked behind clock */}
        <ellipse cx="64" cy="36" rx="10" ry="20" transform="rotate(-14 64 36)" fill="#F9DCE6" />
        <ellipse cx="64" cy="38" rx="5" ry="12" transform="rotate(-14 64 38)" fill="#EDA9BE" />
        <ellipse cx="116" cy="36" rx="10" ry="20" transform="rotate(14 116 36)" fill="#F9DCE6" />
        <ellipse cx="116" cy="38" rx="5" ry="12" transform="rotate(14 116 38)" fill="#EDA9BE" />

        {/* Clock Feet */}
        <line x1="56" y1="142" x2="44" y2="160" stroke="#EDD194" strokeWidth="7" strokeLinecap="round" />
        <line x1="124" y1="142" x2="136" y2="160" stroke="#EDD194" strokeWidth="7" strokeLinecap="round" />

        {/* Outer Clock Shell */}
        <circle cx="90" cy="95" r="56" fill="#EDA9BE" stroke="#FAF3F5" strokeWidth="3.5" />
        {/* Inner Cream Face */}
        <circle cx="90" cy="95" r="45" fill="#FFF7FA" />

        {/* 12 / 3 / 6 / 9 Dots */}
        <circle cx="90" cy="58" r="2.8" fill="#D47495" />
        <circle cx="127" cy="95" r="2.8" fill="#D47495" />
        <circle cx="90" cy="132" r="2.8" fill="#D47495" />
        <circle cx="53" cy="95" r="2.8" fill="#D47495" />

        {/* Kawaii Eyes & Blush */}
        <circle cx="72" cy="90" r="4.2" fill="#3B2430" />
        <circle cx="70.7" cy="88.5" r="1.4" fill="#FFFFFF" />
        <circle cx="108" cy="90" r="4.2" fill="#3B2430" />
        <circle cx="106.7" cy="88.5" r="1.4" fill="#FFFFFF" />

        {/* Rosy Cheeks */}
        <ellipse cx="63" cy="99" rx="6.5" ry="3.8" fill="#F49CB8" opacity="0.7" />
        <ellipse cx="117" cy="99" rx="6.5" ry="3.8" fill="#F49CB8" opacity="0.7" />

        {/* Sweet Smile */}
        <path
          d="M83 102 Q90 109 97 102"
          fill="none"
          stroke="#3B2430"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Clock Hands */}
        <line x1="90" y1="95" x2="90" y2="69" stroke="#C55D83" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="90" y1="95" x2="112" y2="82" stroke="#D49B3E" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="90" cy="95" r="4" fill="#3B2430" />
      </svg>
    </div>
  );
}

export function WakeUpAlarmSection({
  nowMs,
  alarms,
  ringingAlarm,
  onAddAlarm,
  onToggleAlarm,
  onDeleteAlarm,
  onTriggerTestAlarm,
  onDismissAlarm,
  onSnoozeAlarm,
}: WakeUpAlarmSectionProps) {
  const [hour24, setHour24] = useState(5);
  const [minute, setMinute] = useState(0);
  const [label, setLabel] = useState('استيقاظ لصلاة الفجر 🤍');
  const [soundId, setSoundId] = useState<AlarmSoundId>('reciter_wadee_fajr');
  const [repeat, setRepeat] = useState<AlarmRepeatMode>('daily');
  const [volume, setVolume] = useState(100);
  const [previewSoundId, setPreviewSoundId] = useState<AlarmSoundId | null>(null);
  const [notifStatus, setNotifStatus] = useState<'unsupported' | NotificationPermission>(() =>
    getNotificationSupport()
  );

  // Stop any sound preview when leaving this section
  useEffect(() => {
    return () => {
      if (previewSoundId) {
        alarmAudio.stop();
      }
    };
  }, [previewSoundId]);

  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);
  const liveHours24 = nowDate.getHours();
  const liveMinutes = nowDate.getMinutes();
  const liveSeconds = nowDate.getSeconds();
  const live12 = format12HourParts(liveHours24, liveMinutes);
  const liveSecStr = String(liveSeconds).padStart(2, '0');
  const isDaytime = liveHours24 >= 5 && liveHours24 < 18;

  const formattedArabicDate = useMemo(
    () =>
      nowDate.toLocaleDateString('ar-EG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    [nowDate]
  );

  const selected12 = format12HourParts(hour24, minute);
  const isPmSelected = hour24 >= 12;

  const adjustHour = (delta: number) => {
    setHour24((prev) => (prev + delta + 24) % 24);
  };

  const adjustMinute = (delta: number) => {
    setMinute((prev) => (prev + delta + 60) % 60);
  };

  const setPeriod = (pm: boolean) => {
    setHour24((prev) => {
      const base = prev % 12;
      return pm ? base + 12 : base;
    });
  };

  const handlePreviewToggle = (id: AlarmSoundId) => {
    alarmAudio.unlock();
    if (previewSoundId === id) {
      alarmAudio.stop();
      setPreviewSoundId(null);
      return;
    }
    setPreviewSoundId(id);
    alarmAudio.startAlarmSound(id, volume);
  };

  const handleStopPreview = () => {
    alarmAudio.stop();
    setPreviewSoundId(null);
  };

  const handleCreateAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    alarmAudio.unlock();
    if (previewSoundId) handleStopPreview();
    onAddAlarm({
      label: label.trim() || 'منبّه ميمي اللطيف',
      hour24,
      minute,
      soundId,
      volume,
      repeat,
    });
  };

  const applyPreset = (preset: (typeof ALARM_PRESETS)[number]) => {
    setHour24(preset.hour24);
    setMinute(preset.minute);
    setLabel(preset.label);
    setSoundId(preset.soundId);
    setRepeat(preset.repeat);
  };

  const handleEnableNotifications = async () => {
    alarmAudio.unlock();
    const res = await requestAlarmNotificationPermission();
    setNotifStatus(res);
  };

  return (
    <section
      aria-label="منبه ميمي للاستيقاظ"
      className="mx-auto max-w-[1200px] px-4 pt-6 pb-20 sm:px-6 sm:pt-10"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#EDA9BE]">
            الاستيقاظ بالصوت العالي اللطيف وتلاوات الفجر
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#FAF3F5] sm:text-3xl">
            منبّه ميمي اللطيف
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#CBBAC2]">
            اختاري وقت الاستيقاظ للدراسة أو لصلاة الفجر، مع أجراس واضحة عالية الصوت أو تلاوة عذبة من قرائكِ المفضلين.
          </p>
        </div>

        {/* Browser alert permission */}
        {notifStatus !== 'unsupported' && (
          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[#4E3B47] bg-[#34262F] px-4 py-2.5">
            {notifStatus === 'granted' ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-[#9BE2B6]" aria-hidden="true" />
                <span className="text-xs font-medium text-[#FAF3F5]">
                  إشعارات الاستيقاظ مفعّلة خارج المتصفح
                </span>
              </>
            ) : (
              <>
                <Bell className="h-5 w-5 text-[#EDD194]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="min-h-[36px] cursor-pointer text-xs font-bold text-[#EDD194] underline underline-offset-4 hover:text-[#FAF3F5]"
                >
                  تفعيل إشعارات التنبيه القوية
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Active Ringing Inline Card */}
      {ringingAlarm && (
        <div className="mb-6 flex flex-col items-center justify-between gap-4 rounded-3xl border-2 border-[#EDA9BE] bg-gradient-to-l from-[#4B2C3D] to-[#34222D] p-5 shadow-2xl sm:flex-row">
          <div className="flex items-center gap-4 text-center sm:text-right">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EDA9BE]/20 text-[#EDD194] animate-bounce">
              <BellRing className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#EDA9BE]">المنبّه يرنّ الآن!</p>
              <h2 className="font-display text-xl font-bold text-[#FAF3F5]">{ringingAlarm.label}</h2>
              <p className="text-xs text-[#CBBAC2]">
                {ALARM_SOUND_OPTIONS.find((s) => s.id === ringingAlarm.soundId)?.title}
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-center gap-3 sm:w-auto">
            <button
              type="button"
              onClick={onSnoozeAlarm}
              className="min-h-[44px] flex-1 cursor-pointer rounded-2xl border border-[#614957] bg-[#2B2027] px-5 py-2.5 text-sm font-bold text-[#FAF3F5] hover:border-[#EDA9BE] sm:flex-initial"
            >
              غفوة ٥ دقائق
            </button>
            <button
              type="button"
              onClick={onDismissAlarm}
              className="min-h-[44px] flex-1 cursor-pointer rounded-2xl bg-[#EDD194] px-6 py-2.5 text-sm font-bold text-[#2B2027] hover:bg-[#F5DFA9] sm:flex-initial"
            >
              استيقظتُ · إيقاف
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Right Main Column: Cute Clock + Alarm Creator */}
        <div className="space-y-6 lg:col-span-7">
          {/* Live Cute Clock Hero */}
          <div className="rounded-3xl border border-[#523C4A] bg-gradient-to-br from-[#3A2834] via-[#31222C] to-[#271C23] p-6 shadow-xl">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
              <KawaiiAlarmClockSVG isRinging={Boolean(ringingAlarm || previewSoundId)} />

              <div className="flex-1 text-center sm:text-right">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#EDD194]">
                  {isDaytime ? (
                    <Sun className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                  ) : (
                    <MoonStar className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
                  )}
                  <span>{formattedArabicDate}</span>
                </div>

                <div
                  dir="ltr"
                  className="mt-2 flex items-baseline justify-center gap-2 font-display text-5xl font-bold tracking-tight text-[#FAF3F5] tabular-nums sm:justify-start sm:text-6xl"
                >
                  <span>
                    {live12.hh}:{live12.mm}
                  </span>
                  <span className="text-2xl text-[#EDA9BE] tabular-nums">:{liveSecStr}</span>
                  <span dir="rtl" className="text-xl font-bold text-[#EDD194]">
                    {live12.period}
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#CBBAC2]">
                  {alarms.some((a) => a.enabled)
                    ? `لديكِ ${alarms.filter((a) => a.enabled).length.toLocaleString('ar-EG')} منبّه نشط حالياً للاستيقاظ.`
                    : 'فعّلي منبّه صلاة الفجر أو أضيفي وقت الاستيقاظ المناسب لكِ بالأسفل.'}
                </p>

                {previewSoundId && (
                  <button
                    type="button"
                    onClick={handleStopPreview}
                    className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#EDA9BE] bg-[#4A2E3D] px-4 py-1.5 text-xs font-bold text-[#FAF3F5]"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    إيقاف معاينة الصوت
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Alarm Creator Form */}
          <form
            onSubmit={handleCreateAlarm}
            className="rounded-3xl border border-[#4E3B47] bg-[#34262F] p-5 shadow-lg sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#EDD194]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#FAF3F5]">
                  إضافة منبّه جديد لميمي
                </h2>
              </div>
              <span className="text-xs text-[#CBBAC2]">صوت واضح ومرتفع</span>
            </div>

            {/* Quick Presets */}
            <div className="mb-5">
              <p className="mb-2 text-xs text-[#CBBAC2]">أوقات مقترحة بلمسة واحدة:</p>
              <div className="flex flex-wrap gap-2">
                {ALARM_PRESETS.map((preset) => (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="min-h-[38px] cursor-pointer rounded-xl border border-[#56404D] bg-[#2B2027] px-3 py-1.5 text-xs font-medium text-[#FAF3F5] transition-colors hover:border-[#EDA9BE] hover:text-[#EDD194]"
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Stepper Picker */}
            <div className="mb-5 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#4E3B47] bg-[#281D24] p-4 sm:flex-row">
              <div dir="ltr" className="flex items-center gap-3">
                {/* Hours */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => adjustHour(1)}
                    aria-label="زيادة ساعة"
                    className="flex h-10 w-14 cursor-pointer items-center justify-center rounded-t-xl border border-[#4E3B47] bg-[#34262F] text-sm font-bold text-[#EDD194] hover:bg-[#412F3B]"
                  >
                    ▲
                  </button>
                  <div className="flex h-14 w-14 items-center justify-center border-x border-[#4E3B47] bg-[#2B2027] font-display text-3xl font-bold text-[#FAF3F5] tabular-nums">
                    {selected12.hh}
                  </div>
                  <button
                    type="button"
                    onClick={() => adjustHour(-1)}
                    aria-label="إنقاص ساعة"
                    className="flex h-10 w-14 cursor-pointer items-center justify-center rounded-b-xl border border-[#4E3B47] bg-[#34262F] text-sm font-bold text-[#EDD194] hover:bg-[#412F3B]"
                  >
                    ▼
                  </button>
                </div>

                <span className="font-display text-3xl font-bold text-[#EDA9BE]">:</span>

                {/* Minutes */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => adjustMinute(5)}
                    aria-label="زيادة ٥ دقائق"
                    className="flex h-10 w-14 cursor-pointer items-center justify-center rounded-t-xl border border-[#4E3B47] bg-[#34262F] text-sm font-bold text-[#EDD194] hover:bg-[#412F3B]"
                  >
                    ▲
                  </button>
                  <div className="flex h-14 w-14 items-center justify-center border-x border-[#4E3B47] bg-[#2B2027] font-display text-3xl font-bold text-[#FAF3F5] tabular-nums">
                    {selected12.mm}
                  </div>
                  <button
                    type="button"
                    onClick={() => adjustMinute(-5)}
                    aria-label="إنقاص ٥ دقائق"
                    className="flex h-10 w-14 cursor-pointer items-center justify-center rounded-b-xl border border-[#4E3B47] bg-[#34262F] text-sm font-bold text-[#EDD194] hover:bg-[#412F3B]"
                  >
                    ▼
                  </button>
                </div>

                {/* Fine +-1 minute */}
                <div className="flex flex-col gap-1.5 pl-1">
                  <button
                    type="button"
                    onClick={() => adjustMinute(1)}
                    className="cursor-pointer rounded-lg border border-[#4E3B47] bg-[#34262F] px-2 py-1 text-[11px] font-bold text-[#CBBAC2] hover:text-[#FAF3F5]"
                  >
                    +1د
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustMinute(-1)}
                    className="cursor-pointer rounded-lg border border-[#4E3B47] bg-[#34262F] px-2 py-1 text-[11px] font-bold text-[#CBBAC2] hover:text-[#FAF3F5]"
                  >
                    -1د
                  </button>
                </div>
              </div>

              {/* AM / PM */}
              <div className="flex w-full gap-2 sm:w-auto sm:flex-col">
                <button
                  type="button"
                  onClick={() => setPeriod(false)}
                  className={`min-h-[44px] flex-1 cursor-pointer rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                    !isPmSelected
                      ? 'bg-[#EDD194] text-[#2B2027]'
                      : 'border border-[#4E3B47] bg-[#34262F] text-[#CBBAC2] hover:text-[#FAF3F5]'
                  }`}
                >
                  صباحاً (ص)
                </button>
                <button
                  type="button"
                  onClick={() => setPeriod(true)}
                  className={`min-h-[44px] flex-1 cursor-pointer rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                    isPmSelected
                      ? 'bg-[#EDA9BE] text-[#2B2027]'
                      : 'border border-[#4E3B47] bg-[#34262F] text-[#CBBAC2] hover:text-[#FAF3F5]'
                  }`}
                >
                  مساءً (م)
                </button>
              </div>
            </div>

            {/* Label & Repeat */}
            <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="alarm-label-input"
                  className="mb-1.5 block text-xs font-medium text-[#CBBAC2]"
                >
                  رسالة المنبّه
                </label>
                <input
                  id="alarm-label-input"
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="مثلاً: استيقاظ لصلاة الفجر"
                  className="min-h-[44px] w-full rounded-xl border border-[#56404D] bg-[#2B2027] px-3.5 py-2 text-sm text-[#FAF3F5] placeholder-[#8C7783] focus:border-[#EDA9BE] focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-[#CBBAC2]">التكرار</span>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#56404D] bg-[#2B2027] p-1">
                  {([
                    { id: 'daily', label: 'يومياً' },
                    { id: 'weekdays', label: 'للدراسة' },
                    { id: 'once', label: 'مرة' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRepeat(opt.id)}
                      className={`min-h-[36px] cursor-pointer rounded-lg px-2 text-xs font-bold transition-colors ${
                        repeat === opt.id
                          ? 'bg-[#EDA9BE] text-[#2B2027]'
                          : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Volume slider */}
            <div className="mb-5 rounded-2xl border border-[#4E3B47] bg-[#281D24] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[#FAF3F5]">
                  <Volume2 className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                  قوّة صوت الاستيقاظ
                </span>
                <span className="text-xs font-bold text-[#EDD194] tabular-nums">
                  {volume.toLocaleString('ar-EG')}٪
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                step={5}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="قوّة صوت المنبه"
                className="h-2 w-full cursor-pointer accent-[#EDA9BE]"
              />
            </div>

            {/* Sound Selector (Bells + Quran Reciters) */}
            <div className="mb-5">
              <p className="mb-2.5 text-xs font-bold text-[#FAF3F5]">
                اختاري نغمة المنبّه أو صوت القارئ للاستيقاظ:
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {ALARM_SOUND_OPTIONS.map((opt) => {
                  const isSelected = soundId === opt.id;
                  const isPreviewing = previewSoundId === opt.id;
                  return (
                    <div
                      key={opt.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-colors ${
                        isSelected
                          ? 'border-[#EDD194] bg-[#432E3B]'
                          : 'border-[#4E3B47] bg-[#2B2027] hover:border-[#6A4F5F]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSoundId(opt.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 text-right"
                      >
                        {opt.category === 'quran' ? (
                          <BookOpen
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isSelected ? 'text-[#EDD194]' : 'text-[#EDA9BE]'
                            }`}
                            aria-hidden="true"
                          />
                        ) : (
                          <AlarmClock
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isSelected ? 'text-[#EDD194]' : 'text-[#EDA9BE]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#FAF3F5]">{opt.title}</p>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#CBBAC2]">
                            {opt.subtitle}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePreviewToggle(opt.id)}
                        title={isPreviewing ? 'إيقاف الاستماع' : 'تجربة الصوت'}
                        aria-label={isPreviewing ? `إيقاف ${opt.title}` : `استماع إلى ${opt.title}`}
                        className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors ${
                          isPreviewing
                            ? 'bg-[#EDA9BE] text-[#2B2027]'
                            : 'border border-[#56404D] bg-[#34262F] text-[#EDD194] hover:border-[#EDD194]'
                        }`}
                      >
                        {isPreviewing ? (
                          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#EDD194] px-6 py-3 text-sm font-bold text-[#2B2027] shadow-md transition-colors hover:bg-[#F5DFA9]"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              حفظ وتفعيل المنبّه ({selected12.hh}:{selected12.mm} {selected12.period})
            </button>
          </form>
        </div>

        {/* Saved Alarms Column */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-[#4E3B47] bg-[#34262F] p-5 shadow-lg sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlarmClock className="h-5 w-5 text-[#EDA9BE]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#FAF3F5]">
                  منبّهات ميمي المحفوظة
                </h2>
              </div>
              <span className="text-xs font-medium text-[#CBBAC2] tabular-nums">
                {alarms.length.toLocaleString('ar-EG')} منبّه
              </span>
            </div>

            {alarms.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#5B4452] bg-[#2B2027] p-8 text-center">
                <p className="text-sm text-[#CBBAC2]">
                  لا يوجد منبّهات حالياً. أضيفي منبّه صلاة الفجر أو الاستيقاظ من النموذج.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {alarms.map((alarm) => {
                  const t12 = format12HourParts(alarm.hour24, alarm.minute);
                  const soundTitle =
                    ALARM_SOUND_OPTIONS.find((s) => s.id === alarm.soundId)?.title ?? 'جرس صباحي';
                  const countdown = getCountdownText(alarm, nowMs);

                  return (
                    <div
                      key={alarm.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        alarm.enabled
                          ? 'border-[#7E576D] bg-[#2D2028]'
                          : 'border-[#483641] bg-[#281D24]/80 opacity-85'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div dir="ltr" className="inline-flex items-baseline gap-1.5">
                            <span className="font-display text-3xl font-bold text-[#FAF3F5] tabular-nums">
                              {t12.hh}:{t12.mm}
                            </span>
                            <span dir="rtl" className="text-sm font-bold text-[#EDD194]">
                              {t12.period}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-bold text-[#FAF3F5]">{alarm.label}</h3>
                          <p className="mt-1 text-xs text-[#CBBAC2]">
                            {getRepeatLabel(alarm.repeat)} · {soundTitle}
                          </p>
                          <p
                            className={`mt-1 text-xs font-medium ${
                              alarm.enabled ? 'text-[#EDA9BE]' : 'text-[#8F7A86]'
                            }`}
                          >
                            {countdown}
                          </p>
                        </div>

                        {/* Enable Switch */}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={alarm.enabled}
                          aria-label={alarm.enabled ? `إيقاف ${alarm.label}` : `تفعيل ${alarm.label}`}
                          onClick={() => onToggleAlarm(alarm.id)}
                          className={`relative flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors ${
                            alarm.enabled ? 'bg-[#EDA9BE]' : 'bg-[#4B3944]'
                          }`}
                        >
                          <span
                            className={`h-6 w-6 rounded-full bg-[#FAF3F5] shadow transition-transform ${
                              alarm.enabled ? '-translate-x-6' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#45333E] pt-3">
                        <button
                          type="button"
                          onClick={() => onTriggerTestAlarm(alarm)}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#56404D] bg-[#34262F] px-3 py-1.5 text-xs font-bold text-[#EDD194] hover:border-[#EDD194]"
                        >
                          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                          تجربة الرنين
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteAlarm(alarm.id)}
                          aria-label={`حذف ${alarm.label}`}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs text-[#CBBAC2] hover:bg-[#4B2C3B] hover:text-[#FAF3F5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          حذف
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-5 rounded-2xl border border-[#4E3B47] bg-[#281D24] p-4 text-xs leading-relaxed text-[#CBBAC2]">
              <p className="font-bold text-[#EDD194]">نصيحة لشطورتي ميمي:</p>
              <p className="mt-1">
                تأكدي من تفعيل زر إشعارات التنبيه القوية بالأعلى وإبقاء تبويب الموقع مفتوحاً بالخلفية حتى يرنّ المنبّه بصوته العالي وتظهر نافذة التنبيه حتى لو كنتِ تستخدمين تطبيقاً آخر.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
