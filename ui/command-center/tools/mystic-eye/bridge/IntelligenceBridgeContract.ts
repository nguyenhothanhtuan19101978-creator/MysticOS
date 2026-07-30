/**
 * Mystic Eye Intelligence Bridge Contract
 *
 * MXA-EYE-003.A.1
 *
 * Responsibility:
 * Define perception -> intelligence payload.
 *
 * No reasoning.
 * No decision.
 */


export interface IntelligenceBridgeSignal {


    source:
        "MYSTIC_EYE";


    target:
        "MYSTIC_BRAIN";



    type:

        | "PERCEPTION_SIGNAL"

        | "LEARNING_SIGNAL"

        | "IMPROVEMENT_PROPOSAL";



    payload:
        any;



    authority:

        "ANALYSIS_ONLY";



}
