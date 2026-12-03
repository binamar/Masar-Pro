import {EXCEL_MODULES} from './excelCurriculum';
import {PYTHON_MODULES} from './pythonCurriculum';
import type {CurriculumModule, MicroLesson, TrackId} from '../types/curriculum';

export const TRACK_MODULES: Record<TrackId, CurriculumModule[]> = {
  excel: EXCEL_MODULES,
  python: PYTHON_MODULES,
};

export const ALL_MODULES: CurriculumModule[] = [...EXCEL_MODULES, ...PYTHON_MODULES];

export const ALL_LESSONS: MicroLesson[] = ALL_MODULES.flatMap((m) => m.lessons);

export function getTrackLessons(track: TrackId): MicroLesson[] {
  return TRACK_MODULES[track].flatMap((m) => m.lessons);
}

export function getLessonById(id: string): MicroLesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getNextLesson(currentId: string): MicroLesson | undefined {
  const current = getLessonById(currentId);
  if (!current) return undefined;
  const trackLessons = getTrackLessons(current.track);
  const idx = trackLessons.findIndex((l) => l.id === currentId);
  if (idx >= 0 && idx + 1 < trackLessons.length) {
    return trackLessons[idx + 1];
  }
  return undefined;
}
