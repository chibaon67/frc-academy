"use client";

import type {
  FixTheCodeExercise,
  LearnExercise,
  LessonExercise,
  MiniProjectExercise,
  MultipleChoiceExercise,
  PredictOutputExercise,
  ReflectionExercise,
  ReviewExercise,
} from "@/lib/lesson-types";
import type { LessonProgress } from "@/lib/lesson-progress";

type FeedbackKind = "success" | "error";

type ExerciseRendererProps = {
  exercise: LessonExercise;
  progress: LessonProgress;
  showFeedback: boolean;
  feedbackKind: FeedbackKind;
  feedbackMessage: string;
  hint: string;
  onSelectChoice: (questionId: string, choiceId: string) => void;
  onPredictOutputChange: (exerciseId: string, value: string) => void;
  onReflectionChange: (exerciseId: string, value: string) => void;
  onCodeChange: (exerciseId: string, value: string) => void;
  onReviewChange: (exerciseId: string, checked: boolean) => void;
};

export function ExerciseRenderer({
  exercise,
  progress,
  showFeedback,
  feedbackKind,
  feedbackMessage,
  hint,
  onSelectChoice,
  onPredictOutputChange,
  onReflectionChange,
  onCodeChange,
  onReviewChange,
}: ExerciseRendererProps) {
  return (
    <section className="grid min-h-0 flex-1 overflow-hidden border-y border-slate-200 bg-white lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="min-h-0 overflow-y-auto border-b border-slate-200 p-6 lg:border-b-0 lg:border-r lg:p-8">
        <NarrativePanel exercise={exercise} />
      </aside>
      <div className="min-h-0 overflow-y-auto bg-slate-50 p-6 lg:p-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {renderWorkspace({
            exercise,
            progress,
            showFeedback,
            onSelectChoice,
            onPredictOutputChange,
            onReflectionChange,
            onCodeChange,
            onReviewChange,
          })}

          {showFeedback ? (
            <FeedbackPanel kind={feedbackKind} message={feedbackMessage} />
          ) : null}

          <HintPanel hint={hint} />
        </div>
      </div>
    </section>
  );
}

function NarrativePanel({ exercise }: { exercise: LessonExercise }) {
  return (
    <div className="mx-auto max-w-xl">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
        {getExerciseLabel(exercise)}
      </p>
      <h2 className="mt-3 text-3xl font-semibold leading-tight text-slate-950">
        {exercise.title}
      </h2>
      <div className="mt-6 space-y-4 text-base leading-7 text-slate-700">
        {renderNarrative(exercise)}
      </div>
    </div>
  );
}

function renderNarrative(exercise: LessonExercise) {
  switch (exercise.type) {
    case "learn":
      return (
        <>
          {exercise.summary ? <p>{exercise.summary}</p> : null}
          {exercise.body.slice(0, 3).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </>
      );
    case "multiple-choice":
      return (
        <>
          <p>Pick the best answer for each question.</p>
          <p>Use the feedback to correct any misses before moving on.</p>
        </>
      );
    case "predict-output":
      return (
        <>
          <p>{exercise.prompt}</p>
          <p>Trace what the button binding schedules and what subsystem is used.</p>
        </>
      );
    case "fix-the-code":
    case "mini-project":
      return (
        <>
          <p>{exercise.prompt}</p>
          <ul className="list-disc space-y-2 pl-5 text-sm">
            {exercise.instructions.map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ul>
        </>
      );
    case "reflection":
      return <p>{exercise.prompt}</p>;
    case "review":
      return (
        <>
          {exercise.summary ? <p>{exercise.summary}</p> : null}
          {exercise.prompt ? <p>{exercise.prompt}</p> : null}
          {exercise.items ? (
            <ul className="list-disc space-y-2 pl-5 text-sm">
              {exercise.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </>
      );
  }
}

function renderWorkspace({
  exercise,
  progress,
  showFeedback,
  onSelectChoice,
  onPredictOutputChange,
  onReflectionChange,
  onCodeChange,
  onReviewChange,
}: Omit<
  ExerciseRendererProps,
  "feedbackKind" | "feedbackMessage" | "hint"
>) {
  switch (exercise.type) {
    case "learn":
      return <LearnWorkspace exercise={exercise} />;
    case "multiple-choice":
      return (
        <MultipleChoiceWorkspace
          exercise={exercise}
          onSelectChoice={onSelectChoice}
          progress={progress}
          showFeedback={showFeedback}
        />
      );
    case "predict-output":
      return (
        <PredictOutputWorkspace
          exercise={exercise}
          onPredictOutputChange={onPredictOutputChange}
          progress={progress}
          showFeedback={showFeedback}
        />
      );
    case "fix-the-code":
      return (
        <CodeWorkspace
          exercise={exercise}
          onCodeChange={onCodeChange}
          progress={progress}
          showFeedback={showFeedback}
        />
      );
    case "reflection":
      return (
        <ReflectionWorkspace
          exercise={exercise}
          onReflectionChange={onReflectionChange}
          progress={progress}
        />
      );
    case "mini-project":
      return (
        <CodeWorkspace
          exercise={exercise}
          onCodeChange={onCodeChange}
          progress={progress}
          showFeedback={showFeedback}
        />
      );
    case "review":
      return (
        <ReviewWorkspace
          exercise={exercise}
          onReviewChange={onReviewChange}
          progress={progress}
        />
      );
  }
}

function LearnWorkspace({ exercise }: { exercise: LearnExercise }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-500">Focus</p>
      {exercise.codeExample ? (
        <CodeBlock
          code={exercise.codeExample.code}
          title={exercise.codeExample.title}
        />
      ) : (
        <ul className="mt-4 space-y-3 text-sm text-slate-700">
          {(exercise.learningGoals ?? ["Read the idea, then continue."]).map(
            (goal) => (
              <li className="rounded-md bg-slate-50 p-3" key={goal}>
                {goal}
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}

function MultipleChoiceWorkspace({
  exercise,
  progress,
  showFeedback,
  onSelectChoice,
}: {
  exercise: MultipleChoiceExercise;
  progress: LessonProgress;
  showFeedback: boolean;
  onSelectChoice: (questionId: string, choiceId: string) => void;
}) {
  return (
    <div className="space-y-4">
      {exercise.questions.map((question, questionIndex) => {
        const selectedChoiceId = progress.multipleChoiceAnswers[question.id];
        const isCorrect = selectedChoiceId === question.correctChoiceId;

        return (
          <div
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
            key={question.id}
          >
            <p className="text-sm font-semibold text-slate-500">
              Question {questionIndex + 1}
            </p>
            <p className="mt-2 font-medium text-slate-950">{question.prompt}</p>
            <div className="mt-4 grid gap-2">
              {question.choices.map((choice) => {
                const isSelected = selectedChoiceId === choice.id;

                return (
                  <button
                    className={`rounded-md border px-4 py-3 text-left text-sm font-medium transition-colors ${
                      getChoiceClassName(isSelected, isCorrect, showFeedback)
                    }`}
                    key={choice.id}
                    onClick={() => onSelectChoice(question.id, choice.id)}
                    type="button"
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
            {showFeedback && selectedChoiceId && isCorrect ? (
              <p className="mt-3 text-sm font-medium text-emerald-700">
                {question.explanation ?? "Correct."}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function PredictOutputWorkspace({
  exercise,
  progress,
  showFeedback,
  onPredictOutputChange,
}: {
  exercise: PredictOutputExercise;
  progress: LessonProgress;
  showFeedback: boolean;
  onPredictOutputChange: (exerciseId: string, value: string) => void;
}) {
  const value = progress.predictOutputAnswers[exercise.id] ?? "";
  const normalizedValue = value.toLowerCase();

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <CodeBlock
        code={exercise.codeExample.code}
        title={exercise.codeExample.title}
      />
      <label className="mt-5 block text-sm font-medium text-slate-700">
        What happens?
        <textarea
          className="mt-3 min-h-28 w-full rounded-md border border-slate-300 p-3 text-base text-slate-950"
          onChange={(event) =>
            onPredictOutputChange(exercise.id, event.target.value)
          }
          placeholder={exercise.placeholder}
          value={value}
        />
      </label>
      {showFeedback ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {exercise.requiredKeywords.map((keyword) => {
            const passed = normalizedValue.includes(keyword.toLowerCase());

            return (
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  passed
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
                key={keyword}
              >
                {passed ? "Included" : "Missing"}: {keyword}
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function ReflectionWorkspace({
  exercise,
  progress,
  onReflectionChange,
}: {
  exercise: ReflectionExercise;
  progress: LessonProgress;
  onReflectionChange: (exerciseId: string, value: string) => void;
}) {
  const value = progress.reflections[exercise.id] ?? "";

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <label className="block text-sm font-medium text-slate-700">
        Your response
        <textarea
          className="mt-3 min-h-44 w-full rounded-md border border-slate-300 p-3 text-base text-slate-950"
          onChange={(event) =>
            onReflectionChange(exercise.id, event.target.value)
          }
          placeholder={exercise.placeholder}
          value={value}
        />
      </label>
      {exercise.minLength ? (
        <p className="mt-2 text-sm text-slate-500">
          {value.trim().length}/{exercise.minLength} characters
        </p>
      ) : null}
    </div>
  );
}

function CodeWorkspace({
  exercise,
  progress,
  showFeedback,
  onCodeChange,
}: {
  exercise: FixTheCodeExercise | MiniProjectExercise;
  progress: LessonProgress;
  showFeedback: boolean;
  onCodeChange: (exerciseId: string, value: string) => void;
}) {
  const value = progress.codeAnswers[exercise.id] ?? exercise.starterCode;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <label className="block text-sm font-semibold text-slate-500">
        {exercise.language.toUpperCase()} editor
        <textarea
          className="mt-3 min-h-72 w-full rounded-md border border-slate-800 bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-50"
          onChange={(event) => onCodeChange(exercise.id, event.target.value)}
          spellCheck={false}
          value={value}
        />
      </label>
      <div className="mt-4 space-y-2">
        {exercise.checks.map((check) => {
          const passed =
            check.kind === "includes" ? value.includes(check.value) : false;

          return (
            <p
              className={`text-sm ${
                showFeedback
                  ? passed
                    ? "text-emerald-700"
                    : "text-amber-700"
                  : "text-slate-500"
              }`}
              key={check.id}
            >
              {showFeedback ? (passed ? "Pass" : "Check") : "Will check"}:{" "}
              {check.label}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function ReviewWorkspace({
  exercise,
  progress,
  onReviewChange,
}: {
  exercise: ReviewExercise;
  progress: LessonProgress;
  onReviewChange: (exerciseId: string, checked: boolean) => void;
}) {
  const checked = progress.reviews[exercise.id] ?? false;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      {exercise.required ? (
        <label className="flex items-start gap-3 text-sm font-medium text-slate-700">
          <input
            checked={checked}
            className="mt-1"
            onChange={(event) =>
              onReviewChange(exercise.id, event.target.checked)
            }
            type="checkbox"
          />
          {exercise.confirmLabel ?? "I understand and can continue."}
        </label>
      ) : (
        <p className="text-sm text-slate-600">
          You are ready to finish this lesson.
        </p>
      )}
    </div>
  );
}

function FeedbackPanel({
  kind,
  message,
}: {
  kind: FeedbackKind;
  message: string;
}) {
  return (
    <div
      className={`rounded-lg border px-4 py-3 text-sm font-medium ${
        kind === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
    >
      {message}
    </div>
  );
}

function HintPanel({ hint }: { hint: string }) {
  return (
    <details className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
      <summary className="cursor-pointer font-semibold text-slate-950">
        Hint
      </summary>
      <p className="mt-2 leading-6">{hint}</p>
    </details>
  );
}

function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="mt-4 rounded-lg bg-slate-950 p-4 text-white">
      <p className="text-sm font-medium text-emerald-300">{title}</p>
      <pre className="mt-3 overflow-x-auto text-sm leading-6">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function getChoiceClassName(
  isSelected: boolean,
  isCorrect: boolean,
  showFeedback: boolean,
) {
  if (!isSelected) {
    return "border-slate-200 bg-white text-slate-700 hover:border-slate-300";
  }

  if (!showFeedback) {
    return "border-slate-950 bg-slate-100 text-slate-950";
  }

  return isCorrect
    ? "border-emerald-400 bg-emerald-50 text-emerald-800"
    : "border-red-300 bg-red-50 text-red-800";
}

function getExerciseLabel(exercise: LessonExercise) {
  switch (exercise.type) {
    case "learn":
      return "Learn";
    case "multiple-choice":
      return "Multiple Choice";
    case "predict-output":
      return "Predict Output";
    case "fix-the-code":
      return "Fix the Code";
    case "reflection":
      return "Reflection";
    case "mini-project":
      return "Mini Project";
    case "review":
      return "Review";
  }
}
