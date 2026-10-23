/**
 * MCK-SPACE-005.5
 *
 * Spatial Interaction Provider Test
 */


import {
    SpatialInteractionProvider
}
from "../SpatialInteractionProvider";



const provider =
new SpatialInteractionProvider({

    entityId:
        "constitution-core-node",


    type:
        "focus"

});



const interaction =
provider.provide();



if(
interaction.entityId !==
"constitution-core-node"
){

throw new Error(
"Interaction entity binding failed"
);

}



if(
interaction.interactionType !==
"focus"
){

throw new Error(
"Interaction type failed"
);

}



if(
interaction.source !==
"founder-command-center"
){

throw new Error(
"Interaction source failed"
);

}



if(
interaction.processed !== true
){

throw new Error(
"Interaction processing failed"
);

}



console.log(
"SpatialInteractionProviderTest PASS",
interaction
);
