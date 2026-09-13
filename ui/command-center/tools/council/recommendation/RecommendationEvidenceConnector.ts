import type {
    CouncilWorkResult,
} from "../../../src/core/council/work/CouncilWorkContract";


export class RecommendationEvidenceConnector {

    connect(councilWorkResult: CouncilWorkResult) {

        const decisionContext =
            councilWorkResult.finalResponse?.decisionContext;

        if (!decisionContext) {
            throw new Error(
                "Recommendation requires canonical Council Decision Context",
            );
        }

        return {
            source: "COUNCIL_WORK_DECISION_CONTEXT",
            timestamp: new Date().toISOString(),
            evidence: decisionContext,
        };
    }
}