"use client";

import { useMemo, useState } from "react";
import type { QuizQuestion } from "@/lib/lessons";

type QuizProps = {
  questions: QuizQuestion[];
};

export function Quiz({ questions }: QuizProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const score = useMemo(
    () =>
      questions.reduce((total, question) => {
        return answers[question.id] === question.answer ? total + 1 : total;
      }, 0),
    [answers, questions],
  );
  const answeredCount = Object.keys(answers).length;

  function selectAnswer(questionId: string, answer: string) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionId]: answer,
    }));
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">Quick check</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950">Quiz</h2>
        </div>
        <p className="text-sm text-slate-500">
          {answeredCount}/{questions.length} answered · {score} correct
        </p>
      </div>

      <div className="mt-6 space-y-5">
        {questions.map((question, questionIndex) => {
          const selectedAnswer = answers[question.id];
          const answeredCorrectly = selectedAnswer === question.answer;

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
                  const isSelected = selectedAnswer === choice;
                  const isCorrectChoice = question.answer === choice;

                  return (
                    <button
                      className={`rounded-md border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        isSelected && isCorrectChoice
                          ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                          : isSelected
                            ? "border-red-300 bg-red-50 text-red-800"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                      key={choice}
                      onClick={() => selectAnswer(question.id, choice)}
                      type="button"
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer ? (
                <p
                  className={`mt-3 text-sm font-medium ${
                    answeredCorrectly ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {answeredCorrectly
                    ? "Correct."
                    : `Not quite. Correct answer: ${question.answer}.`}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
