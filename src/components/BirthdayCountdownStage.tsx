import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Gift } from 'lucide-react';
import { GiftProfile } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { SoundToggle } from './SoundToggle';

interface BirthdayCountdownStageProps {
  profile: GiftProfile;
  onEnterSite: () => void;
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

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
  turningAge: number;
}

const STAR_COLORS = [
  'rgba(250, 243, 245, 0.45)',
  'rgba(237, 169, 190, 0.45)',
  'rgba(237, 209, 148, 0.48)',
  'rgba(203, 186, 194, 0.32)',
];

function computeTimeRemaining(birthDateStr: string, now: Date): TimeRemaining {
  const parts = birthDateStr.split('-').map((n) => Number.parseInt(n, 10));
  const birthYear = parts[0] || 2010;
  const birthMonth = (parts[1] || 12) - 1;
  const birthDay = parts[2] || 15;

  const isToday = now.getMonth() === birthMonth && now.getDate() === birthDay;

  if (isToday) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isToday: true,
      turningAge: Math.max(0, now.getFullYear() - birthYear),
    };
  }

  let target = new Date(now.getFullYear(), birthMonth, birthDay, 0, 0, 0, 0);
  if (now.getTime() >= target.getTime()) {
    target = new Date(now.getFullYear() + 1, birthMonth, birthDay, 0, 0, 0, 0);
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  const seconds = Math.floor((diffMs / 1000) % 60);

  return {
    days,
    hours,
    minutes,
    seconds,
    isToday: false,
    turningAge: Math.max(0, target.getFullYear() - birthYear),
  };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function BirthdayCountdownStage({ profile, onEnterSite }: BirthdayCountdownStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    computeTimeRemaining(profile.birthDate, new Date())
  );

  useEffect(() => {
    const update = () => {
      setRemaining(computeTimeRemaining(profile.birthDate, new Date()));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [profile.birthDate]);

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

  const units = useMemo(
    () => [
      { label: 'Days', value: padTwo(remaining.days) },
      { label: 'Hours', value: padTwo(remaining.hours) },
      { label: 'Minutes', value: padTwo(remaining.minutes) },
      { label: 'Seconds', value: padTwo(remaining.seconds) },
    ],
    [remaining.days, remaining.hours, remaining.minutes, remaining.seconds]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Birthday Countdown"
      className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#3A2B34] via-[#2B2027] to-[#21171D] px-4 py-6 sm:px-8 sm:py-8"
    >
      {/* Ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EDA9BE]/12 blur-[120px] sm:h-[660px] sm:w-[660px]"
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top minimal bar */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 shrink-0">
        <span className="font-display text-base font-semibold text-[#CBBAC2] sm:text-lg">
          {profile.appTitle}
        </span>

        <div className="flex items-center gap-3">
          <SoundToggle showLabel />
          <button
            type="button"
            onClick={() => {
              soundEngine.unlockAndStartBirthdayMusic();
              onEnterSite();
            }}
            className="text-sm font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer px-2 py-1"
          >
            تخطي
          </button>
        </div>
      </div>

      {/* Main English Countdown Stage */}
      <motion.div
        dir="ltr"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 mx-auto my-auto flex w-full max-w-4xl flex-col items-center py-6 text-center"
      >
        <p className="text-xs font-medium tracking-widest text-[#EDD194] sm:text-sm">
          {remaining.isToday ? 'December 15 · Happy Birthday' : 'Counting Every Moment'}
        </p>

        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-[#FAF3F5] text-balance sm:text-6xl md:text-7xl">
          {remaining.isToday ? (
            <>
              Her Special Day
              <span className="block text-[#EDA9BE]">is Here!</span>
            </>
          ) : (
            <>
              Her Special Day
              <span className="block text-[#EDA9BE]">is Coming</span>
            </>
          )}
        </h1>

        <p className="mt-4 max-w-lg text-sm italic text-[#CBBAC2] sm:text-base">
          Something beautiful is waiting for you, Mimi ♥
        </p>

        {/* 4 Large Countdown Cards */}
        <div className="mt-9 flex w-full max-w-3xl items-center justify-center gap-1.5 sm:gap-3.5 md:gap-5">
          {units.map((unit, idx) => (
            <div key={unit.label} className="flex items-center gap-1.5 sm:gap-3.5 md:gap-5">
              <div className="flex flex-col items-center">
                <div className="flex h-20 w-[4.5rem] items-center justify-center rounded-2xl border border-[#EDA9BE]/25 bg-[#362831]/75 shadow-[0_22px_55px_rgba(0,0,0,0.42)] backdrop-blur-md sm:h-28 sm:w-28 md:h-36 md:w-36">
                  <span className="font-display text-3xl font-bold tracking-tight text-[#FAF3F5] tabular-nums sm:text-5xl md:text-6xl">
                    {unit.value}
                  </span>
                </div>
                <span className="mt-3 text-xs font-medium tracking-wider text-[#CBBAC2] sm:text-sm">
                  {unit.label}
                </span>
              </div>

              {idx < units.length - 1 && (
                <span
                  aria-hidden="true"
                  className="-mt-7 font-display text-xl font-semibold text-[#EDA9BE]/55 sm:text-3xl"
                >
                  :
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Celebratory Footer Prompt & Open Her Gift CTA */}
        <div className="mt-10 flex flex-col items-center gap-4">
          <p className="text-xs font-medium text-[#CBBAC2] sm:text-sm">
            {remaining.isToday
              ? `Today is Mimi's ${remaining.turningAge}th Birthday — a celebration from Abdulrahman`
              : `December 15 · Celebrating Mimi turning ${remaining.turningAge}`}
          </p>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlockAndStartBirthdayMusic();
              soundEngine.playSoftChime();
              onEnterSite();
            }}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-[#EDD194]/40 bg-[#EDD194] px-8 py-3 text-sm font-bold text-[#2B2027] shadow-[0_12px_32px_rgba(237,209,148,0.22)] transition-colors hover:bg-[#F4DCA6] cursor-pointer sm:text-base"
          >
            <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Open Her Gift</span>
          </button>
        </div>
      </motion.div>

      {/* Bottom quiet signature */}
      <div dir="ltr" className="relative z-20 text-center text-xs text-[#CBBAC2] shrink-0">
        Made with warmth by Abdulrahman for Mimi
      </div>
    </div>
  );
}
