import { PatternRecognitionModel }
from "./PatternRecognitionModel";

import { FutureStateSimulator }
from "./FutureStateSimulator";

import { PredictionConfidenceManager }
from "./PredictionConfidenceManager";


export class PredictiveScenarioEngine {


    private pattern =
        new PatternRecognitionModel();


    private simulator =
        new FutureStateSimulator();


    private confidence =
        new PredictionConfidenceManager();



    predict(
        context: unknown
    ) {


        const pattern =
            this.pattern.analyze(
                context
            );


        const future =
            this.simulator.simulate(
                pattern
            );


        return this.confidence.evaluate(
            future
        );

    }


}
