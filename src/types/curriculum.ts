export type TrackId = 'excel' | 'python';

export type InteractionEngine =
  | 'excel-grid'
  | 'excel-formula'
  | 'excel-autofill'
  | 'excel-table'
  | 'card-sort'
  | 'match-pairs'
  | 'order-steps'
  | 'python-fill'
  | 'python-bug'
  | 'python-indent'
  | 'python-slice'
  | 'python-project';

export interface GridCellData {
  ref: string;
  value: string;
  formula?: string;
  highlight?: 'emerald' | 'cobalt' | 'amber' | 'rose';
  isEditable?: boolean;
}

export interface ExcelGridConfig {
  engine: 'excel-grid';
  mode: 'tap-cell' | 'flip-formula' | 'range-select' | 'date-resize';
  columns: string[];
  rows: number[];
  cells: Record<string, GridCellData>;
  targetCell?: string;
  targetRange?: string[];
  rangeQuestion?: {
    prompt: string;
    options: string[];
    correct: string;
  };
  dateSerial?: {
    cellRef: string;
    formatted: string;
    serial: string;
    needsResize?: boolean;
  };
}

export interface ExcelFormulaConfig {
  engine: 'excel-formula';
  mode: 'percent-test' | 'build-tokens' | 'slider-dynamic' | 'lock-ref' | 'toggle-zero';
  columns: string[];
  rows: number[];
  cells: Record<string, GridCellData>;
  targetCell: string;
  initialFormula?: string;
  tokenChoices?: string[];
  slotLabels?: string[];
  acceptedFormulas: string[];
  displayResultWhenCorrect: string;
  sliderConfig?: {
    cellRef: string;
    label: string;
    min: number;
    max: number;
    step: number;
    initial: number;
    multiplierCell: string;
  };
  zeroToggleConfig?: {
    cellRef: string;
    formulaWithEmpty: string;
    formulaWithZero: string;
  };
  lockOptions?: {
    prompt: string;
    options: string[];
    correct: string;
  };
}

export interface ExcelAutofillConfig {
  engine: 'excel-autofill';
  mode: 'sequence' | 'relative-copy';
  columns: string[];
  rows: number[];
  seedCells: Record<string, GridCellData>;
  dragSourceRefs: string[];
  dragTargetRefs: string[];
  filledValues: Record<string, {value: string; formula?: string}>;
  trapNote?: string;
}

export interface ExcelTableConfig {
  engine: 'excel-table';
  mode: 'connect-key' | 'filter-sort' | 'pivot-drag';
  connectTables?: {
    leftTitle: string;
    leftCols: string[];
    rightTitle: string;
    rightCols: string[];
    correctPair: [string, string];
  };
  filterTable?: {
    headers: string[];
    rows: Array<{id: number; name: string; price: number; category: string}>;
  };
  pivotFields?: {
    fields: string[];
    correctMapping: {rows: string; columns: string; values: string};
  };
}

export interface CardSortConfig {
  engine: 'card-sort';
  leftBucket: string;
  rightBucket: string;
  items: Array<{
    id: string;
    label: string;
    code?: boolean;
    bucket: 'left' | 'right';
    reason: string;
  }>;
}

export interface MatchPairsConfig {
  engine: 'match-pairs';
  prompt: string;
  pairs: Array<{
    id: string;
    left: string;
    right: string;
    leftCode?: boolean;
    rightCode?: boolean;
  }>;
}

export interface OrderStepsConfig {
  engine: 'order-steps';
  prompt: string;
  items: Array<{
    id: string;
    text: string;
    code?: boolean;
  }>;
  correctOrder: string[];
}

export interface PythonFillConfig {
  engine: 'python-fill';
  prompt: string;
  codeLines: string[];
  slots: Array<{
    id: string;
    label: string;
    options: string[];
    correct: string;
  }>;
  expectedOutput: string[];
  memoryBoxes?: Array<{name: string; before: string; after: string}>;
  sliderVar?: {
    name: string;
    min: number;
    max: number;
    initial: number;
    qty: number;
  };
  candyVisual?: {
    total: number;
    kids: number;
  };
  loopTrace?: Array<{step: string; value: string}>;
}

export interface PythonBugConfig {
  engine: 'python-bug';
  prompt: string;
  lines: Array<{
    lineNo: number;
    tokens: Array<{
      id: string;
      text: string;
      isBug?: boolean;
      fixText?: string;
    }>;
  }>;
  errorBanner: string;
  fixedOutput: string[];
}

export interface PythonIndentConfig {
  engine: 'python-indent';
  prompt: string;
  fixedHeaderLine: string;
  targetLine: string;
  initialSpaces: number;
  requiredSpaces: number;
  testInputFalse: string;
  outputWhenWrong: string[];
  outputWhenRight: string[];
}

export interface PythonSliceConfig {
  engine: 'python-slice';
  mode: 'pick-index' | 'slice-range';
  varName: string;
  items: string[];
  question: string;
  correctIndices: number[];
  answerOptions: string[];
  correctAnswer: string;
}

export interface PythonProjectConfig {
  engine: 'python-project';
  prompt: string;
  blocks: Array<{
    id: string;
    title: string;
    code: string;
  }>;
  correctOrder: string[];
  catalog: Record<string, number>;
}

export type LessonInteractionConfig =
  | ExcelGridConfig
  | ExcelFormulaConfig
  | ExcelAutofillConfig
  | ExcelTableConfig
  | CardSortConfig
  | MatchPairsConfig
  | OrderStepsConfig
  | PythonFillConfig
  | PythonBugConfig
  | PythonIndentConfig
  | PythonSliceConfig
  | PythonProjectConfig;

export interface MicroLesson {
  id: string;
  track: TrackId;
  moduleId: string;
  moduleNumber: number;
  moduleTitle: string;
  title: string;
  problem: string;
  actionSummary: string;
  explanation: string;
  tip: string;
  xp: number;
  interaction: LessonInteractionConfig;
}

export interface CurriculumModule {
  id: string;
  number: number;
  title: string;
  englishTitle: string;
  track: TrackId;
  lessons: MicroLesson[];
}

export interface SavedResearchReport {
  id: string;
  topic: string;
  track?: TrackId;
  lessonId?: string;
  lessonTitle?: string;
  createdAt: string;
  report: string;
  stepsCount: number;
}

export interface LearnerProgress {
  completedIds: string[];
  bookmarkedIds: string[];
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  lastLessonByTrack: Record<TrackId, string>;
  savedReports: SavedResearchReport[];
}
