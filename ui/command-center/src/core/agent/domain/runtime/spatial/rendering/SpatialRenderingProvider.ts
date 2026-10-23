/**
 * MCK-SPACE-004.1
 *
 * Spatial Rendering Provider
 */


import type {
    SpatialRenderingContract
} from "./SpatialRenderingContract";



export interface SpatialRenderingRequest {


    sceneId:
        string;



    renderMode:
        "2d"
        | "hybrid"
        | "3d";



    visibleEntities:
        number;

}



export class SpatialRenderingProvider {


    private readonly request:
        SpatialRenderingRequest;



    constructor(
        request:
            SpatialRenderingRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialRenderingContract {


        return {


            sceneId:
                this.request.sceneId,



            renderMode:
                this.request.renderMode,



            cameraMode:
                this.request.renderMode === "3d"
                    ? "orbit"
                    : "fixed",



            lightingMode:
                this.request.renderMode === "3d"
                    ? "dynamic"
                    : "flat",



            visibleEntities:
                this.request.visibleEntities

        };

    }

}
