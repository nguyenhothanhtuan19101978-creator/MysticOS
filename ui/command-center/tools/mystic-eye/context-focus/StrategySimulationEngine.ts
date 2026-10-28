import { ScenarioModelGenerator }
from "./ScenarioModelGenerator";

import { RiskOpportunityAnalyzer }
from "./RiskOpportunityAnalyzer";

import { StrategicOptionEvaluator }
from "./StrategicOptionEvaluator";


export class StrategySimulationEngine {


    private scenario =
        new ScenarioModelGenerator();


    private analyzer =
        new RiskOpportunityAnalyzer();


    private evaluator =
        new StrategicOptionEvaluator();



    simulate(
        context: unknown
    ) {


        const model =
            this.scenario.generate(
                context
            );


        const analysis =
            this.analyzer.analyze(
                model
            );


        return this.evaluator.evaluate(
            analysis
        );

    }


}
