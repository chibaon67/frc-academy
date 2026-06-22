"use client";

import type {
  CheckpointStep,
  CodingExerciseStep,
  IntroductionStep,
  LessonCompleteStep,
  LessonStep,
  MultipleChoiceQuizStep,
  ReadingStep,
  ReflectionQuestionStep,
} from "@/lib/lesson-types";
import type { LessonProgress } from "@/lib/lesson-progress";

type StepRendererProps = {
  step: LessonStep;
  progress: LessonProgress;
  showValidation: boolean;
  validationMessage: string;
  onSelectChoice: (questionId: string, choiceId: string) => void;
  onReflectionChange: (stepId: string, value: string) => void;
  onCodeChange: (stepId: string, value: string) => void;
  onCheckpointChange: (stepId: string, checked: boolean) => void;
};

export function StepRenderer({
  step,
  progress,
  showValidation,
  validationMessage,
  onSelectChoice,
  onReflectionChange,
  onCodeChange,
  onCheckpointChange,
}: StepRendererProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      {renderStep({
        step,
        progress,
        onSelectChoice,
        onReflectionChange,
        onCodeChange,
        onCheckpointChange,
      })}

      {showValidation ? (
        <p className="mt-5 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {validationMessage}
        </p>
      ) : null}
    </section>
  );
}

function renderStep({
  step,
  progress,
  onSelectChoice,
  onReflectionChange,
  onCodeChange,
  onCheckpointChange,
}: Omit<StepRendererProps, "showValidation" | "validationMessage">) {
  switch (step.type) {
    case "introduction":
      return <Introduction step={step} />;
    case "reading":
      return <Reading step={step} />;
    case "multiple-choice-quiz":
      return (
        <MultipleChoiceQuiz
          onSelectChoice={onSelectChoice}
          progress={progress}
          step={step}
        />
      );
    case "reflection-question":
      return (
        <ReflectionQuestion
          onReflectionChange={onReflectionChange}
          progress={progress}
          step={step}
        />
      );
    case "coding-exercise":
      return (
        <CodingExercise
          onCodeChange={onCodeChange}
          progress={progress}
          step={step}
        />
      );
    case "checkpoint":
      return (
        <Checkpoint
          onCheckpointChange={onCheckpointChange}
          progress={progress}
          step={step}
        />
      );
    case "lesson-complete":
      return <LessonComplete step={step} />;
  }
}

function Introduction({ step }: { step: IntroductionStep }) {
  return (
    <div>
      <p className="text-sm font-medium text-emerald-700">Introduction</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        {step.title}
      </h2>
      <p className="mt-4 text-lg leading-8 text-slate-700">{step.summary}</p>
      {step.body?.map((paragraph) => (
        <p className="mt-4 leading-7 text-slate-600" key={paragraph}>
          {paragraph}
        </p>
      ))}
      {step.learningGoals ? (
        <ul className="mt-5 list-disc space-y-2 pl-5 text-sm text-slate-700">
          {step.learningGoals.map((goal) => (
            <li key={goal}>{goal}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Reading({ step }: { step: ReadingStep }) {
  return (
    <div>
      <p className="text-sm font-medium text-emerald-700">Reading</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        {step.title}
      </h2>
      <div className="mt-5 space-y-4">
        {step.body.map((paragraph) => (
          <p className="leading-7 text-slate-600" key={paragraph}>
            {paragraph}
          </p>
        ))}
      </div>
      {step.codeExample ? (
        <div className="mt-6 rounded-lg bg-slate-950 p-4 text-white">
          <p className="text-sm font-medium text-emerald-300">
            {step.codeExample.title}
          </p>
          <pre className="mt-3 overflow-x-auto text-sm leading-6">
            <code>{step.codeExample.code}</code>
          </pre>
        </div>
      ) : null}
    </div>
  );
}

function MultipleChoiceQuiz({
  step,
  progress,
  onSelectChoice,
}: {
  step: MultipleChoiceQuizStep;
  progress: LessonProgress;
  onSelectChoice: (questionId: string, choiceId: string) => void;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-emerald-700">
        Multiple Choice Quiz
      </p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        {step.title}
      </h2>
      <div className="mt-6 space-y-5">
        {step.questions.map((question, questionIndex) => {
          const selectedChoiceId = progress.quizAnswers[question.id];
          const isCorrect = selectedChoiceId === question.correctChoiceId;

          return (
            <div
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              key={question.id}
            >
              <p className="font-medium text-slate-950">
                {questionIndex + 1}. {question.prompt}
              </p>
              <div className="mt-3 grid gap-2">
                {question.choices.map((choice) => {
                  const isSelected = selectedChoiceId === choice.id;

                  return (
                    <button
                      className={`rounded-md border px-4 py-3 text-left text-sm font-medium ${
                        isSelected && isCorrect
                          ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                          : isSelected
                            ? "border-red-300 bg-red-50 text-red-800"
                            : "border-slate-200 bg-white text-slate-700"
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
              {selectedChoiceId ? (
                <p
                  className={`mt-3 text-sm font-medium ${
                    isCorrect ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {isCorrect
                    ? question.explanation ?? "Correct."
                    : "Not quite. Choose the best answer before continuing."}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReflectionQuestion({
  step,
  progress,
  onReflectionChange,
}: {
  step: ReflectionQuestionStep;
  progress: LessonProgress;
  onReflectionChange: (stepId: string, value: string) => void;
}) {
  const value = progress.reflections[step.id] ?? "";

  return (
    <div>
      <p className="text-sm font-medium text-emerald-700">
        Reflection Question
      </p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        {step.title}
      </h2>
      <label className="mt-5 block text-sm font-medium text-slate-700">
        {step.prompt}
        <textarea
          className="mt-3 min-h-36 w-full rounded-md border border-slate-300 p-3 text-base text-slate-950"
          onChange={(event) => onReflectionChange(step.id, event.target.value)}
          placeholder={step.placeholder}
          value={value}
        />
      </label>
      {step.minLength ? (
        <p className="mt-2 text-sm text-slate-500">
          Minimum length: {step.minLength} characters.
        </p>
      ) : null}
    </div>
  );
}

function CodingExercise({
  step,
  progress,
  onCodeChange,
}: {
  step: CodingExerciseStep;
  progress: LessonProgress;
  onCodeChange: (stepId: string, value: string) => void;
}) {
  const value = progress.codingAnswers[step.id] ?? step.starterCode;

  return (
    <div>
      <p className="text-sm font-medium text-emerald-700">Coding Exercise</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        {step.title}
      </h2>
      <p className="mt-4 leading-7 text-slate-600">{step.prompt}</p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
        {step.instructions.map((instruction) => (
          <li key={instruction}>{instruction}</li>
        ))}
      </ul>
      <textarea
        className="mt-5 min-h-48 w-full rounded-md border border-slate-300 bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-50"
        onChange={(event) => onCodeChange(step.id, event.target.value)}
        spellCheck={false}
        value={value}
      />
      <div className="mt-4 space-y-2">
        {step.checks.map((check) => {
          const passed =
            check.kind === "includes" ? value.includes(check.value) : false;

          return (
            <p
              className={`text-sm ${
                passed ? "text-emerald-700" : "text-slate-500"
              }`}
              key={check.id}
            >
              {passed ? "Pass" : "Pending"}: {check.label}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function Checkpoint({
  step,
  progress,
  onCheckpointChange,
}: {
  step: CheckpointStep;
  progress: LessonProgress;
  onCheckpointChange: (stepId: string, checked: boolean) => void;
}) {
  const checked = progress.checkpoints[step.id] ?? false;

  return (
    <div>
      <p className="text-sm font-medium text-emerald-700">Checkpoint</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        {step.title}
      </h2>
      <p className="mt-4 leading-7 text-slate-600">{step.prompt}</p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
        {step.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <label className="mt-5 flex items-start gap-3 text-sm font-medium text-slate-700">
        <input
          checked={checked}
          className="mt-1"
          onChange={(event) =>
            onCheckpointChange(step.id, event.target.checked)
          }
          type="checkbox"
        />
        I can explain these responsibilities.
      </label>
    </div>
  );
}

function LessonComplete({ step }: { step: LessonCompleteStep }) {
  return (
    <div>
      <p className="text-sm font-medium text-emerald-700">Lesson Complete</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        {step.title}
      </h2>
      <p className="mt-4 leading-7 text-slate-600">{step.summary}</p>
    </div>
  );
}
