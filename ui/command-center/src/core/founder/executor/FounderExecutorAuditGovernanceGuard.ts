import type {
    FounderExecutorAuditRecord
}
from "./FounderExecutorAuditBridge";


export interface FounderExecutorGovernanceAuditResult {

    accepted: boolean;

    commandId: string;

    reason: string;

}



export class FounderExecutorAuditGovernanceGuard {


    static validate(
        record: FounderExecutorAuditRecord
    ): FounderExecutorGovernanceAuditResult {


        if (!record.commandId) {

            return {

                accepted: false,

                commandId: "",

                reason:
                    "Missing command id"

            };

        }


        if (!record.executorId) {

            return {

                accepted: false,

                commandId:
                    record.commandId,

                reason:
                    "Missing executor id"

            };

        }


        return {

            accepted: true,

            commandId:
                record.commandId,

            reason:
                "Audit governance accepted"

        };

    }

}
