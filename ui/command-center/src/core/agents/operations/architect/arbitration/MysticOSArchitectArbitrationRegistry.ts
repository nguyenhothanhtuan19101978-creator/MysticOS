import type {
    MysticOSArchitectArbitrationResult
} from "./MysticOSArchitectArbitrationResult";

export class MysticOSArchitectArbitrationRegistry {

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectArbitrationResult
        >();

    register(
        result:MysticOSArchitectArbitrationResult
    ){

        if (
            !result.sealed
        ){

            throw new Error(
                "Only sealed arbitration results may be registered."
            );

        }

        this.decisions.set(
            result.arbitrationId,
            result
        );

        return result;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.decisions.values()
        ].filter(
            result =>
                result.pairId ===
                pairId
        );

    }

    getEscalations(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            result =>
                result.decision ===
                "ESCALATE"
        );

    }

}
