import type { FounderInsight }
from "./FounderInsightBoundary";


export interface DecisionHandoff {

    insightId: string;

    summary: string;

    source: string;

    timestamp: number;
}



export class FounderIntelligenceDecisionHandoff {



    static create(
        insight: FounderInsight
    ): DecisionHandoff {


        return {

            insightId:
                insight.id,

            summary:
                insight.content,

            source:
                insight.source,

            timestamp:
                Date.now()
        };
    }
}
