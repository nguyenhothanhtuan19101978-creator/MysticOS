export interface SpatialIntelligenceBridgeEvidence {

    module: string;

    connected: boolean;

    timestamp: number;

}



export function createSpatialIntelligenceBridgeEvidence(
    context:
        {
            available: boolean;
            timestamp: number;
        }
): SpatialIntelligenceBridgeEvidence {


    return {

        module:
            "MCK-SPACE-002.4",


        connected:
            context.available,


        timestamp:
            context.timestamp

    };

}