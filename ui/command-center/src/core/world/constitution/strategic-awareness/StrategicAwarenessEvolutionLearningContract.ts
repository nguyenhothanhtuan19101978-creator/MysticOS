import type {
    StrategicAwarenessEvolutionLearningContext
}
from "./StrategicAwarenessEvolutionLearningContext";


import type {
    StrategicAwarenessEvolutionLearningResult
}
from "./StrategicAwarenessEvolutionLearningResult";


export interface StrategicAwarenessEvolutionLearningContract {


    analyzeLearning(
        context:
            StrategicAwarenessEvolutionLearningContext
    ):
        StrategicAwarenessEvolutionLearningResult;


}
