import type {
    SpatialWorldState
}
from "./SpatialWorldState";


import type {
    SpatialStateSnapshot
}
from "./SpatialStateSnapshot";


import type {
    SpatialStateEvidence
}
from "./SpatialStateEvidence";



export class SpatialStateSynchronizer {


    synchronize(

        state:
            SpatialWorldState

    ): {

        snapshot:
            SpatialStateSnapshot;


        evidence:
            SpatialStateEvidence;

    } {


        const snapshotId =
            `snapshot-${Date.now()}`;



        const snapshot:
            SpatialStateSnapshot =
            {

                snapshotId,


                state:
                    {

                        ...state,


                        updatedAt:
                            Date.now()

                    },


                createdAt:
                    Date.now()

            };



        return {


            snapshot,


            evidence:
                {

                    snapshotId,


                    worldId:
                        state.worldId,


                    stateHash:
                        `${state.worldId}-${state.objects.length}-${state.relationships.length}`,



                    synchronizationStatus:
                        "SYNCED",


                    timestamp:
                        Date.now()

                }

        };


    }


}