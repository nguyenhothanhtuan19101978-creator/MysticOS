export interface FounderAdaptiveAwareness {

    source:
        "MYSTIC_EYE";

    target:
        "FOUNDER";

    type:
        "ADAPTIVE_AWARENESS";

    awareness:
        {
            readonly focus: string;
            readonly observationInterval: number;
            readonly reason: string;
        };

    authority:
        "FOUNDER_REVIEW";

}