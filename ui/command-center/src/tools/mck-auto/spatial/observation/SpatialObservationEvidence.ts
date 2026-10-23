export interface SpatialObservationEvidence {

    module: string;

    sceneId: string;

    active: boolean;

    timestamp: number;

}



export function createSpatialObservationEvidence(
    observation:
        {
            sceneId: string;
            active: boolean;
            observedAt: number;
        }
): SpatialObservationEvidence {


    return {

        module:
            "MCK-SPACE-001.7",


        sceneId:
            observation.sceneId,


        active:
            observation.active,


        timestamp:
            observation.observedAt

    };

}