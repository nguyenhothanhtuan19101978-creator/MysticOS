import type { ExecutionProposal } from "./ExecutionProposal";

export interface ExecutionGovernanceEvidence {
  id: string;

  proposalId: string;

  riskLevel: string;

  approvedRequired: boolean;

  status:
    | "PENDING_REVIEW"
    | "APPROVED"
    | "REJECTED";

  createdAt: number;
}

export class ExecutionProposalGovernanceAdapter {

  public createEvidence(
    proposal: ExecutionProposal
  ): ExecutionGovernanceEvidence {

    return {

      id: `governance-${Date.now()}`,

      proposalId: proposal.id,

      riskLevel:
        proposal.riskLevel,

      approvedRequired:
        proposal.requiresFounderApproval,

      status:
        "PENDING_REVIEW",

      createdAt: Date.now()
    };
  }
}