/**
 * MysticOS Founder Learning Approval
 *
 * Family A - Founder-gated Council learning.
 */

import {
    FounderDecisionQueue,
} from "../decision/FounderDecisionQueue";

import {
    ConstitutionApprovalWorkflow,
} from "../constitution/ConstitutionApprovalWorkflow";

import {
    ProposalStorage,
} from "./ProposalStorage";

import type {
    LearningProposalDocument,
} from "./LearningProposal";

interface LearningDecisionRecommendation {
    type: "LEARNING_PROPOSAL";
    proposalFile: string;
    proposal: LearningProposalDocument;
    founderApproval: ReturnType<
        ConstitutionApprovalWorkflow["submit"]
    >;
}

export class FounderLearningApproval {
    private readonly decisions: FounderDecisionQueue;

    private readonly workflow: ConstitutionApprovalWorkflow;

    private readonly storage: ProposalStorage;

    constructor(
        decisions: FounderDecisionQueue = new FounderDecisionQueue(),
        storage: ProposalStorage = new ProposalStorage(),
    ) {
        this.decisions = decisions;
        this.workflow = new ConstitutionApprovalWorkflow();
        this.storage = storage;
    }

    submit(
        proposalFile: string,
        document: LearningProposalDocument,
    ) {
        const pending = this.workflow.submit(
            { id: document.id },
            { learning: document.proposal },
        );

        return this.decisions.add({
            type: "LEARNING_PROPOSAL",
            proposalFile,
            proposal: document,
            founderApproval: pending,
        });
    }

    approve(decisionId: string) {
        const request =
            this.decisions.get(decisionId);

        if (request.status !== "PENDING") {
            throw new Error(
                `Founder decision already resolved: ${decisionId}`,
            );
        }

        const recommendation =
            request.recommendation as LearningDecisionRecommendation;

        if (
            recommendation.type !== "LEARNING_PROPOSAL" ||
            typeof recommendation.proposalFile !== "string"
        ) {
            throw new Error(
                `Invalid learning decision recommendation: ${decisionId}`,
            );
        }

        const approval = this.workflow.approve(
            recommendation.founderApproval,
        );

        const decidedAt = new Date().toISOString();

        // Update the proposal first. If this fails, the queue
        // remains PENDING.
        const updatedProposal =
            this.storage.updateDecision(
                recommendation.proposalFile,
                "APPROVED",
                {
                    decision: "APPROVED",
                    decidedBy: "FOUNDER",
                    decidedAt,
                },
            );

        const updatedRecommendation:
            LearningDecisionRecommendation = {
                ...recommendation,
                proposal: updatedProposal,
                founderApproval: approval,
            };

        // Persist the final status and nested approval together.
        this.decisions.resolveWithRecommendation(
            decisionId,
            "APPROVED",
            updatedRecommendation,
        );

        return updatedProposal;
    }

    reject(decisionId: string) {
        const request =
            this.decisions.get(decisionId);

        if (request.status !== "PENDING") {
            throw new Error(
                `Founder decision already resolved: ${decisionId}`,
            );
        }

        const recommendation =
            request.recommendation as LearningDecisionRecommendation;

        if (
            recommendation.type !== "LEARNING_PROPOSAL" ||
            typeof recommendation.proposalFile !== "string"
        ) {
            throw new Error(
                `Invalid learning decision recommendation: ${decisionId}`,
            );
        }

        const rejection = this.workflow.reject(
            recommendation.founderApproval,
        );

        const decidedAt = new Date().toISOString();

        const updatedProposal =
            this.storage.updateDecision(
                recommendation.proposalFile,
                "REJECTED",
                {
                    decision: "REJECTED",
                    decidedBy: "FOUNDER",
                    decidedAt,
                },
            );

        const updatedRecommendation:
            LearningDecisionRecommendation = {
                ...recommendation,
                proposal: updatedProposal,
                founderApproval: rejection,
            };

        this.decisions.resolveWithRecommendation(
            decisionId,
            "REJECTED",
            updatedRecommendation,
        );

        return updatedProposal;
    }
}
