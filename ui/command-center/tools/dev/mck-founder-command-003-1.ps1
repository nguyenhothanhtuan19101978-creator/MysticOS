$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"

New-Item -ItemType Directory -Force -Path $base | Out-Null

@"
export interface FounderExecutorRequest {

    commandId: string;

    intent: string;

    timestamp: number;

}
"@ | Set-Content "$base/FounderExecutorRequest.ts"


@"
export interface FounderExecutorResult {

    executed: boolean;

    executorId: string;

    commandId: string;

    message: string;

}
"@ | Set-Content "$base/FounderExecutorResult.ts"


@"
import type { FounderExecutorRequest } from "./FounderExecutorRequest";
import type { FounderExecutorResult } from "./FounderExecutorResult";

export interface FounderExecutorContract {

    id: string;

    execute(
        request: FounderExecutorRequest
    ): FounderExecutorResult;

}
"@ | Set-Content "$base/FounderExecutorContract.ts"


@"
import type { FounderExecutorContract } from "./FounderExecutorContract";

export class FounderExecutorRegistry {

    private static executors:
        Map<string, FounderExecutorContract> =
        new Map();


    static register(
        executor: FounderExecutorContract
    ): void {

        this.executors.set(
            executor.id,
            executor
        );

    }


    static get(
        id: string
    ): FounderExecutorContract | undefined {

        return this.executors.get(id);

    }

}
"@ | Set-Content "$base/FounderExecutorRegistry.ts"


@"
import { FounderExecutorRegistry }
from "./FounderExecutorRegistry";

import type { FounderExecutorContract }
from "./FounderExecutorContract";


export class FounderExecutorResolver {

    static resolve(
        id: string
    ): FounderExecutorContract | undefined {

        return FounderExecutorRegistry.get(id);

    }

}
"@ | Set-Content "$base/FounderExecutorResolver.ts"


Write-Host "MCK-FOUNDER-COMMAND-003.1 materialized"