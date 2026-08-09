import type {
    SpatialWorldState
}
from "../state/SpatialWorldState";


import type {
    SpatialPersistenceRecord
}
from "./SpatialPersistenceRecord";


import type {
    SpatialPersistenceEvidence
}
from "./SpatialPersistenceEvidence";



export class SpatialPersistenceAdapter {


    persist(

        state:
            SpatialWorldState,

        snapshotId:
            string

    ): {

        record:
            SpatialPersistenceRecord;


        evidence:
            SpatialPersistenceEvidence;

    } {


        const recordId =
            `record-${Date.now()}`;



        const record:
            SpatialPersistenceRecord =
            {

                recordId,


                worldId:
                    state.worldId,


                snapshotId,


                objects:
                    [...state.objects],


                relationships:
                    [...state.relationships],


                persistedAt:
                    Date.now()

            };



        return {


            record,


            evidence:
                {

                    recordId,


                    worldId:
                        state.worldId,


                    persistenceStatus:
                        "STORED",


                    timestamp:
                        Date.now()

                }

        };

    }


}