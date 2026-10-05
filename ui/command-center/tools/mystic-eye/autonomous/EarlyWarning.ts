export interface EarlyWarning {

    source:
        "MYSTIC_EYE";

    type:
        "EARLY_WARNING";

    warning:
        {
            readonly area: string;
            readonly severity: "HIGH" | "MEDIUM";
            readonly reason: string;
        } | null;

    authority:
        "PERCEPTION_ONLY";

}