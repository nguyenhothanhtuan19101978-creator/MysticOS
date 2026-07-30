/**
 * Mystic Eye Evidence Pattern Recognizer
 *
 * MXA-EYE-017.A.2
 *
 * Responsibility:
 * Detect observed patterns from evidence history.
 *
 * No reasoning authority.
 */

import {
    EvidencePattern
}
from "./EvidencePattern";


export class EvidencePatternRecognizer {


    recognize(
        evidenceHistory:any[]
    ):
        EvidencePattern {


        const statuses =
            evidenceHistory.map(
                evidence =>
                    evidence.status
            );



        let trend:
            string =
                "UNKNOWN";



        if(
            statuses.length >= 2
        ){


            const last =
                statuses[
                    statuses.length - 1
                ];


            const previous =
                statuses[
                    statuses.length - 2
                ];



            if(
                last === previous
            ){

                trend =
                    last === "PASS"
                        ? "STABLE"
                        : "REPEATED";


            }
            else {


                trend =
                    "CHANGING";


            }


        }



        return {


            source:
                "MYSTIC_EYE",


            type:
                "EVIDENCE_PATTERN",


            pattern:
                {

                    observedCount:
                        evidenceHistory.length,


                    statusTrend:
                        trend


                },


            authority:
                "PERCEPTION_ONLY"



        };


    }


}
