import Link from "next/link";
import type { Metadata } from "next";
import { LessonCompletionButton } from "@/components/lesson-completion-button";
import { Quiz } from "@/components/quiz";
import { commandBasedLesson } from "@/lib/lessons";

export const metadata: Metadata = {
  title: `${commandBasedLesson.title} | FRC Academy`,
  description: commandBasedLesson.objective,
};

export default function CommandBasedLessonPage() {
  const lesson = commandBasedLesson;

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="space-y-6">
          <header className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <Link
              className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
              href="/"
            >
              Back to dashboard
            </Link>
            <p className="mt-6 text-sm font-semibold uppercase text-slate-500">
              Command-Based Programming
            </p>
            <h1 className="mt-3 text-4xl font-semibold text-slate-950">
              {lesson.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              {lesson.objective}
            </p>
          </header>

          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-semibold text-slate-950">
              Lesson notes
            </h2>
            <div className="mt-6 space-y-6">
              {lesson.sections.map((section) => (
                <section
                  className="border-l-4 border-emerald-500 pl-4"
                  key={section.title}
                >
                  <h3 className="text-lg font-semibold text-slate-950">
                    {section.title}
                  </h3>
                  <p className="mt-2 leading-7 text-slate-600">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-slate-950 p-6 text-white shadow-sm sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-300">
                  Command pattern
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {lesson.example.title}
                </h2>
              </div>
            </div>
            <pre className="mt-5 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm leading-6 text-slate-100">
              <code>{lesson.example.code}</code>
            </pre>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              The trigger lives in RobotContainer, the command represents the
              action, and the intake subsystem owns the motor behavior.
            </p>
          </section>

          <Quiz questions={lesson.quiz} />
        </article>

        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
          <p className="text-sm font-medium text-slate-500">Lesson progress</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">
            Finish this lesson
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Complete the notes and quiz, then save progress to this browser.
          </p>
          <div className="mt-5">
            <LessonCompletionButton lessonId={lesson.id} />
          </div>
        </aside>
      </div>
    </main>
  );
}
