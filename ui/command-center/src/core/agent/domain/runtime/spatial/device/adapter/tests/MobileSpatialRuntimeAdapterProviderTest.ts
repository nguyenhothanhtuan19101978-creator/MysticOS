/**
 * MCK-SPACE-009.2
 *
 * Mobile Spatial Runtime Adapter Test
 */


import {
MobileSpatialRuntimeAdapterProvider
}
from "../MobileSpatialRuntimeAdapterProvider";



const adapter =
new MobileSpatialRuntimeAdapterProvider()
.provide();



if(
adapter.deviceClass !== "mobile"
){

throw new Error(
"Mobile class failed"
);

}



if(
adapter.interactionMode !== "gesture"
){

throw new Error(
"Gesture mode failed"
);

}



if(
adapter.renderingMode !== "adaptive"
){

throw new Error(
"Adaptive rendering failed"
);

}



console.log(
"MobileSpatialRuntimeAdapterProviderTest PASS",
adapter
);
