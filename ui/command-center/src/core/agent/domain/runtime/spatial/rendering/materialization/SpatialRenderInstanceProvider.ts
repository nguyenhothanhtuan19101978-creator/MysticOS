/**
 * MCK-SPACE-005.1
 *
 * Spatial Render Instance Provider
 */


import type {
    SpatialRenderingCompositionContract
}
from "../composition/SpatialRenderingCompositionContract";


import type {
    SpatialRenderInstanceContract
}
from "./SpatialRenderInstanceContract";



export class SpatialRenderInstanceProvider {


    private readonly composition:
        SpatialRenderingCompositionContract;



    constructor(
        composition:
            SpatialRenderingCompositionContract
    ) {

        this.composition =
            composition;

    }



    provide():
        SpatialRenderInstanceContract {


        return {


            instanceId:
                "founder-spatial-render-instance",



            compositionId:
                this.composition.compositionId,



            state:
                "ready",



            entityCount:
                this.composition.scene.entityCount,



            rendererReady:
                true

        };

    }

}