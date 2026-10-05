export interface FounderAwarenessStream {

    source:
        "MYSTIC_EYE";

    target:
        "FOUNDER";

    type:
        "AWARENESS_STREAM";

    awareness:
        {
            readonly level: string;
            readonly area: string;
            readonly message: string;
        };

    authority:
        "FOUNDER_REVIEW";

}