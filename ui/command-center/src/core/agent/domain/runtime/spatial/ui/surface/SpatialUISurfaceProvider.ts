/**
 * MCK-SPACE-006.2
 *
 * Spatial UI Surface Provider
 *
 * Converts spatial runtime information
 * into UI surface contract.
 */


import type {
SpatialUISurfaceContract
}
from "./SpatialUISurfaceContract";



export interface SpatialUISurfaceRuntimeInput {


    experienceId:
        string;



    entityId:
        string;



    active:
        boolean;

}




export class SpatialUISurfaceProvider {



    private readonly input:
        SpatialUISurfaceRuntimeInput;



    constructor(
        input:
            SpatialUISurfaceRuntimeInput
    ){

        this.input =
            input;

    }



    provide():
        SpatialUISurfaceContract {


        return {


            surfaceId:
                "founder-spatial-command-surface",



            experienceId:
                this.input.experienceId,



            activeEntityId:
                this.input.entityId,



            state:
                this.input.active
                ? "ready"
                : "inactive",



            visible:
                this.input.active


        };

    }


}
