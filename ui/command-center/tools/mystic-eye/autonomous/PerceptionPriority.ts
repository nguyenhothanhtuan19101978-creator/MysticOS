/**
 * Mystic Eye Perception Priority
 *
 * MXA-EYE-007.A.1
 */


export interface PerceptionPriority {


    source:
        "MYSTIC_EYE";


    type:
        "PRIORITY_SIGNAL";


    signal:
        any;


    priority:
        "HIGH" | "MEDIUM" | "LOW";


    authority:
        "PERCEPTION_ONLY";



}
