/**
 * MCK-AUTO-019.5
 *
 * Development Governance Command Contract v0.1
 *
 * Defines read-only governance commands
 * exposed to Command Center.
 */

export type DevelopmentGovernanceCommandType =
  | "status"
  | "decisions"
  | "audit"
  | "confidence";


export interface DevelopmentGovernanceCommand {

  type:
    DevelopmentGovernanceCommandType;
}


export interface DevelopmentGovernanceCommandResult {

  success: boolean;

  command:
    DevelopmentGovernanceCommandType;

  payload: unknown;
}