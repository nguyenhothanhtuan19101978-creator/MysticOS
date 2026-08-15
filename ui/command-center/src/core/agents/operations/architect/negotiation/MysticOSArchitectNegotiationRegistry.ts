import type {
    MysticOSArchitectNegotiationProposal
} from "./MysticOSArchitectNegotiationProposal";

import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectNegotiationRegistry {

    private readonly negotiations =
        new Map<
            string,
            MysticOSArchitectNegotiationProposal
        >();

    private readonly consensus =
        new Map<
            string,
            MysticOSArchitectConsensus
        >();

    registerNegotiation(
        negotiation:MysticOSArchitectNegotiationProposal
    ){

        if (
            !negotiation.sealed
        ){

            throw new Error(
                "Only sealed negotiations may be registered."
            );

        }

        this.negotiations.set(
            negotiation.negotiationId,
            negotiation
        );

        return negotiation;

    }

    registerConsensus(
        result:MysticOSArchitectConsensus
    ){

        if (
            !result.sealed
        ){

            throw new Error(
                "Only sealed consensus may be registered."
            );

        }

        this.consensus.set(
            result.consensusId,
            result
        );

        return result;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.consensus.values()
        ].filter(
            result =>
                result.pairId ===
                pairId
        );

    }

    getDeadlocks(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            result =>
                result.status ===
                "DEADLOCK"
        );

    }

}
