import type {
    StrategicAwarenessEvolutionReviewContext
}
from "./StrategicAwarenessEvolutionReviewContext";


import type {
    StrategicAwarenessEvolutionReviewResult
}
from "./StrategicAwarenessEvolutionReviewResult";


export interface StrategicAwarenessEvolutionReviewGateContract {


    review(
        context:
            StrategicAwarenessEvolutionReviewContext
    ):
        StrategicAwarenessEvolutionReviewResult;


}
