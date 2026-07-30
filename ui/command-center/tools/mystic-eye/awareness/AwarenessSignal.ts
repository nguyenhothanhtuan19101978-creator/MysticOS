/**
 * Mystic Eye Awareness Signal
 *
 * MXA-EYE-019.A.1
 *
 * Responsibility:
 * Define perception awareness signals.
 *
 * No decision authority.
 */

export interface AwarenessSignal {


    source:
        "MYSTIC_EYE";


    type:
        "AWARENESS_SIGNAL";


    signal:
        any;


    authority:
        "PERCEPTION_ONLY";


}
