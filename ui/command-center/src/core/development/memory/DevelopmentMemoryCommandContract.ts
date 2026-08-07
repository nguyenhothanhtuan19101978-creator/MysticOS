/**
 * MCK-AUTO-017.5
 *
 * Development Memory Command Contract v0.1
 *
 * Defines read-only commands exposed
 * to Command Center.
 */

export type DevelopmentMemoryCommandType =
  | "status"
  | "patterns"
  | "lessons"
  | "evidence";

export interface DevelopmentMemoryCommand {
  type: DevelopmentMemoryCommandType;
}

export interface DevelopmentMemoryCommandResult {
  success: boolean;

  command: DevelopmentMemoryCommandType;

  payload: unknown;
}