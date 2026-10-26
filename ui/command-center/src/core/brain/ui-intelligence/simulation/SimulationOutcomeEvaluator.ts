export class SimulationOutcomeEvaluator {
    evaluate(impact: unknown) {
        const confidence =
            typeof impact === "object" &&
            impact !== null &&
            "confidence" in impact &&
            typeof impact.confidence === "number"
                ? impact.confidence
                : 0;

        return {
            approved: confidence > 0.7,
            recommendation: "Proceed to Architect Review"
        };
    }
}
