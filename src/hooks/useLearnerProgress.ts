import {useCallback, useEffect, useState} from 'react';
import type {LearnerProgress, SavedResearchReport, TrackId} from '../types/curriculum';

const STORAGE_KEY = 'masar-pro-progress-v1';

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_PROGRESS: LearnerProgress = {
  completedIds: [],
  bookmarkedIds: [],
  xp: 0,
  streakDays: 1,
  lastActiveDate: getTodayIsoDate(),
  lastLessonByTrack: {
    excel: 'EX-M01-01',
    python: 'PY-M01-01',
  },
  savedReports: [],
};

function loadInitialProgress(): LearnerProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 1,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : getTodayIsoDate(),
      lastLessonByTrack: {
        excel: parsed.lastLessonByTrack?.excel || 'EX-M01-01',
        python: parsed.lastLessonByTrack?.python || 'PY-M01-01',
      },
      savedReports: Array.isArray(parsed.savedReports) ? parsed.savedReports : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useLearnerProgress() {
  const [progress, setProgress] = useState<LearnerProgress>(loadInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress]);

  const markLessonCompleted = useCallback((lessonId: string, xpReward: number, track: TrackId) => {
    setProgress((prev) => {
      const today = getTodayIsoDate();
      const alreadyDone = prev.completedIds.includes(lessonId);

      let nextStreak = prev.streakDays;
      if (prev.lastActiveDate !== today) {
        const lastTime = new Date(prev.lastActiveDate).getTime();
        const todayTime = new Date(today).getTime();
        const diffDays = Math.round((todayTime - lastTime) / (1000 * 60 * 60 * 24));
        nextStreak = diffDays === 1 ? prev.streakDays + 1 : 1;
      }

      return {
        ...prev,
        completedIds: alreadyDone ? prev.completedIds : [...prev.completedIds, lessonId],
        xp: alreadyDone ? prev.xp : prev.xp + xpReward,
        streakDays: nextStreak,
        lastActiveDate: today,
        lastLessonByTrack: {
          ...prev.lastLessonByTrack,
          [track]: lessonId,
        },
      };
    });
  }, []);

  const setLastLesson = useCallback((track: TrackId, lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      lastLessonByTrack: {
        ...prev.lastLessonByTrack,
        [track]: lessonId,
      },
    }));
  }, []);

  const toggleBookmark = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(lessonId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== lessonId)
          : [...prev.bookmarkedIds, lessonId],
      };
    });
  }, []);

  const saveResearchReport = useCallback((report: SavedResearchReport) => {
    setProgress((prev) => ({
      ...prev,
      savedReports: [report, ...prev.savedReports.filter((r) => r.id !== report.id)].slice(0, 20),
    }));
  }, []);

  const deleteResearchReport = useCallback((reportId: string) => {
    setProgress((prev) => ({
      ...prev,
      savedReports: prev.savedReports.filter((r) => r.id !== reportId),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh: LearnerProgress = {
      ...DEFAULT_PROGRESS,
      lastActiveDate: getTodayIsoDate(),
    };
    setProgress(fresh);
  }, []);

  return {
    progress,
    markLessonCompleted,
    setLastLesson,
    toggleBookmark,
    saveResearchReport,
    deleteResearchReport,
    resetProgress,
  };
}
