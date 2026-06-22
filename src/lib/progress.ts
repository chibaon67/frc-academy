export const COMPLETED_LESSONS_KEY = "frc-academy.completedLessons";
export const PROGRESS_UPDATED_EVENT = "frc-academy-progress-updated";

function canUseStorage() {
  return typeof window !== "undefined" && "localStorage" in window;
}

function readCompletedLessonSet() {
  return new Set(parseCompletedLessonsSnapshot(getCompletedLessonsSnapshot()));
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

export function subscribeToProgressUpdates(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PROGRESS_UPDATED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PROGRESS_UPDATED_EVENT, onStoreChange);
  };
}

export function getCompletedLessons() {
  return Array.from(readCompletedLessonSet());
}

export function isLessonComplete(lessonId: string) {
  return readCompletedLessonSet().has(lessonId);
}

export function markLessonComplete(lessonId: string) {
  const completedLessons = readCompletedLessonSet();
  completedLessons.add(lessonId);

  if (canUseStorage()) {
    window.localStorage.setItem(
      COMPLETED_LESSONS_KEY,
      JSON.stringify(Array.from(completedLessons)),
    );
    window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
  }

  return Array.from(completedLessons);
}
