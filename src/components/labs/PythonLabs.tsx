import React, {useState} from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  IndentIncrease,
  IndentDecrease,
  Play,
  Terminal,
} from 'lucide-react';
import type {
  PythonBugConfig,
  PythonFillConfig,
  PythonIndentConfig,
  PythonProjectConfig,
  PythonSliceConfig,
} from '../../types/curriculum';

interface LabResultProps {
  onSuccess: () => void;
}

export const PythonFillLab: React.FC<{config: PythonFillConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [hasRun, setHasRun] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [sliderPrice, setSliderPrice] = useState(config.sliderVar?.initial ?? 40);

  const allSelected = config.slots.every((s) => Boolean(selected[s.id]));

  const runCode = () => {
    if (!allSelected) return;
    const ok = config.slots.every((s) => selected[s.id] === s.correct);
    setHasRun(true);
    setIsCorrect(ok);
    if (ok) {
      onSuccess();
    }
  };

  const renderLine = (line: string, idx: number) => {
    let display = line;
    for (const slot of config.slots) {
      const token = `{{${slot.id}}}`;
      if (display.includes(token)) {
        display = display.replace(token, selected[slot.id] || `[${slot.label}]`);
      }
    }
    if (config.sliderVar && idx === 0) {
      display = `${config.sliderVar.name} = ${sliderPrice}`;
    }
    return display;
  };

  const liveSliderOutput = config.sliderVar ? [String(sliderPrice * config.sliderVar.qty)] : config.expectedOutput;

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-slate-800">{config.prompt}</p>

      {/* Code block (always LTR) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-slate-100" dir="ltr">
        <div className="space-y-1.5 font-mono text-xs leading-relaxed">
          {config.codeLines.map((line, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-4 select-none text-right text-slate-500 tabular-nums">{i + 1}</span>
              <pre className="whitespace-pre-wrap break-words text-sky-100">{renderLine(line, i)}</pre>
            </div>
          ))}
        </div>
      </div>

      {/* Candy visual for // and % */}
      {config.candyVisual && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-950">
          <div className="font-semibold">توزيع {config.candyVisual.total} قطعة على {config.candyVisual.kids} أطفال:</div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {Array.from({length: config.candyVisual.kids}).map((_, k) => (
              <div key={k} className="rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 font-mono text-[11px]">
                طفل {k + 1}: 3 قطع
              </div>
            ))}
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 font-mono text-[11px] text-amber-900">
              الباقي (%): 2 قطعة
            </div>
          </div>
        </div>
      )}

      {/* Slots */}
      <div className="space-y-3">
        {config.slots.map((slot) => (
          <div key={slot.id} className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-semibold text-slate-700">{slot.label}:</div>
            <div className="flex flex-wrap gap-2" dir="ltr">
              {slot.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setSelected((prev) => ({...prev, [slot.id]: opt}));
                    setHasRun(false);
                  }}
                  className={`ltr-code min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    selected[slot.id] === opt
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-sky-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Optional live slider */}
      {config.sliderVar && (
        <label className="block space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-700">
          <div className="flex items-center justify-between">
            <span>تغيير قيمة <code className="ltr-code font-semibold">{config.sliderVar.name}</code>:</span>
            <span className="ltr-code font-bold text-sky-700 tabular-nums">{sliderPrice}</span>
          </div>
          <input
            type="range"
            min={config.sliderVar.min}
            max={config.sliderVar.max}
            step={5}
            value={sliderPrice}
            onChange={(e) => setSliderPrice(Number(e.target.value))}
            className="h-2 w-full accent-sky-600"
          />
        </label>
      )}

      <button
        type="button"
        disabled={!allSelected}
        onClick={runCode}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700 disabled:opacity-45"
      >
        <Play className="h-4 w-4" />
        تشغيل الكود ومشاهدة الناتج
      </button>

      {hasRun && (
        <div className="space-y-3">
          {isCorrect ? (
            <>
              <div className="rounded-xl border border-emerald-200 bg-slate-950 p-3.5 text-emerald-300" dir="ltr">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Output</span>
                </div>
                {liveSliderOutput.map((line, idx) => (
                  <div key={idx} className="font-mono text-xs">
                    {line}
                  </div>
                ))}
              </div>
              {config.memoryBoxes && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {config.memoryBoxes.map((box) => (
                    <div key={box.name} className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs">
                      <span className="ltr-code font-semibold text-sky-950">{box.name}</span>
                      <span className="ltr-code text-slate-600">
                        {box.before} → <strong className="text-sky-700">{box.after}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {config.loopTrace && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {config.loopTrace.map((t) => (
                    <div key={t.step} className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-center text-[11px]">
                      <div className="text-slate-500">{t.step}</div>
                      <div className="ltr-code mt-0.5 font-semibold text-sky-700">{t.value}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>هناك اختيار غير دقيق في الكود؛ راجع الصيغة وجرّب التشغيل مرة أخرى.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const PythonBugLab: React.FC<{config: PythonBugConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [fixedIds, setFixedIds] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState<string>('');

  const bugTokens = config.lines.flatMap((l) => l.tokens.filter((t) => t.isBug));
  const allFixed = bugTokens.every((b) => fixedIds.includes(b.id));

  const handleTokenClick = (id: string, isBug?: boolean) => {
    if (isBug) {
      if (!fixedIds.includes(id)) {
        const next = [...fixedIds, id];
        setFixedIds(next);
        setWrongMsg('');
        if (bugTokens.every((b) => next.includes(b.id))) {
          onSuccess();
        }
      }
    } else {
      setWrongMsg('هذا الجزء سليم؛ المس الكلمة أو الرمز المسبّب للخطأ.');
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-slate-800">{config.prompt}</p>

      {!allFixed && (
        <div className="ltr-code rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-left text-xs font-medium text-rose-900">
          {config.errorBanner}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-slate-100" dir="ltr">
        <div className="space-y-2 font-mono text-xs">
          {config.lines.map((line) => (
            <div key={line.lineNo} className="flex flex-wrap items-center gap-1">
              <span className="mr-2 w-4 text-right text-slate-500 tabular-nums">{line.lineNo}</span>
              {line.tokens.map((tok) => {
                const isFixed = fixedIds.includes(tok.id);
                return (
                  <button
                    key={tok.id}
                    type="button"
                    onClick={() => handleTokenClick(tok.id, tok.isBug)}
                    className={`min-h-[36px] rounded px-1.5 py-1 font-mono text-xs transition-colors ${
                      isFixed
                        ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/50'
                        : tok.isBug
                          ? 'bg-rose-500/20 text-rose-200 underline decoration-rose-400 decoration-wavy hover:bg-rose-500/30'
                          : 'text-slate-100 hover:bg-slate-800'
                    }`}
                  >
                    {isFixed && tok.fixText ? tok.fixText : tok.text}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {wrongMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{wrongMsg}</span>
        </div>
      )}

      {allFixed && (
        <div className="rounded-xl border border-emerald-200 bg-slate-950 p-3.5 text-emerald-300" dir="ltr">
          <div className="mb-1 text-[11px] font-mono text-slate-400">Fixed Output</div>
          {config.fixedOutput.map((o, idx) => (
            <div key={idx} className="font-mono text-xs">
              {o}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const PythonIndentLab: React.FC<{config: PythonIndentConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [spaces, setSpaces] = useState(config.initialSpaces);

  const isCorrect = spaces === config.requiredSpaces;

  const changeIndent = (delta: number) => {
    const next = Math.max(0, Math.min(8, spaces + delta));
    setSpaces(next);
    if (next === config.requiredSpaces) {
      onSuccess();
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-slate-800">{config.prompt}</p>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 font-mono text-xs text-slate-100" dir="ltr">
        <div className="text-sky-300">password = "0000"</div>
        <div className="text-sky-200">{config.fixedHeaderLine}</div>
        <div className="relative mt-1 flex items-center">
          <span className="inline-block border-l border-dashed border-slate-600 pl-1 text-slate-500">
            {'·'.repeat(spaces)}
          </span>
          <span className={isCorrect ? 'text-emerald-300' : 'text-amber-300'}>
            {config.targetLine}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeIndent(4)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
          >
            <IndentIncrease className="h-4 w-4" />
            إزاحة +4 مسافات (Tab)
          </button>
          <button
            type="button"
            onClick={() => changeIndent(-4)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <IndentDecrease className="h-4 w-4" />
            إرجاع -4
          </button>
        </div>
        <span className="text-xs font-medium text-slate-600 tabular-nums">
          المسافة البادئة: <strong>{spaces}</strong> مسافات
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
        <div className="font-semibold text-slate-700">{config.testInputFalse}</div>
        <div className={`mt-1 font-medium ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
          {isCorrect ? config.outputWhenRight[0] : config.outputWhenWrong[0]}
        </div>
      </div>
    </div>
  );
};

export const PythonSliceLab: React.FC<{config: PythonSliceConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [selectedOpt, setSelectedOpt] = useState<string>('');
  const [feedback, setFeedback] = useState<{ok: boolean; msg: string} | null>(null);

  const handleChoose = (opt: string) => {
    setSelectedOpt(opt);
    if (opt === config.correctAnswer) {
      setFeedback({ok: true, msg: 'ممتاز! تذكّر دائماً: الفهرس يبدأ من 0، ونهاية التقطيع مستبعدة.'});
      onSuccess();
    } else {
      setFeedback({ok: false, msg: 'تأكد من مواضع الفهارس فوق الصناديق وجرّب مجدداً.'});
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-slate-800">{config.question}</p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3" dir="ltr">
        <div className="mb-2 font-mono text-xs text-slate-600">
          {config.varName} = [{config.items.join(', ')}]
        </div>
        <div className="flex items-stretch gap-2">
          {config.items.map((item, idx) => {
            const negIdx = idx - config.items.length;
            const highlighted = selectedOpt === config.correctAnswer && config.correctIndices.includes(idx);
            return (
              <div key={idx} className="flex min-w-[68px] flex-col items-center">
                <span className="font-mono text-[11px] font-semibold text-sky-700 tabular-nums">{idx}</span>
                <div
                  className={`my-1 w-full rounded-lg border px-2 py-2.5 text-center text-xs font-semibold transition-colors ${
                    highlighted
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-300 bg-white text-slate-900'
                  }`}
                >
                  {item}
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">{negIdx}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2" dir="ltr">
        {config.answerOptions.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleChoose(opt)}
            className={`ltr-code min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
              selectedOpt === opt
                ? opt === config.correctAnswer
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-rose-500 bg-rose-50 text-rose-800'
                : 'border-slate-200 bg-white text-slate-900 hover:border-sky-500'
            }`}
          >
            {opt}
          </button>
        ))}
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

export const PythonProjectLab: React.FC<{config: PythonProjectConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [blocks, setBlocks] = useState(() => [
    config.blocks[1],
    config.blocks[0],
    config.blocks[3],
    config.blocks[2],
    config.blocks[4],
  ]);
  const [assembled, setAssembled] = useState(false);
  const [itemInput, setItemInput] = useState<string>('قهوة');
  const [qtyInput, setQtyInput] = useState<string>('2');
  const [simOutput, setSimOutput] = useState<string>('');
  const [simError, setSimError] = useState<boolean>(false);
  const [orderFeedback, setOrderFeedback] = useState<string>('');

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= blocks.length) return;
    const copy = [...blocks];
    const [removed] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, removed);
    setBlocks(copy);
  };

  const verifyOrder = () => {
    const ok = blocks.every((b, idx) => b.id === config.correctOrder[idx]);
    if (ok) {
      setAssembled(true);
      setOrderFeedback('');
      onSuccess();
    } else {
      setOrderFeedback('رتّب اللبنات الخمس بالترتيب البرمجي الصحيح (1 إلى 5) لتشغيل المحاكي.');
    }
  };

  const runSimulator = () => {
    const unitPrice = config.catalog[itemInput.trim()];
    if (unitPrice === undefined) {
      setSimError(true);
      setSimOutput('تنبيه: الصنف غير موجود في القائمة (.get أعادت None).');
      return;
    }
    const parsed = Number(qtyInput.trim());
    if (!qtyInput.trim() || !Number.isInteger(parsed) || parsed <= 0) {
      setSimError(true);
      setSimOutput('ValueError تم التقاطه بنجاح: يرجى إدخال رقم صحيح موجب للكمية.');
      return;
    }
    const total = (unitPrice * parsed * 1.15).toFixed(2);
    setSimError(false);
    setSimOutput(`الصنف: ${itemInput.trim()} | الكمية: ${parsed} | الإجمالي شامل الضريبة: ${total} ريال`);
    onSuccess();
  };

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-slate-800">{config.prompt}</p>

      <div className="space-y-2">
        {blocks.map((block, idx) => (
          <div key={block.id} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900">{block.title}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label="تحريك للأعلى"
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 disabled:opacity-35"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === blocks.length - 1}
                  aria-label="تحريك للأسفل"
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 disabled:opacity-35"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
            <pre className="ltr-code mt-2 overflow-x-auto rounded-lg bg-slate-900 p-2.5 text-[11px] text-sky-100">
              {block.code}
            </pre>
          </div>
        ))}
      </div>

      {!assembled && (
        <>
          <button
            type="button"
            onClick={verifyOrder}
            className="min-h-[44px] w-full rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-700"
          >
            تجميع السكربت وتشغيل حاسبة الطلبات
          </button>
          {orderFeedback && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{orderFeedback}</span>
            </div>
          )}
        </>
      )}

      {assembled && (
        <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-950">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>محاكي حاسبة الطلبات التفاعلي (شغّال)</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              <span>اختر الصنف:</span>
              <select
                value={itemInput}
                onChange={(e) => setItemInput(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900"
              >
                {Object.entries(config.catalog).map(([name, price]) => (
                  <option key={name} value={name}>
                    {name} ({price} ريال)
                  </option>
                ))}
                <option value="عصير">عصير (غير متوفر للاختبار)</option>
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              <span>الكمية (جرّب كتابة "خمسة" لاختبار try/except):</span>
              <input
                type="text"
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={runSimulator}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Play className="h-4 w-4" />
            إصدار الفاتورة
          </button>
          {simOutput && (
            <div
              className={`rounded-xl border p-3 text-xs font-semibold ${
                simError
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-950'
              }`}
            >
              {simOutput}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
