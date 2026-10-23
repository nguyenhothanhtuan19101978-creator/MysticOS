/**
 * MCK-SPACE-007.3
 *
 * Spatial Node Composition Provider
 */


import type {
SpatialNodeCompositionContract
}
from "./SpatialNodeCompositionContract";



export interface SpatialNodeCompositionRequest {


    sceneId:
        string;



    nodeId:
        string;



    entityId:
        string;



    position:
    {
        x:number;
        y:number;
        z:number;
    };

}




export class SpatialNodeCompositionProvider {



    private readonly request:
        SpatialNodeCompositionRequest;



    constructor(
        request:
            SpatialNodeCompositionRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialNodeCompositionContract {


        return {


            sceneId:
                this.request.sceneId,



            nodeId:
                this.request.nodeId,



            entityId:
                this.request.entityId,



            position:
                this.request.position,



            visible:
                true,



            state:
                "composed"


        };

    }

}
