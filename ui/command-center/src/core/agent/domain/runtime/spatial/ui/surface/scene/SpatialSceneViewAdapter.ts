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
