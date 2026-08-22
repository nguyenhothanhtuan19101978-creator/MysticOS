import type {
    FounderLivingPresenceRuntimeContract
} from "./FounderLivingPresenceRuntimeContract";


import type {
    FounderRealityRuntimeBindingState
} from "./FounderExperienceRealityRuntimeBinding";


export interface FounderLivingPresenceRealityState {

    founderId: string;

    active: boolean;

    realityBound: boolean;

    timestamp: number;

}



export class FounderLivingPresenceRealitySynchronizer {


    synchronize(

        presence:
            FounderLivingPresenceRuntimeContract,

        reality:
            FounderRealityRuntimeBindingState

    ): FounderLivingPresenceRealityState {


        return {

            founderId:
                presence.founderId,


            active:
                presence.active,


            realityBound:
                true,


            timestamp:
                Date.now()

        };

    }

}