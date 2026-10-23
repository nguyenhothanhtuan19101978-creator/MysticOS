import type {
    RealityEnvironmentState
}
from "./RealityEnvironmentState";


import type {
    RealityEnvironmentEvidence
}
from "./RealityEnvironmentEvidence";


export class RealityEnvironmentEvidenceAdapter {


    create(
        state:RealityEnvironmentState
    ):
    RealityEnvironmentEvidence {


        return {

            realityId:
                state.realityId,

            observedAt:
                state.timestamp,

            awarenessLevel:
                state.awarenessLevel,

            activeEntities:
                state.activeEntities

        };

    }


}
