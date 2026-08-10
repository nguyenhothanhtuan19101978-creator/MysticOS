/**
 * MCK-SPACE-005.6
 *
 * Spatial Experience State Provider Test
 */


import {
SpatialExperienceStateProvider
}
from "../SpatialExperienceStateProvider";



const provider =
new SpatialExperienceStateProvider({

    entityId:
        "constitution-core-node",


    focused:
        true

});



const state =
provider.provide();



if(
state.activeEntityId !==
"constitution-core-node"
){

throw new Error(
"Active entity synchronization failed"
);

}



if(
state.status !==
"focused"
){

throw new Error(
"Experience focus state failed"
);

}



if(
state.synchronized !== true
){

throw new Error(
"Experience state sync failed"
);

}



console.log(
"SpatialExperienceStateProviderTest PASS",
state
);
