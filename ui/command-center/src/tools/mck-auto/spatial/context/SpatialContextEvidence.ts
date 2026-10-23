export interface SpatialContextEvidence {

    module: string;

    retrieved: boolean;

    timestamp: number;

}



export function createSpatialContextEvidence(
    result:
        {
            found: boolean;
            timestamp: number;
        }
): SpatialContextEvidence {


    return {

        module:
            "MCK-SPACE-002.3",


        retrieved:
            result.found,


        timestamp:
            result.timestamp

    };

}