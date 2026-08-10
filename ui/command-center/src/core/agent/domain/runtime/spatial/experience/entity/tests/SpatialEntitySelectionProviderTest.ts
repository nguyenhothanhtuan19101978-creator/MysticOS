import {
    SpatialEntitySelectionProvider
}
from "../SpatialEntitySelectionProvider";


const provider =
new SpatialEntitySelectionProvider({

    entityId:
        "constitution-core-node",


    entityType:
        "intelligence-node"

});


const selection =
    provider.provide();



if (
    selection.selectionId !==
        "founder-spatial-selection"
) {

    throw new Error(
        "Spatial selection identity failed"
    );

}



if (
    selection.entityId !==
        "constitution-core-node"
) {

    throw new Error(
        "Entity selection failed"
    );

}



if (
    selection.state !==
        "focused"
) {

    throw new Error(
        "Entity focus state failed"
    );

}



if (
    selection.focusEnabled !==
        true
) {

    throw new Error(
        "Focus capability failed"
    );

}



console.log(
    "SpatialEntitySelectionProviderTest PASS",
    selection
);
