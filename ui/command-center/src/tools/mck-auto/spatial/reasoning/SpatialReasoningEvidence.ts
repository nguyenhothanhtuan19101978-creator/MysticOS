export interface SpatialReasoningEvidence {

    module: string;

    ready: boolean;

    timestamp: number;

}



export function createSpatialReasoningEvidence(
    context:
        {
            ready: boolean;
            timestamp: number;
        }
): SpatialReasoningEvidence {


    return {

        module:
            "MCK-SPACE-002.5",


        ready:
            context.ready,


        timestamp:
            context.timestamp

    };

}