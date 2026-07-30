import { LongTermImpactAnalyzer }
from "./LongTermImpactAnalyzer";

import { WisdomPatternRecognizer }
from "./WisdomPatternRecognizer";

import { StrategicGuidanceModel }
from "./StrategicGuidanceModel";


export class StrategicWisdomEngine {


    private impact =
        new LongTermImpactAnalyzer();


    private wisdom =
        new WisdomPatternRecognizer();


    private guidance =
        new StrategicGuidanceModel();



    evaluate(
        context: unknown
    ) {


        const impact =
            this.impact.analyze(
                context
            );


        const pattern =
            this.wisdom.recognize(
                impact
            );


        return this.guidance.generate(
            pattern
        );

    }


}
