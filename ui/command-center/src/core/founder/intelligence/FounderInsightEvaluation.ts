import type { FounderInsight }
from "./FounderInsightBoundary";


export interface InsightEvaluationResult {

    insightId: string;

    confidence:
        | "LOW"
        | "MEDIUM"
        | "HIGH";

    evaluatedAt: number;

    notes: string;
}



export class FounderInsightEvaluation {



    evaluate(
        insight: FounderInsight
    ): InsightEvaluationResult {


        return {

            insightId:
                insight.id,

            confidence:
                insight.content.length > 20
                    ? "HIGH"
                    : "MEDIUM",

            evaluatedAt:
                Date.now(),

            notes:
                "Evaluation only. Founder retains final authority."
        };
    }
}
