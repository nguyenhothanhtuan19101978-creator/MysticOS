/**
 * MCK-SPACE-011.1
 *
 * Spatial Agent Entity Provider Test
 */


import {
SpatialAgentEntityProvider
}
from "../SpatialAgentEntityProvider";



const provider =
new SpatialAgentEntityProvider();



const entity =
provider.provide();



if(
entity.entityId !==
"spatial-agent-entity"
){

throw new Error(
"Entity identity failed"
);

}



if(
entity.agentId !==
"mystic-agent"
){

throw new Error(
"Agent mapping failed"
);

}



if(
entity.spatialZone !==
"intelligence-zone"
){

throw new Error(
"Spatial zone failed"
);

}



console.log(
"SpatialAgentEntityProviderTest PASS",
entity
);
