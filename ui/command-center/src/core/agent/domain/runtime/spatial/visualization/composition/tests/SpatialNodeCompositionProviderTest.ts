/**
 * MCK-SPACE-007.3
 *
 * Spatial Node Composition Provider Test
 */


import {
SpatialNodeCompositionProvider
}
from "../SpatialNodeCompositionProvider";



const provider =
new SpatialNodeCompositionProvider({

    sceneId:
        "founder-spatial-command-scene",


    nodeId:
        "constitution-core-node",


    entityId:
        "constitution-core-node",


    position:
    {
        x:0,
        y:5,
        z:0
    }

});



const composition =
provider.provide();



if(
composition.sceneId !==
"founder-spatial-command-scene"
){

throw new Error(
"Scene binding failed"
);

}



if(
composition.entityId !==
"constitution-core-node"
){

throw new Error(
"Entity binding failed"
);

}



if(
composition.state !==
"composed"
){

throw new Error(
"Composition state failed"
);

}



if(
composition.visible !== true
){

throw new Error(
"Visibility propagation failed"
);

}



console.log(
"SpatialNodeCompositionProviderTest PASS",
composition
);
