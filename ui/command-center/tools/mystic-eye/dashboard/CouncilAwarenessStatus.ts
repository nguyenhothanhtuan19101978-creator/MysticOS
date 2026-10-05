/**
 * Council Awareness Status
 *
 * MXA-EYE-006.A.3
 */

export interface CouncilAwarenessStatus {

    source:
        "MYSTIC_EYE";

    target:
        "COUNCIL";

    type:
        "AWARENESS_STATUS";

    status: {
        health: number;
        trend: string;
        focus: string;
        confidence: number;
    };

    authority:
        "GOVERNANCE_REVIEW";

}