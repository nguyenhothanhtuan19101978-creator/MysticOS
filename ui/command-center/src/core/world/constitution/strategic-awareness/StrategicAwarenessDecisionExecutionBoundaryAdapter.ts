import type {
    StrategicAwarenessDecisionExecutionBoundaryContract
}
from "./StrategicAwarenessDecisionExecutionBoundaryContract";


import type {
    StrategicAwarenessExecutionContext
}
from "./StrategicAwarenessExecutionContext";


import type {
    StrategicAwarenessExecutionResult
}
from "./StrategicAwarenessExecutionResult";


export class StrategicAwarenessDecisionExecutionBoundaryAdapter
implements StrategicAwarenessDecisionExecutionBoundaryContract {


    execute(
        context:
            StrategicAwarenessExecutionContext
    ):
        StrategicAwarenessExecutionResult {


        if (
            context.authorizationStatus ===
            "AUTHORIZED"
        ) {

            return {

                executionId:
                    "execution-001",

                status:
                    "EXECUTED",

                evidenceCreated:
                    true

            };

        }


        return {

            executionId:
                "execution-blocked",

            status:
                "REJECTED",

            evidenceCreated:
                false

        };

    }

}
