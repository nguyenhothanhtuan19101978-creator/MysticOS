import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectConsensusRegistry {

    private readonly consensus =
        new Map<
            string,
            MysticOSArchitectConsensus
        >();

    register(
        consensus:MysticOSArchitectConsensus
    ){

        if (
            !consensus.sealed
        ){

            throw new Error(
                "Only sealed consensus may be registered."
            );

        }

        this.consensus.set(
            consensus.consensusId,
            consensus
        );

        return consensus;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.consensus.values()
        ].filter(
            item =>
                item.pairId ===
                pairId
        );

    }

}
