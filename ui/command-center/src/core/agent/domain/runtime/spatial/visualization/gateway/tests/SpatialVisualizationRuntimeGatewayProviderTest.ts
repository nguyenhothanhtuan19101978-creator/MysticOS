/**
 * MCK-SPACE-007.5
 *
 * Spatial Visualization Runtime Gateway Test
 */


import {
SpatialVisualizationRuntimeGatewayProvider
}
from "../SpatialVisualizationRuntimeGatewayProvider";



const provider =
new SpatialVisualizationRuntimeGatewayProvider({

    sceneId:
        "founder-spatial-command-scene",


    renderContextId:
        "spatial-rendering-context",


    nodeCount:
        25

});



const gateway =
provider.provide();



if(
gateway.gatewayId !==
"spatial-visualization-runtime-gateway"
){

throw new Error(
"Gateway identity failed"
);

}



if(
gateway.activeNodeCount !== 25
){

throw new Error(
"Node count propagation failed"
);

}



if(
gateway.state !== "ready"
){

throw new Error(
"Gateway state failed"
);

}



if(
gateway.available !== true
){

throw new Error(
"Gateway availability failed"
);

}



console.log(
"SpatialVisualizationRuntimeGatewayProviderTest PASS",
gateway
);
