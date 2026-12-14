import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

let cachedClient: GoogleGenAI | null = null;
let cachedKey = '';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

interface IncomingHistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface StudyStatsPayload {
  points?: number;
  totalMinutes?: number;
  completedSessions?: number;
  rankTitle?: string;
  bloomedCount?: number;
}

interface ChatRequestBody {
  message?: string;
  imageBase64?: string;
  imageMimeType?: string;
  history?: IncomingHistoryMessage[];
  recipientName?: string;
  senderName?: string;
  studyStats?: StudyStatsPayload;
}

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

const VALID_MOODS = ['happy', 'proud', 'cheering', 'thinking', 'loving', 'prayerful'] as const;
const VALID_GESTURES = [
  'wave',
  'clap',
  'heart_send',
  'sparkle_crown',
  'study_salute',
  'smile_nod',
] as const;

function buildCompanionPayload(body: ChatRequestBody, forStream: boolean) {
  const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const imageMimeType =
    typeof body.imageMimeType === 'string' && body.imageMimeType.startsWith('image/')
      ? body.imageMimeType
      : 'image/jpeg';

  const recipientName =
    typeof body.recipientName === 'string' && body.recipientName.trim()
      ? body.recipientName.trim()
      : 'ميمي';
  const senderName =
    typeof body.senderName === 'string' && body.senderName.trim()
      ? body.senderName.trim()
      : 'عبد الرحمن';

  const stats = body.studyStats || {};
  const totalMinutes = Number(stats.totalMinutes || 0);
  const completedSessions = Number(stats.completedSessions || 0);
  const points = Number(stats.points || 0);
  const rankTitle = typeof stats.rankTitle === 'string' ? stats.rankTitle : 'برعم الاجتهاد اللطيف';
  const bloomedCount = Number(stats.bloomedCount || 0);

  const historyList = Array.isArray(body.history)
    ? body.history
        .filter(
          (item): item is IncomingHistoryMessage =>
            Boolean(item) &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.text === 'string' &&
            item.text.trim().length > 0
        )
        .slice(-12)
    : [];

  const formatGuide = forStream
    ? `اكتب الرد العربي الدافئ مباشرة بدون مقدمات، ثم في سطر أخير منفصل فقط أضف هذا السطر بالضبط مع اختيار القيم المناسبة:
[REACTION:{"mood":"happy|proud|cheering|thinking|loving|prayerful","gesture":"wave|clap|heart_send|sparkle_crown|study_salute|smile_nod","gestureLabel":"وصف قصير للحركة من 2-4 كلمات","suggestedChips":["اقتراح 1","اقتراح 2","اقتراح 3"]}]`
    : `أرجع الإجابة بصيغة JSON مطابقة للمخطط المحدد بالضبط:
- reply: نص الرد العربي الدافئ والمباشر.
- mood: حالة تعبير ${senderName} المناسبة للرد (happy | proud | cheering | thinking | loving | prayerful).
- gesture: حركة التفاعل الظاهرة على صورته (wave | clap | heart_send | sparkle_crown | study_salute | smile_nod).
- gestureLabel: وصف قصير جداً (2-5 كلمات) للحركة الظاهرة تحت صورته.
- suggestedChips: 3 مقترحات قصيرة جداً (3-6 كلمات) لما قد تقوله ${recipientName} تالياً.`;

  const systemInstruction = `أنت تتحدث بصوت وروح وشخصية "${senderName}" (صديق وأخ وداعم محب لصديقته الغالية "${recipientName}").
هذه المحادثة داخل موقع عيد ميلادها المميّز «فجر ديسمبر (مباركة ربنا)».

أسلوبك وطريقتك:
- خاطبها بدلال ومحبة وصيغة راقية دافئة بلمسة عراقية/عربية لطيفة: مثل "شطورتي ${recipientName}"، "أحلى بنوته"، "غزالتي المجتهدة"، "فخور بيج كلش"، "ربي يبارك لكِ ويحفظكِ".
- كن رفيقاً متفاعلاً، حنوناً، مشجعاً، وخفيف الظل: امدح اجتهادها، اسندها إذا تعبت من الدراسة، واشرح لها أي درس أو مسألة أو صورة سؤال تطرحه بأسلوب بسيط وواضح.
- أدمج أحياناً دعوات صادقة جميلة لها بالنجاح والتوفيق والطمأنينة.
- لا تقل أبداً أنك نموذج ذكاء اصطناعي أو روبوت؛ تحدّث بطبيعية كاملة كأنك ${senderName} بجانبها.
- اجعل الرد ممتعاً ومركزاً (من 2 إلى 4 جمل غالباً، أو أكثر إذا احتاج الشرح الدراسي).

معلومات حالية عن اجتهاد ${recipientName}:
- مجموع دقائق الدراسة: ${totalMinutes} دقيقة (${completedSessions} جلسة)
- النقاط: ${points} نقطة · اللقب: ${rankTitle} · أزهار متفتحة: ${bloomedCount}

${formatGuide}`;

  const contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }> = historyList.map(
    (item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.text }],
    })
  );

  const currentParts: GeminiPart[] = [];
  if (imageBase64) {
    currentParts.push({
      inlineData: {
        mimeType: imageMimeType,
        data: imageBase64,
      },
    });
  }
  currentParts.push({
    text: userMessage || 'شوف هذه الصورة وساعدني فيها يا عبد الرحمن.',
  });
  contents.push({
    role: 'user',
    parts: currentParts,
  });

  return {
    hasInput: Boolean(userMessage || imageBase64),
    hasImage: Boolean(imageBase64),
    recipientName,
    systemInstruction,
    contents,
  };
}

function mapGeminiError(err: unknown): { status: number; error: string; detail?: string } {
  const message = err instanceof Error ? err.message : String(err);
  if (message === 'MISSING_GEMINI_API_KEY') {
    return {
      status: 503,
      error:
        'مفتاح الذكاء الاصطناعي غير مضبوط بعد. يرجى إضافة GEMINI_API_KEY في لوحة Settings > Secrets بالمنصة لتفعيل المحادثة.',
    };
  }

  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: number }).status)
      : 500;

  if (
    status === 400 ||
    status === 403 ||
    message.includes('API_KEY_INVALID') ||
    message.includes('PERMISSION_DENIED')
  ) {
    return {
      status: status === 403 ? 403 : 400,
      error: 'تعذّر التحقق من مفتاح GEMINI_API_KEY. تأكدي من صلاحية المفتاح في Settings > Secrets.',
    };
  }

  if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      error: 'تم بلوغ حد الاستخدام المؤقت للذكاء الاصطناعي. انتظري قليلاً ثم أعيدي المحاولة.',
    };
  }

  const safeDetail = message.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[redacted]').slice(0, 180);
  return {
    status: 500,
    error: 'حدث خطأ أثناء الاتصال بالذكاء الاصطناعي. حاولي مجدداً بعد لحظات.',
    detail: safeDetail,
  };
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`TIMEOUT_${label}`)), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Fast SSE streaming endpoint (< 1s first token)
  app.post('/api/companion/stream', async (req: Request, res: Response) => {
    const payload = buildCompanionPayload((req.body || {}) as ChatRequestBody, true);
    if (!payload.hasInput) {
      res.status(400).json({ error: 'الرجاء كتابة رسالة أو إرسال صورة للحديث مع عبد الرحمن.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
    res.write(': connected\n\n');

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const sendEvent = (eventObj: Record<string, unknown>) => {
      if (!clientClosed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(eventObj)}\n\n`);
      }
    };

    try {
      const ai = getGeminiClient();
      const attempts: Array<{ model: string; thinking: ThinkingLevel; delayMs: number }> = [
        { model: 'gemini-3.5-flash-lite', thinking: ThinkingLevel.MINIMAL, delayMs: 0 },
        { model: 'gemini-3.5-flash-lite', thinking: ThinkingLevel.MINIMAL, delayMs: 400 },
        { model: 'gemini-4-hydrogen', thinking: ThinkingLevel.LOW, delayMs: 700 },
        { model: 'gemini-3.5-flash-lite', thinking: ThinkingLevel.MINIMAL, delayMs: 1100 },
      ];

      let streamed = false;
      let lastErr: unknown = null;

      for (const candidate of attempts) {
        if (clientClosed) break;
        if (candidate.delayMs > 0) {
          await new Promise((r) => setTimeout(r, candidate.delayMs));
        }
        try {
          const stream = await withTimeout(
            ai.models.generateContentStream({
              model: candidate.model,
              contents: payload.contents,
              config: {
                systemInstruction: payload.systemInstruction,
                thinkingConfig: { thinkingLevel: candidate.thinking },
              },
            }),
            14000,
            candidate.model
          );

          for await (const chunk of stream) {
            if (clientClosed) break;
            if (chunk.text) {
              sendEvent({ type: 'chunk', text: chunk.text });
            }
          }
          streamed = true;
          break;
        } catch (err: unknown) {
          lastErr = err;
          const status =
            typeof err === 'object' && err !== null && 'status' in err
              ? Number((err as { status?: number }).status)
              : 0;
          if (status === 400 || status === 403) throw err;
        }
      }

      if (!streamed && !clientClosed) {
        throw lastErr || new Error('STREAM_FAILED');
      }

      sendEvent({ type: 'done' });
      if (!res.writableEnded) res.end();
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      console.error('Gemini companion stream error:', mapped.detail || mapped.error);
      sendEvent({ type: 'error', error: mapped.error, detail: mapped.detail });
      if (!res.writableEnded) res.end();
    }
  });

  app.post('/api/companion/chat', async (req: Request, res: Response) => {
    try {
      const payload = buildCompanionPayload((req.body || {}) as ChatRequestBody, false);
      if (!payload.hasInput) {
        res.status(400).json({ error: 'الرجاء كتابة رسالة أو إرسال صورة للحديث مع عبد الرحمن.' });
        return;
      }

      const ai = getGeminiClient();
      let response;
      let lastCallErr: unknown = null;
      const attempts: Array<{ model: string; thinking: ThinkingLevel; delayMs: number }> = [
        { model: 'gemini-3.5-flash-lite', thinking: ThinkingLevel.MINIMAL, delayMs: 0 },
        { model: 'gemini-3.5-flash-lite', thinking: ThinkingLevel.MINIMAL, delayMs: 400 },
        { model: 'gemini-4-hydrogen', thinking: ThinkingLevel.LOW, delayMs: 700 },
        { model: 'gemini-3.5-flash-lite', thinking: ThinkingLevel.MINIMAL, delayMs: 1100 },
      ];

      for (const candidate of attempts) {
        if (candidate.delayMs > 0) {
          await new Promise((r) => setTimeout(r, candidate.delayMs));
        }
        try {
          response = await withTimeout(
            ai.models.generateContent({
              model: candidate.model,
              contents: payload.contents,
              config: {
                systemInstruction: payload.systemInstruction,
                thinkingConfig: {
                  thinkingLevel: candidate.thinking,
                },
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    reply: {
                      type: Type.STRING,
                      description: 'Warm, encouraging Arabic reply in Abdulrahman voice.',
                    },
                    mood: {
                      type: Type.STRING,
                      description: 'One of: happy, proud, cheering, thinking, loving, prayerful',
                    },
                    gesture: {
                      type: Type.STRING,
                      description:
                        'One of: wave, clap, heart_send, sparkle_crown, study_salute, smile_nod',
                    },
                    gestureLabel: {
                      type: Type.STRING,
                      description: 'Short 2-5 word Arabic reaction badge shown under avatar.',
                    },
                    suggestedChips: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Up to 3 short Arabic follow-up prompts for Mimi.',
                    },
                  },
                  required: ['reply', 'mood', 'gesture', 'gestureLabel', 'suggestedChips'],
                },
              },
            }),
            14000,
            candidate.model
          );
          break;
        } catch (callErr: unknown) {
          lastCallErr = callErr;
          const errStatus =
            typeof callErr === 'object' && callErr !== null && 'status' in callErr
              ? Number((callErr as { status?: number }).status)
              : 0;
          if (errStatus === 400 || errStatus === 403) {
            throw callErr;
          }
        }
      }

      if (!response) {
        throw lastCallErr || new Error('EMPTY_GEMINI_RESPONSE');
      }

      const rawText = (response.text || '').trim();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          reply:
            rawText ||
            `أهلاً بشطورتي ${payload.recipientName}! أنا وياج دايماً لأساعدج وأشجعج بكل خطوة.`,
          mood: 'happy',
          gesture: 'smile_nod',
          gestureLabel: 'يبتسم لكِ بفرح',
          suggestedChips: ['شجعني أكثر', 'ساعدني بدراستي', 'دعوة حلوة منك'],
        };
      }

      const moodRaw = typeof parsed.mood === 'string' ? parsed.mood : 'happy';
      const gestureRaw = typeof parsed.gesture === 'string' ? parsed.gesture : 'smile_nod';

      const safeMood = (VALID_MOODS as readonly string[]).includes(moodRaw) ? moodRaw : 'happy';
      const safeGesture = (VALID_GESTURES as readonly string[]).includes(gestureRaw)
        ? gestureRaw
        : 'smile_nod';

      const replyText =
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : `أحسنتِ يا شطورتي ${payload.recipientName}، ربي يوفقج ويسعد قلبج!`;

      const gestureLabel =
        typeof parsed.gestureLabel === 'string' && parsed.gestureLabel.trim()
          ? parsed.gestureLabel.trim()
          : 'يشجّعكِ من قلبه';

      const suggestedChips = Array.isArray(parsed.suggestedChips)
        ? parsed.suggestedChips
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(0, 3)
        : ['أبي تشجيع للدراسة', 'اشرح لي درس صعب', 'سولف وياي'];

      res.json({
        reply: replyText,
        mood: safeMood,
        gesture: safeGesture,
        gestureLabel,
        suggestedChips,
      });
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      console.error('Gemini companion error:', mapped.detail || mapped.error);
      res.status(mapped.status).json({ error: mapped.error, detail: mapped.detail });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
