export interface FounderForesightData {
    readonly attention: string;
    readonly futureRisk: string;
    readonly trend: string;
    readonly confidence: number;
}

export interface FounderForesightStream {
    source: "MYSTIC_EYE";
    target: "FOUNDER";
    type: "FORESIGHT_STREAM";
    foresight: FounderForesightData;
    authority: "FOUNDER_REVIEW";
}