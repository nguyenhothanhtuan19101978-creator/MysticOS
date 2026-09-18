/**
 * MysticOS Founder Learning Approval
 *
 * Family A � Founder-gated Council learning.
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

export class FounderLearningApproval {
    private readonly decisions =
        new FounderDecisionQueue();

    private readonly workflow =
        new ConstitutionApprovalWorkflow();

    private readonly storage =
        new ProposalStorage();

    submit(
        proposalFile: string,
        document: LearningProposalDocument,
    ) {
        const pending =
            this.workflow.submit(
                {
                    id: document.id,
                },
                {
                    learning:
                        document.proposal,
                },
            );

        return this.decisions.add({
            type:
                "LEARNING_PROPOSAL",

            proposalFile,

            proposal:
                document,

            founderApproval:
                pending,
        });
    }

    approve(
        decisionId: string,
    ) {
        const request =
            this.decisions.approve(
                decisionId,
            );

        const proposalFile =
            request.recommendation
                ?.proposalFile;

        if (
            typeof proposalFile !==
            "string"
        ) {
            throw new Error(
                `Learning decision has no proposal file: ${decisionId}`,
            );
        }

        const approval =
            this.workflow.approve(
                request.recommendation
                    .founderApproval,
            );

                return this.storage.updateDecision(
            proposalFile,
            "APPROVED",
            {
                decision:
                    "APPROVED",

                decidedBy:
                    "FOUNDER",

                decidedAt:
                    approval.timestamp,
            },
        );
    }

    reject(
        decisionId: string,
    ) {
        const request =
            this.decisions.reject(
                decisionId,
            );

        const proposalFile =
            request.recommendation
                ?.proposalFile;

        if (
            typeof proposalFile !==
            "string"
        ) {
            throw new Error(
                `Learning decision has no proposal file: ${decisionId}`,
            );
        }

        const rejection =
            this.workflow.reject(
                request.recommendation
                    .founderApproval,
            );

        return this.storage.updateDecision(
            proposalFile,
            "REJECTED",
            {
                decision:
                    "REJECTED",

                decidedBy:
                    "FOUNDER",

                decidedAt:
                    rejection.timestamp,
            },
        );
    }
}

