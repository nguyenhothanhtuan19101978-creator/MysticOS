import {
    SpatialPersistenceAdapter
}
from "../SpatialPersistenceAdapter";



export function runSpatialPersistenceAdapterTest():

boolean {


    const adapter =
        new SpatialPersistenceAdapter();



    const result =
        adapter.persist(

            {

                worldId:
                    "mystic-world",


                activeSceneId:
                    "main-scene",


                objects:
                    [

                        "world-root"

                    ],


                relationships:
                    [

                        "root-linked"

                    ],


                updatedAt:
                    Date.now()

            },


            "snapshot-001"

        );



    return (

        result.evidence.persistenceStatus
        ===
        "STORED"

        &&

        result.record.snapshotId
        ===
        "snapshot-001"

    );

}