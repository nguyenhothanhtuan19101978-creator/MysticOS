/**
 * MCK-AUTO-019.4
 *
 * Development Governance Audit Contract v0.1
 *
 * Defines audit records for
 * governance intelligence decisions.
 *
 * Responsibility:
 * - Preserve governance trace
 * - Link evidence and decisions
 *
 * Non-responsibility:
 * - No decision mutation
 * - No execution
 */

import type {
  DevelopmentGovernanceDecision,
} from "./DevelopmentGovernanceContract";


export interface DevelopmentGovernanceAuditEvidence {

  id: string;

  type: string;

  summary: string;
}


export interface DevelopmentGovernanceAuditRecord {

  id: string;

  decisionId: string;

  decision:
    DevelopmentGovernanceDecision;

  evidence:
    DevelopmentGovernanceAuditEvidence[];

  createdAt: string;
}