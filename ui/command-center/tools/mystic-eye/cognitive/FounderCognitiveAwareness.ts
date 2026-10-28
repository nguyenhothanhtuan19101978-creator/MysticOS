/**
 * Mystic Eye Founder Cognitive Awareness
 *
 * MXA-EYE-011.A.4
 */

export interface FounderCognitiveAwareness {
    source: "MYSTIC_EYE";
    target: "FOUNDER";
    type: "COGNITIVE_AWARENESS";
    awareness: {
        domain: string;
        meaning: string;
        impact: string;
        confidence: number;
    };
    authority: "FOUNDER_REVIEW";
}