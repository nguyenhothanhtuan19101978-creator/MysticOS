import type {
    FounderExperienceState
} from "../integration/FounderExperienceState";



export interface FounderRealityProjection {

    commandReady: boolean;

    sovereigntyConfirmed: boolean;

    awarenessAvailable: boolean;

    presenceId: string;

    timestamp: number;

}



export class FounderExperienceRealityProjection {


    project(

        state:
            FounderExperienceState

    ): FounderRealityProjection {


        return {

            commandReady:
                state.commandReady,


            sovereigntyConfirmed:
                state.sovereigntyConfirmed,


            awarenessAvailable:
                state.awarenessAvailable,


            presenceId:
    state.presence.founderId,


            timestamp:
                Date.now()

        };

    }

}