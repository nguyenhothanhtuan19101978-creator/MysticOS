export interface ScenarioEvaluation {

    scenario: string;

    score: number;

}


export class ScenarioEvaluationModel {


    evaluate(
        context: unknown
    ): ScenarioEvaluation {
        void context;


        return {

            scenario:
                "adaptive-scenario",

            score:
                0.5

        };

    }


}
