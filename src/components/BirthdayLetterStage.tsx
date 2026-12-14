import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Heart, MailOpen, RotateCcw } from 'lucide-react';
import { GiftProfile } from '../types';
import { getBirthdayDetails } from '../utils/age';
import { soundEngine } from '../utils/soundEngine';
import { SoundToggle } from './SoundToggle';

interface BirthdayLetterStageProps {
  profile: GiftProfile;
  onContinueToCountdown: () => void;
}

interface DustParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  color: string;
}

interface LetterSegment {
  text: string;
  isQuran?: boolean;
  isSalutation?: boolean;
  isEnglishPoem?: boolean;
  isTranslation?: boolean;
}

type StagePhase = 'envelope' | 'opening' | 'reading' | 'closing';
type ClosingStep = 'tuck' | 'seal' | 'swallow';

const STAR_COLORS = [
  'rgba(250, 243, 245, 0.45)',
  'rgba(237, 169, 190, 0.45)',
  'rgba(237, 209, 148, 0.48)',
  'rgba(203, 186, 194, 0.32)',
];

const ENVELOPE_SPARKLES = [
  { x: '-36%', y: '-18%', size: 12, color: '#EDD194', delay: 0.1 },
  { x: '118%', y: '-12%', size: 10, color: '#EDA9BE', delay: 0.28 },
  { x: '-26%', y: '86%', size: 9, color: '#F5CEDB', delay: 0.42 },
  { x: '114%', y: '78%', size: 13, color: '#EDD194', delay: 0.18 },
  { x: '48%', y: '-34%', size: 10, color: '#EDA9BE', delay: 0.35 },
];

interface PinkThemeEnvelopeProps {
  isOpen: boolean;
  isSealed: boolean;
  recipientName: string;
  senderName: string;
}

function PinkThemeEnvelope({
  isOpen,
  isSealed,
  recipientName,
  senderName,
}: PinkThemeEnvelopeProps) {
  return (
    <div
      className="relative mx-auto h-[190px] w-[240px] select-none sm:h-[222px] sm:w-[286px]"
      style={{ perspective: '950px' }}
    >
      {/* Back interior pocket of the pink envelope */}
      <div className="absolute right-0 bottom-0 left-0 h-[142px] rounded-2xl border border-[#F5B4C9]/45 bg-gradient-to-b from-[#A9496E] to-[#8F3859] shadow-[0_24px_55px_rgba(0,0,0,0.45)] sm:h-[164px]" />

      {/* Sliding Pink-Blush Letter Card inside the envelope */}
      <motion.div
        initial={false}
        animate={
          isOpen
            ? { y: -64, scale: 1.03, opacity: 1 }
            : { y: 4, scale: 0.96, opacity: 0.96 }
        }
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="absolute right-4 bottom-3 left-4 z-10 flex h-[126px] flex-col items-center justify-start rounded-xl border border-[#EDA9BE] bg-gradient-to-b from-[#FCE1EB] via-[#F9D0DF] to-[#F3B9CE] px-4 pt-4 text-center shadow-[0_8px_20px_rgba(43,32,39,0.28)] sm:right-5 sm:left-5 sm:h-[146px] sm:pt-5"
      >
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#9C3357] sm:text-xs">
          <span>♥</span>
          <span>إلى {recipientName}</span>
          <span>♥</span>
        </div>
        <div className="mt-2.5 h-1.5 w-4/5 rounded-full bg-[#D982A0]/65" />
        <div className="mt-2 h-1.5 w-3/5 rounded-full bg-[#DF93AE]/55" />
        <div className="mt-2 h-1.5 w-2/3 rounded-full bg-[#DF93AE]/45" />
        <p className="mt-auto pb-2.5 text-[10px] font-medium text-[#87314F] sm:text-[11px]">
          من {senderName}
        </p>
      </motion.div>

      {/* Front Pink Envelope Pocket (side + bottom folds) */}
      <svg
        viewBox="0 0 286 164"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-[142px] w-full sm:h-[164px]"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pinkSideLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DF7A9D" />
            <stop offset="100%" stopColor="#C85D82" />
          </linearGradient>
          <linearGradient id="pinkSideRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D66E92" />
            <stop offset="100%" stopColor="#BE5479" />
          </linearGradient>
          <linearGradient id="pinkBottomFold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F2A3BE" />
            <stop offset="100%" stopColor="#DE7A9C" />
          </linearGradient>
        </defs>

        <clipPath id="envelopeClip">
          <rect x="0" y="0" width="286" height="164" rx="16" />
        </clipPath>

        <g clipPath="url(#envelopeClip)">
          {/* Left & right satin pink triangles */}
          <path d="M0 0 L146 88 L0 164 Z" fill="url(#pinkSideLeft)" />
          <path d="M286 0 L140 88 L286 164 Z" fill="url(#pinkSideRight)" />
          {/* Front bottom pink fold */}
          <path
            d="M0 164 L143 74 L286 164 Z"
            fill="url(#pinkBottomFold)"
            stroke="#F8C2D5"
            strokeWidth="1.5"
          />
        </g>

        <rect
          x="1"
          y="1"
          width="284"
          height="162"
          rx="15"
          fill="none"
          stroke="#F7BED2"
          strokeWidth="1.8"
          opacity="0.7"
        />
      </svg>

      {/* 3D Animated Top Pink Flap */}
      <motion.div
        initial={false}
        animate={isOpen ? { rotateX: 175 } : { rotateX: 0 }}
        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        style={{
          transformOrigin: 'top center',
          zIndex: isOpen ? 5 : 30,
        }}
        className="pointer-events-none absolute right-0 bottom-[54px] left-0 h-[88px] sm:bottom-[62px] sm:h-[102px]"
      >
        <svg viewBox="0 0 286 102" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="pinkFlapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F6B5CB" />
              <stop offset="100%" stopColor="#E687A8" />
            </linearGradient>
          </defs>
          <path
            d="M3 3 C6 0 12 0 18 0 L268 0 C274 0 280 0 283 3 L143 96 Z"
            fill="url(#pinkFlapGrad)"
            stroke="#FBD1DF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      {/* Golden-Rimmed Rose Heart Wax Seal */}
      <motion.div
        initial={false}
        animate={
          isSealed
            ? { scale: 1, opacity: 1, rotate: 0 }
            : { scale: 0, opacity: 0, rotate: 24 }
        }
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute bottom-[40px] left-1/2 z-40 -translate-x-1/2 sm:bottom-[46px]"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#EDD194] bg-gradient-to-br from-[#B53D67] to-[#8C2449] shadow-[0_8px_22px_rgba(0,0,0,0.4)] sm:h-14 sm:w-14">
          <Heart className="h-5 w-5 fill-[#FCE1EB] text-[#FCE1EB] sm:h-6 sm:w-6" aria-hidden="true" />
        </div>
      </motion.div>
    </div>
  );
}

export function BirthdayLetterStage({ profile, onContinueToCountdown }: BirthdayLetterStageProps) {
  const [phase, setPhase] = useState<StagePhase>('envelope');
  const [closingStep, setClosingStep] = useState<ClosingStep>('tuck');
  const [typedCount, setTypedCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const isReading = phase === 'reading';

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearScheduledTimers();
  }, []);

  const birthday = useMemo(
    () => getBirthdayDetails(profile.birthDate),
    [profile.birthDate]
  );

  const segments = useMemo<LetterSegment[]>(() => {
    const sender = profile.senderName || 'عبد الرحمن';
    const recipient = profile.recipientName || 'ميمي';
    const ageLabel = birthday.currentAge.toLocaleString('ar-EG');

    return [
      {
        isSalutation: true,
        text: `إلى وردة الدنيا وشمس ديسمبر… إلى أحلى بنوتة وأطيب قلب، شطورتي ${recipient} 🤍`,
      },
      {
        text: `في هذا اليوم المبارك، أكتب لكِ من كل قلبي تهنئةً تليقُ بكِ، يا من تُشبهين فجر ديسمبر في صفائه، وتُضيئين الأيام بضحكتكِ العفوية وروحكِ اللطيفة. كل عام وأنتِ بخير وطمأنينة، وها أنتِ تخطين عاماً جديداً بعمر ${ageLabel} سنةً مكلّلاً بالنور والرضا والبركة.`,
      },
      {
        text: `أنتِ لستِ مجرّد صديقة عابرة؛ بل أنتِ مجتهدة العمر التي أفتخرُ بإصرارها ونجاحها، ومسرّتي التي تُبدّد تعب الأيام بكلمة لطيفة، ورفيقة الدرب التي تجعل أبسط اللحظات أعياداً لا تُنسى. ابتسامتكِ وحدها دواءٌ للروح، وحضوركِ في الحياة رزقٌ جميلٌ أشكر الله عليه كل يوم.`,
      },
      {
        text: `أسأل الله في يوم ميلادكِ أن يملأ قلبكِ سعادةً لا تنقطع، وأن يرزقكِ توفيقاً يرافق كل خطوة تخطينها، وأن يحفظ لكِ نقاء قلبكِ وطيبته، ويجعل عامكِ الجديد عاماً تُجابُ فيه الدعوات وتتحقّقُ فيه أجمل الأمنيات.`,
      },
      {
        isQuran: true,
        text: `﴿ رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ ﴾`,
      },
      {
        isQuran: true,
        text: `﴿ رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ﴾`,
      },
      {
        isQuran: true,
        text: `﴿ فَاللَّهُ خَيْرٌ حَافِظًا وَهُوَ أَرْحَمُ الرَّاحِمِينَ ﴾`,
      },
      {
        isEnglishPoem: true,
        text: `To my dearest ${recipient}, the dawn of December and the sweetest soul I have ever known,\nYou carry a quiet grace that turns ordinary mornings into golden light,\nA brilliant mind woven with tireless dedication,\nAnd a heart so gentle it teaches the world how to be kind.`,
      },
      {
        isTranslation: true,
        text: `إلى عزيزتي ${recipient}، فجر ديسمبر وأعذب روحٍ عرفتها يوماً…\nتحملين رقةً هادئةً تُحوّل الصباحات العادية إلى نورٍ ذهبي،\nوعقلاً نيّراً نُسج من الجدّ والاجتهاد الذي لا يكلّ،\nوقلباً من اللطفِ ما يُعلّم الدنيا معنى الحنان والجمال.`,
      },
      {
        isEnglishPoem: true,
        text: `When winter winds grow cold across the sky, your laughter becomes my warmest sun;\nEvery dream you chase shines brighter because your spirit never stops blooming.\nMay Heaven guard your steps, crown your hard work with endless triumph,\nAnd keep that radiant smile forever resting upon your face.`,
      },
      {
        isTranslation: true,
        text: `وحين تشتدّ رياح الشتاء برودةً في السماء، تغدو ضحكتكِ شمسي الأدفأ؛\nوكلّ حلمٍ تسعين إليه يزداد بريقاً لأن روحكِ زهرةٌ لا تتوقّف عن التفتّح.\nحفظت السماء خطواتكِ، وتوّجت تعبكِ بأجمل نصرٍ وتوفيقٍ لا ينتهي،\nوأدامت تلك الابتسامة المشرقة تُزيّن وجهكِ إلى الأبد.`,
      },
      {
        isSalutation: true,
        text: `دمتِ يا ${recipient} زهرةً لا تذبل، ونوراً لا يخبو، وبهجةً تسرّ القلب أينما حللتِ… صديقكِ الداعي لكِ بالخير دائماً: ${sender}.`,
      },
    ];
  }, [birthday.currentAge, profile.recipientName, profile.senderName]);

  const totalCharacters = useMemo(
    () => segments.reduce((sum, seg) => sum + seg.text.length, 0),
    [segments]
  );

  const isTypingComplete = typedCount >= totalCharacters;

  // Ambient drifting starlight dust matching the cozy plum glassmorphic atmosphere
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let particles: DustParticle[] = [];

    const createParticles = (width: number, height: number) => {
      const count = width < 640 ? 28 : width < 1024 ? 44 : 60;
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1 + Math.random() * 2.2,
        speedY: 0.16 + Math.random() * 0.28,
        driftX: 0.14 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.35 + Math.random() * 0.55,
        color: STAR_COLORS[idx % STAR_COLORS.length],
      }));
    };

    const setupCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles(width, height);
    };

    setupCanvas();
    window.addEventListener('resize', setupCanvas);

    const draw = (time: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.y -= p.speedY;
          p.x += Math.sin(time * 0.0007 + p.phase) * p.driftX;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(draw);
      }
    };

    animationFrameId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', setupCanvas);
    };
  }, []);

  // Typewriter progression with gentle key tap sound
  useEffect(() => {
    if (!isReading || isTypingComplete) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setTypedCount(totalCharacters);
      return;
    }

    // Determine current character for natural pacing
    let remaining = typedCount;
    let currentChar = '';
    for (const seg of segments) {
      if (remaining < seg.text.length) {
        currentChar = seg.text[remaining] || '';
        break;
      }
      remaining -= seg.text.length;
    }

    const isPauseChar =
      currentChar === '،' ||
      currentChar === '.' ||
      currentChar === ',' ||
      currentChar === ';' ||
      currentChar === '؛' ||
      currentChar === '…' ||
      currentChar === '\n';
    const delayMs = isPauseChar ? 115 : 24;

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => {
        const next = prev + 1;
        if (currentChar.trim() !== '' && next % 2 === 1) {
          soundEngine.playTypewriterTick();
        }
        return next;
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isReading, isTypingComplete, segments, totalCharacters, typedCount]);

  // Fade out and stop "Rewrite the Stars" automatically once the letter finishes typing
  useEffect(() => {
    if (isReading && isTypingComplete) {
      soundEngine.fadeOutAndStopMusic();
    }
  }, [isReading, isTypingComplete]);

  // Smoothly keep newest typed lines visible on smaller screens
  useEffect(() => {
    if (!isReading) return;
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [isReading, typedCount]);

  const handleOpenEmail = () => {
    if (phase !== 'envelope') return;
    clearScheduledTimers();
    soundEngine.unlockAndStartBirthdayMusic();
    soundEngine.playSoftChime();
    setTypedCount(0);
    setPhase('opening');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(
      () => {
        setPhase('reading');
      },
      prefersReducedMotion ? 160 : 880
    );
    timersRef.current.push(id);
  };

  const handleCloseLetter = () => {
    if (phase !== 'reading') return;
    clearScheduledTimers();
    soundEngine.fadeOutAndStopMusic();
    soundEngine.playSoftChime();
    setClosingStep('tuck');
    setPhase('closing');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      const quickId = window.setTimeout(() => {
        setClosingStep('swallow');
      }, 150);
      const doneId = window.setTimeout(() => {
        onContinueToCountdown();
      }, 650);
      timersRef.current.push(quickId, doneId);
      return;
    }

    const sealTimer = window.setTimeout(() => {
      setClosingStep('seal');
    }, 520);

    const swallowTimer = window.setTimeout(() => {
      soundEngine.playSoftChime();
      setClosingStep('swallow');
    }, 1120);

    const finishTimer = window.setTimeout(() => {
      onContinueToCountdown();
    }, 2400);

    timersRef.current.push(sealTimer, swallowTimer, finishTimer);
  };

  const handleReplayTyping = () => {
    soundEngine.restartMusic();
    soundEngine.playSoftChime();
    setTypedCount(0);
  };

  const handleShowFullNow = () => {
    setTypedCount(totalCharacters);
  };

  // Slice segments proportionally to typedCount
  const renderedSegments = useMemo(() => {
    let remaining = typedCount;
    return segments.map((seg, idx) => {
      if (remaining <= 0) {
        return { ...seg, visibleText: '', isActiveCursor: false, idx };
      }
      const sliceLen = Math.min(remaining, seg.text.length);
      const visibleText = seg.text.slice(0, sliceLen);
      remaining -= sliceLen;
      const isActiveCursor = !isTypingComplete && remaining === 0 && sliceLen > 0;
      return { ...seg, visibleText, isActiveCursor, idx };
    });
  }, [isTypingComplete, segments, typedCount]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`رسالة عيد ميلاد ${profile.recipientName} من ${profile.senderName}`}
      className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-gradient-to-b from-[#3A2B34] via-[#2B2027] to-[#21171D] px-4 py-5 sm:px-8 sm:py-7"
    >
      {/* Warm ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EDA9BE]/12 blur-[120px] sm:h-[680px] sm:w-[680px]"
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top minimal row */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 shrink-0">
        <span className="font-display text-base font-semibold text-[#CBBAC2] sm:text-lg">
          {profile.appTitle}
        </span>

        <div className="flex items-center gap-3">
          <SoundToggle showLabel />
          <button
            type="button"
            onClick={() => {
              soundEngine.fadeOutAndStopMusic();
              onContinueToCountdown();
            }}
            className="text-sm font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer px-2 py-1"
          >
            تخطي
          </button>
        </div>
      </div>

      {/* Center Stage: Entrance -> Pink Theme Envelope -> Opening -> Typing Letter -> Heart-Swallow Closing */}
      <div className="relative z-20 mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-center py-3 sm:py-5">
        <AnimatePresence mode="wait">
          {(phase === 'envelope' || phase === 'opening') && (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, y: 36, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 1.05 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex w-full max-w-xl flex-col items-center text-center"
            >
              {/* Soft blooming aura behind the pink envelope */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.45 }}
                animate={{ opacity: 1, scale: [1, 1.08, 1] }}
                transition={{
                  opacity: { duration: 0.8 },
                  scale: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EDA9BE]/20 blur-[55px] sm:h-80 sm:w-80"
              />

              {/* Staggered poetic intro heading */}
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 text-xs font-medium text-[#EDD194] sm:text-sm"
              >
                رسالة من {profile.senderName} · إلى {profile.recipientName}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 mt-2 font-display text-2xl font-bold text-[#FAF3F5] text-balance sm:text-4xl"
              >
                اقرئي رسالتكِ يا <span className="text-[#EDA9BE]">وردة الدنيا وشمس ديسمبر</span>
              </motion.h1>

              {/* Dramatic swoop-in interactive Pink Envelope */}
              <motion.button
                type="button"
                onClick={handleOpenEmail}
                disabled={phase === 'opening'}
                aria-label="اضغطي على الظرف الوردي لفتح الرسالة"
                initial={{ opacity: 0, y: 56, scale: 0.72, rotate: -7 }}
                animate={
                  phase === 'opening'
                    ? { opacity: 1, y: -12, scale: 1.06, rotate: 0 }
                    : {
                        opacity: 1,
                        y: [0, -7, 0],
                        scale: 1,
                        rotate: [0, -1, 1, 0],
                      }
                }
                transition={
                  phase === 'opening'
                    ? { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
                    : {
                        opacity: { delay: 0.34, duration: 0.5 },
                        scale: { delay: 0.34, type: 'spring', stiffness: 190, damping: 16 },
                        y: { delay: 0.9, duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
                        rotate: { delay: 0.9, duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
                      }
                }
                className="group relative z-10 mt-7 flex flex-col items-center rounded-3xl border border-[#EDA9BE]/30 bg-[#362831]/62 px-8 py-8 shadow-[0_28px_75px_rgba(0,0,0,0.48)] backdrop-blur-md transition-colors duration-200 hover:border-[#EDA9BE]/55 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EDD194] cursor-pointer sm:px-14 sm:py-10"
              >
                {/* Floating ambient sparkles around the pink envelope */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                  {ENVELOPE_SPARKLES.map((sp, i) => (
                    <motion.span
                      key={i}
                      style={{ left: sp.x, top: sp.y, color: sp.color, fontSize: sp.size }}
                      animate={{ y: [0, -8, 0], opacity: [0.35, 0.95, 0.35], scale: [0.9, 1.2, 0.9] }}
                      transition={{ duration: 2.6, repeat: Infinity, delay: sp.delay, ease: 'easeInOut' }}
                      className="absolute"
                    >
                      ✦
                    </motion.span>
                  ))}
                </div>

                <PinkThemeEnvelope
                  isOpen={phase === 'opening'}
                  isSealed={phase !== 'opening'}
                  recipientName={profile.recipientName}
                  senderName={profile.senderName}
                />

                <span className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-l from-[#EDA9BE] to-[#E285A4] px-7 py-3 text-sm font-bold text-[#2B2027] shadow-[0_10px_28px_rgba(237,169,190,0.28)] transition-all group-hover:brightness-105">
                  <MailOpen className="h-4 w-4" aria-hidden="true" />
                  {phase === 'opening' ? 'تُفتح الرسالة...' : 'اضغطي على الظرف الوردي'}
                </span>
              </motion.button>
            </motion.div>
          )}

          {phase === 'reading' && (
            <motion.div
              key="full-letter-card"
              initial={{ opacity: 0, y: 26, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.88 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-h-0 w-full flex-1 flex-col items-center"
            >
              {/* Soft cute display title matching screenshot placement */}
              <div className="mb-3 text-center shrink-0 sm:mb-5">
                <p className="text-xs font-medium text-[#EDD194] sm:text-sm">
                  رسالة من {profile.senderName} · إلى {profile.recipientName}
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold text-[#FAF3F5] sm:text-4xl md:text-[2.6rem]">
                  عيد ميلاد سعيد يا <span className="text-[#EDA9BE]">شطورتي ميمي</span>
                </h1>
              </div>

              {/* Screen-filling Glassmorphic Letter Box */}
              <div className="relative flex min-h-0 w-full flex-1 flex-col rounded-2xl border border-[#EDA9BE]/25 bg-[#362831]/68 shadow-[0_24px_75px_rgba(0,0,0,0.45)] backdrop-blur-md">
                {/* Subtle quote mark like screenshot */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none px-6 pt-4 pb-1 text-right font-display text-3xl leading-none text-[#EDA9BE]/45 sm:px-10 sm:pt-6"
                >
                  ❝
                </div>

                {/* Scrollable Letter Content */}
                <div
                  ref={scrollContainerRef}
                  className="flex-1 overflow-y-auto px-5 pb-6 sm:px-10 sm:pb-8"
                >
                  <div className="mx-auto max-w-3xl space-y-4 text-right sm:space-y-5">
                    {renderedSegments.map((seg) => {
                      if (!seg.visibleText) return null;

                      if (seg.isEnglishPoem) {
                        return (
                          <p
                            key={seg.idx}
                            dir="ltr"
                            className="whitespace-pre-line pt-3 text-left font-display text-base font-medium leading-[1.95] text-[#F5CEDB] sm:text-xl md:text-[1.28rem]"
                          >
                            {seg.visibleText}
                            {seg.isActiveCursor && (
                              <span
                                aria-hidden="true"
                                className="ml-1 inline-block h-5 w-[2.5px] translate-y-1 animate-type-cursor bg-[#EDA9BE] sm:h-6"
                              />
                            )}
                          </p>
                        );
                      }

                      return (
                        <p
                          key={seg.idx}
                          className={
                            seg.isQuran
                              ? 'py-1 text-center font-display text-lg font-semibold leading-[2.05] text-[#EDD194] sm:text-2xl'
                              : seg.isSalutation
                              ? 'font-display text-lg font-semibold leading-[1.95] text-[#F5CEDB] sm:text-2xl'
                              : seg.isTranslation
                              ? 'whitespace-pre-line pb-2 text-base leading-[2.0] text-[#E6D6DD] sm:text-lg md:text-[1.18rem]'
                              : 'text-base leading-[2.05] text-[#FAF3F5] sm:text-xl md:text-[1.32rem]'
                          }
                        >
                          {seg.visibleText}
                          {seg.isActiveCursor && (
                            <span
                              aria-hidden="true"
                              className="mr-1 inline-block h-5 w-[2.5px] translate-y-1 animate-type-cursor bg-[#EDA9BE] sm:h-6"
                            />
                          )}
                        </p>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Action Strip inside / below Letter Card */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#4E3B47]/80 bg-[#2E2129]/75 px-5 py-3.5 sm:px-8 sm:py-4 rounded-b-2xl shrink-0">
                  {!isTypingComplete ? (
                    <>
                      <span className="text-xs text-[#CBBAC2] sm:text-sm">
                        تُكتب الرسالة الآن بكل محبة...
                      </span>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={handleShowFullNow}
                          className="text-xs font-semibold text-[#EDD194] hover:text-[#F4DCA6] cursor-pointer sm:text-sm"
                        >
                          إظهار الرسالة كاملة
                        </button>
                        <button
                          type="button"
                          onClick={handleCloseLetter}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDA9BE]/40 bg-[#46333F] px-3 py-1.5 text-xs font-semibold text-[#F5CEDB] hover:bg-[#563E4D] cursor-pointer"
                        >
                          <Heart className="h-3.5 w-3.5 text-[#EDA9BE]" aria-hidden="true" />
                          إغلاق الرسالة
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleReplayTyping}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer sm:text-sm"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        إعادة قراءة الرسالة
                      </button>

                      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                        <button
                          type="button"
                          onClick={handleCloseLetter}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#EDA9BE]/45 bg-[#46333F] px-5 py-2.5 text-sm font-bold text-[#FAF3F5] transition-colors hover:bg-[#58404F] cursor-pointer"
                        >
                          <Heart className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
                          <span>إغلاق الرسالة</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playSoftChime();
                            onContinueToCountdown();
                          }}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#EDD194] px-6 py-2.5 text-sm font-bold text-[#2B2027] shadow-[0_8px_24px_rgba(237,209,148,0.2)] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
                        >
                          <span>مشاهدة عداد يوم ميلادكِ</span>
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'closing' && (
            <motion.div
              key="closing-heart-swallow"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex w-full max-w-md flex-col items-center justify-center py-8 text-center"
            >
              <div className="relative flex h-64 w-72 items-center justify-center sm:h-72 sm:w-80">
                {/* Moving, folding & shrinking Pink Envelope */}
                <motion.div
                  initial={{ x: 34, y: 18, rotate: 6, scale: 1, opacity: 1 }}
                  animate={
                    closingStep === 'tuck'
                      ? { x: [34, -10, 0], y: [18, -10, 0], rotate: [6, -3, 0], scale: 1, opacity: 1 }
                      : closingStep === 'seal'
                      ? { x: [0, -14, 10, 0], y: [0, -8, 4, 0], rotate: [0, -7, 5, 0], scale: 0.9, opacity: 1 }
                      : { x: 0, y: 4, rotate: 0, scale: 0.14, opacity: 0 }
                  }
                  transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10"
                >
                  <PinkThemeEnvelope
                    isOpen={closingStep === 'tuck'}
                    isSealed={closingStep !== 'tuck'}
                    recipientName={profile.recipientName}
                    senderName={profile.senderName}
                  />
                </motion.div>

                {/* Giant Glowing Heart blooming out to swallow the sealed pink envelope */}
                <AnimatePresence>
                  {closingStep === 'swallow' && (
                    <motion.div
                      key="swallow-heart"
                      initial={{ scale: 0.15, opacity: 0 }}
                      animate={{ scale: [0.15, 1.3, 1.08], opacity: 1 }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                    >
                      <div className="relative flex items-center justify-center">
                        {/* Rose-Gold Glow Halo */}
                        <div
                          aria-hidden="true"
                          className="absolute h-52 w-52 rounded-full bg-[#EDA9BE]/35 blur-2xl"
                        />

                        <svg
                          viewBox="0 0 200 180"
                          className="h-52 w-56 drop-shadow-[0_24px_55px_rgba(237,169,190,0.45)] sm:h-60 sm:w-64"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="swallowHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#F5B2C8" />
                              <stop offset="52%" stopColor="#DF6D95" />
                              <stop offset="100%" stopColor="#B8406B" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M100 166 C100 166 18 114 18 58 C18 30 40 12 64 12 C81 12 94 22 100 35 C106 22 119 12 136 12 C160 12 182 30 182 58 C182 114 100 166 100 166 Z"
                            fill="url(#swallowHeartGrad)"
                            stroke="#EDD194"
                            strokeWidth="3.5"
                          />
                          {/* Soft inner satin sheen */}
                          <path
                            d="M46 42 C52 30 64 26 73 29"
                            fill="none"
                            stroke="#FFF5F8"
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            opacity="0.55"
                          />
                        </svg>

                        {/* Orbiting mini sparkles around the heart */}
                        {ENVELOPE_SPARKLES.map((sp, idx) => (
                          <motion.span
                            key={idx}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: [0, 1.35, 1], opacity: [0, 1, 0.7] }}
                            transition={{ delay: 0.18 + idx * 0.06, duration: 0.6 }}
                            style={{ left: sp.x, top: sp.y, color: sp.color, fontSize: sp.size + 4 }}
                            className="absolute"
                          >
                            ✦
                          </motion.span>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.p
                key={closingStep}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 font-display text-lg font-semibold text-[#F5CEDB] sm:text-xl"
              >
                {closingStep === 'tuck' && 'تُطوى الرسالة وتعود إلى ظرفها...'}
                {closingStep === 'seal' && 'يُغلق الظرف الوردي ويُختم بالحب...'}
                {closingStep === 'swallow' && `حُفظت رسالتكِ في القلب يا ${profile.recipientName} 🤍`}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom quiet signature */}
      <div className="relative z-20 text-center text-xs text-[#CBBAC2] shrink-0">
        {profile.senderName} · إلى {profile.recipientName}
      </div>
    </div>
  );
}
