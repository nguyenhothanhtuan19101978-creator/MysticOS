/**
 * MCK-AUTO-021.4
 *
 * Development Intelligence Runtime Governance Contract v0.1
 *
 * Defines governance validation
 * for runtime intelligence context.
 */


export type RuntimeGovernanceDecision =
  | "APPROVED"
  | "REVIEW_REQUIRED"
  | "REJECTED";


export interface DevelopmentRuntimeGovernanceResult {

  id: string;

  contextId: string;

  decision: RuntimeGovernanceDecision;

  reason: string;

  timestamp: string;
}