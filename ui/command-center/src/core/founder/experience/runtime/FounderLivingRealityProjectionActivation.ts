/**
 * MCK-FOUNDER-DOMAIN-003.1.17
 *
 * Founder Living Reality Projection Activation
 *
 * Activates the connection between
 * Founder reality projection and living presence runtime.
 *
 * Core runtime boundary only.
 */


import type {
    FounderRealityProjection
} from "../projection/FounderExperienceRealityProjection";


import {
    FounderLivingPresenceRuntimeExposure
} from "./FounderLivingPresenceRuntimeExposure";


import {
    FounderLivingPresenceRealitySynchronizer
} from "./FounderLivingPresenceRealitySynchronizer";



export interface FounderLivingRealityProjectionActivationState {


    activated:

        boolean;


    projection:

        FounderRealityProjection;


    synchronized:

        boolean;


    timestamp:

        number;

}



export class FounderLivingRealityProjectionActivation {



    private readonly exposure:

        FounderLivingPresenceRuntimeExposure;



    private readonly synchronizer:

        FounderLivingPresenceRealitySynchronizer;



    constructor(){


        this.exposure =

            new FounderLivingPresenceRuntimeExposure();



        this.synchronizer =

            new FounderLivingPresenceRealitySynchronizer();


    }




    activate(

        projection:

            FounderRealityProjection

    ):

        FounderLivingRealityProjectionActivationState {



        const presence =

            this.exposure.expose();



        this.synchronizer.synchronize(

            presence,

            {

                founderId:

                    projection.presenceId,


                realityMode:

                    "living-founder-reality",


                commandVisible:

                    projection.commandReady,


                timestamp:

                    Date.now()

            }

        );



        return {


            activated:

                true,


            projection,


            synchronized:

                true,


            timestamp:

                Date.now()


        };


    }


}