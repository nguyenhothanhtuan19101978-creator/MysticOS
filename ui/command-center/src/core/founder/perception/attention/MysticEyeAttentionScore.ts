export type MysticEyeAttentionPriority =
    | "LOW"
    | "NORMAL"
    | "HIGH"
    | "CRITICAL";



export interface MysticEyeAttentionScore {


    source:
        "MYSTIC_EYE";


    type:
        "ATTENTION_SCORE";


    signalType:
        string;


    priority:
        MysticEyeAttentionPriority;


    reason:
        string;


    authority:
        "PERCEPTION_ONLY";


}
