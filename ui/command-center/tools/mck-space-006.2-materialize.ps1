$root =
"src/core/agent/domain/runtime/spatial/ui/surface"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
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
'@ |
Set-Content `
"$root/SpatialUISurfaceProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-006.2
 *
 * Spatial UI Surface Provider Test
 */


import {
SpatialUISurfaceProvider
}
from "../SpatialUISurfaceProvider";



const provider =
new SpatialUISurfaceProvider({

    experienceId:
        "spatial-command-center-experience",


    entityId:
        "constitution-core-node",


    active:
        true

});



const surface =
provider.provide();



if(
surface.surfaceId !==
"founder-spatial-command-surface"
){

throw new Error(
"Surface identity failed"
);

}



if(
surface.state !==
"ready"
){

throw new Error(
"Surface state failed"
);

}



if(
surface.visible !== true
){

throw new Error(
"Surface visibility failed"
);

}



console.log(
"SpatialUISurfaceProviderTest PASS",
surface
);
'@ |
Set-Content `
"$root/tests/SpatialUISurfaceProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-006.2 Materialization Complete
"