export const COMPLETED_LESSONS_KEY = "frc-academy.completedLessons";
export const PROGRESS_UPDATED_EVENT = "frc-academy-progress-updated";

export type LessonProgress = {
  lessonId: string;
  currentExerciseIndex: number;
  completedExerciseIds: string[];
  multipleChoiceAnswers: Record<string, string>;
  predictOutputAnswers: Record<string, string>;
  reflections: Record<string, string>;
  codeAnswers: Record<string, string>;
  reviews: Record<string, boolean>;
  completedAt?: string;
};

type LegacyLessonProgress = Partial<LessonProgress> & {
  currentStepIndex?: unknown;
  completedStepIds?: unknown;
  quizAnswers?: unknown;
  codingAnswers?: unknown;
  checkpoints?: unknown;
};

type ProgressUpdatedDetail = {
  lessonId?: string;
};

function canUseStorage() {
  return typeof window !== "undefined" && "localStorage" in window;
}

function getLessonProgressKey(lessonId: string) {
  return `frc-academy.lessonProgress.v1.${lessonId}`;
}

function createInitialLessonProgress(lessonId: string): LessonProgress {
  return {
    lessonId,
    currentExerciseIndex: 0,
    completedExerciseIds: [],
    multipleChoiceAnswers: {},
    predictOutputAnswers: {},
    reflections: {},
    codeAnswers: {},
    reviews: {},
  };
}

function clampExerciseIndex(exerciseIndex: unknown, exerciseCount: number) {
  if (!Number.isInteger(exerciseIndex) || typeof exerciseIndex !== "number") {
    return 0;
  }

  return Math.min(Math.max(exerciseIndex, 0), Math.max(exerciseCount - 1, 0));
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((entry) => typeof entry === "string")
  );
}

function isBooleanRecord(value: unknown): value is Record<string, boolean> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((entry) => typeof entry === "boolean")
  );
}

function normalizeIdList(value: unknown) {
  return Array.isArray(value)
    ? value.filter((exerciseId) => typeof exerciseId === "string")
    : [];
}

function normalizeLessonProgress(
  value: unknown,
  lessonId: string,
  exerciseCount: number,
): LessonProgress {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return createInitialLessonProgress(lessonId);
  }

  const progress = value as LegacyLessonProgress;
  const currentExerciseIndex =
    progress.currentExerciseIndex ?? progress.currentStepIndex;
  const completedExerciseIds =
    normalizeIdList(progress.completedExerciseIds).length > 0
      ? normalizeIdList(progress.completedExerciseIds)
      : normalizeIdList(progress.completedStepIds);

  return {
    lessonId,
    currentExerciseIndex: clampExerciseIndex(
      currentExerciseIndex,
      exerciseCount,
    ),
    completedExerciseIds,
    multipleChoiceAnswers: isStringRecord(progress.multipleChoiceAnswers)
      ? progress.multipleChoiceAnswers
      : isStringRecord(progress.quizAnswers)
        ? progress.quizAnswers
        : {},
    predictOutputAnswers: isStringRecord(progress.predictOutputAnswers)
      ? progress.predictOutputAnswers
      : {},
    reflections: isStringRecord(progress.reflections)
      ? progress.reflections
      : {},
    codeAnswers: isStringRecord(progress.codeAnswers)
      ? progress.codeAnswers
      : isStringRecord(progress.codingAnswers)
        ? progress.codingAnswers
        : {},
    reviews: isBooleanRecord(progress.reviews)
      ? progress.reviews
      : isBooleanRecord(progress.checkpoints)
        ? progress.checkpoints
        : {},
    completedAt:
      typeof progress.completedAt === "string"
        ? progress.completedAt
        : undefined,
  };
}

function dispatchProgressUpdated(lessonId?: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<ProgressUpdatedDetail>(PROGRESS_UPDATED_EVENT, {
      detail: { lessonId },
    }),
  );
}

export function parseLessonProgressSnapshot(
  snapshot: string,
  lessonId: string,
  exerciseCount: number,
) {
  try {
    return normalizeLessonProgress(JSON.parse(snapshot), lessonId, exerciseCount);
  } catch {
    return createInitialLessonProgress(lessonId);
  }
}

export function getLessonProgressSnapshot(lessonId: string) {
  if (!canUseStorage()) {
    return "";
  }

  return window.localStorage.getItem(getLessonProgressKey(lessonId)) ?? "";
}

export function getServerLessonProgressSnapshot() {
  return "";
}

export function subscribeToLessonProgress(
  lessonId: string,
  onStoreChange: () => void,
) {
  if (typeof window === "undefined") {
    return () => {};
  }

  function handleStorage(event: StorageEvent) {
    if (
      event.key === getLessonProgressKey(lessonId) ||
      event.key === COMPLETED_LESSONS_KEY
    ) {
      onStoreChange();
    }
  }

  function handleProgressUpdated(event: Event) {
    const customEvent = event as CustomEvent<ProgressUpdatedDetail>;

    if (!customEvent.detail.lessonId || customEvent.detail.lessonId === lessonId) {
      onStoreChange();
    }
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(PROGRESS_UPDATED_EVENT, handleProgressUpdated);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PROGRESS_UPDATED_EVENT, handleProgressUpdated);
  };
}

export function saveLessonProgress(
  lessonId: string,
  exerciseCount: number,
  updateProgress: (progress: LessonProgress) => LessonProgress,
) {
  const currentProgress = parseLessonProgressSnapshot(
    getLessonProgressSnapshot(lessonId),
    lessonId,
    exerciseCount,
  );
  const nextProgress = normalizeLessonProgress(
    updateProgress(currentProgress),
    lessonId,
    exerciseCount,
  );

  if (canUseStorage()) {
    window.localStorage.setItem(
      getLessonProgressKey(lessonId),
      JSON.stringify(nextProgress),
    );
    dispatchProgressUpdated(lessonId);
  }

  return nextProgress;
}

export function parseCompletedLessonsSnapshot(snapshot: string) {
  try {
    const parsedValue: unknown = snapshot ? JSON.parse(snapshot) : [];

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter((lessonId) => typeof lessonId === "string");
  } catch {
    return [];
  }
}

export function getCompletedLessonsSnapshot() {
  if (!canUseStorage()) {
    return "";
  }

  return window.localStorage.getItem(COMPLETED_LESSONS_KEY) ?? "";
}

export function getServerCompletedLessonsSnapshot() {
  return "";
}

export function subscribeToCompletedLessons(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  function handleStorage(event: StorageEvent) {
    if (event.key === COMPLETED_LESSONS_KEY) {
      onStoreChange();
    }
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(PROGRESS_UPDATED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PROGRESS_UPDATED_EVENT, onStoreChange);
  };
}

export function markLessonComplete(lessonId: string) {
  const completedLessons = new Set(
    parseCompletedLessonsSnapshot(getCompletedLessonsSnapshot()),
  );
  completedLessons.add(lessonId);

  if (canUseStorage()) {
    window.localStorage.setItem(
      COMPLETED_LESSONS_KEY,
      JSON.stringify(Array.from(completedLessons)),
    );
    dispatchProgressUpdated(lessonId);
  }

  return Array.from(completedLessons);
}
