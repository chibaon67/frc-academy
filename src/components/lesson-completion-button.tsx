"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getCompletedLessonsSnapshot,
  getServerCompletedLessonsSnapshot,
  markLessonComplete,
  parseCompletedLessonsSnapshot,
  subscribeToProgressUpdates,
} from "@/lib/progress";

type LessonCompletionButtonProps = {
  lessonId: string;
};

export function LessonCompletionButton({
  lessonId,
}: LessonCompletionButtonProps) {
  const completedLessonsSnapshot = useSyncExternalStore(
    subscribeToProgressUpdates,
    getCompletedLessonsSnapshot,
    getServerCompletedLessonsSnapshot,
  );
  const isComplete = useMemo(
    () =>
      parseCompletedLessonsSnapshot(completedLessonsSnapshot).includes(lessonId),
    [completedLessonsSnapshot, lessonId],
  );

  function handleMarkComplete() {
    markLessonComplete(lessonId);
  }

  return (
    <button
      aria-pressed={isComplete}
      className={`inline-flex min-h-11 items-center justify-center rounded-md px-5 text-sm font-semibold transition-colors ${
        isComplete
          ? "bg-emerald-100 text-emerald-800"
          : "bg-emerald-600 text-white hover:bg-emerald-700"
      }`}
      onClick={handleMarkComplete}
      type="button"
    >
      {isComplete ? "Completed" : "Mark Complete"}
    </button>
  );
}
