import { ScenarioEvaluationModel }
from "./ScenarioEvaluationModel";

import { RecommendationGenerator }
from "./RecommendationGenerator";

import { DecisionConfidenceManager }
from "./DecisionConfidenceManager";


export class AdaptiveDecisionSupportEngine {


    private scenario =
        new ScenarioEvaluationModel();


    private recommendation =
        new RecommendationGenerator();


    private confidence =
        new DecisionConfidenceManager();



    support(
        context: unknown
    ) {


        const evaluation =
            this.scenario.evaluate(
                context
            );


        const recommendation =
            this.recommendation.generate(
                evaluation
            );


        return this.confidence.assess(
            recommendation
        );

    }


}
