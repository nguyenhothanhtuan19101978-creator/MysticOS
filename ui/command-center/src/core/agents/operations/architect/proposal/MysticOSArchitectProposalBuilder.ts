import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

export class MysticOSArchitectProposalBuilder {

    createProposal(
        pairId:string,
        architectId:string,
        title:string,
        objective:string,
        hypothesis:string,
        assumptions:string[],
        actions:string[],
        expectedOutcomes:string[],
        risks:string[],
        evidenceIds:string[],
        confidence:number
    ):MysticOSArchitectProposal {

        return {

            proposalId:
                architectId +
                "-proposal-" +
                Date.now(),

            pairId,

            architectId,

            type:
                "PROPOSAL",

            title,

            objective,

            hypothesis,

            assumptions:[
                ...assumptions
            ],

            actions:[
                ...actions
            ],

            expectedOutcomes:[
                ...expectedOutcomes
            ],

            risks:[
                ...risks
            ],

            evidenceIds:[
                ...evidenceIds
            ],

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            createdAt:
                Date.now(),

            sealed:
                true

        };

    }

    createCounterProposal(
        original:
            MysticOSArchitectProposal,

        architectId:string,
        title:string,
        objective:string,
        hypothesis:string,
        assumptions:string[],
        actions:string[],
        expectedOutcomes:string[],
        risks:string[],
        evidenceIds:string[],
        confidence:number
    ):MysticOSArchitectProposal {

        if (
            original.type !==
            "PROPOSAL"
        ){

            throw new Error(
                "Counter-proposal must reference an original proposal."
            );

        }

        if (
            original.architectId ===
            architectId
        ){

            throw new Error(
                "A counter-proposal must come from an independent architect."
            );

        }

        return {

            proposalId:
                architectId +
                "-counter-" +
                Date.now(),

            pairId:
                original.pairId,

            architectId,

            type:
                "COUNTER_PROPOSAL",

            title,

            objective,

            hypothesis,

            assumptions:[
                ...assumptions
            ],

            actions:[
                ...actions
            ],

            expectedOutcomes:[
                ...expectedOutcomes
            ],

            risks:[
                ...risks
            ],

            evidenceIds:[
                ...evidenceIds
            ],

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            basedOnProposalId:
                original.proposalId,

            createdAt:
                Date.now(),

            sealed:
                true

        };

    }

}
