import React, {useState} from 'react';
import {AlertCircle, ArrowDown, ArrowUp, CheckCircle2, RotateCcw} from 'lucide-react';
import type {
  CardSortConfig,
  MatchPairsConfig,
  OrderStepsConfig,
  TrackId,
} from '../../types/curriculum';

interface LabProps {
  track: TrackId;
  onSuccess: () => void;
}

export const CardSortLab: React.FC<{config: CardSortConfig} & LabProps> = ({
  config,
  track,
  onSuccess,
}) => {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Array<{label: string; ok: boolean; reason: string}>>([]);
  const [lastFeedback, setLastFeedback] = useState<{ok: boolean; msg: string} | null>(null);

  const currentItem = config.items[index];
  const accentBtn =
    track === 'excel'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
      : 'bg-sky-600 hover:bg-sky-700 text-white';

  const handleChoose = (bucket: 'left' | 'right') => {
    if (!currentItem) return;
    const isCorrect = currentItem.bucket === bucket;
    setLastFeedback({
      ok: isCorrect,
      msg: isCorrect
        ? `صحيح! ${currentItem.reason}`
        : `تنبّه: ${currentItem.reason}`,
    });

    if (isCorrect) {
      const nextResults = [...results, {label: currentItem.label, ok: true, reason: currentItem.reason}];
      setResults(nextResults);
      if (index + 1 >= config.items.length) {
        setIndex(config.items.length);
        onSuccess();
      } else {
        setIndex(index + 1);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
        <span>البطاقات المصنّفة: {results.length} / {config.items.length}</span>
        {results.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setResults([]);
              setLastFeedback(null);
            }}
            className="flex items-center gap-1 text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            إعادة
          </button>
        )}
      </div>

      {currentItem ? (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
          <div className="text-xs text-slate-500">صنّف هذه القيمة في السلة المناسبة:</div>
          <div
            className={`mx-auto max-w-xs rounded-xl border border-slate-200 bg-white px-5 py-4 text-lg font-bold text-slate-900 ${
              currentItem.code ? 'ltr-code' : ''
            }`}
          >
            {currentItem.label}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleChoose('left')}
              className={`min-h-[48px] rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${accentBtn}`}
            >
              {config.leftBucket}
            </button>
            <button
              type="button"
              onClick={() => handleChoose('right')}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
            >
              {config.rightBucket}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-xs font-semibold text-emerald-900">
          تم فرز جميع البطاقات بنجاح!
        </div>
      )}

      {lastFeedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs font-medium ${
            lastFeedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {lastFeedback.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          )}
          <span>{lastFeedback.msg}</span>
        </div>
      )}
    </div>
  );
};

export const MatchPairsLab: React.FC<{config: MatchPairsConfig} & LabProps> = ({
  config,
  track,
  onSuccess,
}) => {
  const [selectedLeft, setSelectedLeft] = useState<string>('');
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ok: boolean; msg: string} | null>(null);

  const shuffledRight = React.useMemo(() => {
    return [...config.pairs].reverse();
  }, [config.pairs]);

  const accentSelected =
    track === 'excel'
      ? 'border-emerald-600 bg-emerald-600 text-white'
      : 'border-sky-600 bg-sky-600 text-white';

  const handleRightTap = (rightPairId: string) => {
    if (!selectedLeft) {
      setFeedback({ok: false, msg: 'اختر عنصراً من العمود الأول أولاً.'});
      return;
    }
    if (selectedLeft === rightPairId) {
      const next = [...matchedIds, rightPairId];
      setMatchedIds(next);
      setSelectedLeft('');
      if (next.length === config.pairs.length) {
        setFeedback({ok: true, msg: 'ممتاز! تم ربط كل العناصر بمعانيها الصحيحة.'});
        onSuccess();
      } else {
        setFeedback({ok: true, msg: 'تطابق صحيح! أكمل بقية الأزواج.'});
      }
    } else {
      setFeedback({ok: false, msg: 'هذا الربط غير دقيق؛ جرّب التطابق الصحيح.'});
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-slate-800">{config.prompt}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          {config.pairs.map((p) => {
            const done = matchedIds.includes(p.id);
            const active = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => setSelectedLeft(p.id)}
                className={`min-h-[46px] w-full rounded-xl border px-3 py-2 text-right text-xs font-semibold transition-colors ${
                  done
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 opacity-75'
                    : active
                      ? accentSelected
                      : 'border-slate-200 bg-white text-slate-900 hover:border-slate-400'
                } ${p.leftCode ? 'ltr-code text-center' : ''}`}
              >
                {p.left}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          {shuffledRight.map((p) => {
            const done = matchedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => handleRightTap(p.id)}
                className={`min-h-[46px] w-full rounded-xl border px-3 py-2 text-right text-xs font-medium transition-colors ${
                  done
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 opacity-75'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-500 hover:bg-white'
                } ${p.rightCode ? 'ltr-code text-center' : ''}`}
              >
                {p.right}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs font-medium ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};

export const OrderStepsLab: React.FC<{config: OrderStepsConfig} & LabProps> = ({
  config,
  track,
  onSuccess,
}) => {
  // Start intentionally shuffled (reversed)
  const [items, setItems] = useState(() => [...config.items].reverse());
  const [feedback, setFeedback] = useState<{ok: boolean; msg: string} | null>(null);

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, removed);
    setItems(copy);
    setFeedback(null);
  };

  const checkOrder = () => {
    const currentOrder = items.map((i) => i.id);
    const isOk = currentOrder.every((id, idx) => id === config.correctOrder[idx]);
    if (isOk) {
      setFeedback({ok: true, msg: 'ترتيب ممتاز! التنفيذ الآن سليم ومنطقي بالكامل.'});
      onSuccess();
    } else {
      setFeedback({ok: false, msg: 'راجع تسلسل الخطوات من الأعلى للأسفل وأعد الترتيب.'});
    }
  };

  const btnBg =
    track === 'excel'
      ? 'bg-emerald-600 hover:bg-emerald-700'
      : 'bg-sky-600 hover:bg-sky-700';

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-slate-800">{config.prompt}</p>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600 tabular-nums">
              {idx + 1}
            </span>
            <span className={`flex-1 text-xs font-medium text-slate-900 ${item.code ? 'ltr-code text-left' : ''}`}>
              {item.text}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label="تحريك للأعلى"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-35"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label="تحريك للأسفل"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-35"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={checkOrder}
        className={`min-h-[44px] w-full rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors ${btnBg}`}
      >
        التحقق من الترتيب وتشغيل التسلسل
      </button>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs font-medium ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};
