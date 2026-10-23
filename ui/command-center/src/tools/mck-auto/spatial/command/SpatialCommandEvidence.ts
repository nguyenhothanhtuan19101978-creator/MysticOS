export interface SpatialCommandEvidence {

    module: string;

    status: string;

    timestamp: number;

}



export function createSpatialCommandEvidence(
    state:
        {
            status: string;
            timestamp: number;
        }
): SpatialCommandEvidence {


    return {

        module:
            "MCK-SPACE-002.0",


        status:
            state.status,


        timestamp:
            state.timestamp

    };

}