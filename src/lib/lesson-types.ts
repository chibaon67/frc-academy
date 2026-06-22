export type StepType =
  | "introduction"
  | "reading"
  | "multiple-choice-quiz"
  | "reflection-question"
  | "coding-exercise"
  | "checkpoint"
  | "lesson-complete";

type LessonStepBase = {
  id: string;
  title: string;
  type: StepType;
  required?: boolean;
};

export type IntroductionStep = LessonStepBase & {
  type: "introduction";
  summary: string;
  body?: string[];
  learningGoals?: string[];
};

export type ReadingStep = LessonStepBase & {
  type: "reading";
  body: string[];
  codeExample?: {
    title: string;
    language: string;
    code: string;
  };
};

export type MultipleChoiceQuestion = {
  id: string;
  prompt: string;
  choices: {
    id: string;
    label: string;
  }[];
  correctChoiceId: string;
  explanation?: string;
};

export type MultipleChoiceQuizStep = LessonStepBase & {
  type: "multiple-choice-quiz";
  questions: MultipleChoiceQuestion[];
};

export type ReflectionQuestionStep = LessonStepBase & {
  type: "reflection-question";
  prompt: string;
  placeholder?: string;
  minLength?: number;
};

export type CodingCheck = {
  id: string;
  label: string;
  kind: "includes";
  value: string;
};

export type CodingExerciseStep = LessonStepBase & {
  type: "coding-exercise";
  prompt: string;
  instructions: string[];
  language: string;
  starterCode: string;
  checks: CodingCheck[];
};

export type CheckpointStep = LessonStepBase & {
  type: "checkpoint";
  prompt: string;
  items: string[];
};

export type LessonCompleteStep = LessonStepBase & {
  type: "lesson-complete";
  summary: string;
  nextHref?: string;
};

export type LessonStep =
  | IntroductionStep
  | ReadingStep
  | MultipleChoiceQuizStep
  | ReflectionQuestionStep
  | CodingExerciseStep
  | CheckpointStep
  | LessonCompleteStep;

export type Lesson = {
  id: string;
  slug: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  href: string;
  objective: string;
  estimatedMinutes: number;
  steps: LessonStep[];
};

export type LearningModule = {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
};
