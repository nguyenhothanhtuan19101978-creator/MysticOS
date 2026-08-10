/**
 * MCK-SPACE-004.6
 *
 * Spatial Rendering Composition Provider
 */


import type {
    SpatialRenderingCompositionContract
}
from "./SpatialRenderingCompositionContract";



import type {
    SpatialCameraContract
}
from "../camera/SpatialCameraContract";


import type {
    SpatialLightingContract
}
from "../lighting/SpatialLightingContract";


import type {
    SpatialMaterialContract
}
from "../material/SpatialMaterialContract";



export interface SpatialRenderingCompositionRequest {


    scene:
    {

        sceneId:
            string;


        entityCount:
            number;

    };



    camera:
        SpatialCameraContract;



    lighting:
        SpatialLightingContract;



    material:
        SpatialMaterialContract;

}



export class SpatialRenderingCompositionProvider {


    private readonly request:
        SpatialRenderingCompositionRequest;



    constructor(
        request:
            SpatialRenderingCompositionRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialRenderingCompositionContract {


        return {


            compositionId:
                "founder-spatial-rendering-composition",



            scene:
                this.request.scene,



            camera:
                this.request.camera,



            lighting:
                this.request.lighting,



            material:
                this.request.material,



            state:
                "ready"

        };

    }

}