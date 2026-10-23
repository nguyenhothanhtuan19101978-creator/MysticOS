import type { FounderAuditRecord }
from "../authority/FounderAuditRecord";

import type { RuntimeDispatchResult }
from "./FounderRuntimeCommandDispatcher";


export class FounderRuntimeCommandAuditLink {


    static createAudit(
        dispatch: RuntimeDispatchResult,
        founderId: string
    ): FounderAuditRecord {


        return {

            commandId:
                dispatch.commandId,

            founderId,

            action:
                "RUNTIME_DISPATCH",

            result:
                dispatch.dispatched
                    ? "APPROVED"
                    : "REJECTED",

            timestamp:
                Date.now()
        };
    }
}
