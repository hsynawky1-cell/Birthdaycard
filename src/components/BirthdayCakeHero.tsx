import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, MailOpen, RotateCcw } from 'lucide-react';
import { GiftProfile } from '../types';
import { getBirthdayDetails } from '../utils/age';
import { soundEngine } from '../utils/soundEngine';
import { SoundToggle } from './SoundToggle';

interface BirthdayCakeHeroProps {
  profile: GiftProfile;
  onContinueToLetter: () => void;
}

const CONFETTI_PIECES = [
  { x: '12%', y: '18%', size: 8, color: '#EDA9BE', delay: 0 },
  { x: '22%', y: '34%', size: 6, color: '#EDD194', delay: 0.12 },
  { x: '34%', y: '14%', size: 7, color: '#F5CEDB', delay: 0.05 },
  { x: '68%', y: '16%', size: 8, color: '#EDD194', delay: 0.08 },
  { x: '78%', y: '30%', size: 6, color: '#EDA9BE', delay: 0.15 },
  { x: '86%', y: '20%', size: 7, color: '#FAF3F5', delay: 0.04 },
  { x: '18%', y: '56%', size: 6, color: '#FAF3F5', delay: 0.1 },
  { x: '82%', y: '52%', size: 8, color: '#EDD194', delay: 0.07 },
];

export function BirthdayCakeHero({ profile, onContinueToLetter }: BirthdayCakeHeroProps) {
  const [candlesBlownOut, setCandlesBlownOut] = useState(false);

  const birthday = useMemo(
    () => getBirthdayDetails(profile.birthDate),
    [profile.birthDate]
  );

  const handleBlowCandles = () => {
    soundEngine.unlockAndStartBirthdayMusic();
    soundEngine.playBlowCandlesSound();
    setCandlesBlownOut(true);
  };

  const handleRelight = () => {
    soundEngine.unlockAndStartBirthdayMusic();
    setCandlesBlownOut(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`مقدمة عيد ميلاد ${profile.recipientName}`}
      className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#33262E] via-[#2B2027] to-[#241A20] px-5 py-6 sm:px-8 sm:py-8"
    >
      {/* Subtle warm radial ambient glow matching Momento aesthetic */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EDA9BE]/10 blur-[100px] sm:h-[560px] sm:w-[560px]"
      />

      {/* Gentle ambient floating specks */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {CONFETTI_PIECES.map((piece, i) => (
          <motion.span
            key={i}
            style={{
              left: piece.x,
              top: piece.y,
              width: piece.size,
              height: piece.size,
              backgroundColor: piece.color,
            }}
            animate={
              candlesBlownOut
                ? {
                    y: [0, -28, 12],
                    opacity: [0.35, 0.95, 0.45],
                    scale: [1, 1.35, 1],
                  }
                : {
                    y: [0, -10, 0],
                    opacity: [0.25, 0.55, 0.25],
                  }
            }
            transition={{
              duration: candlesBlownOut ? 1.8 : 4.2,
              repeat: Infinity,
              delay: piece.delay,
              ease: 'easeInOut',
            }}
            className="absolute rounded-xs rotate-12"
          />
        ))}
      </div>

      {/* Top row: quiet title + sound toggle & skip link */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 shrink-0">
        <span className="font-display text-base font-semibold text-[#CBBAC2] sm:text-lg">
          {profile.appTitle}
        </span>

        <div className="flex items-center gap-3">
          <SoundToggle />
          <button
            type="button"
            onClick={() => {
              soundEngine.unlockAndStartBirthdayMusic();
              onContinueToLetter();
            }}
            className="text-sm font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer px-2 py-1"
          >
            تخطي
          </button>
        </div>
      </div>

      {/* Center Stage: Birthday Cake Ritual */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-2xl flex-col items-center py-6 text-center">
        <p className="text-xs font-medium tracking-wide text-[#CBBAC2] sm:text-sm">
          اللحظة الأجمل · إهداء من {profile.senderName}
        </p>

        <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-[#FAF3F5] sm:text-6xl">
          تمنّي <span className="text-[#EDA9BE]">أمنية</span> يا {profile.recipientName}
        </h1>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CBBAC2] sm:text-base">
          أغمضي عينيكِ، فكّري بشيء جميل يسعد قلبكِ، واتركي الباقي لمباركة ربنا.
        </p>

        {/* Interactive Pastel Pink Birthday Cake SVG */}
        <div
          onClick={!candlesBlownOut ? handleBlowCandles : undefined}
          className={`relative mt-7 w-full max-w-[280px] sm:max-w-[320px] ${
            !candlesBlownOut ? 'cursor-pointer' : ''
          }`}
          role={!candlesBlownOut ? 'button' : undefined}
          tabIndex={!candlesBlownOut ? 0 : undefined}
          aria-label={!candlesBlownOut ? 'اضغطي لإطفاء الشموع' : undefined}
          onKeyDown={(e) => {
            if (!candlesBlownOut && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              handleBlowCandles();
            }
          }}
        >
          <svg
            viewBox="0 0 340 270"
            className="h-auto w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.35)]"
            aria-label={`كيكة عيد ميلاد ${profile.recipientName} بعمر ${birthday.currentAge} سنة`}
          >
            {/* Porcelain Plate */}
            <ellipse cx="170" cy="242" rx="138" ry="18" fill="#EFE8EB" />
            <ellipse cx="170" cy="239" rx="122" ry="12" fill="#FFFFFF" />

            {/* Cake Body */}
            <path
              d="M66 135 L66 226 C66 239 274 239 274 226 L274 135 Z"
              fill="#DF98AF"
            />
            <path
              d="M210 135 L210 233 C248 232 274 229 274 226 L274 135 Z"
              fill="#D488A1"
              opacity="0.65"
            />

            {/* Top Frosting Ellipse */}
            <ellipse cx="170" cy="135" rx="104" ry="24" fill="#F3C1D0" />
            <ellipse cx="170" cy="133" rx="94" ry="19" fill="#F8D4DF" />

            {/* Cream Drips */}
            <path
              d="M78 142 C84 166 102 166 108 144 C118 158 134 156 142 146 C154 172 178 172 188 148 C198 162 216 160 226 146 C238 164 256 162 262 142 L262 135 L78 135 Z"
              fill="#F6DAE3"
            />

            {/* Tiny Decorative Sprinkles */}
            <circle cx="118" cy="132" r="3" fill="#EDD194" />
            <circle cx="222" cy="134" r="3" fill="#EDD194" />
            <circle cx="170" cy="144" r="2.8" fill="#FFFFFF" />
            <circle cx="144" cy="128" r="2.5" fill="#C97E97" />
            <circle cx="198" cy="129" r="2.5" fill="#C97E97" />

            {/* Live Age & Wish Text right on the front of the cake */}
            <text
              x="170"
              y="194"
              textAnchor="middle"
              fill="#FFF9FB"
              fontFamily="Readex Pro, Tajawal, sans-serif"
              fontWeight="700"
              fontSize="34"
            >
              {birthday.currentAge.toLocaleString('ar-EG')}
            </text>
            <text
              x="170"
              y="217"
              textAnchor="middle"
              fill="#FCEAF0"
              fontFamily="Tajawal, sans-serif"
              fontWeight="500"
              fontSize="14"
            >
              سنة · تمنّي أمنية
            </text>

            {/* 3 Striped Candles */}
            {[116, 170, 224].map((cx, idx) => (
              <g key={cx}>
                <ellipse cx={cx} cy="130" rx="7" ry="2.5" fill="#D488A1" opacity="0.55" />
                <rect x={cx - 5} y="74" width="10" height="56" rx="3" fill="#FFF7F9" />
                <path
                  d={`M${cx - 5} 86 L${cx + 5} 80 L${cx + 5} 87 L${cx - 5} 93 Z`}
                  fill="#B05670"
                  opacity="0.7"
                />
                <path
                  d={`M${cx - 5} 102 L${cx + 5} 96 L${cx + 5} 103 L${cx - 5} 109 Z`}
                  fill="#B05670"
                  opacity="0.7"
                />
                <path
                  d={`M${cx - 5} 118 L${cx + 5} 112 L${cx + 5} 119 L${cx - 5} 125 Z`}
                  fill="#B05670"
                  opacity="0.7"
                />
                <line
                  x1={cx}
                  y1="67"
                  x2={cx}
                  y2="74"
                  stroke="#5E4A54"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                {!candlesBlownOut ? (
                  <g className="animate-candle-flame" style={{ animationDelay: `${idx * 0.22}s` }}>
                    <ellipse cx={cx} cy="56" rx="14" ry="18" fill="#EDD194" opacity="0.26" />
                    <path
                      d={`M${cx} 42 C${cx + 7} 52 ${cx + 6} 66 ${cx} 67 C${cx - 6} 66 ${cx - 7} 52 ${cx} 42 Z`}
                      fill="#F7C96E"
                    />
                    <path
                      d={`M${cx} 50 C${cx + 3.5} 56 ${cx + 3} 64 ${cx} 65 C${cx - 3} 64 ${cx - 3.5} 56 ${cx} 50 Z`}
                      fill="#FFF8DD"
                    />
                  </g>
                ) : (
                  <motion.path
                    initial={{ opacity: 0.6, y: 0 }}
                    animate={{ opacity: 0, y: -22 }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    d={`M${cx} 64 Q${cx - 6} 52 ${cx + 3} 42 Q${cx + 8} 34 ${cx - 2} 26`}
                    fill="none"
                    stroke="#CBBAC2"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </g>
            ))}
          </svg>
        </div>

        {/* Dynamic Age Metadata derived from 2010-12-15 */}
        <p className="mt-4 text-xs text-[#CBBAC2] tabular-nums sm:text-sm">
          تاريخ الميلاد: {birthday.formattedBirthDate} · العمر الحالي:{' '}
          {birthday.currentAge.toLocaleString('ar-EG')} سنة
          {!birthday.isBirthdayToday &&
            ` (وتكملين ${birthday.upcomingAge.toLocaleString('ar-EG')} سنة بعد ${birthday.daysUntilBirthday.toLocaleString('ar-EG')} ${
              birthday.daysUntilBirthday === 2 ? 'يومين' : 'أيام'
            })`}
          {birthday.isBirthdayToday && ' · كل عام وأنتِ بألف خير'}
        </p>

        {/* Action Area */}
        <div className="mt-7 flex flex-col items-center gap-4">
          <AnimatePresence mode="wait">
            {!candlesBlownOut ? (
              <motion.button
                key="blow-btn"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                type="button"
                onClick={handleBlowCandles}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#EDD194] px-7 py-3 text-sm font-bold text-[#2B2027] shadow-[0_10px_28px_rgba(237,209,148,0.2)] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
              >
                <Flame className="h-4 w-4" aria-hidden="true" />
                أطفئي الشموع يا {profile.recipientName}
              </motion.button>
            ) : (
              <motion.div
                key="wished-state"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-4"
              >
                <p className="font-display text-lg font-semibold text-[#EDA9BE] sm:text-xl">
                  بارك الله لكِ في عمركِ وحقق كل أمنياتكِ يا أحلى بنوته وشطورتي 🤍
                </p>

                <div className="flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlockAndStartBirthdayMusic();
                      soundEngine.playSoftChime();
                      onContinueToLetter();
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#EDD194] px-6 py-3 text-sm font-bold text-[#2B2027] shadow-[0_10px_28px_rgba(237,209,148,0.22)] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
                  >
                    <MailOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      اقرئي رسالتكِ يا وردة الدنيا وشمس ديسمبر من {profile.senderName}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRelight}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#52404B] bg-[#382A33] px-4 py-2.5 text-xs font-medium text-[#FAF3F5] transition-colors hover:bg-[#463540] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    إشعال الشموع مجدداً
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom quiet signature */}
      <div className="relative z-10 text-center text-xs text-[#CBBAC2] shrink-0">
        {profile.senderName} · إلى {profile.recipientName}
      </div>
    </div>
  );
}
