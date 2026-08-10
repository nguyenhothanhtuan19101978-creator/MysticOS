import {
    SpatialInteractionProvider
}
from "../SpatialInteractionProvider";


const provider =
new SpatialInteractionProvider({

    type:
        "focus",


    targetEntity:
        "founder-command-core"

});


const interaction =
    provider.provide();



if (
    interaction.interactionId !==
        "founder-spatial-interaction"
) {

    throw new Error(
        "Spatial interaction identity failed"
    );

}



if (
    interaction.type !==
        "focus"
) {

    throw new Error(
        "Spatial interaction type failed"
    );

}



if (
    interaction.targetEntity !==
        "founder-command-core"
) {

    throw new Error(
        "Spatial interaction target failed"
    );

}



if (
    interaction.state !==
        "completed"
) {

    throw new Error(
        "Spatial interaction state failed"
    );

}



console.log(
    "SpatialInteractionProviderTest PASS",
    interaction
);
