export interface AttentionFocus {

    source:
        "MYSTIC_EYE";

    type:
        "ATTENTION_FOCUS";

    focus:
        {
            readonly area: string;
            readonly priority?: string;
            readonly interval: number;
        };

    authority:
        "PERCEPTION_ONLY";

}