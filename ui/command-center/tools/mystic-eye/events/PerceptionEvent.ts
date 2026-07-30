/**
 * Perception Event
 *
 * MXA-EYE-006.A.1
 */


export interface PerceptionEvent {


    source:
        "MYSTIC_EYE";


    type:
        string;


    timestamp:
        string;


    payload:
        any;


    authority:
        "PERCEPTION_ONLY";



}
