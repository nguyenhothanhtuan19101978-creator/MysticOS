/**
 * MCK-SPACE-003.1
 *
 * Spatial Scene Provider
 */

import type {
    SpatialSceneContract,
    SpatialSceneState
} from "./SpatialSceneContract";


export interface SpatialSceneRequest {

    sceneId:
        string;


    name:
        string;


    intelligenceBinding:
        string;

}


export class SpatialSceneProvider {


    private readonly request:
        SpatialSceneRequest;



    constructor(
        request:
            SpatialSceneRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialSceneContract {


        const state:
            SpatialSceneState =
                "active";


        return {

            sceneId:
                this.request.sceneId,


            name:
                this.request.name,


            state,


            entitiesCount:
                0,


            intelligenceBinding:
                this.request.intelligenceBinding

        };

    }

}
