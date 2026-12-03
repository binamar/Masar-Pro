import React, {useEffect, useState} from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type {MicroLesson} from '../types/curriculum';
import {
  ExcelAutofillLab,
  ExcelFormulaLab,
  ExcelGridLab,
  ExcelTableLab,
} from './labs/ExcelLabs';
import {CardSortLab, MatchPairsLab, OrderStepsLab} from './labs/CardLabs';
import {
  PythonBugLab,
  PythonFillLab,
  PythonIndentLab,
  PythonProjectLab,
  PythonSliceLab,
} from './labs/PythonLabs';

interface LessonStageProps {
  lesson: MicroLesson;
  isCompleted: boolean;
  isBookmarked: boolean;
  hasNext: boolean;
  onComplete: (lesson: MicroLesson) => void;
  onToggleBookmark: (lessonId: string) => void;
  onNext: () => void;
  onDeepResearch: (lesson: MicroLesson) => void;
}

export const LessonStage: React.FC<LessonStageProps> = ({
  lesson,
  isCompleted,
  isBookmarked,
  hasNext,
  onComplete,
  onToggleBookmark,
  onNext,
  onDeepResearch,
}) => {
  const [solvedNow, setSolvedNow] = useState(false);
  const [showExplanation, setShowExplanation] = useState(isCompleted);

  useEffect(() => {
    setSolvedNow(false);
    setShowExplanation(isCompleted);
  }, [lesson.id, isCompleted]);

  const handleLabSuccess = () => {
    setSolvedNow(true);
    setShowExplanation(true);
    onComplete(lesson);
  };

  const trackLabel = lesson.track === 'excel' ? 'مايكروسوفت إكسل' : 'لغة بايثون';
  const accentText = lesson.track === 'excel' ? 'text-emerald-700' : 'text-sky-700';
  const accentBtn =
    lesson.track === 'excel'
      ? 'bg-emerald-600 hover:bg-emerald-700'
      : 'bg-sky-600 hover:bg-sky-700';

  const renderLab = () => {
    const cfg = lesson.interaction;
    switch (cfg.engine) {
      case 'excel-grid':
        return <ExcelGridLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'excel-formula':
        return <ExcelFormulaLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'excel-autofill':
        return <ExcelAutofillLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'excel-table':
        return <ExcelTableLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'card-sort':
        return <CardSortLab key={lesson.id} config={cfg} track={lesson.track} onSuccess={handleLabSuccess} />;
      case 'match-pairs':
        return <MatchPairsLab key={lesson.id} config={cfg} track={lesson.track} onSuccess={handleLabSuccess} />;
      case 'order-steps':
        return <OrderStepsLab key={lesson.id} config={cfg} track={lesson.track} onSuccess={handleLabSuccess} />;
      case 'python-fill':
        return <PythonFillLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'python-bug':
        return <PythonBugLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'python-indent':
        return <PythonIndentLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'python-slice':
        return <PythonSliceLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
      case 'python-project':
        return <PythonProjectLab key={lesson.id} config={cfg} onSuccess={handleLabSuccess} />;
    }
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      {/* Header metadata (zero-pill discipline: unboxed text separated by middle dot) */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className={`font-semibold ${accentText}`}>{trackLabel}</span>
            <span aria-hidden="true">·</span>
            <span>المحور {lesson.moduleNumber}: {lesson.moduleTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="ltr-code tabular-nums">{lesson.id}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-medium text-slate-700">+{lesson.xp} XP</span>
          </div>
          <h2 className="text-lg font-bold text-slate-950 sm:text-xl" style={{textWrap: 'balance'}}>
            {lesson.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(isCompleted || solvedNow) && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              مكتمل
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleBookmark(lesson.id)}
            aria-label={isBookmarked ? 'إزالة من المفضلة' : 'حفظ للمراجعة'}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-700'
                : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900'
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Problem & Action brief */}
      <div className="mt-4 space-y-2.5">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="text-xs font-semibold text-slate-500">المشكلة العملية</div>
          <p className="mt-1 text-sm leading-relaxed text-slate-900">{lesson.problem}</p>
        </div>
        <div className="flex items-center justify-between gap-2 px-1 text-xs font-medium text-slate-600">
          <span>المطلوب: {lesson.actionSummary}</span>
        </div>
      </div>

      {/* Interactive Simulation Stage */}
      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
        {renderLab()}
      </div>

      {/* Explanation & Teaching Tip */}
      {!showExplanation ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setShowExplanation(true)}
            className="flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950"
          >
            <BookOpen className="h-4 w-4" />
            عرض الشرح المبسط والتنبيه الآن
          </button>
          <button
            type="button"
            onClick={() => onDeepResearch(lesson)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <Sparkles className="h-4 w-4 text-sky-600" />
            تعمّق بالبحث المعمّق
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <BookOpen className={`h-4 w-4 ${accentText}`} />
              <span>الشرح المبسط</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{lesson.explanation}</p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              <span>تنبيه الخطأ الشائع</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-900">{lesson.tip}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onDeepResearch(lesson)}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Sparkles className="h-4 w-4 text-sky-600" />
              توسيع المفهوم عبر البحث المعمّق
            </button>

            {hasNext && (
              <button
                type="button"
                onClick={onNext}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold text-white transition-colors ${accentBtn}`}
              >
                <span>الدرس التالي</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
