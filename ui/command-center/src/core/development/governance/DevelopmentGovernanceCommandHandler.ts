/**
 * MCK-AUTO-019.5
 *
 * Development Governance Command Handler v0.1
 */

import type {
  DevelopmentGovernanceCommand,
  DevelopmentGovernanceCommandResult,
} from "./DevelopmentGovernanceCommandContract";

import type {
  DevelopmentGovernanceDecision,
} from "./DevelopmentGovernanceContract";

import type {
  DevelopmentGovernanceAuditRecord,
} from "./DevelopmentGovernanceAuditContract";


export class DevelopmentGovernanceCommandHandler {

  private readonly decisions:
    DevelopmentGovernanceDecision[];

  private readonly audits:
    DevelopmentGovernanceAuditRecord[];


  constructor(
    decisions: DevelopmentGovernanceDecision[],
    audits: DevelopmentGovernanceAuditRecord[],
  ) {
    this.decisions = decisions;
    this.audits = audits;
  }


  execute(
    command:
      DevelopmentGovernanceCommand,

  ):
    DevelopmentGovernanceCommandResult {

    switch (command.type) {

      case "status":

        return {

          success: true,

          command:
            command.type,

          payload:
            "GOVERNANCE_READY",
        };


      case "decisions":

        return {

          success: true,

          command:
            command.type,

          payload:
            this.decisions,
        };


      case "audit":

        return {

          success: true,

          command:
            command.type,

          payload:
            this.audits,
        };


      case "confidence":

        return {

          success: true,

          command:
            command.type,

          payload:
            this.decisions.map(
              decision => ({

                id:
                  decision.id,

                confidence:
                  decision.confidence,

              }),
            ),
        };
    }
  }
}