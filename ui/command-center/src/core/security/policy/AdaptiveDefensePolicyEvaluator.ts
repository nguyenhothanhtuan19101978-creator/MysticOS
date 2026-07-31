import type {

    SecurityInsight

}
from "../intelligence/SecurityInsightTypes";



import type {

    DefenseRecommendation

}
from "./DefenseRecommendationTypes";





export class AdaptiveDefensePolicyEvaluator {



    evaluate(

        insight:SecurityInsight

    ):DefenseRecommendation {



        const action =


            insight.level === "CRITICAL"

                ? "ISOLATE"

                : insight.level === "HIGH"

                    ? "RESTRICT"

                    : "MONITOR";





        return {


            id:

                crypto.randomUUID(),


            insightId:

                insight.id,


            action,


            reason:

                "Adaptive policy evaluation based on security insight",


            confidence:

                insight.confidence,


            createdAt:

                Date.now()


        };


    }


}





export const adaptiveDefensePolicyEvaluator =

    new AdaptiveDefensePolicyEvaluator();
