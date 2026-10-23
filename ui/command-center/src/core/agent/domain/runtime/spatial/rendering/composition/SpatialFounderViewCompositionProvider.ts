import type {
    SpatialRenderingSurfaceContract
}
from "../surface/SpatialRenderingSurfaceContract";


export interface SpatialFounderViewRuntimeInput {


    sceneId:
        string;


    cameraId:
        string;


    materialProfile:
        string;


    surface:
        SpatialRenderingSurfaceContract;

}



import type {
    SpatialFounderViewCompositionContract
}
from "./SpatialFounderViewCompositionContract";



export class SpatialFounderViewCompositionProvider {


    private readonly input:
        SpatialFounderViewRuntimeInput;



    constructor(
        input:
            SpatialFounderViewRuntimeInput
    ) {

        this.input =
            input;

    }



    provide():
        SpatialFounderViewCompositionContract {


        return {

            compositionId:
                "founder-spatial-view-composition",


            sceneId:
                this.input.sceneId,


            cameraId:
                this.input.cameraId,


            surfaceId:
                this.input.surface.surfaceId,


            materialProfile:
                this.input.materialProfile,


            state:
                this.input.surface.state,


            entityCount:
                this.input.surface.entityCount

        };

    }

}
