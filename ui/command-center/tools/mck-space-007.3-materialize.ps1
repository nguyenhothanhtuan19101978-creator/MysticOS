$root =
"src/core/agent/domain/runtime/spatial/visualization/composition"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-007.3
 *
 * Spatial Node Composition Contract
 *
 * Composition of scene node
 * and visual entity.
 */


export interface SpatialNodeCompositionContract {


    nodeId:
        string;



    entityId:
        string;



    sceneId:
        string;



    position:
    {
        x:number;
        y:number;
        z:number;
    };



    visible:
        boolean;



    state:
        "composed"
        |
        "empty";

}
'@ |
Set-Content `
"$root/SpatialNodeCompositionContract.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/SpatialNodeCompositionProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-007.3
 *
 * Spatial Node Composition Provider Test
 */


import {
SpatialNodeCompositionProvider
}
from "../SpatialNodeCompositionProvider";



const provider =
new SpatialNodeCompositionProvider({

    sceneId:
        "founder-spatial-command-scene",


    nodeId:
        "constitution-core-node",


    entityId:
        "constitution-core-node",


    position:
    {
        x:0,
        y:5,
        z:0
    }

});



const composition =
provider.provide();



if(
composition.sceneId !==
"founder-spatial-command-scene"
){

throw new Error(
"Scene binding failed"
);

}



if(
composition.entityId !==
"constitution-core-node"
){

throw new Error(
"Entity binding failed"
);

}



if(
composition.state !==
"composed"
){

throw new Error(
"Composition state failed"
);

}



if(
composition.visible !== true
){

throw new Error(
"Visibility propagation failed"
);

}



console.log(
"SpatialNodeCompositionProviderTest PASS",
composition
);
'@ |
Set-Content `
"$root/tests/SpatialNodeCompositionProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-007.3 Materialization Complete
"