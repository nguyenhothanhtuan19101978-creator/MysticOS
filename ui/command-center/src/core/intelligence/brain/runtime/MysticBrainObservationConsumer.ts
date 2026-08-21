// src/core/intelligence/brain/runtime/MysticBrainObservationConsumer.ts


import type {
    MysticRealityObservationContract
} from "../../../ui/reality/MysticRealityObservationContract";



export interface MysticBrainObservationState {


    realityId: string;


    health:

        | "HEALTHY"

        | "DEGRADED"

        | "INACTIVE";



    detectedLayers: string[];


    observedAt: number;


}




export class MysticBrainObservationConsumer {



    private latestObservation:

        MysticBrainObservationState | null = null;



    consume(

        observation:

            MysticRealityObservationContract

    ){


        this.latestObservation = {


            realityId:

                observation.realityId,



            health:

                observation.state.canvas === "active"

                    ? "HEALTHY"

                    : "INACTIVE",



            detectedLayers:

                observation.state.layers,



            observedAt:

                observation.timestamp


        };



        return this.latestObservation;


    }




    getLatestObservation(){


        return this.latestObservation;


    }



}