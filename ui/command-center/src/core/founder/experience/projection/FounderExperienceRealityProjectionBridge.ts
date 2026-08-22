import {
    FounderExperienceRealityProjection
} from "./FounderExperienceRealityProjection";


import type {
    FounderExperienceState
} from "../integration/FounderExperienceState";


export class FounderExperienceRealityProjectionBridge {


    private readonly projection =
        new FounderExperienceRealityProjection();



    project(

        state:
            FounderExperienceState

    ){

        return this.projection.project(
            state
        );

    }

}