import React, {useMemo, useState} from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  ALL_LESSONS,
  TRACK_MODULES,
  getLessonById,
  getNextLesson,
  getTrackLessons,
} from './data/curriculumIndex';
import {useLearnerProgress} from './hooks/useLearnerProgress';
import type {MicroLesson, TrackId} from './types/curriculum';
import {LessonStage} from './components/LessonStage';
import {DeepResearchLab} from './components/DeepResearchLab';
import {
  AndroidPackagingPanel,
  OfflineIndicator,
  PWAInstallButton,
} from './components/InstallAndAndroidModal';

type AppTab = 'learn' | 'practice' | 'research' | 'android';

export default function App() {
  const {
    progress,
    markLessonCompleted,
    setLastLesson,
    toggleBookmark,
    saveResearchReport,
    deleteResearchReport,
    resetProgress,
  } = useLearnerProgress();

  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [activeTrack, setActiveTrack] = useState<TrackId>('excel');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    progress.lastLessonByTrack.excel || 'EX-M01-01'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'pending' | 'bookmarked'>('all');
  const [researchSeed, setResearchSeed] = useState<{
    topic: string;
    track?: TrackId;
    lessonId?: string;
    lessonTitle?: string;
  }>({topic: ''});

  const excelLessons = useMemo(() => getTrackLessons('excel'), []);
  const pythonLessons = useMemo(() => getTrackLessons('python'), []);

  const excelDoneCount = useMemo(
    () => excelLessons.filter((l) => progress.completedIds.includes(l.id)).length,
    [excelLessons, progress.completedIds]
  );
  const pythonDoneCount = useMemo(
    () => pythonLessons.filter((l) => progress.completedIds.includes(l.id)).length,
    [pythonLessons, progress.completedIds]
  );

  const currentLesson = useMemo(() => {
    return getLessonById(activeLessonId) || TRACK_MODULES[activeTrack][0].lessons[0];
  }, [activeLessonId, activeTrack]);

  const nextLesson = useMemo(() => getNextLesson(currentLesson.id), [currentLesson.id]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRACK_MODULES[activeTrack]
      .map((mod) => ({
        ...mod,
        lessons: mod.lessons.filter((l) => {
          if (filterMode === 'pending' && progress.completedIds.includes(l.id)) return false;
          if (filterMode === 'bookmarked' && !progress.bookmarkedIds.includes(l.id)) return false;
          if (!q) return true;
          return (
            l.title.toLowerCase().includes(q) ||
            l.problem.toLowerCase().includes(q) ||
            l.id.toLowerCase().includes(q) ||
            mod.title.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((mod) => mod.lessons.length > 0);
  }, [activeTrack, searchQuery, filterMode, progress.completedIds, progress.bookmarkedIds]);

  const practiceCandidates = useMemo(() => {
    const bookmarked = ALL_LESSONS.filter((l) => progress.bookmarkedIds.includes(l.id));
    const pending = ALL_LESSONS.filter((l) => !progress.completedIds.includes(l.id));
    return bookmarked.length > 0 ? bookmarked : pending.length > 0 ? pending : ALL_LESSONS;
  }, [progress.bookmarkedIds, progress.completedIds]);

  const [practiceIdx, setPracticeIdx] = useState(0);
  const practiceLesson = practiceCandidates[practiceIdx % practiceCandidates.length] || ALL_LESSONS[0];

  const handleSelectTrack = (track: TrackId) => {
    setActiveTrack(track);
    const resumeId = progress.lastLessonByTrack[track];
    const fallback = TRACK_MODULES[track][0].lessons[0].id;
    setActiveLessonId(resumeId || fallback);
  };

  const handleSelectLesson = (lesson: MicroLesson) => {
    setActiveTrack(lesson.track);
    setActiveLessonId(lesson.id);
    setLastLesson(lesson.track, lesson.id);
  };

  const handleCompleteLesson = (lesson: MicroLesson) => {
    markLessonCompleted(lesson.id, lesson.xp, lesson.track);
  };

  const handleTriggerDeepResearch = (lesson: MicroLesson) => {
    setResearchSeed({
      topic: `${lesson.title} (${lesson.track === 'excel' ? 'Excel' : 'Python'}) — أمثلة متقدمة وأخطاء شائعة`,
      track: lesson.track,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
    });
    setActiveTab('research');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 text-[#0F172A] lg:pb-10">
      {/* Top Bar Contract: 3 zones (wordmark, 4 concise nav links, 1 primary action) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#learn"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('learn');
            }}
            className="text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            مسار برو
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'learn'
                  ? 'font-semibold text-slate-950 underline decoration-emerald-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-950'
              }`}
            >
              المسار التعليمي
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('practice')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'practice'
                  ? 'font-semibold text-slate-950 underline decoration-emerald-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-950'
              }`}
            >
              تدريب سريع
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('research')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'research'
                  ? 'font-semibold text-slate-950 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-950'
              }`}
            >
              البحث المعمّق
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('android')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'android'
                  ? 'font-semibold text-slate-950 underline decoration-emerald-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-950'
              }`}
            >
              التطبيق والأندرويد
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <PWAInstallButton compact />
            {activeTab !== 'android' && (
              <button
                type="button"
                onClick={() => setActiveTab('android')}
                className="min-h-[40px] rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <span className="tabular-nums">{progress.xp} XP</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {activeTab === 'learn' && (
          <div className="space-y-5">
            {/* Compact Track & Summary Strip */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                {/* Track Segmented Switcher */}
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => handleSelectTrack('excel')}
                    className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      activeTrack === 'excel'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    مسار إكسل ({excelDoneCount}/{excelLessons.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTrack('python')}
                    className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      activeTrack === 'python'
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    مسار بايثون ({pythonDoneCount}/{pythonLessons.length})
                  </button>
                </div>

                {/* Unboxed tabular progress metrics */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>
                      الإنجاز الكلي:{' '}
                      <strong className="text-slate-950">
                        {progress.completedIds.length} / {ALL_LESSONS.length}
                      </strong>
                    </span>
                  </div>
                  <span aria-hidden="true">·</span>
                  <div className="flex items-center gap-1.5">
                    <Flame className="h-4 w-4 text-amber-600" />
                    <span>
                      السلسلة: <strong className="text-slate-950">{progress.streakDays} يوم</strong>
                    </span>
                  </div>
                  <span aria-hidden="true">·</span>
                  <div>
                    المحفوظة: <strong className="text-slate-950">{progress.bookmarkedIds.length}</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* Desktop 2-Column Split / Mobile Stacked Workspace */}
            <div className="grid gap-5 lg:grid-cols-[340px_1fr] lg:items-start">
              {/* Curriculum Sidebar / Module Browser */}
              <aside className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-3.5 right-3 h-4 w-4 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن درس أو دالة..."
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-3 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                  {([
                    {id: 'all', label: 'الكل'},
                    {id: 'pending', label: 'المتبقي'},
                    {id: 'bookmarked', label: 'المحفوظ'},
                  ] as const).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilterMode(f.id)}
                      className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                        filterMode === f.id
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="max-h-[460px] space-y-3 overflow-y-auto pl-1 lg:max-h-[68vh]">
                  {filteredModules.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      لا توجد دروس مطابقة للتصفية الحالية.
                    </div>
                  ) : (
                    filteredModules.map((mod) => {
                      const doneInMod = mod.lessons.filter((l) =>
                        progress.completedIds.includes(l.id)
                      ).length;

                      return (
                        <div key={mod.id} className="space-y-1.5 border-b border-slate-100 pb-3 last:border-b-0">
                          <div className="flex items-center justify-between px-1">
                            <span className="text-xs font-bold text-slate-900">
                              {mod.number}. {mod.title}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                              {doneInMod}/{mod.lessons.length}
                            </span>
                          </div>

                          <div className="space-y-1">
                            {mod.lessons.map((lesson) => {
                              const active = lesson.id === currentLesson.id;
                              const done = progress.completedIds.includes(lesson.id);
                              const activeBg =
                                activeTrack === 'excel'
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                  : 'border-sky-600 bg-sky-50 text-sky-950';

                              return (
                                <button
                                  key={lesson.id}
                                  type="button"
                                  onClick={() => handleSelectLesson(lesson)}
                                  className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs transition-colors ${
                                    active
                                      ? activeBg
                                      : 'border-transparent bg-slate-50/60 text-slate-800 hover:bg-slate-100'
                                  }`}
                                >
                                  <span className="line-clamp-2 font-medium">{lesson.title}</span>
                                  {done && (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </aside>

              {/* Active Micro-Lesson Interactive Stage */}
              <section>
                <LessonStage
                  lesson={currentLesson}
                  isCompleted={progress.completedIds.includes(currentLesson.id)}
                  isBookmarked={progress.bookmarkedIds.includes(currentLesson.id)}
                  hasNext={Boolean(nextLesson)}
                  onComplete={handleCompleteLesson}
                  onToggleBookmark={toggleBookmark}
                  onNext={() => nextLesson && handleSelectLesson(nextLesson)}
                  onDeepResearch={handleTriggerDeepResearch}
                />
              </section>
            </div>
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <h2 className="text-base font-bold text-slate-950">جولة التدريب السريع</h2>
                <p className="text-xs text-slate-600">
                  تمارين مختارة من الدروس المحفوظة أو غير المكتملة لتثبيت المهارة في دقيقتين.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPracticeIdx((i) => i + 1)}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Zap className="h-4 w-4" />
                تحدٍ آخر
              </button>
            </div>

            <LessonStage
              lesson={practiceLesson}
              isCompleted={progress.completedIds.includes(practiceLesson.id)}
              isBookmarked={progress.bookmarkedIds.includes(practiceLesson.id)}
              hasNext
              onComplete={handleCompleteLesson}
              onToggleBookmark={toggleBookmark}
              onNext={() => setPracticeIdx((i) => i + 1)}
              onDeepResearch={handleTriggerDeepResearch}
            />
          </div>
        )}

        {activeTab === 'research' && (
          <div className="mx-auto max-w-4xl">
            <DeepResearchLab
              initialTopic={researchSeed.topic}
              initialContext={researchSeed}
              savedReports={progress.savedReports}
              onSaveReport={saveResearchReport}
              onDeleteReport={deleteResearchReport}
            />
          </div>
        )}

        {activeTab === 'android' && (
          <div className="mx-auto max-w-4xl space-y-5">
            {/* Learner Progress Overview */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">ملف الإنجاز وإعدادات التطبيق</h2>
                  <p className="text-xs text-slate-600">يتم حفظ جميع البيانات والتقارير محلياً على جهازك دون الحاجة لتسجيل دخول.</p>
                </div>
                <button
                  type="button"
                  onClick={resetProgress}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  <RotateCcw className="h-4 w-4" />
                  تصفير التقدّم
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-xs text-slate-500">إجمالي النقاط</div>
                  <div className="mt-1 text-xl font-bold text-slate-950 tabular-nums">{progress.xp}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-xs text-slate-500">مسار إكسل</div>
                  <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">
                    {excelDoneCount}/{excelLessons.length}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-xs text-slate-500">مسار بايثون</div>
                  <div className="mt-1 text-xl font-bold text-sky-700 tabular-nums">
                    {pythonDoneCount}/{pythonLessons.length}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-xs text-slate-500">أيام المتابعة</div>
                  <div className="mt-1 text-xl font-bold text-amber-700 tabular-nums">
                    {progress.streakDays}
                  </div>
                </div>
              </div>

              {progress.bookmarkedIds.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Bookmark className="h-4 w-4 text-amber-600" />
                    <span>الدروس المحفوظة للمراجعة</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {progress.bookmarkedIds.map((id) => {
                      const item = getLessonById(id);
                      if (!item) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            handleSelectLesson(item);
                            setActiveTab('learn');
                          }}
                          className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 hover:bg-slate-100"
                        >
                          {item.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            <AndroidPackagingPanel />
          </div>
        )}
      </main>

      <OfflineIndicator />

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden pb-safe">
        <div className="grid h-16 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === 'learn' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-[11px] font-semibold">المسار</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('practice')}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === 'practice' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <Compass className="h-5 w-5" />
            <span className="text-[11px] font-semibold">تدريب</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('research')}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === 'research' ? 'text-sky-700' : 'text-slate-500'
            }`}
          >
            <Sparkles className="h-5 w-5" />
            <span className="text-[11px] font-semibold">البحث</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('android')}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === 'android' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <Smartphone className="h-5 w-5" />
            <span className="text-[11px] font-semibold">التطبيق</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
