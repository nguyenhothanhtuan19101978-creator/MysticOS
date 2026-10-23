import type {
    StrategicAwarenessEvolutionMemoryContext
}
from "./StrategicAwarenessEvolutionMemoryContext";


import type {
    StrategicAwarenessEvolutionMemoryRecord
}
from "./StrategicAwarenessEvolutionMemoryRecord";


export interface StrategicAwarenessEvolutionMemoryContract {


    recordMemory(
        context:
            StrategicAwarenessEvolutionMemoryContext
    ):
        StrategicAwarenessEvolutionMemoryRecord;


}
