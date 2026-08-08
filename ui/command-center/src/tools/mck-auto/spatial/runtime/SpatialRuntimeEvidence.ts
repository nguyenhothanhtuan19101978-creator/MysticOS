export interface SpatialRuntimeEvidence {


    bridge:

        string;


    active:

        boolean;


    timestamp:

        number;

}



export function createSpatialRuntimeEvidence(
    active: boolean
):
SpatialRuntimeEvidence {


    return {

        bridge:
            "MCK-SPACE-001.6",


        active,


        timestamp:
            Date.now()

    };

}