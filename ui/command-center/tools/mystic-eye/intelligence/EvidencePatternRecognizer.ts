import {
    EvidencePattern
} from "./EvidencePattern";

interface EvidenceHistoryEntry {
    readonly status?: string;
}

export class EvidencePatternRecognizer {
    recognize(
        evidenceHistory: readonly EvidenceHistoryEntry[]
    ): EvidencePattern {
        const statuses =
            evidenceHistory.map(
                evidence =>
                    evidence.status
            );

        let trend: string = "UNKNOWN";

        if (
            statuses.length >= 2
        ) {
            const last =
                statuses[
                    statuses.length - 1
                ];

            const previous =
                statuses[
                    statuses.length - 2
                ];

            if (
                last === previous
            ) {
                trend =
                    last === "PASS"
                        ? "STABLE"
                        : "REPEATED";
            } else {
                trend = "CHANGING";
            }
        }

        return {
            source: "MYSTIC_EYE",
            type: "EVIDENCE_PATTERN",
            pattern: {
                observedCount:
                    evidenceHistory.length,
                statusTrend:
                    trend
            },
            authority: "PERCEPTION_ONLY"
        };
    }
}