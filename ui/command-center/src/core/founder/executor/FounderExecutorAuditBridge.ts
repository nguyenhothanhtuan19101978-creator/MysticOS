import type {
    FounderExecutorEvidence
}
from "./FounderExecutorEvidence";


export interface FounderExecutorAuditRecord {

    commandId: string;

    executorId: string;

    status: string;

    message: string;

    timestamp: number;

}


export class FounderExecutorAuditBridge {


    static record(
        evidence: FounderExecutorEvidence
    ): FounderExecutorAuditRecord {


        return {

            commandId:
                evidence.commandId,

            executorId:
                evidence.executorId,

            status:
                evidence.accepted
                    ? "ACCEPTED"
                    : "REJECTED",

            message:
                evidence.message,

            timestamp:
                evidence.timestamp

        };

    }

}
