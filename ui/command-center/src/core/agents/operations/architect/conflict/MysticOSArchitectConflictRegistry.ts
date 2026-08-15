import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

import type {
    MysticOSDissentRecord
} from "./MysticOSDissentRecord";

export class MysticOSArchitectConflictRegistry {

    private readonly conflicts =
        new Map<
            string,
            MysticOSArchitectConflict
        >();

    private readonly dissents =
        new Map<
            string,
            MysticOSDissentRecord
        >();

    registerConflict(
        conflict:MysticOSArchitectConflict
    ){

        if (
            !conflict.sealed
        ){

            throw new Error(
                "Only sealed conflicts may be registered."
            );

        }

        this.conflicts.set(
            conflict.conflictId,
            conflict
        );

        return conflict;

    }

    registerDissent(
        dissent:MysticOSDissentRecord
    ){

        if (
            !dissent.sealed
        ){

            throw new Error(
                "Only sealed dissent records may be registered."
            );

        }

        this.dissents.set(
            dissent.dissentId,
            dissent
        );

        return dissent;

    }

    getConflict(
        conflictId:string
    ){

        return this.conflicts.get(
            conflictId
        );

    }

    getDissent(
        dissentId:string
    ){

        return this.dissents.get(
            dissentId
        );

    }

    getPairConflicts(
        pairId:string
    ){

        return [
            ...this.conflicts.values()
        ].filter(
            conflict =>
                conflict.pairId ===
                pairId
        );

    }

}
