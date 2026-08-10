$root =
"src/core/agent/domain/runtime/spatial/ui/surface/scene"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-006.3
 *
 * Spatial Scene View Contract
 *
 * UI representation boundary
 * for spatial scene runtime.
 */


export type SpatialSceneViewState =
    | "ready"
    | "empty";



export interface SpatialSceneViewContract {


    sceneId:
        string;



    title:
        string;



    entityCount:
        number;



    activeEntityId:
        string;



    state:
        SpatialSceneViewState;



    visible:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialSceneViewContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-006.3
 *
 * Spatial Scene View Adapter
 */


import type {
SpatialSceneViewContract
}
from "./SpatialSceneViewContract";



export interface SpatialSceneRuntimeSnapshot {


    sceneId:
        string;



    entityCount:
        number;



    focusedEntityId:
        string;

}




export class SpatialSceneViewAdapter {



    private readonly snapshot:
        SpatialSceneRuntimeSnapshot;



    constructor(
        snapshot:
            SpatialSceneRuntimeSnapshot
    ){

        this.snapshot =
            snapshot;

    }



    adapt():
        SpatialSceneViewContract {


        return {


            sceneId:
                this.snapshot.sceneId,



            title:
                "Founder Spatial Command Scene",



            entityCount:
                this.snapshot.entityCount,



            activeEntityId:
                this.snapshot.focusedEntityId,



            state:
                "ready",



            visible:
                true


        };

    }

}
'@ |
Set-Content `
"$root/SpatialSceneViewAdapter.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-006.3
 *
 * Spatial Scene View Adapter Test
 */


import {
SpatialSceneViewAdapter
}
from "../SpatialSceneViewAdapter";



const adapter =
new SpatialSceneViewAdapter({

    sceneId:
        "founder-spatial-command-scene",


    entityCount:
        25,


    focusedEntityId:
        "constitution-core-node"

});



const view =
adapter.adapt();



if(
view.sceneId !==
"founder-spatial-command-scene"
){

throw new Error(
"Scene identity failed"
);

}



if(
view.entityCount !== 25
){

throw new Error(
"Entity mapping failed"
);

}



if(
view.state !== "ready"
){

throw new Error(
"View state failed"
);

}



console.log(
"SpatialSceneViewAdapterTest PASS",
view
);
'@ |
Set-Content `
"$root/tests/SpatialSceneViewAdapterTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-006.3 Materialization Complete
"