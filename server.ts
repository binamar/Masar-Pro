import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface ExtractedStep {
  id: string;
  type: string;
  title: string;
  detail: string;
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'مفتاح GEMINI_API_KEY غير مفعّل أو غير صالح. يرجى اختيار مفتاح API مدفوع من لوحة Settings > Secrets لتشغيل وكيل البحث المعمّق.'
    ) as Error & {statusCode?: number};
    err.statusCode = 403;
    throw err;
  }
  return new GoogleGenAI({apiKey});
}

function formatApiError(error: unknown): {status: number; message: string; code?: string} {
  const errObj = error as {
    status?: number;
    statusCode?: number;
    message?: string;
    error?: {message?: string; status?: string; code?: number};
  };
  const rawMessage = errObj?.error?.message || errObj?.message || 'حدث خطأ غير متوقع أثناء الاتصال بخدمة البحث.';
  const status = errObj?.statusCode || errObj?.status || errObj?.error?.code || 500;

  if (rawMessage.includes('PERMISSION_DENIED') || status === 403) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message:
        'يتطلب وكيل البحث المعمّق (deep-research-preview-04-2026) مفتاح API مدفوعاً. يرجى التحقق من المفتاح في لوحة Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'تم تجاوز حد الاستخدام أو أن المفتاح مجاني. يرجى اختيار مفتاح API مدفوع من لوحة Settings > Secrets.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || status === 400) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: 'مفتاح API غير صالح. يرجى تحديثه من لوحة Settings > Secrets.',
    };
  }
  return {
    status: typeof status === 'number' && status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

function extractFullOutputText(interaction: unknown): string {
  const obj = interaction as {
    steps?: Array<{
      type?: string;
      content?: Array<{type?: string; text?: string}>;
    }>;
  };
  if (!Array.isArray(obj?.steps)) return '';
  let fullOutput = '';
  for (const step of obj.steps) {
    if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const contentItem of step.content) {
        if (contentItem.type === 'text' && contentItem.text) {
          fullOutput += contentItem.text;
        }
      }
    }
  }
  return fullOutput;
}

function extractProofSteps(interaction: unknown): ExtractedStep[] {
  const obj = interaction as {
    steps?: Array<{
      type?: string;
      summary?: Array<{type?: string; text?: string}>;
      queries?: string[];
      arguments?: Record<string, unknown>;
      urls?: string[];
      url?: string;
    }>;
  };
  if (!Array.isArray(obj?.steps)) return [];

  const extracted: ExtractedStep[] = [];
  obj.steps.forEach((step, idx) => {
    if (step.type === 'thought') {
      const summaryText = Array.isArray(step.summary)
        ? step.summary.map((c) => c.text || '').join('').trim()
        : '';
      if (summaryText) {
        extracted.push({
          id: `thought-${idx}`,
          type: 'thought',
          title: 'تفكير وتحليل الوكيل',
          detail: summaryText,
        });
      }
    } else if (step.type === 'google_search_call') {
      const queries = step.queries || (step.arguments?.queries as string[] | undefined);
      const qText = Array.isArray(queries) ? queries.join(' · ') : JSON.stringify(step.arguments || {});
      extracted.push({
        id: `search-${idx}`,
        type: 'google_search',
        title: 'بحث في الويب',
        detail: qText,
      });
    } else if (step.type === 'url_context_call') {
      const urls = step.urls || (step.arguments?.urls as string[] | undefined) || (step.url ? [step.url] : []);
      extracted.push({
        id: `url-${idx}`,
        type: 'url_context',
        title: 'قراءة مصادر ومراجع',
        detail: Array.isArray(urls) && urls.length > 0 ? urls.join('\n') : 'تحليل محتوى الصفحة',
      });
    } else if (step.type === 'code_execution_call') {
      extracted.push({
        id: `code-${idx}`,
        type: 'code_execution',
        title: 'تحقق برمجي',
        detail: 'تشغيل شيفرة التحقق من النتائج',
      });
    }
  });
  return extracted;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.post('/api/research', async (req, res) => {
    try {
      const body = req.body as {
        topic?: string;
        track?: string;
        lessonId?: string;
        lessonTitle?: string;
      };
      const topic = typeof body?.topic === 'string' ? body.topic.trim() : '';
      if (!topic || topic.length < 3) {
        res.status(400).json({error: 'يرجى كتابة موضوع البحث المطلوب (3 أحرف على الأقل).'});
        return;
      }

      const ai = getClient();
      const contextLine =
        body.lessonTitle && body.track
          ? `السياق التعليمي: مسار ${body.track === 'excel' ? 'Microsoft Excel' : 'Python'} — درس "${body.lessonTitle}" (${body.lessonId || ''}).`
          : body.track
            ? `السياق التعليمي: مسار ${body.track === 'excel' ? 'Microsoft Excel' : 'Python'}.`
            : '';

      const researchPrompt = `
أنت باحث تقني وتعليمي خبير في Microsoft Excel و Python.
${contextLine}
موضوع البحث المطلوب: ${topic}

قدّم تقريراً تعليمياً عملياً باللغة العربية الفصحى المبسطة مع كتابة الصيغ والأكواد بالإنجليزية بوضوح، وبالتنسيق التالي:
1. ملخص تنفيذي سريع للفكرة وأهميتها العملية.
2. أفضل الممارسات والأنماط الموصى بها مع أمثلة عملية دقيقة.
3. أشهر الأخطاء الشائعة وكيفية تجنبها أو تشخيصها.
4. المصادر والمراجع الموثقة (اذكر الروابط الفعلية التي اعتمدت عليها بصيغة Markdown [العنوان](الرابط)).
`.trim();

      const interaction = await ai.interactions.create({
        input: researchPrompt,
        agent: 'deep-research-preview-04-2026',
        background: true,
        agent_config: {
          type: 'deep-research',
          thinking_summaries: 'auto',
        },
      });

      res.json({
        interactionId: interaction.id,
        status: interaction.status,
      });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.get('/api/research/:id', async (req, res) => {
    try {
      const ai = getClient();
      const interaction = await ai.interactions.get(req.params.id);
      const report = extractFullOutputText(interaction);
      const steps = extractProofSteps(interaction);
      const interactionObj = interaction as {
        id: string;
        status: string;
        error?: {message?: string} | string;
      };

      const errorText =
        typeof interactionObj.error === 'string'
          ? interactionObj.error
          : interactionObj.error?.message || null;

      res.json({
        id: interactionObj.id,
        status: interactionObj.status,
        steps,
        report,
        error: errorText,
      });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.get('/api/research/:id/stream', async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (eventName: string, payload: unknown) => {
      if (res.writableEnded) return;
      res.write(`event: ${eventName}\n`);
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const ai = getClient();
      const lastEventId = typeof req.query.lastEventId === 'string' ? req.query.lastEventId : undefined;
      const stream = await ai.interactions.get(req.params.id, {
        stream: true,
        ...(lastEventId ? {last_event_id: lastEventId} : {}),
      });

      let closed = false;
      req.on('close', () => {
        closed = true;
      });

      for await (const event of stream as AsyncIterable<{
        type?: string;
        event_id?: string;
        delta?: {type?: string; text?: string; queries?: string[]; urls?: string[]};
        error?: {message?: string};
      }>) {
        if (closed) break;
        sendEvent('update', event);
        if (event.type === 'interaction.completed' || event.type === 'error') {
          break;
        }
      }
      if (!res.writableEnded) {
        sendEvent('done', {ok: true});
        res.end();
      }
    } catch (error) {
      const formatted = formatApiError(error);
      sendEvent('research_error', {error: formatted.message, code: formatted.code});
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  app.post('/api/research/:id/followup', async (req, res) => {
    try {
      const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
      if (!question) {
        res.status(400).json({error: 'يرجى كتابة سؤال المتابعة.'});
        return;
      }
      const ai = getClient();
      const interaction = await ai.interactions.create({
        input: `أجب باللغة العربية مع أمثلة عملية دقيقة على سؤال المتابعة التالي بناءً على التقرير السابق:\n${question}`,
        model: 'gemini-4-neon',
        previous_interaction_id: req.params.id,
      });
      const answer = extractFullOutputText(interaction) || interaction.output_text || '';
      res.json({
        interactionId: interaction.id,
        answer,
      });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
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
