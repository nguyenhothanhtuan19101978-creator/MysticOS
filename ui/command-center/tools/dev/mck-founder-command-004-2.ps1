$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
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
"@ | Set-Content "$base/FounderExecutorAuditBridge.ts"


Write-Host "MCK-FOUNDER-COMMAND-004.2 materialized"