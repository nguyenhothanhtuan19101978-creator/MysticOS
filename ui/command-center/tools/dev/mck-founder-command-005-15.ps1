$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"

@"
import type {
    FounderExecutorIntegrityReport
}
from "./FounderExecutorRuntimeIntegrityVerifier";

export interface FounderExecutorCompletionResult {

    commandId: string;

    completed: boolean;

    reason: string;

    timestamp: number;

}

export class FounderExecutorRuntimeCompletionGateway {

    static complete(
        report: FounderExecutorIntegrityReport
    ): FounderExecutorCompletionResult {

        if (!report.commandId) {

            return {

                commandId: "",

                completed: false,

                reason:
                    "Command identity missing",

                timestamp:
                    Date.now()

            };

        }

        if (!report.valid) {

            return {

                commandId:
                    report.commandId,

                completed: false,

                reason:
                    "Runtime integrity verification failed",

                timestamp:
                    Date.now()

            };

        }

        return {

            commandId:
                report.commandId,

            completed: true,

            reason:
                "Founder executor runtime completed",

            timestamp:
                Date.now()

        };

    }

}
"@ | Set-Content "$base/FounderExecutorRuntimeCompletionGateway.ts"

Write-Host "MCK-FOUNDER-COMMAND-005.15 materialized"