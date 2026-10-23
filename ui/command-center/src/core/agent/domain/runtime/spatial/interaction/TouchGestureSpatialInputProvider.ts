/**
 * MCK-SPACE-009.3
 *
 * Touch Gesture Spatial Input Provider
 *
 * Converts physical mobile touch interaction
 * into Spatial Interaction Intent.
 */


import type {
    SpatialInteractionIntentContract
} from "./SpatialInteractionIntentContract";



export interface TouchGestureRequest {


    gesture:
        | "tap"
        | "drag"
        | "pinch"
        | "rotate"
        | "swipe";



    targetEntityId:
        string;

}



export class TouchGestureSpatialInputProvider {


    private readonly request:
        TouchGestureRequest;



    constructor(
        request:
        TouchGestureRequest
    ){

        this.request =
            request;

    }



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