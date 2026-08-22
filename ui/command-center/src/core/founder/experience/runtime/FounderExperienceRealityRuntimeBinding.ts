import {
    FounderExperienceRealityProjection
}
from "../projection/FounderExperienceRealityProjection";


import type {
    FounderExperienceState
}
from "../integration/FounderExperienceState";



export interface FounderExperienceRealityRuntimeState {

    presenceId: string;

    commandReady: boolean;

    sovereigntyConfirmed: boolean;

    awarenessAvailable: boolean;

    timestamp: number;

}

export interface FounderRealityRuntimeBindingState {

    founderId:

        string;


    realityMode:

        string;


    commandVisible:

        boolean;


    timestamp:

        number;

}

export class FounderExperienceRealityRuntimeBinding {


    private readonly projection =
        new FounderExperienceRealityProjection();



    bind(

        state:
            FounderExperienceState

    ): FounderExperienceRealityRuntimeState {


        const reality =
            this.projection.project(state);



        return {

            presenceId:
                reality.presenceId,


            commandReady:
                reality.commandReady,


            sovereigntyConfirmed:
                reality.sovereigntyConfirmed,


            awarenessAvailable:
                reality.awarenessAvailable,


            timestamp:
                reality.timestamp

        };

    }

}