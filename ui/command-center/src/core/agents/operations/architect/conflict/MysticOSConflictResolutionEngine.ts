import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

import type {
    MysticOSDissentRecord
} from "./MysticOSDissentRecord";

export class MysticOSConflictResolutionEngine {

    acknowledge(
        conflict:MysticOSArchitectConflict
    ):MysticOSArchitectConflict {

        if (
            conflict.status ===
            "RESOLVED"
        ){

            throw new Error(
                "A resolved conflict cannot be acknowledged again."
            );

        }

        return {

            ...conflict,

            status:
                "ACKNOWLEDGED"

        };

    }

    resolve(
        conflict:MysticOSArchitectConflict,
        resolution:string
    ):MysticOSArchitectConflict {

        if (
            !resolution.trim()
        ){

            throw new Error(
                "Conflict resolution cannot be empty."
            );

        }

        return {

            ...conflict,

            status:
                "RESOLVED",

            resolution

        };

    }

    escalate(
        conflict:MysticOSArchitectConflict
    ):MysticOSArchitectConflict {

        return {

            ...conflict,

            status:
                "ESCALATED"

        };

    }

    preserveDissent(
        conflict:MysticOSArchitectConflict,
        dissent:MysticOSDissentRecord
    ){

        if (
            dissent.conflictId !==
            conflict.conflictId
        ){

            throw new Error(
                "Dissent must belong to the conflict."
            );

        }

        return {

            conflictId:
                conflict.conflictId,

            dissentId:
                dissent.dissentId,

            preserved:
                true,

            consensusForced:
                false,

            createdAt:
                Date.now()

        };

    }

}
