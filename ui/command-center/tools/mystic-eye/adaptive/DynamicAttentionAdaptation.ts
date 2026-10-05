export interface DynamicAttentionAdaptation {

    source:
        "MYSTIC_EYE";

    type:
        "DYNAMIC_ATTENTION_ADAPTATION";

    attention:
        Record<string, {
            readonly interval: number;
        }>;

    authority:
        "PERCEPTION_ONLY";

}