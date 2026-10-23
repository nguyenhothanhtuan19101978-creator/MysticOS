/**
 * MCK-AUTO-019.4
 *
 * Development Governance Audit Adapter v0.1
 *
 * Converts governance decisions
 * into auditable records.
 */

import type {
  DevelopmentGovernanceDecision,
} from "./DevelopmentGovernanceContract";

import type {
  DevelopmentGovernanceAuditRecord,
} from "./DevelopmentGovernanceAuditContract";


export class DevelopmentGovernanceAuditAdapter {

  create(
    decision:
      DevelopmentGovernanceDecision,

  ):
    DevelopmentGovernanceAuditRecord {

    return {

      id:
        `audit-${decision.id}`,

      decisionId:
        decision.id,

      decision,

      evidence:
        (
          decision.evidence ?? []
        ).map(
          item => ({
            id:
              item.id,

            type:
              "governance",

            summary:
              item.summary,
          }),
        ),

      createdAt:
        new Date().toISOString(),
    };
  }
}