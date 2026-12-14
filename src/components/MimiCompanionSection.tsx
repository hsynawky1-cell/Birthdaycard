import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  Crown,
  Hand,
  Heart,
  ImagePlus,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getStudyRank, StudyGardenData } from '../hooks/useStudyAndAlarms';

export type CompanionMood =
  | 'happy'
  | 'proud'
  | 'cheering'
  | 'thinking'
  | 'loving'
  | 'prayerful';

export type CompanionGesture =
  | 'wave'
  | 'clap'
  | 'heart_send'
  | 'sparkle_crown'
  | 'study_salute'
  | 'smile_nod';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imagePreview?: string;
  mood?: CompanionMood;
  gesture?: CompanionGesture;
  gestureLabel?: string;
  timeLabel: string;
}

interface MimiCompanionSectionProps {
  recipientName: string;
  senderName: string;
  senderAvatarUrl?: string;
  onUpdateSenderAvatar: (avatarUrl: string | undefined) => void;
  garden: StudyGardenData;
}

const CHAT_STORAGE_KEY = 'fajr_december_companion_chat_v1';

const DEFAULT_SUGGESTED_CHIPS = [
  'أنا أدرس الآن واحتاج تشجيع',
  'ساعدني أفهم درس صعب',
  'احكي لي كلام حلو من قلبك',
];

function compressAvatarFile(file: File, maxDim = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('READ_FAILED'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('EMPTY_IMAGE'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function getGestureMeta(gesture: CompanionGesture): {
  emoji: string;
  animClass: string;
  ringColor: string;
  particles: string[];
} {
  switch (gesture) {
    case 'wave':
      return {
        emoji: '👋',
        animClass: 'animate-companion-wave',
        ringColor: '#EDA9BE',
        particles: ['👋', '✨', '🌸'],
      };
    case 'clap':
      return {
        emoji: '👏',
        animClass: 'animate-companion-cheer',
        ringColor: '#EDD194',
        particles: ['👏', '🌟', '🎉'],
      };
    case 'heart_send':
      return {
        emoji: '🤍',
        animClass: 'animate-companion-cheer',
        ringColor: '#F48FB1',
        particles: ['🤍', '💖', '✨'],
      };
    case 'sparkle_crown':
      return {
        emoji: '👑',
        animClass: 'animate-companion-cheer',
        ringColor: '#EDD194',
        particles: ['👑', '✨', '💫'],
      };
    case 'study_salute':
      return {
        emoji: '📚',
        animClass: 'animate-companion-float',
        ringColor: '#9BE2B6',
        particles: ['📖', '⭐', '🌸'],
      };
    case 'smile_nod':
    default:
      return {
        emoji: '😊',
        animClass: 'animate-companion-float',
        ringColor: '#EDA9BE',
        particles: ['✨', '🌸', '🤍'],
      };
  }
}

export function MimiCompanionSection({
  recipientName,
  senderName,
  senderAvatarUrl,
  onUpdateSenderAvatar,
  garden,
}: MimiCompanionSectionProps) {
  const rank = useMemo(() => getStudyRank(garden.totalMinutes), [garden.totalMinutes]);
  const bloomedCount = useMemo(
    () => garden.gardenPlots.filter((p) => p.stage === 3).length,
    [garden.gardenPlots]
  );

  const buildWelcomeMessage = (): ChatMessage => ({
    id: 'msg-welcome',
    role: 'assistant',
    text: `أهلاً بأحلى بنوته وشطورتي ${recipientName}! أنا ${senderName} يمّج هنا دايماً — نسولف سوية، أساعدج بأي درس أو سؤال، وأشجعج بكل خطوة حتى تصيرين أسعد وأنجح غزالة بالدنيا 🤍`,
    mood: 'happy',
    gesture: 'wave',
    gestureLabel: 'يلوّح لكِ بابتسامة دافئة',
    timeLabel: 'الآن',
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [buildWelcomeMessage()];
  });

  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<{
    previewUrl: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [suggestedChips, setSuggestedChips] = useState<string[]>(DEFAULT_SUGGESTED_CHIPS);
  const [activeMood, setActiveMood] = useState<CompanionMood>('happy');
  const [activeGesture, setActiveGesture] = useState<CompanionGesture>('wave');
  const [gestureLabel, setGestureLabel] = useState('يلوّح لكِ بابتسامة دافئة');
  const [burstKey, setBurstKey] = useState(1);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const serializable = messages.slice(-24).map((m) => ({
        ...m,
        imagePreview: undefined, // keep localStorage compact
      }));
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const triggerReaction = (
    mood: CompanionMood,
    gesture: CompanionGesture,
    label: string
  ) => {
    setActiveMood(mood);
    setActiveGesture(gesture);
    setGestureLabel(label);
    setBurstKey((k) => k + 1);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarFile(file, 480);
      onUpdateSenderAvatar(compressed);
      triggerReaction('proud', 'sparkle_crown', 'تألّقت صورتكِ مع ميمي!');
    } catch {
      setErrorBanner('تعذّر قراءة الصورة المختارة، جربي صورة أخرى.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAttachStudyImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarFile(file, 1024);
      const commaIdx = compressed.indexOf(',');
      const base64 = commaIdx >= 0 ? compressed.slice(commaIdx + 1) : compressed;
      setAttachedImage({
        previewUrl: compressed,
        base64,
        mimeType: 'image/jpeg',
      });
    } catch {
      setErrorBanner('تعذّر إرفاق الصورة، حاولي مرة ثانية.');
    } finally {
      e.target.value = '';
    }
  };

  const speakArabicMessage = (msgId: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (speakingMsgId === msgId) {
      synth.cancel();
      setSpeakingMsgId(null);
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const arabicVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar')) || null;
    if (arabicVoice) utterance.voice = arabicVoice;
    utterance.lang = arabicVoice?.lang || 'ar-SA';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    synth.speak(utterance);
  };

  const sendMessage = async (overrideText?: string) => {
    const textToSend = (overrideText ?? inputText).trim();
    const currentImage = attachedImage;
    if ((!textToSend && !currentImage) || isSending) return;

    setErrorBanner(null);
    const timeLabel = new Date().toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend || 'أرسلت لك صورة لتساعدني بها يا عبد الرحمن',
      imagePreview: currentImage?.previewUrl,
      timeLabel,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!overrideText) setInputText('');
    setAttachedImage(null);
    setIsSending(true);
    triggerReaction('thinking', 'study_salute', `${senderName} يفكّر ويرد عليكِ...`);

    try {
      const historyPayload = messages
        .filter((m) => m.id !== 'msg-welcome')
        .slice(-12)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const requestBody = JSON.stringify({
        message: userMsg.text,
        imageBase64: currentImage?.base64,
        imageMimeType: currentImage?.mimeType,
        history: historyPayload,
        recipientName,
        senderName,
        studyStats: {
          points: garden.points,
          totalMinutes: garden.totalMinutes,
          completedSessions: garden.completedSessions,
          rankTitle: rank.title,
          bloomedCount,
        },
      });

      const assistantId = `ai-${Date.now()}`;
      const replyTime = new Date().toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const extractVisibleAndReaction = (raw: string) => {
        const markerIdx = raw.indexOf('[REACTION:');
        if (markerIdx !== -1) {
          const visible = raw.slice(0, markerIdx).trim();
          const jsonPart = raw.slice(markerIdx + '[REACTION:'.length);
          const endBracket = jsonPart.lastIndexOf(']');
          const jsonStr = endBracket !== -1 ? jsonPart.slice(0, endBracket) : jsonPart;
          return { visible, jsonStr: endBracket !== -1 ? jsonStr : null };
        }
        const lastOpen = raw.lastIndexOf('[');
        if (lastOpen !== -1 && '[REACTION:'.startsWith(raw.slice(lastOpen))) {
          return { visible: raw.slice(0, lastOpen).trimEnd(), jsonStr: null };
        }
        return { visible: raw.trimStart(), jsonStr: null };
      };

      let replyText = '';
      let replyMood: CompanionMood = 'happy';
      let replyGesture: CompanionGesture = 'smile_nod';
      let replyGestureLabel = 'يرد عليكِ بكل محبة';
      let nextChips = suggestedChips;
      let streamSucceeded = false;

      // Attempt fast SSE stream with 14s timeout
      const streamController = new AbortController();
      const streamTimeout = window.setTimeout(() => streamController.abort(), 14000);

      try {
        const res = await fetch('/api/companion/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestBody,
          signal: streamController.signal,
        });

        if (res.ok && res.body) {
          let fullAccumulated = '';
          let bubbleCreated = false;
          let sseBuffer = '';

          const processSseChunk = (evBlock: string) => {
            const dataLines = evBlock
              .split(/\r?\n/)
              .filter((l) => l.startsWith('data: '))
              .map((l) => l.slice(6));
            for (const rawJson of dataLines) {
              let parsedEv: { type?: string; text?: string; error?: string };
              try {
                parsedEv = JSON.parse(rawJson);
              } catch {
                continue;
              }
              if (parsedEv.type === 'error') {
                throw new Error(parsedEv.error || 'حدث خطأ أثناء الاتصال بالذكاء الاصطناعي.');
              }
              if (parsedEv.type === 'chunk' && parsedEv.text) {
                fullAccumulated += parsedEv.text;
                const { visible } = extractVisibleAndReaction(fullAccumulated);
                if (!bubbleCreated && visible.length > 0) {
                  bubbleCreated = true;
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: assistantId,
                      role: 'assistant',
                      text: visible,
                      mood: 'happy',
                      gesture: 'smile_nod',
                      gestureLabel: 'يكتب لكِ الآن...',
                      timeLabel: replyTime,
                    },
                  ]);
                } else if (bubbleCreated) {
                  setMessages((prev) =>
                    prev.map((m) => (m.id === assistantId ? { ...m, text: visible } : m))
                  );
                }
              }
            }
          };

          const reader = res.body.getReader();
          const decoder = new TextDecoder();

          while (true) {
            const { done, value } = await reader.read();
            if (value) {
              sseBuffer += decoder.decode(value, { stream: !done });
              const events = sseBuffer.split(/\r?\n\r?\n/);
              sseBuffer = events.pop() || '';
              for (const ev of events) {
                if (ev.trim()) processSseChunk(ev);
              }
            }
            if (done) {
              if (sseBuffer.trim()) {
                processSseChunk(sseBuffer);
              }
              break;
            }
          }

          const { visible: finalVisible, jsonStr } = extractVisibleAndReaction(fullAccumulated);
          if (finalVisible) {
            replyText = finalVisible;
            streamSucceeded = true;
          }
          if (jsonStr) {
            try {
              const meta = JSON.parse(jsonStr) as {
                mood?: CompanionMood;
                gesture?: CompanionGesture;
                gestureLabel?: string;
                suggestedChips?: string[];
              };
              if (meta.mood) replyMood = meta.mood;
              if (meta.gesture) replyGesture = meta.gesture;
              if (meta.gestureLabel) replyGestureLabel = meta.gestureLabel;
              if (Array.isArray(meta.suggestedChips) && meta.suggestedChips.length > 0) {
                nextChips = meta.suggestedChips.slice(0, 3);
              }
            } catch {
              // ignore malformed reaction tail
            }
          }
        }
      } catch (streamErr) {
        // Only surface immediate auth errors; otherwise fall back cleanly to JSON endpoint
        if (streamErr instanceof Error && streamErr.message.includes('GEMINI_API_KEY')) {
          throw streamErr;
        }
      } finally {
        window.clearTimeout(streamTimeout);
      }

      // Automatic fallback to standard JSON endpoint if SSE was buffered or stalled
      if (!streamSucceeded) {
        const jsonController = new AbortController();
        const jsonTimeout = window.setTimeout(() => jsonController.abort(), 16000);
        try {
          const res = await fetch('/api/companion/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: requestBody,
            signal: jsonController.signal,
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data?.error || 'حدث خطأ أثناء المحادثة.');
          }
          replyText = data.reply || '';
          if (data.mood) replyMood = data.mood as CompanionMood;
          if (data.gesture) replyGesture = data.gesture as CompanionGesture;
          if (data.gestureLabel) replyGestureLabel = data.gestureLabel;
          if (Array.isArray(data.suggestedChips) && data.suggestedChips.length > 0) {
            nextChips = data.suggestedChips.slice(0, 3);
          }
        } finally {
          window.clearTimeout(jsonTimeout);
        }
      }

      const finalText =
        replyText || `أحسنتِ يا شطورتي ${recipientName}، فخور بيج كلش وربي يوفقج!`;

      setMessages((prev) => {
        const exists = prev.some((m) => m.id === assistantId);
        if (!exists) {
          return [
            ...prev,
            {
              id: assistantId,
              role: 'assistant',
              text: finalText,
              mood: replyMood,
              gesture: replyGesture,
              gestureLabel: replyGestureLabel,
              timeLabel: replyTime,
            },
          ];
        }
        return prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: finalText,
                mood: replyMood,
                gesture: replyGesture,
                gestureLabel: replyGestureLabel,
              }
            : m
        );
      });

      triggerReaction(replyMood, replyGesture, replyGestureLabel);
      setSuggestedChips(nextChips);
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const message = isAbort
        ? 'استغرق الرد وقتاً أطول من المعتاد بسبب ضغط الشبكة، حاولي الضغط مرة أخرى.'
        : err instanceof Error
        ? err.message
        : 'تعذّر الاتصال بالذكاء الاصطناعي. تأكدي من ضبط مفتاح API.';
      setErrorBanner(message);
      triggerReaction('loving', 'heart_send', 'حاولي الإرسال مرة ثانية');
    } finally {
      setIsSending(false);
    }
  };

  const handleResetChat = () => {
    const fresh = [buildWelcomeMessage()];
    setMessages(fresh);
    setSuggestedChips(DEFAULT_SUGGESTED_CHIPS);
    setErrorBanner(null);
    triggerReaction('happy', 'wave', 'يلوّح لكِ بابتسامة دافئة');
  };

  const gestureMeta = getGestureMeta(activeGesture);
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const displayAvatarUrl = senderAvatarUrl || '/assets/aistudio/1797258667772_589e89cc.jpg';

  return (
    <section
      aria-label="رفيق ميمي الذكي"
      className="mx-auto max-w-[1200px] px-4 pt-6 pb-20 sm:px-6 sm:pt-10"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#EDA9BE]">
            الرفيق الذكي المرتبط بـ Gemini · بصيغة وأسلوب {senderName}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#FAF3F5] sm:text-3xl">
            سوالف وتشجيع {senderName}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#CBBAC2]">
            سولفي مع {senderName} بأي وقت، اطلبي مساعدته بدروسكِ، وشاركيه تعبكِ أو إنجازكِ حتى يشجّعكِ بكلام حلو ودعوات صادقة.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetChat}
          className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-xl border border-[#56404D] bg-[#34262F] px-4 py-2 text-xs font-bold text-[#CBBAC2] hover:border-[#EDA9BE] hover:text-[#FAF3F5] sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          بدء محادثة جديدة
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Animated Interactive Avatar Stage (4 cols on desktop) */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="relative overflow-hidden rounded-3xl border border-[#523C4A] bg-gradient-to-b from-[#3B2934] via-[#31222C] to-[#271C23] p-6 text-center shadow-xl">
            {/* Soft aura behind avatar */}
            <div
              className="pointer-events-none absolute inset-x-0 top-6 mx-auto h-44 w-44 rounded-full blur-2xl transition-colors duration-500"
              style={{ backgroundColor: `${gestureMeta.ringColor}28` }}
            />

            {/* Rising reaction particles keyed by burstKey */}
            <div
              key={burstKey}
              className="pointer-events-none absolute inset-x-0 top-10 z-20 flex justify-center gap-12"
              aria-hidden="true"
            >
              {gestureMeta.particles.map((p, idx) => (
                <span
                  key={`${burstKey}-${idx}`}
                  className="animate-heart-rise text-2xl"
                  style={{ animationDelay: `${idx * 140}ms` }}
                >
                  {p}
                </span>
              ))}
            </div>

            {/* Avatar Circle with Live Gesture Motion */}
            <div className="relative mx-auto mt-2 w-40 h-40">
              <div
                className={`relative h-full w-full overflow-hidden rounded-full border-4 shadow-2xl transition-all duration-300 ${gestureMeta.animClass}`}
                style={{
                  borderColor: gestureMeta.ringColor,
                  boxShadow: `0 0 32px ${gestureMeta.ringColor}40`,
                }}
              >
                <img
                  src={displayAvatarUrl}
                  alt={`صورة ${senderName}`}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Floating Gesture Emoji Badge */}
              <div
                className="absolute -bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#2B2027] bg-[#362831] text-xl shadow-lg"
                title={gestureLabel}
              >
                {isSending ? '💭' : gestureMeta.emoji}
              </div>

              {/* Quick Photo Upload Overlay Button */}
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                title="وضع أو تغيير صورة عبد الرحمن"
                aria-label="وضع أو تغيير صورة عبد الرحمن"
                className="absolute bottom-0 left-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#2B2027] bg-[#EDD194] text-[#2B2027] shadow-lg transition-transform hover:scale-105"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="sr-only"
              />
            </div>

            {/* Name + Live Reaction Status */}
            <div className="relative z-10 mt-5">
              <h2 className="font-display text-xl font-bold text-[#FAF3F5]">{senderName}</h2>
              <p className="mt-1 text-xs font-medium text-[#EDD194]">
                {isSending ? 'يفكّر برد لطيف لكِ الآن...' : gestureLabel}
              </p>

              {/* Upload photo prompt */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#604856] bg-[#2B2027] px-3.5 py-1.5 text-xs font-bold text-[#FAF3F5] hover:border-[#EDA9BE] hover:text-[#EDD194]"
                >
                  <Camera className="h-3.5 w-3.5 text-[#EDA9BE]" aria-hidden="true" />
                  {senderAvatarUrl ? 'تغيير صورتي' : 'ضع صورتك الشخصية هنا'}
                </button>
                {senderAvatarUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateSenderAvatar(undefined)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-[#4E3B47] px-3 py-1.5 text-xs text-[#CBBAC2] hover:text-[#FAF3F5]"
                  >
                    استعادة الافتراضي
                  </button>
                )}
              </div>
            </div>

            {/* Live Reaction Controls for Mimi */}
            <div className="mt-5 border-t border-[#4E3B47] pt-4">
              <p className="mb-2.5 text-xs text-[#CBBAC2]">حركات التفاعل المباشرة:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerReaction('happy', 'wave', 'يلوّح لكِ بشوق وابتسامة');
                    void sendMessage('هلو عبد الرحمن، سولف وياي!');
                  }}
                  disabled={isSending}
                  className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#56404D] bg-[#2B2027] px-2.5 py-1.5 text-xs font-bold text-[#FAF3F5] hover:border-[#EDA9BE] disabled:opacity-60"
                >
                  <Hand className="h-3.5 w-3.5 text-[#EDA9BE]" aria-hidden="true" />
                  تلويح وسوالف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerReaction('cheering', 'clap', 'يصفّق لاجتهادكِ الرائع!');
                    void sendMessage('أنا درست واجتهدت اليوم، شجعني!');
                  }}
                  disabled={isSending}
                  className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#56404D] bg-[#2B2027] px-2.5 py-1.5 text-xs font-bold text-[#FAF3F5] hover:border-[#EDD194] disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#EDD194]" aria-hidden="true" />
                  تشجيع وتصفيق
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerReaction('prayerful', 'heart_send', 'يدعو لكِ بالتوفيق والبركة');
                    void sendMessage('أبي دعوة حلوة من قلبك يا عبد الرحمن');
                  }}
                  disabled={isSending}
                  className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#56404D] bg-[#2B2027] px-2.5 py-1.5 text-xs font-bold text-[#FAF3F5] hover:border-[#EDA9BE] disabled:opacity-60"
                >
                  <Heart className="h-3.5 w-3.5 text-[#EDA9BE]" aria-hidden="true" />
                  دعوة حلوة
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerReaction('proud', 'sparkle_crown', 'يتوّجكِ أميرة التفوق');
                    void sendMessage('شنو رأيك بمستواي وحديقتي بالدراسة؟');
                  }}
                  disabled={isSending}
                  className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#56404D] bg-[#2B2027] px-2.5 py-1.5 text-xs font-bold text-[#FAF3F5] hover:border-[#EDD194] disabled:opacity-60"
                >
                  <Crown className="h-3.5 w-3.5 text-[#EDD194]" aria-hidden="true" />
                  تقييم اجتهادي
                </button>
              </div>
            </div>
          </div>

          {/* Mimi Study Snapshot Card */}
          <div className="rounded-3xl border border-[#4E3B47] bg-[#34262F] p-5 text-xs text-[#CBBAC2]">
            <div className="flex items-center gap-2 font-bold text-[#EDD194]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>ملخص اجتهاد {recipientName} (يراه {senderName}):</span>
            </div>
            <p className="mt-2 leading-relaxed">
              اللقب: <strong className="text-[#FAF3F5]">{rank.title}</strong> ·{' '}
              <span className="tabular-nums">{garden.totalMinutes.toLocaleString('ar-EG')}</span> دقيقة دراسة ·{' '}
              <span className="tabular-nums">{garden.points.toLocaleString('ar-EG')}</span> نقطة ·{' '}
              <span className="tabular-nums">{bloomedCount.toLocaleString('ar-EG')}</span> زهرة متفتحة
            </p>
          </div>
        </aside>

        {/* Chat Conversation Column (8 cols on desktop) */}
        <div className="flex h-[620px] flex-col overflow-hidden rounded-3xl border border-[#4E3B47] bg-[#34262F] shadow-xl lg:col-span-8">
          {/* Chat Messages Feed */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${isUser ? 'justify-start' : 'justify-end'}`}
                >
                  {/* Mimi user bubble on right (RTL start), Abdulrahman on left (RTL end) */}
                  {!isUser && (
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#EDA9BE] bg-[#2B2027]">
                      <img
                        src={displayAvatarUrl}
                        alt={senderName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[76%] ${
                      isUser
                        ? 'rounded-br-sm border border-[#5E4755] bg-[#45313E] text-[#FAF3F5]'
                        : 'rounded-bl-sm border border-[#6E4F60] bg-[#281D24] text-[#FAF3F5]'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-4 text-[11px] text-[#CBBAC2]">
                      <span className="font-bold text-[#EDD194]">
                        {isUser ? recipientName : senderName}
                      </span>
                      <span className="tabular-nums">{msg.timeLabel}</span>
                    </div>

                    {msg.imagePreview && (
                      <img
                        src={msg.imagePreview}
                        alt="صورة مرفقة للدراسة"
                        className="mb-2.5 max-h-52 rounded-xl border border-[#56404D] object-contain"
                      />
                    )}

                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#FAF3F5]">
                      {msg.text}
                    </p>

                    {!isUser && (msg.gestureLabel || speechSupported) && (
                      <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#3F2E38] pt-2">
                        <span className="text-[11px] text-[#EDA9BE]">
                          {msg.gesture ? getGestureMeta(msg.gesture).emoji : '✨'} {msg.gestureLabel}
                        </span>

                        {speechSupported && (
                          <button
                            type="button"
                            onClick={() => speakArabicMessage(msg.id, msg.text)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium text-[#CBBAC2] hover:bg-[#3A2933] hover:text-[#EDD194]"
                          >
                            {speakingMsgId === msg.id ? (
                              <>
                                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                                إيقاف
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                استماع
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="flex items-center justify-end gap-2.5">
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#EDA9BE] bg-[#2B2027]">
                  <img src={displayAvatarUrl} alt={senderName} className="h-full w-full object-cover" />
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-[#6E4F60] bg-[#281D24] px-4 py-3 text-xs text-[#EDA9BE]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{senderName} يكتب لكِ الرد الآن...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Error Banner if API fails */}
          {errorBanner && (
            <div className="mx-4 mb-2 flex items-center justify-between gap-3 rounded-2xl border border-[#EDA9BE]/60 bg-[#4A2533] px-4 py-2.5 text-xs text-[#FAF3F5]">
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                aria-label="إغلاق التنبيه"
                className="cursor-pointer text-[#EDA9BE] hover:text-[#FAF3F5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Suggested Reply Chips */}
          <div className="border-t border-[#473440] bg-[#2D2129] px-4 py-2.5">
            <div className="flex flex-wrap gap-2">
              {suggestedChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isSending}
                  onClick={() => void sendMessage(chip)}
                  className="cursor-pointer rounded-xl border border-[#56404D] bg-[#382832] px-3 py-1.5 text-xs font-medium text-[#EDD194] transition-colors hover:border-[#EDA9BE] hover:text-[#FAF3F5] disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Composer Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="border-t border-[#4E3B47] bg-[#281D24] p-3 sm:p-4"
          >
            {attachedImage && (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-[#56404D] bg-[#34262F] p-2.5">
                <div className="flex items-center gap-3">
                  <img
                    src={attachedImage.previewUrl}
                    alt="معاينة الصورة المرفقة"
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <span className="text-xs text-[#FAF3F5]">صورة مرفقة للسؤال أو المذاكرة</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedImage(null)}
                  aria-label="إزالة الصورة"
                  className="cursor-pointer rounded-lg p-1.5 text-[#CBBAC2] hover:text-[#FAF3F5]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => attachmentInputRef.current?.click()}
                title="إرفاق صورة سؤال أو واجب"
                aria-label="إرفاق صورة سؤال أو واجب"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-[#56404D] bg-[#34262F] text-[#EDA9BE] hover:border-[#EDA9BE]"
              >
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
              </button>
              <input
                ref={attachmentInputRef}
                type="file"
                accept="image/*"
                onChange={handleAttachStudyImage}
                className="sr-only"
              />

              <textarea
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder={`اكتبي أي شيء تودين قوله أو سؤاله لـ ${senderName}...`}
                className="min-h-[44px] max-h-28 flex-1 resize-none rounded-2xl border border-[#56404D] bg-[#34262F] px-4 py-2.5 text-sm text-[#FAF3F5] placeholder-[#8E7784] focus:border-[#EDA9BE] focus:outline-none"
              />

              <button
                type="submit"
                disabled={isSending || (!inputText.trim() && !attachedImage)}
                aria-label="إرسال الرسالة"
                className="flex h-11 min-w-[48px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#EDD194] px-4 text-sm font-bold text-[#2B2027] transition-colors hover:bg-[#F5DFA9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">إرسال</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
