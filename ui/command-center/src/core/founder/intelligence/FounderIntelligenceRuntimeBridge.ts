import type { FounderInsight }
from "./FounderInsightBoundary";


export interface IntelligenceRuntimeEvent {

    type:
        | "INSIGHT_AVAILABLE"
        | "INSIGHT_UPDATED";

    insightId: string;

    timestamp: number;
}



export class FounderIntelligenceRuntimeBridge {



    publish(
        insight: FounderInsight
    ): IntelligenceRuntimeEvent {


        return {

            type:
                "INSIGHT_AVAILABLE",

            insightId:
                insight.id,

            timestamp:
                Date.now()
        };
    }
}
