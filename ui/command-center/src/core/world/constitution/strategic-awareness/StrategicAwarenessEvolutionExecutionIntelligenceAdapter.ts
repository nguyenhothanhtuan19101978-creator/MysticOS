import type {
    StrategicAwarenessEvolutionExecutionContract
}
from "./StrategicAwarenessEvolutionExecutionContract";


import type {
    StrategicAwarenessEvolutionExecutionContext
}
from "./StrategicAwarenessEvolutionExecutionContext";


import type {
    StrategicAwarenessEvolutionExecutionResult
}
from "./StrategicAwarenessEvolutionExecutionResult";


export class StrategicAwarenessEvolutionExecutionIntelligenceAdapter
implements StrategicAwarenessEvolutionExecutionContract {


    evaluateExecution(
        context:
            StrategicAwarenessEvolutionExecutionContext
    ):
        StrategicAwarenessEvolutionExecutionResult {


        const executable =

            context.activationStatus === "ACTIVATED"
            &&
            context.executionEvidence.length > 0;



        return {

            executionId:
                "evolution-execution-001",

            status:
                executable
                    ? "PROPOSED"
                    : "REJECTED",

            mutationAllowed:
                false

        };

    }

}
