import type { Lesson, LearningModule } from "@/lib/lesson-types";
import { commandBasedModule } from "./command-based";

export type { Lesson, LearningModule } from "@/lib/lesson-types";

export const modules: LearningModule[] = [commandBasedModule];

export const lessons = modules.flatMap((module) => module.lessons);

export const totalLessonCount = lessons.length;

export function getLessonByRoute(moduleId: string, lessonSlug: string) {
  return lessons.find(
    (lesson) => lesson.moduleId === moduleId && lesson.slug === lessonSlug,
  );
}

export function getLessonStaticParams() {
  return lessons.map((lesson) => ({
    moduleId: lesson.moduleId,
    lessonSlug: lesson.slug,
  }));
}

export function getLessonExerciseCount(lesson: Lesson) {
  return lesson.exercises.length;
}
