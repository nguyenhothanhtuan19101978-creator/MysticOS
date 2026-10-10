/**
 * MysticOS Constitution Approval Workflow
 *
 * MXA-AUTO-002.B.9
 */

import type { ConstitutionApproval } from "./ConstitutionApproval";
import type { ConstitutionImpact } from "./ConstitutionImpact";
import type { ConstitutionProposal } from "./ConstitutionProposal";
export class ConstitutionApprovalWorkflow {
  submit(
    proposal: ConstitutionProposal,
    impact: ConstitutionImpact,
  ): ConstitutionApproval {
    return {
      proposalId: proposal.id,

      impactReviewed: !!impact,

      decision: "PENDING",

      authority: "FOUNDER_ONLY",

      timestamp: new Date().toISOString(),
    };
  }

  approve(approval: ConstitutionApproval): ConstitutionApproval & {
    decision: "APPROVED";
    approvedBy: "FOUNDER";
  } {
    return {
      ...approval,

      decision: "APPROVED",

      approvedBy: "FOUNDER",
    };
  }

  reject(approval: ConstitutionApproval): ConstitutionApproval & {
    decision: "REJECTED";
    rejectedBy: "FOUNDER";
  } {
    return {
      ...approval,

      decision: "REJECTED",

      rejectedBy: "FOUNDER",
    };
  }
}
