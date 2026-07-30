/**
 * Mystic Eye Awareness Signal Generator
 *
 * MXA-EYE-019.A.2
 *
 * Responsibility:
 * Generate awareness signals from observations.
 *
 * No decision authority.
 */

import {
    AwarenessSignal
}
from "./AwarenessSignal";


export class AwarenessSignalGenerator {


    generate(
        evidencePattern:any,
        temporalPattern:any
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
