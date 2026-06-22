"use client";

import Link from "next/link";
import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { Lesson, LessonStep } from "@/lib/lesson-types";
import {
  getLessonProgressSnapshot,
  getServerLessonProgressSnapshot,
  markLessonComplete,
  parseLessonProgressSnapshot,
  saveLessonProgress,
  subscribeToLessonProgress,
  type LessonProgress,
} from "@/lib/lesson-progress";
import { StepRenderer } from "./step-renderers";

type LessonEngineProps = {
  lesson: Lesson;
};

type StepValidation = {
  canAdvance: boolean;
  message: string;
};

export function LessonEngine({ lesson }: LessonEngineProps) {
  const [attemptedStepId, setAttemptedStepId] = useState<string | null>(null);
  const stepCount = lesson.steps.length;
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
    () => parseLessonProgressSnapshot(progressSnapshot, lesson.id, stepCount),
    [lesson.id, progressSnapshot, stepCount],
  );
  const currentStepIndex = Math.min(progress.currentStepIndex, stepCount - 1);
  const currentStep = lesson.steps[currentStepIndex];
  const validation = useMemo(
    () => validateStep(currentStep, progress),
    [currentStep, progress],
  );
  const progressPercent =
    stepCount === 0 ? 0 : ((currentStepIndex + 1) / stepCount) * 100;
  const isComplete = Boolean(progress.completedAt);

  function updateProgress(
    updateProgress: (currentProgress: LessonProgress) => LessonProgress,
  ) {
    saveLessonProgress(lesson.id, stepCount, updateProgress);
  }

  function markStepComplete(stepId: string, currentProgress: LessonProgress) {
    return Array.from(new Set([...currentProgress.completedStepIds, stepId]));
  }

  function handlePrevious() {
    setAttemptedStepId(null);
    updateProgress((currentProgress) => ({
      ...currentProgress,
      currentStepIndex: Math.max(currentProgress.currentStepIndex - 1, 0),
    }));
  }

  function handleNext() {
    if (!validation.canAdvance) {
      setAttemptedStepId(currentStep.id);
      return;
    }

    setAttemptedStepId(null);

    if (currentStep.type === "lesson-complete") {
      finishLesson();
      return;
    }

    updateProgress((currentProgress) => ({
      ...currentProgress,
      currentStepIndex: Math.min(
        currentProgress.currentStepIndex + 1,
        stepCount - 1,
      ),
      completedStepIds: markStepComplete(currentStep.id, currentProgress),
    }));
  }

  function finishLesson() {
    const completedAt = new Date().toISOString();

    updateProgress((currentProgress) => ({
      ...currentProgress,
      completedAt: currentProgress.completedAt ?? completedAt,
      completedStepIds: lesson.steps.map((step) => step.id),
    }));
    markLessonComplete(lesson.id);
  }

  function goToStep(stepIndex: number) {
    const targetStep = lesson.steps[stepIndex];
    const canOpenStep =
      stepIndex <= currentStepIndex ||
      progress.completedStepIds.includes(targetStep.id);

    if (!canOpenStep) {
      return;
    }

    setAttemptedStepId(null);
    updateProgress((currentProgress) => ({
      ...currentProgress,
      currentStepIndex: stepIndex,
    }));
  }

  function handleSelectChoice(questionId: string, choiceId: string) {
    updateProgress((currentProgress) => ({
      ...currentProgress,
      quizAnswers: {
        ...currentProgress.quizAnswers,
        [questionId]: choiceId,
      },
    }));
  }

  function handleReflectionChange(stepId: string, value: string) {
    updateProgress((currentProgress) => ({
      ...currentProgress,
      reflections: {
        ...currentProgress.reflections,
        [stepId]: value,
      },
    }));
  }

  function handleCodeChange(stepId: string, value: string) {
    updateProgress((currentProgress) => ({
      ...currentProgress,
      codingAnswers: {
        ...currentProgress.codingAnswers,
        [stepId]: value,
      },
    }));
  }

  function handleCheckpointChange(stepId: string, checked: boolean) {
    updateProgress((currentProgress) => ({
      ...currentProgress,
      checkpoints: {
        ...currentProgress.checkpoints,
        [stepId]: checked,
      },
    }));
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="space-y-6">
          <header className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <Link
              className="text-sm font-medium text-emerald-700"
              href="/"
            >
              Back to dashboard
            </Link>
            <p className="mt-6 text-sm font-semibold uppercase text-slate-500">
              {lesson.moduleTitle}
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950">
              {lesson.title}
            </h1>
            <p className="mt-4 leading-7 text-slate-600">{lesson.objective}</p>
          </header>

          <StepRenderer
            onCheckpointChange={handleCheckpointChange}
            onCodeChange={handleCodeChange}
            onReflectionChange={handleReflectionChange}
            onSelectChoice={handleSelectChoice}
            progress={progress}
            showValidation={
              attemptedStepId === currentStep.id && !validation.canAdvance
            }
            step={currentStep}
            validationMessage={validation.message}
          />

          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <button
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={currentStepIndex === 0}
              onClick={handlePrevious}
              type="button"
            >
              Previous
            </button>
            <button
              className="rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={currentStep.type === "lesson-complete" && isComplete}
              onClick={handleNext}
              type="button"
            >
              {getNextButtonLabel(currentStep, isComplete)}
            </button>
          </div>
        </article>

        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
          <p className="text-sm font-medium text-slate-500">Lesson progress</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-600">
            Step {currentStepIndex + 1} of {stepCount}
          </p>
          <nav className="mt-5 space-y-2" aria-label="Lesson steps">
            {lesson.steps.map((step, stepIndex) => {
              const isCurrent = step.id === currentStep.id;
              const isAvailable =
                stepIndex <= currentStepIndex ||
                progress.completedStepIds.includes(step.id);

              return (
                <button
                  className={`block w-full rounded-md px-3 py-2 text-left text-sm ${
                    isCurrent
                      ? "bg-slate-950 text-white"
                      : isAvailable
                        ? "bg-slate-100 text-slate-700"
                        : "bg-white text-slate-400"
                  }`}
                  disabled={!isAvailable}
                  key={step.id}
                  onClick={() => goToStep(stepIndex)}
                  type="button"
                >
                  {stepIndex + 1}. {step.title}
                </button>
              );
            })}
          </nav>
          {isComplete ? (
            <p className="mt-5 rounded-md bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              Completed
            </p>
          ) : null}
        </aside>
      </div>
    </main>
  );
}

function getNextButtonLabel(step: LessonStep, isComplete: boolean) {
  if (step.type === "lesson-complete") {
    return isComplete ? "Lesson complete" : "Finish lesson";
  }

  return "Continue";
}

function isStepRequired(step: LessonStep) {
  return step.required ?? false;
}

function validateStep(step: LessonStep, progress: LessonProgress): StepValidation {
  if (!isStepRequired(step)) {
    return { canAdvance: true, message: "" };
  }

  switch (step.type) {
    case "multiple-choice-quiz": {
      const unansweredQuestion = step.questions.find(
        (question) => !progress.quizAnswers[question.id],
      );

      if (unansweredQuestion) {
        return {
          canAdvance: false,
          message: "Answer every question before continuing.",
        };
      }

      const incorrectQuestion = step.questions.find(
        (question) =>
          progress.quizAnswers[question.id] !== question.correctChoiceId,
      );

      if (incorrectQuestion) {
        return {
          canAdvance: false,
          message: "Correct the quiz answers before continuing.",
        };
      }

      return { canAdvance: true, message: "" };
    }
    case "reflection-question": {
      const answer = progress.reflections[step.id]?.trim() ?? "";
      const minLength = step.minLength ?? 1;

      return answer.length >= minLength
        ? { canAdvance: true, message: "" }
        : {
            canAdvance: false,
            message: `Write at least ${minLength} characters before continuing.`,
          };
    }
    case "coding-exercise": {
      const answer = progress.codingAnswers[step.id] ?? step.starterCode;
      const failedCheck = step.checks.find((check) => {
        if (check.kind === "includes") {
          return !answer.includes(check.value);
        }

        return true;
      });

      return failedCheck
        ? {
            canAdvance: false,
            message: `Complete this coding check before continuing: ${failedCheck.label}.`,
          }
        : { canAdvance: true, message: "" };
    }
    case "checkpoint":
      return progress.checkpoints[step.id]
        ? { canAdvance: true, message: "" }
        : {
            canAdvance: false,
            message: "Confirm the checkpoint before continuing.",
          };
    default:
      return { canAdvance: true, message: "" };
  }
}
