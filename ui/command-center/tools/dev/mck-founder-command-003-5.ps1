$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
import {
    FounderExecutorResolver
}
from "./FounderExecutorResolver";


import {
    FounderExecutorGovernanceGuard
}
from "./FounderExecutorGovernanceGuard";


import type {
    FounderExecutorExecutionContext
}
from "./FounderExecutorExecutionContext";


import type {
    FounderExecutorRequest
}
from "./FounderExecutorRequest";


import type {
    FounderExecutorResult
}
from "./FounderExecutorResult";



export class FounderExecutorInvocationBridge {


    static invoke(
        context: FounderExecutorExecutionContext,
        request: FounderExecutorRequest
    ): FounderExecutorResult {


        const governance =
            FounderExecutorGovernanceGuard.validate(
                context
            );


        if (!governance.accepted) {

            return {

                executed: false,

                executorId:
                    context.executorId,

                commandId:
                    request.commandId,

                message:
                    governance.reason

            };

        }


        const executor =
            FounderExecutorResolver.resolve(
                context.executorId
            );


        if (!executor) {

            return {

                executed: false,

                executorId:
                    context.executorId,

                commandId:
                    request.commandId,

                message:
                    "Executor not found"

            };

        }


        return executor.execute(
            request
        );

    }

}
"@ | Set-Content "$base/FounderExecutorInvocationBridge.ts"


Write-Host "MCK-FOUNDER-COMMAND-003.5 materialized"