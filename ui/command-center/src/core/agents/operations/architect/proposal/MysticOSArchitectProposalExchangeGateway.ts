import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

import {
    MysticOSArchitectProposalValidator
} from "./MysticOSArchitectProposalValidator";

export class MysticOSArchitectProposalExchangeGateway {

    private readonly validator:
        MysticOSArchitectProposalValidator;

    constructor(){

        this.validator =
            new MysticOSArchitectProposalValidator();

    }

    exchange(
        proposal:MysticOSArchitectProposal,
        counterProposal:MysticOSArchitectProposal
    ){

        if (
            proposal.type !==
            "PROPOSAL"
        ){

            throw new Error(
                "Exchange requires a primary proposal."
            );

        }

        if (
            counterProposal.type !==
            "COUNTER_PROPOSAL"
        ){

            throw new Error(
                "Exchange requires a counter-proposal."
            );

        }

        const validation =
            this.validator.validate(
                counterProposal,
                proposal
            );

        if (
            !validation.valid
        ){

            throw new Error(
                validation.reason
            );

        }

        return {

            pairId:
                proposal.pairId,

            proposal,

            counterProposal,

            independent:
                validation.independent,

            evidenceReady:
                validation.evidencePresent,

            readyForDeliberation:
                true,

            exchangedAt:
                Date.now()

        };

    }

}
