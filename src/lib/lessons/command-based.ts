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
      estimatedMinutes: 10,
      exercises: [
        {
          id: "intro",
          type: "learn",
          title: "What is a Command?",
          summary:
            "A command is a robot action: drive forward, intake, shoot, score, or move an arm.",
          body: [
            "You already know Java methods and objects. WPILib command-based code adds a structure for deciding which object owns hardware and which object represents driver intent.",
            "In this lesson, focus on the handoff: controller input schedules a command, and the command coordinates subsystem behavior.",
          ],
          learningGoals: [
            "Explain what a command represents.",
            "Separate command behavior from subsystem hardware ownership.",
            "Trace how a button press schedules a command.",
          ],
        },
        {
          id: "warm-up",
          type: "reflection",
          title: "Warm-up question",
          required: true,
          prompt:
            "A driver presses the A button and the intake starts. Before WPILib details, what objects do you think are involved?",
          placeholder:
            "Example: controller button, some intake object, and code that connects them...",
          minLength: 20,
        },
        {
          id: "short-explanation",
          type: "learn",
          title: "Short explanation",
          body: [
            "A command represents an action the robot should perform. It is not the hardware itself.",
            "A subsystem owns hardware for one mechanism: motors, sensors, and low-level methods. For example, an Intake subsystem owns the intake motor and exposes methods like runRollers or stop.",
            "A command coordinates subsystem behavior. It asks the subsystem to do work, and WPILib schedules that command when a trigger or button binding says it should run.",
          ],
        },
        {
          id: "robot-container-bindings",
          type: "learn",
          title: "Button press to scheduled command",
          body: [
            "RobotContainer is where controller input gets bound to commands. A button press does not directly set a motor. It starts or schedules a command.",
            "The command then calls subsystem methods. The subsystem owns the hardware details.",
          ],
          codeExample: {
            title: "A button schedules an action",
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
          id: "predict-a-button",
          type: "predict-output",
          title: "Predict the behavior",
          required: true,
          prompt:
            "Read the binding. What happens while the driver holds the A button?",
          codeExample: {
            title: "RobotContainer.java",
            language: "java",
            code: `driverController.a().whileTrue(
  new RunCommand(
    () -> intake.runRollers(0.7),
    intake
  )
);`,
          },
          expectedOutput:
            "Holding A schedules the RunCommand, and the command asks the intake subsystem to runRollers at 0.7.",
          requiredKeywords: ["schedules", "intake", "runRollers"],
          placeholder:
            "Example: Holding A schedules a command that asks intake to...",
        },
        {
          id: "ownership-checkpoint",
          type: "review",
          title: "Checkpoint",
          required: true,
          prompt: "Confirm the ownership model before the quiz.",
          items: [
            "Commands represent robot actions.",
            "Subsystems own motors and sensors.",
            "Commands coordinate subsystem behavior instead of owning hardware.",
            "RobotContainer binds controller input to commands.",
          ],
          confirmLabel: "I can explain this ownership model.",
        },
        {
          id: "command-basics-quiz",
          type: "multiple-choice",
          title: "Multiple choice quiz",
          required: true,
          questions: [
            {
              id: "command-purpose",
              prompt: "What does a command represent?",
              correctChoiceId: "robot-action",
              choices: [
                { id: "robot-action", label: "A robot action" },
                { id: "motor-port", label: "A motor controller port" },
                { id: "driver-station", label: "A Driver Station tab" },
              ],
              explanation:
                "Commands describe actions such as intaking, driving, or shooting.",
            },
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
              prompt: "What starts or schedules a command in teleop?",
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
          type: "reflection",
          title: "Reflect",
          required: true,
          prompt:
            "In your own words, explain why a command should call subsystem methods instead of directly controlling motors.",
          placeholder:
            "Commands stay focused on the action, while subsystems own the motor details...",
          minLength: 30,
        },
        {
          id: "coding-practice",
          type: "fix-the-code",
          title: "Coding exercise prompt",
          required: true,
          prompt:
            "Complete the RobotContainer binding so holding the A button schedules a command that runs the intake rollers.",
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
          id: "mastery-challenge",
          type: "mini-project",
          title: "Mastery challenge",
          required: true,
          prompt:
            "Apply the same pattern to a different action: holding the B button should schedule a command that asks the shooter subsystem to run at 3000 RPM.",
          language: "java",
          starterCode: `driverController.b().whileTrue(
  // TODO: schedule the shooter action
);`,
          instructions: [
            "Keep this binding in RobotContainer.",
            "Use a command to represent the shooter action.",
            "Call a method on the shooter subsystem instead of controlling hardware here.",
          ],
          checks: [
            {
              id: "challenge-run-command",
              kind: "includes",
              label: "Creates a RunCommand",
              value: "new RunCommand",
            },
            {
              id: "challenge-shooter",
              kind: "includes",
              label: "Uses the shooter subsystem",
              value: "shooter",
            },
            {
              id: "challenge-rpm",
              kind: "includes",
              label: "Asks for 3000 RPM",
              value: "3000",
            },
          ],
        },
        {
          id: "complete",
          type: "review",
          title: "Lesson complete",
          summary:
            "You can now describe a command as a robot action, explain why subsystems own hardware, and trace how RobotContainer binds a button press to a scheduled command.",
          completesLesson: true,
        },
      ],
    },
  ],
};
