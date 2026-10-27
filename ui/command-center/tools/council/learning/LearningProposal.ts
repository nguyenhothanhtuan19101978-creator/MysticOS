import type { LearningProposal } from "./CouncilLearningExtractor";
/**
 * MysticOS Constitution Learning Proposal
 *
 * MXA-AUTO-001.A.5.2
 */

export type LearningProposalStatus =
    | "PENDING_FOUNDER_APPROVAL"
    | "APPROVED"
    | "REJECTED";

export interface LearningProposalDecision {
    decision:
        | "APPROVED"
        | "REJECTED";

    decidedBy:
        "FOUNDER";

    decidedAt:
        string;
}

export interface LearningProposalDocument {
    id: string;
    createdAt: string;
    proposal: LearningProposal;
    status: LearningProposalStatus;
    decision?: LearningProposalDecision;
}
