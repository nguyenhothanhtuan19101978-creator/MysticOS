/**
 * MCK-SPACE-003.3
 *
 * Spatial Workspace Provider
 *
 * Responsibility:
 * Compose spatial scene and entities
 * into spatial workspace model.
 *
 * Boundary:
 * Spatial workspace represents structure.
 * Intelligence remains external.
 */


import type {
    SpatialWorkspaceContract
} from "./SpatialWorkspaceContract";



export interface SpatialWorkspaceRequest {


    workspaceId:
        string;



    sceneId:
        string;



    entityCount:
        number;



    intelligenceBinding:
        string;

}



export class SpatialWorkspaceProvider {


    private readonly request:
        SpatialWorkspaceRequest;



    constructor(
        request:
            SpatialWorkspaceRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialWorkspaceContract {


        return {


            workspaceId:
                this.request.workspaceId,


            state:
                "ready",


            sceneId:
                this.request.sceneId,


            entityCount:
                this.request.entityCount,


            intelligenceBinding:
                this.request.intelligenceBinding

        };

    }

}