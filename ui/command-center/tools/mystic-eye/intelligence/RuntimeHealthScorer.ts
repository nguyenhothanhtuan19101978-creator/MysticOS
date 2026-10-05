interface RuntimeMetric {
    readonly runtime?: string;
}

export class RuntimeHealthScorer {
    score(
        metric: RuntimeMetric
    ): {
        readonly source: "MYSTIC_EYE_HEALTH_SCORER";
        readonly status: "CALCULATED";
        readonly health: {
            readonly score: number;
            readonly status: "HEALTHY" | "WARNING";
        };
        readonly authority: "PERCEPTION_ONLY";
    } {
        let healthScore = 100;

        if (metric.runtime !== "ACTIVE") {
            healthScore -= 50;
        }

        return {
            source:
                "MYSTIC_EYE_HEALTH_SCORER",
            status: "CALCULATED",
            health: {
                score: healthScore,
                status:
                    healthScore >= 80
                        ? "HEALTHY"
                        : "WARNING"
            },
            authority:
                "PERCEPTION_ONLY"
        };
    }
}