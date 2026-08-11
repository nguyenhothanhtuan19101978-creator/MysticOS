import type {
    StrategicAwarenessEvolutionRecommendationContext
}
from "./StrategicAwarenessEvolutionRecommendationContext";


import type {
    StrategicAwarenessEvolutionRecommendationResult
}
from "./StrategicAwarenessEvolutionRecommendationResult";


export interface StrategicAwarenessEvolutionRecommendationContract {


    generateRecommendation(
        context:
            StrategicAwarenessEvolutionRecommendationContext
    ):
        StrategicAwarenessEvolutionRecommendationResult;


}
