import type { FounderAuditRecord }
from "../authority/FounderAuditRecord";


export class FounderCommandAuditBridge {


    static createRecord(
        commandId: string,
        founderId: string,
        action: string,
        approved: boolean
    ): FounderAuditRecord {


        return {

            commandId,

            founderId,

            action,

            result:
                approved
                    ? "APPROVED"
                    : "REJECTED",

            timestamp: Date.now()
        };
    }
}
