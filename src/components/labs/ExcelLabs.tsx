import React, {useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowDown,
  CheckCircle2,
  Eye,
  Filter,
  Link2,
  Lock,
  Percent,
  RotateCcw,
} from 'lucide-react';
import type {
  ExcelAutofillConfig,
  ExcelFormulaConfig,
  ExcelGridConfig,
  ExcelTableConfig,
} from '../../types/curriculum';

interface LabResultProps {
  onSuccess: () => void;
}

function getCellTone(highlight?: 'emerald' | 'cobalt' | 'amber' | 'rose', selected?: boolean) {
  if (selected) return 'bg-emerald-50 ring-2 ring-emerald-600 text-emerald-950 font-semibold';
  switch (highlight) {
    case 'emerald':
      return 'bg-emerald-50/70 text-emerald-900 font-medium';
    case 'cobalt':
      return 'bg-sky-50/80 text-sky-900 font-medium';
    case 'amber':
      return 'bg-amber-50/80 text-amber-900 font-medium';
    case 'rose':
      return 'bg-rose-50 text-rose-800 font-medium';
    default:
      return 'bg-white text-slate-800';
  }
}

export const ExcelGridLab: React.FC<{config: ExcelGridConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [activeCell, setActiveCell] = useState<string>(config.columns[0] + '1');
  const [showFormulaView, setShowFormulaView] = useState(false);
  const [selectedRange, setSelectedRange] = useState<string[]>([]);
  const [rangeAnswer, setRangeAnswer] = useState<string>('');
  const [revealSerial, setRevealSerial] = useState(false);
  const [colWidth, setColWidth] = useState(82);
  const [feedback, setFeedback] = useState<{ok: boolean; msg: string} | null>(null);

  const activeCellObj = config.cells[activeCell];
  const formulaBarText =
    activeCellObj?.formula && showFormulaView
      ? activeCellObj.formula
      : activeCellObj?.formula
        ? activeCellObj.formula
        : activeCellObj?.value || '';

  const handleCellTap = (ref: string) => {
    setActiveCell(ref);

    if (config.mode === 'tap-cell') {
      if (ref === config.targetCell) {
        setFeedback({ok: true, msg: `ممتاز! الخلية ${ref} تقع عند تقاطع العمود ${ref[0]} والصف ${ref.slice(1)}.`});
        onSuccess();
      } else {
        setFeedback({ok: false, msg: `حددت الخلية ${ref}، المطلوب هو الخلية ${config.targetCell}.`});
      }
      return;
    }

    if (config.mode === 'flip-formula') {
      if (ref === config.targetCell) {
        setShowFormulaView(true);
        setFeedback({ok: true, msg: 'أحسنت! الخلية C2 تحتوي على معادلة حقيقية =100+50 وليس رقماً ثابتاً.'});
        onSuccess();
      } else {
        setFeedback({ok: false, msg: `الخلية ${ref} تحتوي على قيمة ثابتة فقط؛ ابحث عن الخلية التي تحوي علامة = في شريط الصيغة.`});
      }
      return;
    }

    if (config.mode === 'range-select') {
      setSelectedRange((prev) =>
        prev.includes(ref) ? prev.filter((item) => item !== ref) : [...prev, ref]
      );
      return;
    }

    if (config.mode === 'date-resize' && ref === config.targetCell) {
      setRevealSerial(true);
    }
  };

  const checkRange = (opt: string) => {
    setRangeAnswer(opt);
    const targetSet = config.targetRange || [];
    const allHighlighted = targetSet.every((r) => selectedRange.includes(r));
    if (!allHighlighted) {
      setFeedback({ok: false, msg: 'ظلّل الخلايا من B2 إلى B6 على الجدول أولاً بلمسها.'});
      return;
    }
    if (opt === config.rangeQuestion?.correct) {
      setFeedback({ok: true, msg: 'صحيح! النقطتان الرأسيتان B2:B6 تعنيان النطاق المتصل بالكامل.'});
      onSuccess();
    } else {
      setFeedback({ok: false, msg: 'تذكّر: النقطتان : تحددان نطاقاً متصلاً، بينما الفاصلة تعني خلايا منفصلة.'});
    }
  };

  const handleWidthChange = (val: number) => {
    setColWidth(val);
    if (config.mode === 'date-resize' && val >= 115 && revealSerial) {
      setFeedback({ok: true, msg: 'رائع! تم كشف الرقم التسلسلي للتاريخ وحل مشكلة ##### بتوسيع العمود.'});
      onSuccess();
    }
  };

  return (
    <div className="space-y-4">
      {/* Formula bar + Name box */}
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
        <div className="ltr-code min-w-[54px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center text-xs font-semibold text-slate-900 tabular-nums">
          {activeCell}
        </div>
        <div className="text-xs font-medium text-slate-400">fx</div>
        <div className="ltr-code flex-1 truncate rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs text-slate-800">
          {config.mode === 'date-resize' && revealSerial
            ? config.dateSerial?.serial
            : formulaBarText || '—'}
        </div>
        {config.mode === 'flip-formula' && (
          <button
            type="button"
            onClick={() => setShowFormulaView((v) => !v)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            {showFormulaView ? 'عرض النتيجة' : 'كشف الصيغة'}
          </button>
        )}
      </div>

      {/* Spreadsheet Grid (LTR for authentic Excel coordinate feel) */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white" dir="ltr">
        <table className="w-full border-collapse text-center text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-600">
              <th className="w-10 border-b border-r border-slate-200 py-2 font-mono font-semibold" />
              {config.columns.map((col) => {
                const isActiveCol = activeCell.startsWith(col);
                return (
                  <th
                    key={col}
                    style={
                      config.mode === 'date-resize' && col === 'B'
                        ? {width: `${colWidth}px`, minWidth: `${colWidth}px`}
                        : undefined
                    }
                    className={`border-b border-r border-slate-200 py-2 font-mono font-semibold transition-colors ${
                      isActiveCol ? 'bg-emerald-100 text-emerald-900' : ''
                    }`}
                  >
                    {col}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {config.rows.map((rowNum) => {
              const isActiveRow = activeCell.slice(1) === String(rowNum);
              return (
                <tr key={rowNum}>
                  <td
                    className={`border-b border-r border-slate-200 bg-slate-50 py-2.5 font-mono font-semibold text-slate-500 tabular-nums ${
                      isActiveRow ? 'bg-emerald-100 text-emerald-900' : ''
                    }`}
                  >
                    {rowNum}
                  </td>
                  {config.columns.map((col) => {
                    const ref = `${col}${rowNum}`;
                    const cell = config.cells[ref];
                    const isSelected =
                      activeCell === ref ||
                      (config.mode === 'range-select' && selectedRange.includes(ref));

                    let displayText = cell?.value ?? '';
                    if (config.mode === 'flip-formula' && showFormulaView && cell?.formula) {
                      displayText = cell.formula;
                    }
                    if (config.mode === 'date-resize' && ref === config.dateSerial?.cellRef) {
                      displayText =
                        colWidth < 115
                          ? '#####'
                          : revealSerial
                            ? config.dateSerial.serial
                            : config.dateSerial.formatted;
                    }

                    return (
                      <td key={ref} className="border-b border-r border-slate-200 p-0">
                        <button
                          type="button"
                          onClick={() => handleCellTap(ref)}
                          className={`flex min-h-[44px] w-full items-center justify-center px-2 py-2 text-xs transition-colors tabular-nums ${getCellTone(
                            cell?.highlight,
                            isSelected
                          )}`}
                        >
                          <span dir="auto" className="truncate">
                            {displayText}
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mode-specific controls */}
      {config.mode === 'range-select' && config.rangeQuestion && (
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>الخلايا المحددة:</span>
            <span className="ltr-code font-semibold text-emerald-700">
              {selectedRange.length > 0 ? selectedRange.join(', ') : 'لم يتم التحديد بعد'}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-900">{config.rangeQuestion.prompt}</p>
          <div className="grid grid-cols-3 gap-2">
            {config.rangeQuestion.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => checkRange(opt)}
                className={`ltr-code min-h-[44px] rounded-lg border text-xs font-semibold transition-colors ${
                  rangeAnswer === opt
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-400'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {config.mode === 'date-resize' && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setRevealSerial((s) => !s);
                setActiveCell(config.targetCell || 'B2');
                if (colWidth >= 115) {
                  setFeedback({ok: true, msg: 'رائع! التاريخ يُخزن كرقم متسلسل (46359) ويمكن طرحه بسهولة.'});
                  onSuccess();
                }
              }}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              {revealSerial ? 'إرجاع تنسيق التاريخ' : 'تحويل إلى رقم عام (General)'}
            </button>
            <span className="text-xs text-slate-600 tabular-nums">
              عرض العمود: <strong className="ltr-code">{colWidth}px</strong>
            </span>
          </div>
          <label className="block space-y-1.5 text-xs font-medium text-slate-700">
            <span>اسحب لتوسيع العمود B وإظهار القيمة بدل #####:</span>
            <input
              type="range"
              min={70}
              max={180}
              value={colWidth}
              onChange={(e) => handleWidthChange(Number(e.target.value))}
              className="h-2 w-full accent-emerald-600"
            />
          </label>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs font-medium ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};

export const ExcelFormulaLab: React.FC<{config: ExcelFormulaConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [assembledTokens, setAssembledTokens] = useState<string[]>([]);
  const [isPercentApplied, setIsPercentApplied] = useState(false);
  const [sliderPrice, setSliderPrice] = useState(config.sliderConfig?.initial ?? 100);
  const [zeroIsEmpty, setZeroIsEmpty] = useState(true);
  const [selectedLock, setSelectedLock] = useState<string>('');
  const [feedback, setFeedback] = useState<{ok: boolean; msg: string} | null>(null);
  const [solved, setSolved] = useState(false);

  const builtFormula = assembledTokens.join('');

  const handleTokenTap = (tok: string) => {
    if (config.mode === 'percent-test') {
      if (!isPercentApplied) {
        setFeedback({ok: false, msg: 'اضغط أولاً على زر تنسيق النسبة المئوية % لرؤية الشكل الظاهر.'});
        return;
      }
      if (config.acceptedFormulas.includes(tok)) {
        setSolved(true);
        setFeedback({ok: true, msg: 'صحيح! القيمة في الذاكرة هي 0.15، لذا ضربها في 100 يساوي 15 دائماً.'});
        onSuccess();
      } else {
        setFeedback({ok: false, msg: 'تذكّر: التنسيق % يغيّر الشكل فقط، أما القيمة الحقيقية فتبقى 0.15.'});
      }
      return;
    }

    setAssembledTokens((prev) => [...prev, tok]);
    setFeedback(null);
  };

  const checkFormula = () => {
    const normalized = builtFormula.replace(/\s+/g, '');
    const isMatch = config.acceptedFormulas.some(
      (acc) => acc.replace(/\s+/g, '').toUpperCase() === normalized.toUpperCase()
    );
    if (isMatch) {
      setSolved(true);
      setFeedback({
        ok: true,
        msg: `معادلة سليمة! الناتج المحسوب في ${config.targetCell} هو ${config.displayResultWhenCorrect}.`,
      });
      onSuccess();
    } else {
      setFeedback({
        ok: false,
        msg: 'تحقق من ترتيب القطع أو علامة = أو الأقواس ثم أعد المحاولة.',
      });
    }
  };

  const handleLockOption = (opt: string) => {
    setSelectedLock(opt);
    if (opt === config.lockOptions?.correct) {
      setSolved(true);
      setFeedback({ok: true, msg: 'ممتاز! استخدام علامة $ في الموضع الصحيح يمنع انزلاق المرجع عند النسخ.'});
      onSuccess();
    } else {
      setFeedback({ok: false, msg: 'جرّب خياراً آخر: ما الخلية أو الصف/العمود الذي يجب قفله بعلامة $؟'});
    }
  };

  const qtyValue = Number(config.cells[config.sliderConfig?.multiplierCell || 'B2']?.value || 5);
  const dynamicTotal = sliderPrice * qtyValue;

  return (
    <div className="space-y-4">
      {/* Formula Bar */}
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
        <div className="ltr-code min-w-[46px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center text-xs font-semibold text-slate-900">
          {config.targetCell}
        </div>
        <span className="text-xs font-semibold text-emerald-700">fx</span>
        <div className="ltr-code min-h-[34px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs text-slate-900 flex items-center">
          {config.mode === 'lock-ref'
            ? selectedLock || config.cells[config.targetCell]?.formula || 'اختر الصيغة بالأسفل'
            : config.mode === 'toggle-zero'
              ? '=AVERAGE(B2:B4)'
              : builtFormula || config.cells[config.targetCell]?.formula || 'ركّب المعادلة بالضغط على القطع...'}
        </div>
        {assembledTokens.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setAssembledTokens([]);
              setFeedback(null);
            }}
            aria-label="إعادة ضبط الصيغة"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Spreadsheet Preview */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white" dir="ltr">
        <table className="w-full border-collapse text-center text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-600">
              <th className="w-9 border-b border-r border-slate-200 py-1.5 font-mono" />
              {config.columns.map((col) => (
                <th key={col} className="border-b border-r border-slate-200 py-1.5 font-mono font-semibold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {config.rows.map((r) => (
              <tr key={r}>
                <td className="border-b border-r border-slate-200 bg-slate-50 py-2 font-mono font-semibold text-slate-500">
                  {r}
                </td>
                {config.columns.map((col) => {
                  const ref = `${col}${r}`;
                  const cell = config.cells[ref];
                  let display = cell?.value ?? '';
                  if (config.mode === 'percent-test' && ref === 'A2' && isPercentApplied) {
                    display = '15%';
                  }
                  if (config.mode === 'slider-dynamic' && ref === config.sliderConfig?.cellRef) {
                    display = String(sliderPrice);
                  }
                  if (config.mode === 'slider-dynamic' && ref === config.targetCell && solved) {
                    display = String(dynamicTotal);
                  }
                  if (config.mode === 'toggle-zero' && ref === config.zeroToggleConfig?.cellRef) {
                    display = zeroIsEmpty ? '(فارغة)' : '0';
                  }
                  if (config.mode === 'toggle-zero' && ref === config.targetCell) {
                    display = zeroIsEmpty ? '90' : '60';
                  }
                  if (ref === config.targetCell && solved && config.mode !== 'slider-dynamic' && config.mode !== 'toggle-zero') {
                    display = config.displayResultWhenCorrect;
                  }

                  return (
                    <td
                      key={ref}
                      className={`border-b border-r border-slate-200 px-2 py-2.5 tabular-nums ${getCellTone(
                        ref === config.targetCell && solved ? 'emerald' : cell?.highlight,
                        ref === config.targetCell
                      )}`}
                    >
                      <span dir="auto">{display}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mode 1: Percent format */}
      {config.mode === 'percent-test' && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsPercentApplied((v) => !v)}
              className={`flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                isPercentApplied
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              <Percent className="h-4 w-4" />
              {isPercentApplied ? 'مفعّل: الشكل الظاهر 15%' : 'اضغط لتنسيق A2 كنسبة %'}
            </button>
            <div className="text-xs text-slate-600">
              القيمة في الذاكرة: <span className="ltr-code font-semibold text-slate-900">0.15</span>
            </div>
          </div>
          <p className="text-xs font-semibold text-slate-900">ما ناتج ضرب الخلية A2 في 100؟</p>
          <div className="grid grid-cols-3 gap-2">
            {(config.tokenChoices || []).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleTokenTap(opt)}
                className="ltr-code min-h-[44px] rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 hover:border-emerald-500"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode 2 & 3: Token Builder (+ optional dynamic slider) */}
      {(config.mode === 'build-tokens' || config.mode === 'slider-dynamic') && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex flex-wrap gap-2" dir="ltr">
            {(config.tokenChoices || []).map((tok, i) => (
              <button
                key={`${tok}-${i}`}
                type="button"
                onClick={() => handleTokenTap(tok)}
                className={`ltr-code min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  tok === '='
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-500'
                }`}
              >
                {tok}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={checkFormula}
              className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              تطبيق المعادلة في {config.targetCell}
            </button>
          </div>
          {config.mode === 'slider-dynamic' && config.sliderConfig && (
            <label className="block space-y-1.5 border-t border-slate-200 pt-3 text-xs font-medium text-slate-700">
              <div className="flex items-center justify-between">
                <span>{config.sliderConfig.label}:</span>
                <span className="ltr-code font-semibold text-emerald-700 tabular-nums">{sliderPrice}</span>
              </div>
              <input
                type="range"
                min={config.sliderConfig.min}
                max={config.sliderConfig.max}
                step={config.sliderConfig.step}
                value={sliderPrice}
                onChange={(e) => setSliderPrice(Number(e.target.value))}
                className="h-2 w-full accent-emerald-600"
              />
            </label>
          )}
        </div>
      )}

      {/* Mode 4: Lock Ref */}
      {config.mode === 'lock-ref' && config.lockOptions && (
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <Lock className="h-4 w-4 text-emerald-600" />
            <span>{config.lockOptions.prompt}</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {config.lockOptions.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleLockOption(opt)}
                className={`ltr-code min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  selectedLock === opt
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-400'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode 5: Toggle Zero vs Empty in AVERAGE */}
      {config.mode === 'toggle-zero' && config.zeroToggleConfig && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-700">
              عدد الخلايا المحسوبة في المتوسط:{' '}
              <strong className="tabular-nums text-slate-900">{zeroIsEmpty ? '2 (مازن وهدى)' : '3 (شاملاً الصفر)'}</strong>
            </span>
            <span className="font-semibold text-emerald-700">
              {zeroIsEmpty ? config.zeroToggleConfig.formulaWithEmpty : config.zeroToggleConfig.formulaWithZero}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setZeroIsEmpty(true);
                setFeedback({ok: true, msg: 'الخليّة الفارغة تُتجاهل تماماً في AVERAGE فلا تظلم بقية الحاضرين.'});
                onSuccess();
              }}
              className={`min-h-[44px] rounded-lg border text-xs font-semibold ${
                zeroIsEmpty
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              ترك الغائب فارغاً
            </button>
            <button
              type="button"
              onClick={() => {
                setZeroIsEmpty(false);
                setFeedback({ok: true, msg: 'وضع 0 يخفض المتوسط من 90 إلى 60 لأن الصفر يُحسب كدرجة فعلية!'});
                onSuccess();
              }}
              className={`min-h-[44px] rounded-lg border text-xs font-semibold ${
                !zeroIsEmpty
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              كتابة 0 للغائب
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs font-medium ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};

export const ExcelAutofillLab: React.FC<{config: ExcelAutofillConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [filled, setFilled] = useState(false);

  const handleDragFill = () => {
    setFilled(true);
    onSuccess();
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white" dir="ltr">
        <table className="w-full border-collapse text-center text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-600">
              <th className="w-9 border-b border-r border-slate-200 py-1.5 font-mono" />
              {config.columns.map((col) => (
                <th key={col} className="border-b border-r border-slate-200 py-1.5 font-mono font-semibold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {config.rows.map((r) => (
              <tr key={r}>
                <td className="border-b border-r border-slate-200 bg-slate-50 py-2 font-mono text-slate-500">
                  {r}
                </td>
                {config.columns.map((col) => {
                  const ref = `${col}${r}`;
                  const seed = config.seedCells[ref];
                  const fillData = config.filledValues[ref];
                  const isSource = config.dragSourceRefs.includes(ref);
                  const isTarget = config.dragTargetRefs.includes(ref);

                  let val = seed?.value ?? '';
                  let subFormula = seed?.formula;
                  if (filled && fillData) {
                    val = fillData.value;
                    subFormula = fillData.formula;
                  }

                  return (
                    <td
                      key={ref}
                      className={`relative border-b border-r border-slate-200 px-2 py-2.5 tabular-nums ${
                        isSource
                          ? 'bg-emerald-50 font-semibold text-emerald-950 ring-1 ring-inset ring-emerald-500'
                          : isTarget && filled
                            ? 'bg-emerald-50/70 font-semibold text-emerald-900'
                            : 'bg-white text-slate-800'
                      }`}
                    >
                      <span dir="auto">{val || '—'}</span>
                      {subFormula && (
                        <span className="ltr-code block text-[10px] text-emerald-700">{subFormula}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <button
          type="button"
          onClick={handleDragFill}
          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition-transform"
        >
          <ArrowDown className="h-4 w-4" />
          {filled ? 'تمت التعبئة التلقائية بنجاح' : 'سحب مقبض التعبئة الأخضر للأسفل'}
        </button>
        {filled && config.trapNote && (
          <span className="text-xs font-medium text-emerald-800">{config.trapNote}</span>
        )}
      </div>
    </div>
  );
};

export const ExcelTableLab: React.FC<{config: ExcelTableConfig} & LabResultProps> = ({
  config,
  onSuccess,
}) => {
  const [selectedLeft, setSelectedLeft] = useState<string>('');
  const [selectedRight, setSelectedRight] = useState<string>('');
  const [filterOn, setFilterOn] = useState(false);
  const [sortedAsc, setSortedAsc] = useState(true);
  const [pivotMap, setPivotMap] = useState<{rows: string; columns: string; values: string}>({
    rows: '',
    columns: '',
    values: '',
  });
  const [activeField, setActiveField] = useState<string>('');
  const [feedback, setFeedback] = useState<{ok: boolean; msg: string} | null>(null);

  const sortedRows = useMemo(() => {
    const rows = [...(config.filterTable?.rows || [])];
    return rows.sort((a, b) => (sortedAsc ? a.price - b.price : b.price - a.price));
  }, [config.filterTable?.rows, sortedAsc]);

  if (config.mode === 'connect-key' && config.connectTables) {
    const {leftTitle, leftCols, rightTitle, rightCols, correctPair} = config.connectTables;
    const checkConnect = (l: string, r: string) => {
      if (!l || !r) return;
      if (l === correctPair[0] && r === correctPair[1]) {
        setFeedback({ok: true, msg: `ممتاز! "${l}" هو المفتاح المشترك الفريد الذي يربط الجدولين دون التباس.`});
        onSuccess();
      } else {
        setFeedback({ok: false, msg: 'ابحث عن العمود الفريد الموجود في كلا الجدولين.'});
      }
    };

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 text-xs font-semibold text-slate-900">{leftTitle}</div>
            <div className="space-y-2">
              {leftCols.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => {
                    setSelectedLeft(col);
                    checkConnect(col, selectedRight);
                  }}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3 text-xs font-medium transition-colors ${
                    selectedLeft === col
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <span>{col}</span>
                  <Link2 className="h-3.5 w-3.5 opacity-70" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 text-xs font-semibold text-slate-900">{rightTitle}</div>
            <div className="space-y-2">
              {rightCols.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => {
                    setSelectedRight(col);
                    checkConnect(selectedLeft, col);
                  }}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3 text-xs font-medium transition-colors ${
                    selectedRight === col
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <span>{col}</span>
                  <Link2 className="h-3.5 w-3.5 opacity-70" />
                </button>
              ))}
            </div>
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
  }

  if (config.mode === 'filter-sort' && config.filterTable) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterOn(true)}
            className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              filterOn
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Filter className="h-4 w-4" />
            1. تفعيل التصفية على رأس الجدول
          </button>
          <button
            type="button"
            onClick={() => {
              if (!filterOn) {
                setFeedback({ok: false, msg: 'فعّل التصفية على كامل الجدول أولاً حتى لا ينفصل السعر عن اسم المنتج!'});
                return;
              }
              setSortedAsc((s) => !s);
              setFeedback({ok: true, msg: 'أحسنت! تحرك كل صف كوحدة متكاملة دون اختلاط المنتجات والأسعار.'});
              onSuccess();
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            2. فرز حسب السعر ({sortedAsc ? 'تنازلي' : 'تصاعدي'})
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-right text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                {config.filterTable.headers.map((h) => (
                  <th key={h} className="border-b border-slate-200 px-3 py-2.5 font-semibold">
                    {h} {filterOn ? '▾' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-3 py-2.5 font-medium text-slate-900">{row.name}</td>
                  <td className="px-3 py-2.5 text-slate-600">{row.category}</td>
                  <td className="ltr-code px-3 py-2.5 font-semibold text-emerald-700 tabular-nums">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
  }

  if (config.mode === 'pivot-drag' && config.pivotFields) {
    const {fields, correctMapping} = config.pivotFields;
    const assignZone = (zone: 'rows' | 'columns' | 'values') => {
      if (!activeField) return;
      const next = {...pivotMap, [zone]: activeField};
      setPivotMap(next);
      setActiveField('');

      if (
        next.rows === correctMapping.rows &&
        next.columns === correctMapping.columns &&
        next.values === correctMapping.values
      ) {
        setFeedback({ok: true, msg: 'ممتاز! هكذا يلخص الجدول المحوري مبيعات كل مدينة لكل شهر فورياً.'});
        onSuccess();
      } else if (next.rows && next.columns && next.values) {
        setFeedback({ok: false, msg: 'تذكّر: الأرقام القابلة للجمع توضع في القيم، والتصنيفات في الصفوف والأعمدة.'});
      }
    };

    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="mb-2 text-xs font-semibold text-slate-700">1. اختر حقلاً ثم المس منطقته:</div>
          <div className="flex flex-wrap gap-2">
            {fields.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setActiveField(f)}
                className={`min-h-[44px] rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                  activeField === f
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {([
            {key: 'rows', label: 'الصفوف (Rows)'},
            {key: 'columns', label: 'الأعمدة (Cols)'},
            {key: 'values', label: 'القيم (Values)'},
          ] as const).map((z) => (
            <button
              key={z.key}
              type="button"
              onClick={() => assignZone(z.key)}
              className="min-h-[76px] rounded-xl border border-dashed border-slate-300 bg-white p-2.5 text-center transition-colors hover:border-emerald-500"
            >
              <div className="text-[11px] font-medium text-slate-500">{z.label}</div>
              <div className="mt-1.5 text-xs font-semibold text-emerald-700">
                {pivotMap[z.key] || 'اضغط للوضع'}
              </div>
            </button>
          ))}
        </div>

        {pivotMap.rows === correctMapping.rows &&
          pivotMap.columns === correctMapping.columns &&
          pivotMap.values === correctMapping.values && (
            <div className="overflow-hidden rounded-xl border border-emerald-200 bg-white">
              <table className="w-full border-collapse text-center text-xs">
                <thead>
                  <tr className="bg-emerald-50 text-emerald-950">
                    <th className="border-b border-emerald-100 px-2 py-2">المدينة \ الشهر</th>
                    <th className="border-b border-emerald-100 px-2 py-2">يناير</th>
                    <th className="border-b border-emerald-100 px-2 py-2">فبراير</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  <tr>
                    <td className="border-b border-slate-100 px-2 py-2 font-medium">الرياض</td>
                    <td className="ltr-code border-b border-slate-100 px-2 py-2">12,400</td>
                    <td className="ltr-code border-b border-slate-100 px-2 py-2">15,800</td>
                  </tr>
                  <tr>
                    <td className="px-2 py-2 font-medium">جدة</td>
                    <td className="ltr-code px-2 py-2">9,200</td>
                    <td className="ltr-code px-2 py-2">11,600</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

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
  }

  return null;
};
