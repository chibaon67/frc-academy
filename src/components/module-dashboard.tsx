"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import type { LearningModule } from "@/lib/lessons";
import {
  getCompletedLessonsSnapshot,
  getServerCompletedLessonsSnapshot,
  parseCompletedLessonsSnapshot,
  subscribeToCompletedLessons,
} from "@/lib/lesson-progress";

type ModuleDashboardProps = {
  modules: LearningModule[];
  totalLessonCount: number;
};

export function ModuleDashboard({
  modules,
  totalLessonCount,
}: ModuleDashboardProps) {
  const completedLessonsSnapshot = useSyncExternalStore(
    subscribeToCompletedLessons,
    getCompletedLessonsSnapshot,
    getServerCompletedLessonsSnapshot,
  );
  const completedLessons = useMemo(
    () => parseCompletedLessonsSnapshot(completedLessonsSnapshot),
    [completedLessonsSnapshot],
  );
  const completedLessonSet = useMemo(
    () => new Set(completedLessons),
    [completedLessons],
  );
  const completedCount = completedLessonSet.size;
  const progressPercent =
    totalLessonCount === 0 ? 0 : (completedCount / totalLessonCount) * 100;

  return (
    <section className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Progress</p>
        <div className="mt-3 flex items-end gap-2">
          <span className="text-4xl font-semibold text-slate-950">
            {completedCount}
          </span>
          <span className="pb-1 text-sm text-slate-500">
            of {totalLessonCount} lessons complete
          </span>
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </aside>

      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">
              Module list
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Start with the command-based programming foundation.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {modules.map((module) => {
            const completedInModule = module.lessons.filter((lesson) =>
              completedLessonSet.has(lesson.id),
            ).length;

            return (
              <article
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                key={module.id}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-emerald-700">
                      {completedInModule}/{module.lessons.length} complete
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-slate-950">
                      {module.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                      {module.description}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 divide-y divide-slate-100">
                  {module.lessons.map((lesson) => {
                    const isComplete = completedLessonSet.has(lesson.id);

                    return (
                      <li
                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                        key={lesson.id}
                      >
                        <div>
                          <p className="font-medium text-slate-950">
                            {lesson.title}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {lesson.estimatedMinutes} min lesson
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              isComplete
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {isComplete ? "Completed" : "Not started"}
                          </span>
                          <Link
                            className="inline-flex min-h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                            href={lesson.href}
                          >
                            {isComplete ? "Review" : "Start"}
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
