$root =
"src/core/agent/domain/runtime/spatial/interaction"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-009.3
 *
 * Spatial Interaction Intent Contract
 */


export type SpatialGestureType =
    | "tap"
    | "drag"
    | "pinch"
    | "rotate"
    | "swipe";



export interface SpatialInteractionIntentContract {


    intentId:
        string;



    gesture:
        SpatialGestureType;



    targetEntityId:
        string;



    source:
        "touch"
        |
        "gesture";



    state:
        "received"
        |
        "processed";

}
'@ |
Set-Content `
"$root/SpatialInteractionIntentContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-009.3
 *
 * Touch Gesture Spatial Input Provider
 */


import type {
SpatialInteractionIntentContract
}
from "./SpatialInteractionIntentContract";



export interface TouchGestureRequest {


    gesture:
        "tap"
        |
        "drag"
        |
        "pinch"
        |
        "rotate"
        |
        "swipe";



    targetEntityId:
        string;

}




export class TouchGestureSpatialInputProvider {



    constructor(
        private readonly request:
        TouchGestureRequest
    ){}




    provide():
        SpatialInteractionIntentContract {


        return {


            intentId:
                "spatial-touch-intent",



            gesture:
                this.request.gesture,



            targetEntityId:
                this.request.targetEntityId,



            source:
                "touch",



            state:
                "received"


        };

    }

}
'@ |
Set-Content `
"$root/TouchGestureSpatialInputProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-009.3
 *
 * Touch Gesture Spatial Input Test
 */


import {
TouchGestureSpatialInputProvider
}
from "../TouchGestureSpatialInputProvider";



const provider =
new TouchGestureSpatialInputProvider({

    gesture:
        "tap",


    targetEntityId:
        "constitution-core-node"

});



const intent =
provider.provide();



if(
intent.source !== "touch"
){

throw new Error(
"Touch source failed"
);

}



if(
intent.gesture !== "tap"
){

throw new Error(
"Gesture failed"
);

}



if(
intent.targetEntityId !==
"constitution-core-node"
){

throw new Error(
"Target mapping failed"
);

}



console.log(
"TouchGestureSpatialInputProviderTest PASS",
intent
);
'@ |
Set-Content `
"$root/tests/TouchGestureSpatialInputProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-009.3 Materialization Complete
"