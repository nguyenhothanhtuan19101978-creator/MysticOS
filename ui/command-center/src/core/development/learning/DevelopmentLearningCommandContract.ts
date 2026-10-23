/**
 * MCK-AUTO-018.5
 *
 * Development Learning Command Contract v0.1
 *
 * Defines read-only learning commands
 * exposed to Command Center.
 */

export type DevelopmentLearningCommandType =
  | "patterns"
  | "recommendations"
  | "confidence"
  | "evidence";

export interface DevelopmentLearningCommand {
  type: DevelopmentLearningCommandType;
}

export interface DevelopmentLearningCommandResult {
  success: boolean;

  command:
    DevelopmentLearningCommandType;

  payload: unknown;
}