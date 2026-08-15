import type {
    MysticOSArchitectProposal
} from "../proposal/MysticOSArchitectProposal";

import type {
    MysticOSDeliberationSession
} from "./MysticOSArchitectDeliberation";

export class MysticOSArchitectDeliberationFactory {

    create(
        proposal:MysticOSArchitectProposal,
        counterProposal:MysticOSArchitectProposal
    ):MysticOSDeliberationSession {

        if (
            proposal.pairId !==
            counterProposal.pairId
        ){

            throw new Error(
                "Proposal and counter-proposal must belong to the same architect pair."
            );

        }

        return {

            sessionId:
                proposal.pairId +
                "-deliberation-" +
                Date.now(),

            pairId:
                proposal.pairId,

            proposalId:
                proposal.proposalId,

            counterProposalId:
                counterProposal.proposalId,

            currentPhase:
                "CHALLENGE",

            round:
                1,

            statements:[],

            sealed:false,

            createdAt:
                Date.now()

        };

    }

}
