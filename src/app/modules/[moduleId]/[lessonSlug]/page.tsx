import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonEngine } from "@/components/lesson-engine/lesson-engine";
import { getLessonByRoute, getLessonStaticParams } from "@/lib/lessons";

type LessonPageProps = {
  params: Promise<{
    moduleId: string;
    lessonSlug: string;
  }>;
};

export function generateStaticParams() {
  return getLessonStaticParams();
}

export async function generateMetadata({
  params,
}: LessonPageProps): Promise<Metadata> {
  const { moduleId, lessonSlug } = await params;
  const lesson = getLessonByRoute(moduleId, lessonSlug);

  if (!lesson) {
    return {
      title: "Lesson not found | FRC Academy",
    };
  }

  return {
    title: `${lesson.title} | FRC Academy`,
    description: lesson.objective,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { moduleId, lessonSlug } = await params;
  const lesson = getLessonByRoute(moduleId, lessonSlug);

  if (!lesson) {
    notFound();
  }

  return <LessonEngine lesson={lesson} />;
}
