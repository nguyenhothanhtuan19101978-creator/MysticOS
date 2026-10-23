/**
 * MCK-SPACE-003.1
 *
 * Spatial Scene Provider Test
 */

import {
    SpatialSceneProvider
} from "../SpatialSceneProvider";


const provider =
    new SpatialSceneProvider({

        sceneId:
            "founder-spatial-command-center",


        name:
            "Founder Spatial Command Center",


        intelligenceBinding:
            "unified-intelligence-workspace"

    });



const scene =
    provider.provide();



if (
    scene.sceneId !==
    "founder-spatial-command-center"
) {

    throw new Error(
        "Spatial scene identity failed"
    );

}



if (
    scene.state !==
    "active"
) {

    throw new Error(
        "Spatial scene state failed"
    );

}



if (
    scene.intelligenceBinding !==
    "unified-intelligence-workspace"
) {

    throw new Error(
        "Spatial intelligence binding failed"
    );

}



console.log(
    "SpatialSceneProviderTest PASS",
    scene
);
