/**
 * MCK-SPACE-003.4
 *
 * Founder Spatial View Provider Test
 */


import {
    FounderSpatialViewProvider
} from "../FounderSpatialViewProvider";



const provider =
    new FounderSpatialViewProvider({

        viewId:
            "founder-primary-spatial-view",


        workspaceId:
            "founder-spatial-command-center-workspace",


        observationScope:
            "intelligence-runtime-space",


        entityCount:
            3

    });



const view =
    provider.provide();



if (
    view.viewId !==
    "founder-primary-spatial-view"
) {

    throw new Error(
        "Founder spatial view identity failed"
    );

}



if (
    view.state !==
    "active"
) {

    throw new Error(
        "Founder spatial view state failed"
    );

}



if (
    view.entityCount !==
    3
) {

    throw new Error(
        "Founder spatial entity observation failed"
    );

}



console.log(
    "FounderSpatialViewProviderTest PASS",
    view
);
