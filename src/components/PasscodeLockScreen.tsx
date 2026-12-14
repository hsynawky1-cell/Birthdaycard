import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Delete, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface PasscodeLockScreenProps {
  appTitle: string;
  recipientName: string;
  senderName: string;
  onUnlock: () => void;
}

const PASSCODE = '2010121583';

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

function KawaiiHappyCharacterSVG() {
  return (
    <svg viewBox="0 0 180 140" className="mx-auto h-32 w-40 drop-shadow-sm" aria-hidden="true">
      {/* Floating cute hearts & sparkles */}
      <path
        d="M28 52 C22 44 12 49 16 58 C19 64 28 70 28 70 C28 70 37 64 40 58 C44 49 34 44 28 52 Z"
        fill="#FCE3EC"
        stroke="#C47C96"
        strokeWidth="2"
      />
      <path
        d="M150 42 C145 36 138 40 141 47 C143 52 150 56 150 56 C150 56 157 52 159 47 C162 40 155 36 150 42 Z"
        fill="#FBE192"
        stroke="#C48F4B"
        strokeWidth="1.8"
      />
      <path
        d="M153 84 C146 74 134 79 139 90 C142 97 153 104 153 104 C153 104 164 97 167 90 C172 79 160 74 153 84 Z"
        fill="#9AD9F7"
        stroke="#629BC2"
        strokeWidth="1.8"
      />

      {/* Left & Right Floppy Bunny/Puppy Ears */}
      <ellipse
        cx="40"
        cy="60"
        rx="22"
        ry="13"
        transform="rotate(-22 40 60)"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />
      <ellipse
        cx="140"
        cy="60"
        rx="22"
        ry="13"
        transform="rotate(22 140 60)"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />

      {/* Cute Chubby Body & Paws */}
      <ellipse
        cx="90"
        cy="108"
        rx="26"
        ry="20"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />
      <ellipse cx="64" cy="116" rx="10" ry="7" fill="#FFFFFF" stroke="#6A5A63" strokeWidth="2.3" />
      <ellipse cx="116" cy="116" rx="10" ry="7" fill="#FFFFFF" stroke="#6A5A63" strokeWidth="2.3" />

      {/* Big Cute Head */}
      <ellipse
        cx="90"
        cy="66"
        rx="42"
        ry="31"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />

      {/* Rosy Cheeks */}
      <ellipse cx="62" cy="73" rx="8" ry="5" fill="#F8A8C0" opacity="0.75" />
      <ellipse cx="118" cy="73" rx="8" ry="5" fill="#F8A8C0" opacity="0.75" />

      {/* Sparkling Star Eyes */}
      <circle cx="71" cy="64" r="7.5" fill="#73BFE8" />
      <circle cx="109" cy="64" r="7.5" fill="#73BFE8" />
      <circle cx="69" cy="61.5" r="2.6" fill="#FFFFFF" />
      <circle cx="107" cy="61.5" r="2.6" fill="#FFFFFF" />
      <circle cx="73" cy="66.5" r="1.4" fill="#FFFFFF" />
      <circle cx="111" cy="66.5" r="1.4" fill="#FFFFFF" />

      {/* Happy Little Mouth */}
      <path
        d="M84 72 Q90 83 96 72 Z"
        fill="#F48AA8"
        stroke="#6A5A63"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M84 72 Q87 74 90 71 Q93 74 96 72" fill="none" stroke="#6A5A63" strokeWidth="1.8" />

      {/* Little Ribbon on Ear */}
      <path
        d="M124 38 L133 32 L132 43 Z M141 37 L132 43 L133 32 Z"
        fill="#F59AB8"
        stroke="#B35C7A"
        strokeWidth="1.4"
      />
      <circle cx="132" cy="38" r="2.6" fill="#FBE0EC" stroke="#B35C7A" strokeWidth="1.2" />
    </svg>
  );
}

function KawaiiSadCharacterSVG() {
  return (
    <svg viewBox="0 0 180 140" className="mx-auto h-32 w-40 drop-shadow-sm" aria-hidden="true">
      {/* Little worried clouds / symbols */}
      <path
        d="M28 42 Q32 34 36 42 Q38 48 32 50 Q26 48 28 42 Z"
        fill="#A8D8F5"
        stroke="#629BC2"
        strokeWidth="1.6"
      />
      <path
        d="M148 44 L156 52 M156 44 L148 52"
        stroke="#D87895"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Droopy Floppy Ears */}
      <ellipse
        cx="41"
        cy="74"
        rx="13"
        ry="23"
        transform="rotate(24 41 74)"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />
      <ellipse
        cx="139"
        cy="74"
        rx="13"
        ry="23"
        transform="rotate(-24 139 74)"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />

      {/* Body & Paws */}
      <ellipse
        cx="90"
        cy="110"
        rx="25"
        ry="18"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />
      <ellipse cx="75" cy="98" rx="8" ry="6" fill="#FFFFFF" stroke="#6A5A63" strokeWidth="2.2" />
      <ellipse cx="105" cy="98" rx="8" ry="6" fill="#FFFFFF" stroke="#6A5A63" strokeWidth="2.2" />

      {/* Head */}
      <ellipse
        cx="90"
        cy="66"
        rx="41"
        ry="30"
        fill="#FFFFFF"
        stroke="#6A5A63"
        strokeWidth="2.5"
      />

      {/* Band-aid sticker on cheek */}
      <rect
        x="110"
        y="46"
        width="16"
        height="7"
        rx="3"
        transform="rotate(22 110 46)"
        fill="#FAD4DE"
        stroke="#C97B92"
        strokeWidth="1.2"
      />

      {/* Shy Pouting > < Eyes */}
      <path
        d="M62 60 L74 65 L62 70"
        fill="none"
        stroke="#6A5A63"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M118 60 L106 65 L118 70"
        fill="none"
        stroke="#6A5A63"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Blush */}
      <ellipse cx="63" cy="75" rx="7" ry="4" fill="#F8A8C0" opacity="0.7" />
      <ellipse cx="117" cy="75" rx="7" ry="4" fill="#F8A8C0" opacity="0.7" />

      {/* Tiny Wavy Sad Mouth */}
      <path
        d="M84 77 Q90 72 96 77"
        fill="none"
        stroke="#6A5A63"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PasscodeLockScreen({
  appTitle,
  recipientName,
  senderName,
  onUnlock,
}: PasscodeLockScreenProps) {
  const [code, setCode] = useState('');
  const [showDigits, setShowDigits] = useState(true);
  const [popupState, setPopupState] = useState<'idle' | 'success' | 'error'>('idle');
  const [isMuted, setIsMuted] = useState(() => soundEngine.getMuted());

  useEffect(() => {
    return soundEngine.subscribe(setIsMuted);
  }, []);

  const attemptUnlock = useCallback((candidate: string) => {
    if (candidate === PASSCODE) {
      soundEngine.unlockAndStartBirthdayMusic();
      soundEngine.playSoftChime();
      setPopupState('success');
      return;
    }
    setPopupState('error');
  }, []);

  const handleDigitPress = useCallback(
    (digit: string) => {
      if (popupState !== 'idle') return;
      soundEngine.playTypewriterTick();
      setCode((prev) => {
        if (prev.length >= PASSCODE.length) return prev;
        const next = prev + digit;
        if (next.length === PASSCODE.length) {
          window.setTimeout(() => {
            attemptUnlock(next);
          }, 160);
        }
        return next;
      });
    },
    [attemptUnlock, popupState]
  );

  const handleBackspace = useCallback(() => {
    if (popupState !== 'idle') return;
    setCode((prev) => prev.slice(0, -1));
  }, [popupState]);

  const handleClear = useCallback(() => {
    if (popupState !== 'idle') return;
    setCode('');
  }, [popupState]);

  const handleRetryError = useCallback(() => {
    setPopupState('idle');
    setCode('');
  }, []);

  const handleProceed = useCallback(() => {
    soundEngine.unlockAndStartBirthdayMusic();
    soundEngine.playSoftChime();
    onUnlock();
  }, [onUnlock]);

  // Keyboard support for desktop/laptops
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (popupState === 'success') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleProceed();
        }
        return;
      }
      if (popupState === 'error') {
        if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
          e.preventDefault();
          handleRetryError();
        }
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitPress(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter' && code.length > 0) {
        e.preventDefault();
        attemptUnlock(code);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    attemptUnlock,
    code,
    handleBackspace,
    handleDigitPress,
    handleProceed,
    handleRetryError,
    popupState,
  ]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`قفل ${appTitle}`}
      className="fixed inset-0 z-[60] flex h-[100dvh] w-screen flex-col justify-between overflow-y-auto px-4 py-5 sm:px-8 sm:py-7"
      style={{
        backgroundColor: '#F5C9D8',
        backgroundImage: `
          linear-gradient(90deg, rgba(255, 255, 255, 0.28) 50%, transparent 50%),
          linear-gradient(rgba(255, 255, 255, 0.28) 50%, transparent 50%),
          linear-gradient(90deg, rgba(226, 134, 165, 0.16) 50%, transparent 50%),
          linear-gradient(rgba(226, 134, 165, 0.16) 50%, transparent 50%)
        `,
        backgroundSize: '64px 64px',
        backgroundPosition: '0 0, 0 0, 32px 32px, 32px 32px',
      }}
    >
      {/* Top minimal row */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1100px] items-center justify-between gap-4 shrink-0">
        <span className="font-display text-base font-bold text-[#7A304C] sm:text-lg">
          {appTitle}
        </span>

        <button
          type="button"
          onClick={() => soundEngine.toggleMute()}
          aria-label={isMuted ? 'تشغيل الصوت الهادئ' : 'كتم الصوت'}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DF99B2] bg-[#FFF8FA]/80 px-3 py-1.5 text-xs font-semibold text-[#7A304C] hover:bg-[#FFF8FA] cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4 text-[#C4557D]" aria-hidden="true" />
          )}
          <span>{isMuted ? 'مكتوم' : 'صوت هادئ'}</span>
        </button>
      </div>

      {/* Center Cute Pastel Lock Stage */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto my-auto flex w-full max-w-lg flex-col items-center py-4 text-center"
      >
        <p className="text-xs font-semibold text-[#944261] sm:text-sm">
          بوابة لطيفة · مخصصة لـ {recipientName} و{senderName} فقط
        </p>

        <h1 className="mt-2 font-display text-3xl font-bold text-[#8A3253] drop-shadow-[0_2px_0_rgba(255,255,255,0.75)] sm:text-4xl">
          أدخلي الرمز السرّي
        </h1>

        {/* 10 Individual Cute Rounded Digit Boxes */}
        <div className="mt-5 flex flex-col items-center gap-2.5">
          <div dir="ltr" className="grid grid-cols-5 gap-2 sm:grid-cols-10 sm:gap-2">
            {Array.from({ length: PASSCODE.length }, (_, idx) => {
              const char = code[idx];
              const isFilled = Boolean(char);
              return (
                <div
                  key={idx}
                  className={`flex h-11 w-10 items-center justify-center rounded-xl border-2 font-display text-lg font-bold tabular-nums transition-all sm:h-12 sm:w-10 ${
                    isFilled
                      ? 'border-[#C96488] bg-[#FFF9FB] text-[#8A3253] shadow-[0_3px_0_#D885A3]'
                      : 'border-[#E09CB4] bg-[#FCEEF3]/90 text-[#CFA0B0] shadow-[0_3px_0_#E6ADC1]'
                  }`}
                >
                  {isFilled ? (showDigits ? char : '♥') : ''}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#7D3651]">
            <span>
              تلميح: عيد ميلاد {recipientName} مع رقم {senderName} المميّز
            </span>
            <button
              type="button"
              onClick={() => setShowDigits((prev) => !prev)}
              className="inline-flex items-center gap-1 font-semibold text-[#9D3F62] underline underline-offset-4 cursor-pointer"
            >
              {showDigits ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  إخفاء
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  إظهار
                </>
              )}
            </button>
          </div>
        </div>

        {/* Cute Pastel Rounded Keypad Container */}
        <div className="mt-6 w-full max-w-[300px] rounded-3xl border-2 border-[#DD92AD] bg-[#FCEFF4]/95 p-4 shadow-[0_14px_34px_rgba(166,78,110,0.18)] sm:max-w-[320px] sm:p-5">
          <div dir="ltr" className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {KEYPAD_ROWS.flat().map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigitPress(digit)}
                className="flex h-12 items-center justify-center rounded-2xl border-2 border-[#E39BB5] bg-[#FFF9FB] font-display text-xl font-bold text-[#8A3253] tabular-nums shadow-[0_3px_0_#E39BB5] transition-transform duration-100 hover:bg-[#FDEBF1] active:translate-y-[2px] active:shadow-none cursor-pointer sm:h-13"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              className="flex h-12 items-center justify-center rounded-2xl border-2 border-[#E39BB5] bg-[#F7DCE6] text-xs font-bold text-[#7A304C] shadow-[0_3px_0_#E39BB5] transition-transform duration-100 hover:bg-[#F4CFD9] active:translate-y-[2px] active:shadow-none cursor-pointer sm:h-13"
            >
              مسح
            </button>

            <button
              type="button"
              onClick={() => handleDigitPress('0')}
              className="flex h-12 items-center justify-center rounded-2xl border-2 border-[#E39BB5] bg-[#FFF9FB] font-display text-xl font-bold text-[#8A3253] tabular-nums shadow-[0_3px_0_#E39BB5] transition-transform duration-100 hover:bg-[#FDEBF1] active:translate-y-[2px] active:shadow-none cursor-pointer sm:h-13"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="حذف رقم"
              className="flex h-12 items-center justify-center rounded-2xl border-2 border-[#E39BB5] bg-[#F7DCE6] text-[#7A304C] shadow-[0_3px_0_#E39BB5] transition-transform duration-100 hover:bg-[#F4CFD9] active:translate-y-[2px] active:shadow-none cursor-pointer sm:h-13"
            >
              <Delete className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Bottom quiet signature */}
      <div className="relative z-10 text-center text-xs font-medium text-[#863B57] shrink-0">
        {senderName} · إلى أحلى بنوته {recipientName}
      </div>

      {/* Cute Pop-up Reaction Card for Success AND Error */}
      <AnimatePresence>
        {popupState !== 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#78314C]/35 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={
                popupState === 'error'
                  ? { scale: 0.9, x: -10 }
                  : { scale: 0.85, opacity: 0, y: 12 }
              }
              animate={
                popupState === 'error'
                  ? { scale: 1, x: [0, -10, 10, -6, 6, 0] }
                  : { scale: 1, opacity: 1, y: 0 }
              }
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xs rounded-3xl border-2 border-[#E08CA9] bg-[#FFFBFD] p-6 text-center shadow-[0_24px_60px_rgba(122,48,76,0.28)] sm:max-w-sm sm:p-7"
            >
              {popupState === 'success' ? (
                <>
                  <h2 className="font-display text-xl font-bold text-[#8A3253] sm:text-2xl">
                    تم السماح بالدخول!
                  </h2>

                  <div className="my-3">
                    <KawaiiHappyCharacterSVG />
                  </div>

                  <p className="text-sm font-medium leading-relaxed text-[#7D4B5E]">
                    أحسنتِ يا شطورتي {recipientName}! أهلاً بكِ في مفاجأتكِ الجميلة.
                  </p>

                  <button
                    type="button"
                    onClick={handleProceed}
                    className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl border-2 border-[#C4597E] bg-[#E87A9F] px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#B94D72] transition-transform hover:bg-[#DC6E93] active:translate-y-[2px] active:shadow-none cursor-pointer"
                  >
                    متابعة الدخول
                  </button>
                </>
              ) : (
                <>
                  <h2 className="font-display text-xl font-bold text-[#9C3555] sm:text-2xl">
                    أوبس… الرمز غير صحيح!
                  </h2>

                  <div className="my-3">
                    <KawaiiSadCharacterSVG />
                  </div>

                  <p className="text-sm font-medium leading-relaxed text-[#7D4B5E]">
                    هذا المكان خاص بـ {recipientName} و{senderName} فقط. حاولي مرة أخرى!
                  </p>

                  <button
                    type="button"
                    onClick={handleRetryError}
                    className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl border-2 border-[#C97B92] bg-[#FCE4EC] px-6 py-2.5 text-sm font-bold text-[#8A3253] shadow-[0_4px_0_#D88EA6] transition-transform hover:bg-[#F9D6E2] active:translate-y-[2px] active:shadow-none cursor-pointer"
                  >
                    إعادة المحاولة
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
