import {
    SpatialStateSynchronizer
}
from "../SpatialStateSynchronizer";



export function runSpatialStateSynchronizerTest():

boolean {


    const synchronizer =
        new SpatialStateSynchronizer();



    const result =
        synchronizer.synchronize(

            {

                worldId:
                    "mystic-world",


                activeSceneId:
                    "main-scene",


                objects:
                    [

                        "constitution-core",

                        "spatial-root"

                    ],


                relationships:
                    [

                        "core-linked"

                    ],


                updatedAt:
                    Date.now()

            }

        );



    return (

        result.evidence.synchronizationStatus
        ===
        "SYNCED"

        &&

        result.snapshot.state.worldId
        ===
        "mystic-world"

    );


}