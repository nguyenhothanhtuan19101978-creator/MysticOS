import type { ReconstructedInsight }
from "./FounderCommandIntelligenceInsightReconstructor";


export interface AwarenessReturnEvent {

    insightId:
        string;

    awarenessPayload:
        string;

    timestamp:
        number;
}



export class FounderCommandIntelligenceAwarenessReturnBridge {



    returnToAwareness(
        insight: ReconstructedInsight
    ): AwarenessReturnEvent {


        return {

            insightId:
                insight.id,

            awarenessPayload:
                insight.context,

            timestamp:
                Date.now()
        };
    }
}
