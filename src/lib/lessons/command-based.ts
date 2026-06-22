import type { LearningModule } from "@/lib/lesson-types";

export const commandBasedModule: LearningModule = {
  id: "command-based",
  title: "Command-Based Programming",
  description:
    "Learn how robot actions, subsystems, and controller bindings fit together in a command-based project.",
  lessons: [
    {
      id: "command-based-lesson-1",
      slug: "lesson-1",
      moduleId: "command-based",
      moduleTitle: "Command-Based Programming",
      title: "What is a Command?",
      href: "/modules/command-based/lesson-1",
      objective:
        "Understand that commands represent robot actions and coordinate subsystem behavior.",
      estimatedMinutes: 12,
      steps: [
        {
          id: "intro",
          type: "introduction",
          title: "What is a Command?",
          summary:
            "Commands are reusable robot actions. They tell subsystems what behavior to run and when that behavior should stop.",
          body: [
            "In command-based robot code, commands describe actions like driving, intaking, shooting, or moving an arm.",
            "By the end of this lesson, you should be able to explain where hardware control belongs and how teleop actions get started.",
          ],
          learningGoals: [
            "Define a command as a robot action.",
            "Identify why subsystems own hardware.",
            "Explain what RobotContainer configures.",
          ],
        },
        {
          id: "commands-represent-actions",
          type: "reading",
          title: "Commands represent actions",
          body: [
            "A command describes something the robot should do. Good commands read like driver intent: intake a game piece, drive to a pose, score high, or stop the shooter.",
            "Commands should coordinate behavior. They should not become the permanent owner of motor controllers or sensors.",
          ],
        },
        {
          id: "subsystems-own-hardware",
          type: "reading",
          title: "Subsystems own hardware",
          body: [
            "A subsystem represents a robot mechanism. It owns motor controllers, sensors, and low-level methods that make that mechanism move safely and consistently.",
            "Commands ask subsystems to do work. For example, an intake command can call an intake subsystem method instead of directly setting a motor from the command.",
          ],
        },
        {
          id: "robot-container-bindings",
          type: "reading",
          title: "RobotContainer binds triggers to commands",
          body: [
            "RobotContainer is where a command-based project is assembled. It creates subsystems, configures commands, and connects controller buttons or triggers to the commands that should run.",
          ],
          codeExample: {
            title: "Example teleop binding",
            language: "java",
            code: `// RobotContainer.java
driverController.a().whileTrue(
  new RunCommand(
    () -> intake.runRollers(0.7),
    intake
  )
);`,
          },
        },
        {
          id: "command-basics-quiz",
          type: "multiple-choice-quiz",
          title: "Check your understanding",
          required: true,
          questions: [
            {
              id: "hardware-owner",
              prompt: "Who should directly control motor hardware?",
              correctChoiceId: "subsystem",
              choices: [
                { id: "subsystem", label: "Subsystem" },
                { id: "command", label: "Command" },
                { id: "robot-container", label: "RobotContainer" },
              ],
              explanation:
                "Subsystems own hardware because they represent mechanisms and hide low-level control details.",
            },
            {
              id: "teleop-start",
              prompt: "What starts a command in teleop?",
              correctChoiceId: "trigger-binding",
              choices: [
                { id: "trigger-binding", label: "Trigger/button binding" },
                { id: "build-system", label: "The build system" },
                { id: "subsystem-constructor", label: "A subsystem constructor" },
              ],
              explanation:
                "In teleop, controller triggers and buttons are bound to commands.",
            },
            {
              id: "robot-container-role",
              prompt: "What does RobotContainer mainly configure?",
              correctChoiceId: "subsystems-commands-bindings",
              choices: [
                { id: "motors-only", label: "Motor hardware only" },
                {
                  id: "subsystems-commands-bindings",
                  label: "Subsystems, commands, and controller bindings",
                },
                {
                  id: "match-schedules",
                  label: "Match schedules and scouting data",
                },
              ],
              explanation:
                "RobotContainer wires together the robot code that needs to exist before the match starts.",
            },
          ],
        },
        {
          id: "reflection",
          type: "reflection-question",
          title: "Reflect",
          required: true,
          prompt:
            "In your own words, why is it useful for commands to ask subsystems to do work instead of controlling motors directly?",
          placeholder:
            "Commands stay focused on actions, while subsystems protect hardware details...",
          minLength: 30,
        },
        {
          id: "coding-practice",
          type: "coding-exercise",
          title: "Build a command binding",
          required: true,
          prompt:
            "Complete the binding so holding the A button runs the intake rollers.",
          language: "java",
          starterCode: `driverController.a().whileTrue(
  // TODO: create a command here
);`,
          instructions: [
            "Use whileTrue so the action runs while the trigger is held.",
            "Create a RunCommand.",
            "Ask the intake subsystem to run its rollers.",
          ],
          checks: [
            {
              id: "uses-run-command",
              kind: "includes",
              label: "Creates a RunCommand",
              value: "new RunCommand",
            },
            {
              id: "runs-rollers",
              kind: "includes",
              label: "Calls runRollers",
              value: "runRollers",
            },
            {
              id: "uses-while-true",
              kind: "includes",
              label: "Uses whileTrue",
              value: "whileTrue",
            },
          ],
        },
        {
          id: "checkpoint",
          type: "checkpoint",
          title: "Checkpoint",
          required: true,
          prompt: "Confirm you can explain the command-based responsibilities.",
          items: [
            "Commands represent robot actions.",
            "Subsystems own hardware.",
            "RobotContainer connects controller triggers to commands.",
          ],
        },
        {
          id: "complete",
          type: "lesson-complete",
          title: "Lesson complete",
          summary:
            "You can now explain what commands do, why subsystems own hardware, and how RobotContainer starts commands from controller bindings.",
        },
      ],
    },
  ],
};
