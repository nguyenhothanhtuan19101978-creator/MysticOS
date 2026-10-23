import type {
    StrategicAwarenessEvolutionRecommendationContract
}
from "./StrategicAwarenessEvolutionRecommendationContract";


import type {
    StrategicAwarenessEvolutionRecommendationContext
}
from "./StrategicAwarenessEvolutionRecommendationContext";


import type {
    StrategicAwarenessEvolutionRecommendationResult
}
from "./StrategicAwarenessEvolutionRecommendationResult";


export class StrategicAwarenessEvolutionRecommendationAdapter
implements StrategicAwarenessEvolutionRecommendationContract {


    generateRecommendation(
        context:
            StrategicAwarenessEvolutionRecommendationContext
    ):
        StrategicAwarenessEvolutionRecommendationResult {


        return {


            recommendationId:
                "evolution-recommendation-001",


            recommendations:
                context.insights.map(
                    insight =>
                        `Review:${insight}`
                ),


            confidence:
                context.insights.length > 0
                    ? 0.75
                    : 0,


            requiresAuthorization:
                true

        };

    }

}
