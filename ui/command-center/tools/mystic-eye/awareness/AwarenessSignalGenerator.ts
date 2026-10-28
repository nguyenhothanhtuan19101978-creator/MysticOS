import {
    AwarenessSignal
}
from "./AwarenessSignal";


interface PatternInput {

    pattern: unknown;

}


export class AwarenessSignalGenerator {


    generate(
        evidencePattern: PatternInput,
        temporalPattern: PatternInput
    ):
        AwarenessSignal {


        return {


            source:
                "MYSTIC_EYE",


            type:
                "AWARENESS_SIGNAL",


            signal:
                {

                    evidence:
                        evidencePattern.pattern,


                    temporal:
                        temporalPattern.pattern


                },


            authority:
                "PERCEPTION_ONLY"


        };


    }


}