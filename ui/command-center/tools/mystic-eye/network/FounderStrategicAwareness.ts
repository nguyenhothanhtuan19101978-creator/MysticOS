export interface FounderStrategicAwarenessData {
    readonly domains: readonly string[];
    readonly networkState:
        | "CONNECTED"
        | "ISOLATED"
        | "UNKNOWN";
    readonly awarenessLevel:
        | "HIGH"
        | "NORMAL";
}

export interface FounderStrategicAwareness {
    source: "MYSTIC_EYE";
    target: "FOUNDER";
    type: "STRATEGIC_AWARENESS";
    awareness: FounderStrategicAwarenessData;
    authority: "FOUNDER_REVIEW";
}