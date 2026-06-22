export const COMPLETED_LESSONS_KEY = "frc-academy.completedLessons";
export const PROGRESS_UPDATED_EVENT = "frc-academy-progress-updated";

export type LessonProgress = {
  lessonId: string;
  currentStepIndex: number;
  completedStepIds: string[];
  quizAnswers: Record<string, string>;
  reflections: Record<string, string>;
  codingAnswers: Record<string, string>;
  checkpoints: Record<string, boolean>;
  completedAt?: string;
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
    currentStepIndex: 0,
    completedStepIds: [],
    quizAnswers: {},
    reflections: {},
    codingAnswers: {},
    checkpoints: {},
  };
}

function clampStepIndex(stepIndex: unknown, stepCount: number) {
  if (!Number.isInteger(stepIndex) || typeof stepIndex !== "number") {
    return 0;
  }

  return Math.min(Math.max(stepIndex, 0), Math.max(stepCount - 1, 0));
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

function normalizeLessonProgress(
  value: unknown,
  lessonId: string,
  stepCount: number,
): LessonProgress {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return createInitialLessonProgress(lessonId);
  }

  const progress = value as Partial<LessonProgress>;
  const completedStepIds = Array.isArray(progress.completedStepIds)
    ? progress.completedStepIds.filter((stepId) => typeof stepId === "string")
    : [];

  return {
    lessonId,
    currentStepIndex: clampStepIndex(progress.currentStepIndex, stepCount),
    completedStepIds,
    quizAnswers: isStringRecord(progress.quizAnswers)
      ? progress.quizAnswers
      : {},
    reflections: isStringRecord(progress.reflections)
      ? progress.reflections
      : {},
    codingAnswers: isStringRecord(progress.codingAnswers)
      ? progress.codingAnswers
      : {},
    checkpoints: isBooleanRecord(progress.checkpoints)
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
  stepCount: number,
) {
  try {
    return normalizeLessonProgress(JSON.parse(snapshot), lessonId, stepCount);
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
  stepCount: number,
  updateProgress: (progress: LessonProgress) => LessonProgress,
) {
  const currentProgress = parseLessonProgressSnapshot(
    getLessonProgressSnapshot(lessonId),
    lessonId,
    stepCount,
  );
  const nextProgress = normalizeLessonProgress(
    updateProgress(currentProgress),
    lessonId,
    stepCount,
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
