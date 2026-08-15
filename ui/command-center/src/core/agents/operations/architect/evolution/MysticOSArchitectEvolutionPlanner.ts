import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

export interface MysticOSArchitectEvolutionPlan {

    planId:string;

    proposalId:string;

    architectId:string;

    pairId:string;

    scope:string;

    targetCapability:string;

    decision:
        "ALLOW"
        | "REVIEW"
        | "DENY";

    rolloutStage:
        "NONE"
        | "CANARY"
        | "CONTROLLED"
        | "ACTIVE";

    rollbackRequired:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectEvolutionPlanner {

    create(
        proposal:MysticOSArchitectEvolutionProposal,
        decision:MysticOSArchitectEvolutionDecision
    ):MysticOSArchitectEvolutionPlan {

        if (
            !proposal.sealed ||
            !decision.sealed
        ){

            throw new Error(
                "Evolution plan requires sealed proposal and decision."
            );

        }

        const rolloutStage =
            decision.decision ===
                "ALLOW"
                ? "CANARY"
                : "NONE";

        return {

            planId:
                proposal.proposalId +
                "-plan-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            architectId:
                proposal.architectId,

            pairId:
                proposal.pairId,

            scope:
                proposal.scope,

            targetCapability:
                proposal.targetCapability,

            decision:
                decision.decision,

            rolloutStage,

            rollbackRequired:
                decision.decision !==
                "ALLOW",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
