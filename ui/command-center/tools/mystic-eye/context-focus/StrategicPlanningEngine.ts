import { ScenarioPlanningAnalyzer }
from "./ScenarioPlanningAnalyzer";

import { StrategyOutcomeEvaluator }
from "./StrategyOutcomeEvaluator";

import { StrategicGovernance }
from "./StrategicGovernance";


export class StrategicPlanningEngine {


    private analyzer =
        new ScenarioPlanningAnalyzer();


    private evaluator =
        new StrategyOutcomeEvaluator();


    private governance =
        new StrategicGovernance();



    plan(
        context: unknown
    ) {


        const scenario =
            this.analyzer.analyze(
                context
            );


        const outcome =
            this.evaluator.evaluate(
                scenario
            );


        const approval =
            this.governance.review();



        return {

            scenario,

            outcome,

            approval

        };

    }


}
