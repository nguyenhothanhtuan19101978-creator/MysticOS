export interface EvidencePatternSummary {
    readonly observedCount: number;
    readonly statusTrend: string;
}

export interface EvidencePattern {
    source: "MYSTIC_EYE";
    type: "EVIDENCE_PATTERN";
    pattern: EvidencePatternSummary;
    authority: "PERCEPTION_ONLY";
}