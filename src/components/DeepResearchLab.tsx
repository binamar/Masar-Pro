import React, {useEffect, useRef, useState} from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  Globe,
  Loader2,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import type {SavedResearchReport, TrackId} from '../types/curriculum';
import {MarkdownReport} from './MarkdownReport';

interface ProofStep {
  id: string;
  type: string;
  title: string;
  detail: string;
}

interface DeepResearchLabProps {
  initialTopic?: string;
  initialContext?: {
    track?: TrackId;
    lessonId?: string;
    lessonTitle?: string;
  };
  savedReports: SavedResearchReport[];
  onSaveReport: (report: SavedResearchReport) => void;
  onDeleteReport: (id: string) => void;
}

const PRESET_TOPICS = [
  {
    label: 'مقارنة XLOOKUP مع INDEX/MATCH في إكسل الحديث',
    track: 'excel' as TrackId,
  },
  {
    label: 'أفضل ممارسات تنظيف البيانات الضخمة في Excel Power Query',
    track: 'excel' as TrackId,
  },
  {
    label: 'قوائم بايثون مقابل القواميس من حيث الأداء والذاكرة',
    track: 'python' as TrackId,
  },
  {
    label: 'أشهر أنماط معالجة الأخطاء في بايثون للمبتدئين',
    track: 'python' as TrackId,
  },
];

export const DeepResearchLab: React.FC<DeepResearchLabProps> = ({
  initialTopic = '',
  initialContext,
  savedReports,
  onSaveReport,
  onDeleteReport,
}) => {
  const [topic, setTopic] = useState(initialTopic);
  const [status, setStatus] = useState<'idle' | 'running' | 'completed' | 'error'>('idle');
  const [interactionId, setInteractionId] = useState<string>('');
  const [steps, setSteps] = useState<ProofStep[]>([]);
  const [liveThoughts, setLiveThoughts] = useState<string[]>([]);
  const [reportText, setReportText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [followupQ, setFollowupQ] = useState<string>('');
  const [followupAnswer, setFollowupAnswer] = useState<string>('');
  const [followupLoading, setFollowupLoading] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [viewingSaved, setViewingSaved] = useState<SavedResearchReport | null>(null);

  const pollTimerRef = useRef<number | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
    }
  }, [initialTopic]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) window.clearTimeout(pollTimerRef.current);
      if (eventSourceRef.current) eventSourceRef.current.close();
    };
  }, []);

  const stopStreams = () => {
    if (pollTimerRef.current) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  };

  const pollStatus = async (id: string) => {
    try {
      const res = await fetch(`/api/research/${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'تعذر جلب حالة البحث.');
        stopStreams();
        return;
      }

      if (Array.isArray(data.steps)) {
        setSteps(data.steps);
      }
      if (data.report) {
        setReportText(data.report);
      }

      if (data.status === 'completed') {
        setStatus('completed');
        stopStreams();
        return;
      }
      if (data.status === 'failed' || data.status === 'cancelled') {
        setStatus('error');
        setErrorMsg(data.error || 'فشلت مهمة البحث المعمّق.');
        stopStreams();
        return;
      }

      pollTimerRef.current = window.setTimeout(() => pollStatus(id), 5000);
    } catch {
      pollTimerRef.current = window.setTimeout(() => pollStatus(id), 6000);
    }
  };

  const startResearch = async (overrideTopic?: string, overrideTrack?: TrackId) => {
    const query = (overrideTopic ?? topic).trim();
    if (!query || query.length < 3) {
      setStatus('error');
      setErrorMsg('يرجى إدخال موضوع بحث واضح (3 أحرف على الأقل).');
      return;
    }

    stopStreams();
    setViewingSaved(null);
    setStatus('running');
    setSteps([]);
    setLiveThoughts([]);
    setReportText('');
    setErrorMsg('');
    setFollowupAnswer('');
    setSavedToast(false);

    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          topic: query,
          track: overrideTrack || initialContext?.track,
          lessonId: initialContext?.lessonId,
          lessonTitle: initialContext?.lessonTitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'تعذر بدء البحث المعمّق.');
        return;
      }

      const id = data.interactionId as string;
      setInteractionId(id);

      // Connect SSE stream for live progress + maintain polling safety net
      const es = new EventSource(`/api/research/${encodeURIComponent(id)}/stream`);
      eventSourceRef.current = es;

      es.addEventListener('update', (evt) => {
        try {
          const payload = JSON.parse((evt as MessageEvent).data) as {
            type?: string;
            delta?: {type?: string; text?: string};
          };
          if (payload.type === 'step.delta' && payload.delta) {
            if (payload.delta.type === 'thought' && payload.delta.text) {
              setLiveThoughts((prev) => [...prev.slice(-8), payload.delta!.text!]);
            } else if (payload.delta.type === 'text' && payload.delta.text) {
              setReportText((prev) => prev + payload.delta!.text!);
            }
          } else if (payload.type === 'interaction.completed') {
            pollStatus(id);
          }
        } catch {
          // Ignore malformed chunk
        }
      });

      es.addEventListener('research_error', (evt) => {
        try {
          const payload = JSON.parse((evt as MessageEvent).data) as {error?: string};
          if (payload.error) {
            setStatus('error');
            setErrorMsg(payload.error);
            stopStreams();
          }
        } catch {
          // Fallback to polling
        }
      });

      es.onerror = () => {
        es.close();
      };

      pollTimerRef.current = window.setTimeout(() => pollStatus(id), 4000);
    } catch {
      setStatus('error');
      setErrorMsg('تعذر الاتصال بخادم البحث. تأكد من اتصالك بالإنترنت.');
    }
  };

  const handleSaveCurrent = () => {
    if (!reportText.trim()) return;
    onSaveReport({
      id: interactionId || `rep-${Date.now()}`,
      topic: topic.trim() || initialContext?.lessonTitle || 'بحث تقني',
      track: initialContext?.track,
      lessonId: initialContext?.lessonId,
      lessonTitle: initialContext?.lessonTitle,
      createdAt: new Date().toLocaleDateString('ar-EG'),
      report: reportText,
      stepsCount: steps.length,
    });
    setSavedToast(true);
  };

  const submitFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupQ.trim() || !interactionId) return;
    setFollowupLoading(true);
    try {
      const res = await fetch(`/api/research/${encodeURIComponent(interactionId)}/followup`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({question: followupQ.trim()}),
      });
      const data = await res.json();
      if (!res.ok) {
        setFollowupAnswer(`تعذر إرسال المتابعة: ${data.error || 'خطأ غير معروف'}`);
      } else {
        setFollowupAnswer(data.answer || '');
        setFollowupQ('');
      }
    } catch {
      setFollowupAnswer('تعذر الاتصال بالخادم لإرسال سؤال المتابعة.');
    } finally {
      setFollowupLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Research input card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-950">مختبر البحث المعمّق (Deep Research)</h2>
          <p className="text-xs leading-relaxed text-slate-600">
            يبحث الوكيل تلقائياً في الويب عبر عدة خطوات، يقرأ المراجع، ويعدّ لك تقريراً موثقاً بالروابط حول أي موضوع في إكسل أو بايثون.
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="مثال: متى أستخدم SUMIFS مقابل Pivot Table؟"
            className="min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            disabled={status === 'running'}
            onClick={() => startResearch()}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {status === 'running' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جارٍ البحث...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                بدء البحث المعمّق
              </>
            )}
          </button>
        </div>

        {/* Preset prompts */}
        <div className="mt-4">
          <div className="mb-2 text-xs font-medium text-slate-500">مقترحات بحث سريعة:</div>
          <div className="flex flex-wrap gap-2">
            {PRESET_TOPICS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={status === 'running'}
                onClick={() => {
                  setTopic(preset.label);
                  startResearch(preset.label, preset.track);
                }}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-right text-xs font-medium text-slate-800 transition-colors hover:border-sky-400 hover:bg-white"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Error state */}
      {status === 'error' && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-relaxed text-rose-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="space-y-1">
            <div className="font-bold">تعذر إتمام البحث المعمّق</div>
            <p>{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Live Proof of Work Steps */}
      {(status === 'running' || steps.length > 0 || liveThoughts.length > 0) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Globe className="h-4 w-4 text-sky-600" />
              <span>سجل خطوات البحث المباشر</span>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {status === 'running' ? 'يعمل الآن...' : `${steps.length} خطوة منجزة`}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
              >
                <div className="font-semibold text-slate-900">{step.title}</div>
                <div className="mt-1 whitespace-pre-wrap break-words text-slate-600" dir="auto">
                  {step.detail}
                </div>
              </div>
            ))}

            {status === 'running' && steps.length === 0 && liveThoughts.length === 0 && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
                <span>يخطط الوكيل الآن لاستعلامات البحث ويجمع المصادر الموثوقة...</span>
              </div>
            )}

            {status === 'running' && liveThoughts.length > 0 && steps.length === 0 && (
              <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3 text-xs text-sky-950">
                {liveThoughts[liveThoughts.length - 1]}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Report Output */}
      {(reportText || viewingSaved) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs text-slate-500">
                {viewingSaved ? `تقرير محفوظ · ${viewingSaved.createdAt}` : 'نتيجة البحث المعمّق'}
              </div>
              <h3 className="text-base font-bold text-slate-950">
                {viewingSaved ? viewingSaved.topic : topic}
              </h3>
            </div>

            {!viewingSaved && status === 'completed' && (
              <button
                type="button"
                onClick={handleSaveCurrent}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                {savedToast ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    تم الحفظ دون اتصال
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" />
                    حفظ التقرير للقراءة لاحقاً
                  </>
                )}
              </button>
            )}
          </div>

          <div className="mt-4">
            <MarkdownReport content={viewingSaved ? viewingSaved.report : reportText} />
          </div>

          {/* Follow-up question */}
          {!viewingSaved && status === 'completed' && interactionId && (
            <form onSubmit={submitFollowup} className="mt-6 space-y-3 border-t border-slate-100 pt-4">
              <div className="text-xs font-bold text-slate-900">اسأل سؤال متابعة حول هذا التقرير:</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={followupQ}
                  onChange={(e) => setFollowupQ(e.target.value)}
                  placeholder="مثال: أعطني مثالاً عملياً مبسطاً أكثر على النقطة الثانية..."
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs text-slate-900 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={followupLoading || !followupQ.trim()}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-45"
                >
                  {followupLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  إرسال
                </button>
              </div>
              {followupAnswer && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4">
                  <MarkdownReport content={followupAnswer} />
                </div>
              )}
            </form>
          )}
        </section>
      )}

      {/* Saved Offline Reports */}
      {savedReports.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-slate-950">التقارير المحفوظة دون اتصال ({savedReports.length})</h3>
          <div className="mt-3 space-y-2">
            {savedReports.map((rep) => (
              <div
                key={rep.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <button
                  type="button"
                  onClick={() => setViewingSaved(rep)}
                  className="min-h-[40px] flex-1 text-right"
                >
                  <div className="text-xs font-semibold text-slate-900">{rep.topic}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {rep.createdAt} {rep.lessonId ? `· ${rep.lessonId}` : ''}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (viewingSaved?.id === rep.id) setViewingSaved(null);
                    onDeleteReport(rep.id);
                  }}
                  aria-label="حذف التقرير"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
