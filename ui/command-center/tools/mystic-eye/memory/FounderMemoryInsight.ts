/**
 * Mystic Eye Founder Memory Insight
 *
 * MXA-EYE-008.A.4
 */

export interface FounderMemoryInsight {

    source:
        "MYSTIC_EYE";

    target:
        "FOUNDER";

    type:
        "MEMORY_INSIGHT";

    insight: {
        readonly area: string;
        readonly pattern: string;
        readonly frequency: number;
        readonly message: string;
    };

    authority:
        "FOUNDER_REVIEW";

}