import type {
    MysticOSArchitectDecision
} from "../synthesis/MysticOSArchitectDecision";

import type {
    MysticOSArchitectExecutionProposal
} from "./MysticOSArchitectExecutionProposal";

export class MysticOSArchitectExecutionProposalBuilder {

    build(
        decision:MysticOSArchitectDecision,
        objective:string
    ):MysticOSArchitectExecutionProposal {

        if (
            !decision.sealed
        ){

            throw new Error(
                "Unsealed decision cannot become an execution proposal."
            );

        }

        if (
            decision.action !==
            "PROCEED" &&
            decision.action !==
            "PROCEED_WITH_CONDITIONS"
        ){

            throw new Error(
                "Only executable decision classes may become proposals."
            );

        }

        if (
            decision.executionAuthorized
        ){

            throw new Error(
                "Architects cannot possess execution authority."
            );

        }

        return {

            proposalId:
                decision.decisionId +
                "-execution-" +
                Date.now(),

            decisionId:
                decision.decisionId,

            pairId:
                decision.pairId,

            action:
                decision.action,

            objective,

            conditions:
                [
                    ...decision.conditions
                ],

            evidenceIds:
                [
                    ...decision.evidenceIds
                ],

            architectReviewIds:
                [
                    ...decision.architectReviewIds
                ],

            dissentIds:
                [
                    ...decision.dissentIds
                ],

            founderIntentVerified:
                decision.founderIntentVerified,

            confidence:
                decision.confidence,

            status:
                "READY_FOR_GOVERNANCE",

            executionAuthority:
                "GOVERNANCE_ONLY",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
