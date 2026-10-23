export interface AwarenessIntelligenceRequest {

    source: string;

    context: string;

    timestamp: number;
}



export interface AwarenessIntelligenceResponse {

    insight: string;

    generatedAt: number;
}



export class FounderAwarenessIntelligenceGateway {



    send(
        request: AwarenessIntelligenceRequest
    ): AwarenessIntelligenceRequest {


        return {

            source:
                request.source,

            context:
                request.context,

            timestamp:
                request.timestamp
        };
    }



    receive(
        response: AwarenessIntelligenceResponse
    ): AwarenessIntelligenceResponse {


        return {

            insight:
                response.insight,

            generatedAt:
                response.generatedAt
        };
    }
}
