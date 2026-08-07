/**
 * MCK-AUTO-019.1
 *
 * Development Governance Contract v0.1
 *
 * Defines governance evaluation
 * for development intelligence outputs.
 *
 * Responsibility:
 * - Represent governance decisions
 * - Preserve validation context
 * - Track confidence and evidence
 *
 * Non-responsibility:
 * - No execution
 * - No automatic approval authority
 * - No policy mutation
 */

export type DevelopmentGovernanceStatus =
  | "pending"
  | "approved"
  | "review"
  | "rejected";

export type DevelopmentGovernanceConfidence =
  | "low"
  | "medium"
  | "high"
  | "verified";

export interface DevelopmentGovernanceEvidence {

  id: string;

  source: string;

  summary: string;
}

export interface DevelopmentGovernanceDecision {

  id: string;

  recommendationId: string;

  status: DevelopmentGovernanceStatus;

  confidence: DevelopmentGovernanceConfidence;

  reason: string;

  evidence?: DevelopmentGovernanceEvidence[];
}