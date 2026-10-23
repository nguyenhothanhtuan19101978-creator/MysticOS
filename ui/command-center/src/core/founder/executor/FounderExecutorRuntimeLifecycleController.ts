export type FounderExecutorLifecycleState =

    | "REQUESTED"

    | "VALIDATING"

    | "EXECUTING"

    | "EVIDENCE_CAPTURED"

    | "COMPLETED"

    | "REJECTED";



export interface FounderExecutorLifecycleResult {

    commandId: string;

    state: FounderExecutorLifecycleState;

    success: boolean;

}



export class FounderExecutorRuntimeLifecycleController {



    static advance(
        commandId: string,
        state: FounderExecutorLifecycleState
    ): FounderExecutorLifecycleResult {



        if (!commandId) {

            return {

                commandId: "",

                state:
                    "REJECTED",

                success:
                    false

            };

        }



        return {

            commandId,

            state,

            success:
                state !== "REJECTED"

        };

    }

}
