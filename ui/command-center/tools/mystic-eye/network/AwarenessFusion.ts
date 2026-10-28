export interface AwarenessFusionData {
    readonly domains: readonly string[];
    readonly awarenessLevel: "HIGH" | "NORMAL";
}

export interface AwarenessFusion {
    source: "MYSTIC_EYE";
    type: "AWARENESS_FUSION";
    fusion: AwarenessFusionData;
    authority: "PERCEPTION_ONLY";
}