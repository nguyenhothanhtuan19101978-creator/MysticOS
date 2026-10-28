export interface PerceptionPriority {

    source:
        "MYSTIC_EYE";

    type:
        "PRIORITY_SIGNAL";

    signal:
        Record<string, unknown>;

    priority:
        "HIGH" | "MEDIUM" | "LOW";

    authority:
        "PERCEPTION_ONLY";

}