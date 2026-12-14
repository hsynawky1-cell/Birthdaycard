import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { IntroPhotoStep } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';
import { SoundToggle } from './SoundToggle';

interface IntroCountdownOverlayProps {
  recipientName: string;
  senderName: string;
  appTitle: string;
  introPhotos: IntroPhotoStep[];
  onComplete: () => void;
}

interface FloatingParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  isHeart: boolean;
  color: string;
}

interface PhotoPosition {
  desktopStyle: React.CSSProperties;
  mobileStyle: React.CSSProperties;
}

const PARTICLE_COLORS = [
  'rgba(237, 169, 190, 0.30)',
  'rgba(237, 209, 148, 0.28)',
  'rgba(248, 212, 223, 0.24)',
  'rgba(203, 186, 194, 0.22)',
];

function randRange(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

export function IntroCountdownOverlay({
  recipientName,
  senderName,
  appTitle,
  introPhotos,
  onComplete,
}: IntroCountdownOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const photoPositions = useMemo<PhotoPosition[]>(() => {
    const startLeft = Math.random() > 0.5;
    return [
      {
        desktopStyle: startLeft
          ? { top: `${randRange(14, 24)}%`, left: `${randRange(8, 18)}%` }
          : { top: `${randRange(14, 24)}%`, right: `${randRange(8, 18)}%` },
        mobileStyle: startLeft
          ? { top: `${randRange(10, 15)}%`, left: `${randRange(8, 22)}%` }
          : { top: `${randRange(10, 15)}%`, right: `${randRange(8, 22)}%` },
      },
      {
        desktopStyle: startLeft
          ? { top: `${randRange(42, 54)}%`, left: `${randRange(18, 28)}%` }
          : { top: `${randRange(42, 54)}%`, right: `${randRange(18, 28)}%` },
        mobileStyle: startLeft
          ? { bottom: `${randRange(12, 18)}%`, left: `${randRange(16, 30)}%` }
          : { bottom: `${randRange(12, 18)}%`, right: `${randRange(16, 30)}%` },
      },
      {
        desktopStyle: startLeft
          ? { top: `${randRange(22, 34)}%`, right: `${randRange(10, 20)}%` }
          : { top: `${randRange(22, 34)}%`, left: `${randRange(10, 20)}%` },
        mobileStyle: startLeft
          ? { top: `${randRange(12, 18)}%`, right: `${randRange(10, 24)}%` }
          : { top: `${randRange(12, 18)}%`, left: `${randRange(10, 24)}%` },
      },
    ];
  }, []);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let particles: FloatingParticle[] = [];

    const createParticles = (width: number, height: number) => {
      const count = width < 640 ? 22 : width < 1024 ? 34 : 46;
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 3 + Math.random() * 5.5,
        speedY: 0.28 + Math.random() * 0.42,
        driftX: 0.18 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.4 + Math.random() * 0.45,
        isHeart: idx % 5 === 0,
        color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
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

    const drawParticles = (time: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.y += p.speedY;
          p.x += Math.sin(time * 0.0008 + p.phase) * p.driftX;

          if (p.y - 20 > height) {
            p.y = -20;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
        }

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.isHeart) {
          ctx.font = `${Math.round(p.radius * 2.2)}px "Tajawal", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('♥', p.x, p.y);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawParticles);
      }
    };

    animationFrameId = window.requestAnimationFrame(drawParticles);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', setupCanvas);
    };
  }, []);

  const handleAdvance = () => {
    soundEngine.unlockAndStartBirthdayMusic();
    soundEngine.playSoftChime();
    if (stepIndex >= 3) {
      onComplete();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  const currentNumber = stepIndex === 0 ? '3' : stepIndex === 1 ? '2' : stepIndex === 2 ? '1' : null;
  const activePhotoIndex = stepIndex >= 1 && stepIndex <= 3 ? stepIndex - 1 : -1;
  const activePhoto = activePhotoIndex >= 0 ? introPhotos[activePhotoIndex] : null;
  const activePos = activePhotoIndex >= 0 ? photoPositions[activePhotoIndex] : null;

  return (
    <div
      onClick={handleAdvance}
      className="fixed inset-0 z-50 flex h-[100dvh] w-screen cursor-pointer select-none flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#33262E] via-[#2B2027] to-[#241A20] px-5 py-6 sm:px-8 sm:py-8"
      role="dialog"
      aria-modal="true"
      aria-label={`مقدمة ${appTitle}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top row: quiet title + sound toggle & plain skip link */}
      <div className="relative z-20 flex w-full max-w-[1200px] items-center justify-between gap-4">
        <span className="font-display text-base font-semibold text-[#CBBAC2] sm:text-lg">
          {appTitle}
        </span>

        <div className="flex items-center gap-3">
          <SoundToggle />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.unlockAndStartBirthdayMusic();
              onComplete();
            }}
            className="text-sm font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer px-2 py-1"
          >
            تخطي
          </button>
        </div>
      </div>

      {/* Floating Unframed Photo at Random / Adjacent Position */}
      <AnimatePresence mode="wait">
        {activePhoto && activePos && (
          <motion.div
            key={`floating-photo-${activePhotoIndex}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={isMobile ? activePos.mobileStyle : activePos.desktopStyle}
            className="pointer-events-none absolute z-10 w-36 overflow-hidden rounded-lg shadow-[0_18px_40px_rgba(0,0,0,0.45)] sm:w-48 md:w-60 lg:w-64"
          >
            <ResilientImage
              src={activePhoto.imageUrl}
              alt={activePhoto.caption}
              fallbackTitle={activePhoto.caption}
              className="aspect-[3/4] w-full object-cover object-top"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Stage: Oversized Numbers or Clean Welcome Message */}
      <div className="relative z-20 flex flex-1 w-full items-center justify-center pointer-events-none">
        <AnimatePresence mode="wait">
          {currentNumber !== null ? (
            <motion.div
              key={`num-${currentNumber}`}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <span
                className="block font-display font-bold leading-none text-[#EDA9BE] tabular-nums drop-shadow-[0_14px_34px_rgba(237,169,190,0.24)]"
                style={{ fontSize: 'clamp(9.5rem, 34vw, 18.5rem)' }}
              >
                {currentNumber}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="welcome-text"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-lg text-center px-4"
            >
              <p className="text-sm font-medium text-[#EDD194] sm:text-base">
                إهداء من {senderName}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold leading-snug text-[#FAF3F5] text-balance sm:text-5xl">
                إلى أحلى بنوته وشطورتي {recipientName}
              </h2>
              <p className="mt-3 text-base text-[#CBBAC2] sm:text-lg">
                أهلاً بكِ في {appTitle}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom plain unboxed text instruction */}
      <div className="relative z-20 flex flex-col items-center gap-1.5 text-center">
        <p className="text-sm font-medium text-[#FAF3F5]">
          {stepIndex < 3 ? `اضغطي على الرقم للمتابعة` : `اضغطي للانتقال إلى كيكة عيد الميلاد`}
        </p>
        <p className="text-xs text-[#CBBAC2]">
          {senderName} · إلى {recipientName}
        </p>
      </div>
    </div>
  );
}
