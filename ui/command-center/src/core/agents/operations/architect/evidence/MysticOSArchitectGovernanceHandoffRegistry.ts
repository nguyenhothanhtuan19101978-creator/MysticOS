import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffRegistry {

    private readonly handoffs =
        new Map<
            string,
            MysticOSArchitectGovernanceHandoff
        >();

    register(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        if (
            !handoff.sealed
        ){

            throw new Error(
                "Only sealed governance handoffs may be registered."
            );

        }

        this.handoffs.set(
            handoff.handoffId,
            handoff
        );

        return handoff;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.handoffs.values()
        ].filter(
            handoff =>
                handoff.pairId ===
                pairId
        );

    }

    getArbitrationRequired(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            handoff =>
                handoff.arbitrationRequired
        );

    }

}
