$root =
"src/core/agent/domain/runtime/spatial/experience/interaction"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-005.5
 *
 * Spatial Interaction Contract
 *
 * Defines founder interaction intent
 * inside spatial experience layer.
 */


export type SpatialInteractionType =
    | "select"
    | "focus"
    | "inspect";



export interface SpatialInteractionContract {


    interactionId:
        string;



    entityId:
        string;



    interactionType:
        SpatialInteractionType;



    source:
        "founder-command-center";



    processed:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialInteractionContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.5
 *
 * Spatial Interaction Provider
 */


import type {
    SpatialInteractionContract
}
from "./SpatialInteractionContract";



export interface SpatialInteractionRequest {


    entityId:
        string;



    type:
        "select"
        | "focus"
        | "inspect";

}




export class SpatialInteractionProvider {



    private readonly request:
        SpatialInteractionRequest;



    constructor(
        request:
            SpatialInteractionRequest
    ){

        this.request =
            request;

    }





    provide():
        SpatialInteractionContract {


        return {


            interactionId:
                "spatial-interaction-runtime",


            entityId:
                this.request.entityId,


            interactionType:
                this.request.type,


            source:
                "founder-command-center",


            processed:
                true

        };

    }

}
'@ |
Set-Content `
"$root/SpatialInteractionProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.5
 *
 * Spatial Interaction Provider Test
 */


import {
    SpatialInteractionProvider
}
from "../SpatialInteractionProvider";



const provider =
new SpatialInteractionProvider({

    entityId:
        "constitution-core-node",


    type:
        "focus"

});



const interaction =
provider.provide();



if(
interaction.entityId !==
"constitution-core-node"
){

throw new Error(
"Interaction entity binding failed"
);

}



if(
interaction.interactionType !==
"focus"
){

throw new Error(
"Interaction type failed"
);

}



if(
interaction.source !==
"founder-command-center"
){

throw new Error(
"Interaction source failed"
);

}



if(
interaction.processed !== true
){

throw new Error(
"Interaction processing failed"
);

}



console.log(
"SpatialInteractionProviderTest PASS",
interaction
);
'@ |
Set-Content `
"$root/tests/SpatialInteractionProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-005.5 Materialization Complete
"