import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

export class MysticOSArchitectAdaptiveReasoningRegistry {

    private readonly reasoning =
        new Map<
            string,
            MysticOSArchitectAdaptiveReasoning
        >();

    register(
        reasoning:MysticOSArchitectAdaptiveReasoning
    ){

        if (
            !reasoning.sealed
        ){

            throw new Error(
                "Only sealed adaptive reasoning may be registered."
            );

        }

        this.reasoning.set(
            reasoning.reasoningId,
            reasoning
        );

        return reasoning;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.reasoning.values()
        ].filter(
            reasoning =>
                reasoning.pairId ===
                pairId
        );

    }

}
