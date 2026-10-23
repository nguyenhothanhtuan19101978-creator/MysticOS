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
