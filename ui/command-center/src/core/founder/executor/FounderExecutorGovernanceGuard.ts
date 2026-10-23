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
