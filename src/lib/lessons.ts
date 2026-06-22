export type QuizQuestion = {
  id: string;
  prompt: string;
  answer: string;
  choices: string[];
};

export type LessonSection = {
  title: string;
  body: string;
};

export type Lesson = {
  id: string;
  title: string;
  href: string;
  objective: string;
  estimatedMinutes: number;
  sections: LessonSection[];
  example: {
    title: string;
    code: string;
  };
  quiz: QuizQuestion[];
};

export type LearningModule = {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
};

export const modules: LearningModule[] = [
  {
    id: "command-based",
    title: "Command-Based Programming",
    description:
      "Learn how robot actions, subsystems, and controller bindings fit together in a command-based project.",
    lessons: [
      {
        id: "command-based-lesson-1",
        title: "What is a Command?",
        href: "/modules/command-based/lesson-1",
        objective:
          "Understand that commands represent robot actions and coordinate subsystem behavior.",
        estimatedMinutes: 8,
        sections: [
          {
            title: "Commands represent actions",
            body: "A command describes something the robot should do, such as driving, intaking, shooting, or moving an arm to a target. Commands should describe the behavior and ask subsystems to do the hardware work.",
          },
          {
            title: "Subsystems own hardware",
            body: "A subsystem is responsible for a piece of robot hardware. It owns the motor controllers, sensors, and low-level methods that make that mechanism move safely and consistently.",
          },
          {
            title: "RobotContainer binds triggers to commands",
            body: "RobotContainer is where a command-based project is assembled. It creates subsystems, creates or configures commands, and connects controller buttons or triggers to the commands that should run.",
          },
        ],
        example: {
          title: "Example teleop binding",
          code: `// RobotContainer.java
driverController.a().whileTrue(
  new RunCommand(
    () -> intake.runRollers(0.7),
    intake
  )
);`,
        },
        quiz: [
          {
            id: "hardware-owner",
            prompt: "Who should directly control motor hardware?",
            answer: "Subsystem",
            choices: ["Subsystem", "Command", "RobotContainer"],
          },
          {
            id: "teleop-start",
            prompt: "What starts a command in teleop?",
            answer: "Trigger/button binding",
            choices: [
              "Trigger/button binding",
              "The build system",
              "A subsystem constructor",
            ],
          },
          {
            id: "robot-container-role",
            prompt: "What does RobotContainer mainly configure?",
            answer: "Subsystems, commands, and controller bindings",
            choices: [
              "Motor hardware only",
              "Subsystems, commands, and controller bindings",
              "Match schedules and scouting data",
            ],
          },
        ],
      },
    ],
  },
];

export const commandBasedLesson = modules[0].lessons[0];

export const totalLessonCount = modules.reduce(
  (total, module) => total + module.lessons.length,
  0,
);
