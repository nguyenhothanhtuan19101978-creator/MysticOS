/**
 * Mystic Eye Awareness Signal Record
 *
 * MXA-EYE-020.A.1
 *
 * Responsibility:
 * Store awareness signal evidence.
 *
 * No decision authority.
 */

export interface AwarenessSignalRecord {


    source:
        "MYSTIC_EYE";


    type:
        "AWARENESS_SIGNAL_RECORD";


    timestamp:
        string;


    signal:
        any;


    authority:
        "PERCEPTION_ONLY";


}
