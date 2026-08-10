$root =
"src/core/agent/domain/runtime/spatial/visualization/entity"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-007.2
 *
 * Spatial Visual Entity Contract
 *
 * Defines visual representation
 * of runtime entities.
 */


export interface SpatialVector3 {


    x:
        number;


    y:
        number;


    z:
        number;

}



export type SpatialVisualEntityState =
    | "visible"
    | "hidden";



export interface SpatialVisualEntityContract {


    entityId:
        string;



    position:
        SpatialVector3;



    rotation:
        SpatialVector3;



    scale:
        SpatialVector3;



    state:
        SpatialVisualEntityState;



    interactive:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialVisualEntityContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-007.2
 *
 * Spatial Visual Entity Provider
 */


import type {
SpatialVisualEntityContract
}
from "./SpatialVisualEntityContract";



export interface SpatialVisualEntityRequest {


    entityId:
        string;



    position:
    {
        x:number;
        y:number;
        z:number;
    };

}




export class SpatialVisualEntityProvider {



    private readonly request:
        SpatialVisualEntityRequest;



    constructor(
        request:
            SpatialVisualEntityRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialVisualEntityContract {


        return {


            entityId:
                this.request.entityId,



            position:
                this.request.position,



            rotation:
            {
                x:0,
                y:0,
                z:0
            },



            scale:
            {
                x:1,
                y:1,
                z:1
            },



            state:
                "visible",



            interactive:
                true


        };

    }

}
'@ |
Set-Content `
"$root/SpatialVisualEntityProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-007.2
 *
 * Spatial Visual Entity Provider Test
 */


import {
SpatialVisualEntityProvider
}
from "../SpatialVisualEntityProvider";



const provider =
new SpatialVisualEntityProvider({

    entityId:
        "constitution-core-node",


    position:
    {
        x:0,
        y:5,
        z:0
    }

});



const entity =
provider.provide();



if(
entity.entityId !==
"constitution-core-node"
){

throw new Error(
"Entity identity failed"
);

}



if(
entity.position.y !== 5
){

throw new Error(
"Entity position failed"
);

}



if(
entity.state !== "visible"
){

throw new Error(
"Entity visibility failed"
);

}



if(
entity.interactive !== true
){

throw new Error(
"Entity interaction failed"
);

}



console.log(
"SpatialVisualEntityProviderTest PASS",
entity
);
'@ |
Set-Content `
"$root/tests/SpatialVisualEntityProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-007.2 Materialization Complete
"