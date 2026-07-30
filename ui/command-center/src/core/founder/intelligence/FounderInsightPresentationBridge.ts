import type { InsightEvaluationResult }
from "./FounderInsightEvaluation";

import type { FounderInsight }
from "./FounderInsightBoundary";


export interface FounderInsightPresentation {

    title: string;

    content: string;

    confidence: string;

    timestamp: number;
}



export class FounderInsightPresentationBridge {



    present(
        insight: FounderInsight,
        evaluation: InsightEvaluationResult
    ): FounderInsightPresentation {


        return {

            title:
                "Founder Insight",

            content:
                insight.content,

            confidence:
                evaluation.confidence,

            timestamp:
                Date.now()
        };
    }
}
