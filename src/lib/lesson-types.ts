export type ExerciseType =
  | "learn"
  | "multiple-choice"
  | "predict-output"
  | "fix-the-code"
  | "reflection"
  | "mini-project"
  | "review";

type LessonExerciseBase = {
  id: string;
  title: string;
  type: ExerciseType;
  required?: boolean;
};

export type CodeExample = {
  title: string;
  language: string;
  code: string;
};

export type LearnExercise = LessonExerciseBase & {
  type: "learn";
  summary?: string;
  body: string[];
  learningGoals?: string[];
  codeExample?: CodeExample;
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

export type MultipleChoiceExercise = LessonExerciseBase & {
  type: "multiple-choice";
  questions: MultipleChoiceQuestion[];
};

export type PredictOutputExercise = LessonExerciseBase & {
  type: "predict-output";
  prompt: string;
  codeExample: CodeExample;
  expectedOutput: string;
  requiredKeywords: string[];
  placeholder?: string;
};

export type CodingCheck = {
  id: string;
  label: string;
  kind: "includes";
  value: string;
};

type CodeExerciseFields = {
  prompt: string;
  instructions: string[];
  language: string;
  starterCode: string;
  checks: CodingCheck[];
};

export type FixTheCodeExercise = LessonExerciseBase &
  CodeExerciseFields & {
    type: "fix-the-code";
  };

export type MiniProjectExercise = LessonExerciseBase &
  CodeExerciseFields & {
    type: "mini-project";
  };

export type ReflectionExercise = LessonExerciseBase & {
  type: "reflection";
  prompt: string;
  placeholder?: string;
  minLength?: number;
};

export type ReviewExercise = LessonExerciseBase & {
  type: "review";
  prompt?: string;
  summary?: string;
  items?: string[];
  confirmLabel?: string;
  completesLesson?: boolean;
  nextHref?: string;
};

export type LessonExercise =
  | LearnExercise
  | MultipleChoiceExercise
  | PredictOutputExercise
  | FixTheCodeExercise
  | ReflectionExercise
  | MiniProjectExercise
  | ReviewExercise;

export type Lesson = {
  id: string;
  slug: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  href: string;
  objective: string;
  estimatedMinutes: number;
  exercises: LessonExercise[];
};

export type LearningModule = {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
};
