/**
 * MCK-SPACE-010.3
 *
 * Spatial Intelligence Layer Test
 */


import {
SpatialIntelligenceLayerProvider
}
from "../SpatialIntelligenceLayerProvider";



const provider =
new SpatialIntelligenceLayerProvider();



const layer =
provider.provide();



if(
layer.layerId !==
"spatial-intelligence-layer"
){

throw new Error(
"Layer identity failed"
);

}



if(
layer.intelligenceNodes.length !== 3
){

throw new Error(
"Intelligence nodes failed"
);

}



if(
layer.activeZone !==
"intelligence-zone"
){

throw new Error(
"Zone mapping failed"
);

}



console.log(
"SpatialIntelligenceLayerProviderTest PASS",
layer
);
