import type {
    FounderRealityProjection
} from "../projection/FounderExperienceRealityProjection";


import type {
    FounderExperienceState
} from "../integration/FounderExperienceState";


export interface FounderExperienceRealityContinuityContract {

    state:

        FounderExperienceState;


    projection:

        FounderRealityProjection;


    synchronized:

        boolean;


    timestamp:

        number;

}