/**
 * MCK-SPACE-006.3
 *
 * Spatial Scene View Adapter Test
 */


import {
SpatialSceneViewAdapter
}
from "../SpatialSceneViewAdapter";



const adapter =
new SpatialSceneViewAdapter({

    sceneId:
        "founder-spatial-command-scene",


    entityCount:
        25,


    focusedEntityId:
        "constitution-core-node"

});



const view =
adapter.adapt();



if(
view.sceneId !==
"founder-spatial-command-scene"
){

throw new Error(
"Scene identity failed"
);

}



if(
view.entityCount !== 25
){

throw new Error(
"Entity mapping failed"
);

}



if(
view.state !== "ready"
){

throw new Error(
"View state failed"
);

}



console.log(
"SpatialSceneViewAdapterTest PASS",
view
);
