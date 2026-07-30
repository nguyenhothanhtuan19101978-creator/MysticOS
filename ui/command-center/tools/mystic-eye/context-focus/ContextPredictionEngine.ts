import { FuturePatternAnalyzer }
from "./FuturePatternAnalyzer";

import { PredictiveSignalModel }
from "./PredictiveSignalModel";

import { PredictionConfidenceManager }
from "./PredictionConfidenceManager";


export class ContextPredictionEngine {


    private analyzer =
        new FuturePatternAnalyzer();


    private signal =
        new PredictiveSignalModel();


    private confidence =
        new PredictionConfidenceManager();



    predict(history: unknown) {


        const pattern =
            this.analyzer.analyze(history);


        const predictive =
            this.signal.create(
                pattern.pattern
            );


        return this.confidence.evaluate(
            predictive
        );

    }


}
