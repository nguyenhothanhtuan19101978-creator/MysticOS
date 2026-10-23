/**
 * MCK-SPACE-007.1
 *
 * Spatial Scene Graph Provider Test
 */


import {
SpatialSceneGraphProvider
}
from "../SpatialSceneGraphProvider";



const provider =
new SpatialSceneGraphProvider({

    sceneId:
        "founder-spatial-command-scene",


    nodes:
    [

        "constitution-core-node",

        "intelligence-core-node",

        "founder-awareness-node"

    ]

});



const graph =
provider.provide();



if(
graph.sceneId !==
"founder-spatial-command-scene"
){

throw new Error(
"Scene identity failed"
);

}



if(
graph.nodeCount !== 4
){

throw new Error(
"Scene node count failed"
);

}



if(
graph.root.children.length !== 3
){

throw new Error(
"Scene hierarchy failed"
);

}



if(
graph.state !== "ready"
){

throw new Error(
"Scene graph state failed"
);

}



console.log(
"SpatialSceneGraphProviderTest PASS",
graph
);
