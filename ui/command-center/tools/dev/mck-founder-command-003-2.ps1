$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"

New-Item -ItemType Directory -Force -Path $base | Out-Null


@"
export interface FounderExecutorExecutionContext {

    commandId: string;

    executorId: string;

    intent: string;

    authorityLevel: string;

    timestamp: number;

}
"@ | Set-Content "$base/FounderExecutorExecutionContext.ts"



@"
import type {
    FounderExecutorExecutionContext
}
from "./FounderExecutorExecutionContext";


export interface FounderExecutorGovernanceResult {

    accepted: boolean;

    reason: string;

}


export class FounderExecutorGovernanceGuard {


    static validate(
        context: FounderExecutorExecutionContext
    ): FounderExecutorGovernanceResult {


        if (!context.commandId) {

            return {

                accepted: false,

                reason:
                    "Command id missing"

            };

        }


        if (!context.executorId) {

            return {

                accepted: false,

                reason:
                    "Executor id missing"

            };

        }


        return {

            accepted: true,

            reason:
                "Executor governance accepted"

        };

    }

}
"@ | Set-Content "$base/FounderExecutorGovernanceGuard.ts"



@"
export interface FounderExecutorEvidence {

    commandId: string;

    executorId: string;

    accepted: boolean;

    message: string;

    timestamp: number;

}
"@ | Set-Content "$base/FounderExecutorEvidence.ts"



Write-Host "MCK-FOUNDER-COMMAND-003.2 materialized"