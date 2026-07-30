/**
 * Mystic Eye Build Evidence Collector
 *
 * MXA-EYE-016.A.2
 *
 * Responsibility:
 * Collect build observation evidence.
 *
 * No build control authority.
 */

import {
    BuildEvidence
}
from "./BuildEvidence";


export class BuildEvidenceCollector {


    collect(
        status:
            "PASS" | "FAIL" | "UNKNOWN"
    ):
        BuildEvidence {


        return {


            source:
                "MYSTIC_EYE_BUILD",


            type:
                "BUILD_EVIDENCE",


            timestamp:
                new Date().toISOString(),


            status,


            environment:
                {

                    platform:
                        process.platform,


                    node:
                        process.version


                },


            authority:
                "PERCEPTION_ONLY"


        };


    }


}
