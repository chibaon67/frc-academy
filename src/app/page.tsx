import { ModuleDashboard } from "@/components/module-dashboard";
import { modules, totalLessonCount } from "@/lib/lessons";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase text-emerald-700">
            FRC Academy
          </p>
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
            <div>
              <h1 className="max-w-3xl text-4xl font-semibold text-slate-950">
                Build stronger robot software fundamentals.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
                Work through focused FRC programming modules, check your
                understanding with short quizzes, and track progress locally on
                this device.
              </p>
            </div>
            <div className="rounded-lg bg-slate-950 p-4 text-white">
              <p className="text-sm text-slate-300">Current path</p>
              <p className="mt-2 text-lg font-semibold">
                Command-Based Programming
              </p>
            </div>
          </div>
        </header>

        <ModuleDashboard
          modules={modules}
          totalLessonCount={totalLessonCount}
        />
      </div>
    </main>
  );
}
