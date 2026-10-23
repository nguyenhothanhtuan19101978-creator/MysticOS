import type {
    StrategicAwarenessEvolutionMemoryContract
}
from "./StrategicAwarenessEvolutionMemoryContract";


import type {
    StrategicAwarenessEvolutionMemoryContext
}
from "./StrategicAwarenessEvolutionMemoryContext";


import type {
    StrategicAwarenessEvolutionMemoryRecord
}
from "./StrategicAwarenessEvolutionMemoryRecord";


export class StrategicAwarenessEvolutionMemoryAdapter
implements StrategicAwarenessEvolutionMemoryContract {


    recordMemory(
        context:
            StrategicAwarenessEvolutionMemoryContext
    ):
        StrategicAwarenessEvolutionMemoryRecord {


        return {


            memoryId:
                "evolution-memory-001",


            auditId:
                context.auditId,


            decisionId:
                context.decisionId,


            learningSignals:
                [
                    ...context.historicalSignals,
                    ...context.governanceEvidence
                ],


            recordedAt:
                new Date().toISOString()

        };

    }

}
