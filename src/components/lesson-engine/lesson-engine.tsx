"use client";

import Link from "next/link";
import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { Lesson, LessonExercise } from "@/lib/lesson-types";
import {
  getLessonProgressSnapshot,
  getServerLessonProgressSnapshot,
  markLessonComplete,
  parseLessonProgressSnapshot,
  saveLessonProgress,
  subscribeToLessonProgress,
  type LessonProgress,
} from "@/lib/lesson-progress";
import { ExerciseRenderer } from "./exercise-renderers";

type LessonEngineProps = {
  lesson: Lesson;
};

type ExerciseValidation = {
  canAdvance: boolean;
  message: string;
};

type CheckedExercises = Record<string, boolean>;

export function LessonEngine({ lesson }: LessonEngineProps) {
  const [checkedExercises, setCheckedExercises] = useState<CheckedExercises>(
    {},
  );
  const exerciseCount = lesson.exercises.length;
  const subscribe = useCallback(
    (onStoreChange: () => void) =>
      subscribeToLessonProgress(lesson.id, onStoreChange),
    [lesson.id],
  );
  const getSnapshot = useCallback(
    () => getLessonProgressSnapshot(lesson.id),
    [lesson.id],
  );
  const progressSnapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerLessonProgressSnapshot,
  );
  const progress = useMemo(
    () =>
      parseLessonProgressSnapshot(progressSnapshot, lesson.id, exerciseCount),
    [exerciseCount, lesson.id, progressSnapshot],
  );
  const currentExerciseIndex = Math.min(
    progress.currentExerciseIndex,
    exerciseCount - 1,
  );
  const currentExercise = lesson.exercises[currentExerciseIndex];
  const validation = useMemo(
    () => validateExercise(currentExercise, progress),
    [currentExercise, progress],
  );
  const progressPercent =
    exerciseCount === 0
      ? 0
      : ((currentExerciseIndex + 1) / exerciseCount) * 100;
  const isComplete = Boolean(progress.completedAt);
  const isRequired = isExerciseRequired(currentExercise);
  const currentCheckedState = checkedExercises[currentExercise.id];
  const hasCheckedCurrentExercise =
    !isRequired ||
    currentCheckedState === true ||
    (currentCheckedState === undefined &&
      progress.completedExerciseIds.includes(currentExercise.id));
  const showFeedback = isRequired && hasCheckedCurrentExercise;
  const feedbackKind: "success" | "error" = validation.canAdvance
    ? "success"
    : "error";

  function updateProgress(
    updateProgress: (currentProgress: LessonProgress) => LessonProgress,
  ) {
    saveLessonProgress(lesson.id, exerciseCount, updateProgress);
  }

  function markExerciseComplete(
    exerciseId: string,
    currentProgress: LessonProgress,
  ) {
    return Array.from(
      new Set([...currentProgress.completedExerciseIds, exerciseId]),
    );
  }

  function clearCurrentFeedback() {
    setCheckedExercises((currentCheckedExercises) => ({
      ...currentCheckedExercises,
      [currentExercise.id]: false,
    }));
  }

  function handleBack() {
    updateProgress((currentProgress) => ({
      ...currentProgress,
      currentExerciseIndex: Math.max(
        currentProgress.currentExerciseIndex - 1,
        0,
      ),
    }));
  }

  function handlePrimaryAction() {
    if (isRequired && !hasCheckedCurrentExercise) {
      setCheckedExercises((currentCheckedExercises) => ({
        ...currentCheckedExercises,
        [currentExercise.id]: true,
      }));
      return;
    }

    if (isRequired && !validation.canAdvance) {
      setCheckedExercises((currentCheckedExercises) => ({
        ...currentCheckedExercises,
        [currentExercise.id]: true,
      }));
      return;
    }

    advanceExercise();
  }

  function advanceExercise() {
    if (isCompletingReview(currentExercise)) {
      finishLesson();
      return;
    }

    updateProgress((currentProgress) => ({
      ...currentProgress,
      currentExerciseIndex: Math.min(
        currentProgress.currentExerciseIndex + 1,
        exerciseCount - 1,
      ),
      completedExerciseIds: markExerciseComplete(
        currentExercise.id,
        currentProgress,
      ),
    }));
  }

  function finishLesson() {
    const completedAt = new Date().toISOString();

    updateProgress((currentProgress) => ({
      ...currentProgress,
      completedAt: currentProgress.completedAt ?? completedAt,
      completedExerciseIds: lesson.exercises.map((exercise) => exercise.id),
    }));
    markLessonComplete(lesson.id);
  }

  function handleSelectChoice(questionId: string, choiceId: string) {
    clearCurrentFeedback();
    updateProgress((currentProgress) => ({
      ...currentProgress,
      multipleChoiceAnswers: {
        ...currentProgress.multipleChoiceAnswers,
        [questionId]: choiceId,
      },
    }));
  }

  function handlePredictOutputChange(exerciseId: string, value: string) {
    clearCurrentFeedback();
    updateProgress((currentProgress) => ({
      ...currentProgress,
      predictOutputAnswers: {
        ...currentProgress.predictOutputAnswers,
        [exerciseId]: value,
      },
    }));
  }

  function handleReflectionChange(exerciseId: string, value: string) {
    clearCurrentFeedback();
    updateProgress((currentProgress) => ({
      ...currentProgress,
      reflections: {
        ...currentProgress.reflections,
        [exerciseId]: value,
      },
    }));
  }

  function handleCodeChange(exerciseId: string, value: string) {
    clearCurrentFeedback();
    updateProgress((currentProgress) => ({
      ...currentProgress,
      codeAnswers: {
        ...currentProgress.codeAnswers,
        [exerciseId]: value,
      },
    }));
  }

  function handleReviewChange(exerciseId: string, checked: boolean) {
    clearCurrentFeedback();
    updateProgress((currentProgress) => ({
      ...currentProgress,
      reviews: {
        ...currentProgress.reviews,
        [exerciseId]: checked,
      },
    }));
  }

  return (
    <main className="flex min-h-screen flex-col bg-slate-100 text-slate-950">
      <header className="border-b border-slate-200 bg-white px-5 py-4 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <Link className="text-sm font-medium text-emerald-700" href="/">
              FRC Academy
            </Link>
            <h1 className="mt-1 text-xl font-semibold">{lesson.title}</h1>
          </div>
          <p className="hidden text-sm text-slate-500 sm:block">
            Exercise {currentExerciseIndex + 1} of {exerciseCount}
          </p>
        </div>
      </header>

      <ExerciseRenderer
        exercise={currentExercise}
        feedbackKind={feedbackKind}
        feedbackMessage={
          validation.canAdvance
            ? getSuccessMessage(currentExercise)
            : validation.message
        }
        hint={getExerciseHint(currentExercise)}
        onCodeChange={handleCodeChange}
        onPredictOutputChange={handlePredictOutputChange}
        onReflectionChange={handleReflectionChange}
        onReviewChange={handleReviewChange}
        onSelectChoice={handleSelectChoice}
        progress={progress}
        showFeedback={showFeedback}
      />

      <footer className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
              <span>
                Exercise {currentExerciseIndex + 1} of {exerciseCount}
              </span>
              <span>{Math.round(progressPercent)}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={currentExerciseIndex === 0}
              onClick={handleBack}
              type="button"
            >
              Back
            </button>
            <button
              className="rounded-md bg-slate-950 px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={isCompletingReview(currentExercise) && isComplete}
              onClick={handlePrimaryAction}
              type="button"
            >
              {getActionButtonLabel({
                exercise: currentExercise,
                hasChecked: hasCheckedCurrentExercise,
                isComplete,
                isRequired,
                validation,
              })}
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}

function getActionButtonLabel({
  exercise,
  isComplete,
  isRequired,
  hasChecked,
  validation,
}: {
  exercise: LessonExercise;
  isComplete: boolean;
  isRequired: boolean;
  hasChecked: boolean;
  validation: ExerciseValidation;
}) {
  if (isCompletingReview(exercise)) {
    return isComplete ? "Lesson complete" : "Finish lesson";
  }

  if (!isRequired) {
    return "Continue";
  }

  if (!hasChecked || !validation.canAdvance) {
    return "Check Answer";
  }

  return "Continue";
}

function isCompletingReview(exercise: LessonExercise) {
  return exercise.type === "review" && exercise.completesLesson;
}

function isExerciseRequired(exercise: LessonExercise) {
  return exercise.required ?? false;
}

function validateExercise(
  exercise: LessonExercise,
  progress: LessonProgress,
): ExerciseValidation {
  if (!isExerciseRequired(exercise)) {
    return { canAdvance: true, message: "" };
  }

  switch (exercise.type) {
    case "multiple-choice": {
      const unansweredQuestion = exercise.questions.find(
        (question) => !progress.multipleChoiceAnswers[question.id],
      );

      if (unansweredQuestion) {
        return {
          canAdvance: false,
          message: "Answer every question before continuing.",
        };
      }

      const incorrectQuestion = exercise.questions.find(
        (question) =>
          progress.multipleChoiceAnswers[question.id] !==
          question.correctChoiceId,
      );

      if (incorrectQuestion) {
        return {
          canAdvance: false,
          message: "Correct the multiple choice answers before continuing.",
        };
      }

      return { canAdvance: true, message: "" };
    }
    case "predict-output": {
      const answer =
        progress.predictOutputAnswers[exercise.id]?.toLowerCase() ?? "";
      const missingKeyword = exercise.requiredKeywords.find(
        (keyword) => !answer.includes(keyword.toLowerCase()),
      );

      return missingKeyword
        ? {
            canAdvance: false,
            message: `Include this idea before continuing: ${missingKeyword}.`,
          }
        : { canAdvance: true, message: "" };
    }
    case "reflection": {
      const answer = progress.reflections[exercise.id]?.trim() ?? "";
      const minLength = exercise.minLength ?? 1;

      return answer.length >= minLength
        ? { canAdvance: true, message: "" }
        : {
            canAdvance: false,
            message: `Write at least ${minLength} characters before continuing.`,
          };
    }
    case "fix-the-code":
    case "mini-project":
      return validateCodeExercise(exercise, progress);
    case "review":
      return progress.reviews[exercise.id]
        ? { canAdvance: true, message: "" }
        : {
            canAdvance: false,
            message: "Confirm the review before continuing.",
          };
    default:
      return { canAdvance: true, message: "" };
  }
}

function validateCodeExercise(
  exercise: Extract<LessonExercise, { type: "fix-the-code" | "mini-project" }>,
  progress: LessonProgress,
): ExerciseValidation {
  const answer = progress.codeAnswers[exercise.id] ?? exercise.starterCode;
  const failedCheck = exercise.checks.find((check) => {
    if (check.kind === "includes") {
      return !answer.includes(check.value);
    }

    return true;
  });

  return failedCheck
    ? {
        canAdvance: false,
        message: `Complete this code check before continuing: ${failedCheck.label}.`,
      }
    : { canAdvance: true, message: "" };
}

function getSuccessMessage(exercise: LessonExercise) {
  switch (exercise.type) {
    case "multiple-choice":
      return "Correct. You can continue.";
    case "predict-output":
      return "Good trace. You identified the scheduled action.";
    case "fix-the-code":
    case "mini-project":
      return "All checks passed. Continue when ready.";
    case "reflection":
      return "Reflection saved. Continue when ready.";
    case "review":
      return "Checkpoint confirmed.";
    default:
      return "Ready to continue.";
  }
}

function getExerciseHint(exercise: LessonExercise) {
  switch (exercise.type) {
    case "learn":
      return "Keep the idea small: one exercise, one concept.";
    case "multiple-choice":
      return "Ask which object owns hardware and which object represents the action.";
    case "predict-output":
      return "Follow the button binding first, then the command body.";
    case "fix-the-code":
      return "Use the command to call a subsystem method. Do not control motors here.";
    case "reflection":
      return "Mention both sides: commands describe actions, subsystems own hardware.";
    case "mini-project":
      return "Reuse the same pattern with a different subsystem and target value.";
    case "review":
      return "If you can explain it out loud, check the box.";
  }
}
