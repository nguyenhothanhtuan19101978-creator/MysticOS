/**
 * Mystic Eye Future Awareness Signal
 *
 * MXA-EYE-009.A.3
 */

export interface FutureAwarenessSignal {

    source:
        "MYSTIC_EYE";

    target:
        "FOUNDER";

    type:
        "FUTURE_AWARENESS_SIGNAL";

    signal: {
        area: string;
        future: string;
        risk: string;
        confidence: number;
    };

    authority:
        "FOUNDER_REVIEW";

}