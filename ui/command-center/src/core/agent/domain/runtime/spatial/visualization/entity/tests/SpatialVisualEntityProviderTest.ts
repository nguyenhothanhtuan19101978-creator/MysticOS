/**
 * MCK-SPACE-007.2
 *
 * Spatial Visual Entity Provider Test
 */


import {
SpatialVisualEntityProvider
}
from "../SpatialVisualEntityProvider";



const provider =
new SpatialVisualEntityProvider({

    entityId:
        "constitution-core-node",


    position:
    {
        x:0,
        y:5,
        z:0
    }

});



const entity =
provider.provide();



if(
entity.entityId !==
"constitution-core-node"
){

throw new Error(
"Entity identity failed"
);

}



if(
entity.position.y !== 5
){

throw new Error(
"Entity position failed"
);

}



if(
entity.state !== "visible"
){

throw new Error(
"Entity visibility failed"
);

}



if(
entity.interactive !== true
){

throw new Error(
"Entity interaction failed"
);

}



console.log(
"SpatialVisualEntityProviderTest PASS",
entity
);
