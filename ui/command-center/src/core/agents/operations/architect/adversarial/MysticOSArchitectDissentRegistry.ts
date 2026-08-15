import type {
    MysticOSArchitectDissent
} from "./MysticOSArchitectDissent";

export class MysticOSArchitectDissentRegistry {

    private readonly dissents =
        new Map<
            string,
            MysticOSArchitectDissent
        >();

    register(
        dissent:MysticOSArchitectDissent
    ){

        if (
            !dissent.sealed
        ){

            throw new Error(
                "Only sealed dissent may be registered."
            );

        }

        this.dissents.set(
            dissent.dissentId,
            dissent
        );

        return dissent;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.dissents.values()
        ].filter(
            dissent =>
                dissent.pairId ===
                pairId
        );

    }

    getUnresolved(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            dissent =>
                dissent.unresolved
        );

    }

    getArbitrationRequired(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            dissent =>
                dissent.requiresArbitration
        );

    }

}
