export interface SpatialMemoryEvidence {

    module: string;

    stored: boolean;

    timestamp: number;

}



export function createSpatialMemoryEvidence(
    recordExists: boolean
): SpatialMemoryEvidence {


    return {

        module:
            "MCK-SPACE-002.2",


        stored:
            recordExists,


        timestamp:
            Date.now()

    };

}