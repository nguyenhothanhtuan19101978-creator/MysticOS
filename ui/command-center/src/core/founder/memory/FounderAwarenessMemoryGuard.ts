import type { AwarenessMemoryRecord }
from "./FounderAwarenessMemoryBridge";


export interface MemoryValidationResult {

    allowed: boolean;

    reason: string;
}



export class FounderAwarenessMemoryGuard {



    static validate(
        record: AwarenessMemoryRecord
    ): MemoryValidationResult {


        if (!record.id) {

            return {

                allowed: false,

                reason:
                    "Memory record id missing"
            };
        }


        if (!record.source) {

            return {

                allowed: false,

                reason:
                    "Memory source missing"
            };
        }


        if (!record.timestamp) {

            return {

                allowed: false,

                reason:
                    "Memory timestamp missing"
            };
        }


        return {

            allowed: true,

            reason:
                "Memory governance approved"
        };
    }
}
