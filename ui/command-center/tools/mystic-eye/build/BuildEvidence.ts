/**
 * Mystic Eye Build Evidence
 *
 * MXA-EYE-016.A.1
 *
 * Responsibility:
 * Define build observation evidence.
 *
 * No build control authority.
 */

export interface BuildEvidence {


    source:
        "MYSTIC_EYE_BUILD";


    type:
        "BUILD_EVIDENCE";


    timestamp:
        string;


    status:
        "PASS" | "FAIL" | "UNKNOWN";


    environment:
        {


            platform:
                string;


            node:
                string;


        };


    authority:
        "PERCEPTION_ONLY";


}
