import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export interface MysticOSArchitectImprovementExecution {

    executionId:string;

    proposalId:string;

    architectId:string;

    appliedBehavior:string;

    status:
        | "APPLIED"
        | "BLOCKED";

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectImprovementExecutor {

    execute(
        proposal:MysticOSArchitectImprovementProposal
    ):MysticOSArchitectImprovementExecution {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed proposals may execute."
            );

        }

        if (
            proposal.governanceStatus !==
            "ALLOW"
        ){

            return {

                executionId:
                    proposal.proposalId +
                    "-execution-" +
                    Date.now(),

                proposalId:
                    proposal.proposalId,

                architectId:
                    proposal.architectId,

                appliedBehavior:
                    "",

                status:
                    "BLOCKED",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            executionId:
                proposal.proposalId +
                "-execution-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            architectId:
                proposal.architectId,

            appliedBehavior:
                proposal.proposedBehavior,

            status:
                "APPLIED",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
