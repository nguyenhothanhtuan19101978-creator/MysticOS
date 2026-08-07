/**
 * MCK-AUTO-020.5
 *
 * Development Intelligence Command Contract v0.1
 *
 * Defines read-only commands exposed
 * to Command Center.
 */


export type DevelopmentIntelligenceCommandType =
  | "intelligence.status"
  | "intelligence.insights"
  | "intelligence.evidence"
  | "intelligence.pipeline";


export interface DevelopmentIntelligenceCommand {

  type:
    DevelopmentIntelligenceCommandType;

  requestedAt:
    string;
}