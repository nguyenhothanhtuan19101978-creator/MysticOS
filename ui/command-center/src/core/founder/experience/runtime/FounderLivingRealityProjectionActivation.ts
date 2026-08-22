import type {
    FounderRealityProjection
} from "../projection/FounderExperienceRealityProjection";


import type {
    FounderLivingPresenceRuntimeExposure
} from "./FounderLivingPresenceRuntimeExposure";


import type {
    FounderLivingPresenceRealitySynchronizer
} from "./FounderLivingPresenceRealitySynchronizer";


export interface FounderLivingRealityProjectionActivationState {

    activated:

        boolean;


    projection:

        FounderRealityProjection;


    timestamp:

        number;

}



export class FounderLivingRealityProjectionActivation {


    constructor(

        private readonly exposure:
            FounderLivingPresenceRuntimeExposure,


        private readonly synchronizer:
            FounderLivingPresenceRealitySynchronizer

    ){}



    activate(

        projection:
            FounderRealityProjection

    ):

        FounderLivingRealityProjectionActivationState {


        const presence =

            this.exposure.expose();



        this.synchronizer.synchronize(
            presence
        );


        return {


            activated:

                true,


            projection,


            timestamp:

                Date.now()


        };


    }


}