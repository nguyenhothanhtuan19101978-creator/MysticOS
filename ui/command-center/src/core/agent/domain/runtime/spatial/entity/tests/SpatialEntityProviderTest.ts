/**
 * MCK-SPACE-003.2
 *
 * Spatial Entity Provider Test
 */


import {
    SpatialEntityProvider
} from "../SpatialEntityProvider";



const provider =
    new SpatialEntityProvider({

        entityId:
            "intelligence-core-node",


        name:
            "Unified Intelligence Core",


        intelligenceReference:
            "unified-intelligence-workspace",


        position:
        {

            x:
                0,


            y:
                0,


            z:
                0

        }

    });



const entity =
    provider.provide();



if (
    entity.entityId !==
    "intelligence-core-node"
) {

    throw new Error(
        "Spatial entity identity failed"
    );

}



if (
    entity.state !==
    "visible"
) {

    throw new Error(
        "Spatial entity state failed"
    );

}



if (
    entity.intelligenceReference !==
    "unified-intelligence-workspace"
) {

    throw new Error(
        "Spatial intelligence reference failed"
    );

}



console.log(
    "SpatialEntityProviderTest PASS",
    entity
);
