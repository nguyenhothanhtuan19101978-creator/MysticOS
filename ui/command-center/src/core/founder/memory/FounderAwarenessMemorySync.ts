import type { AwarenessMemoryRecord }
from "./FounderAwarenessMemoryBridge";

import {
    FounderAwarenessMemoryGuard
}
from "./FounderAwarenessMemoryGuard";


export interface MemorySyncResult {

    synced: boolean;

    reason: string;
}



export class FounderAwarenessMemorySync {


    sync(
        record: AwarenessMemoryRecord
    ): MemorySyncResult {


        const validation =
            FounderAwarenessMemoryGuard.validate(
                record
            );


        if (!validation.allowed) {

            return {

                synced: false,

                reason:
                    validation.reason
            };
        }


        return {

            synced: true,

            reason:
                "Awareness memory synchronized"
        };
    }
}
