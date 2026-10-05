export interface InsightCandidate {
    insight: string;
    source: string;
}

export class InsightDiscoveryModel {
    discover(
        reasoning: unknown,
    ): InsightCandidate {
        void reasoning;

        return {
            insight: "emerging-intelligence-insight",
            source: "semantic-reasoning",
        };
    }
}