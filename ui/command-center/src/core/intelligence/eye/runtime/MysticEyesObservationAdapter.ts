// src/core/intelligence/eye/runtime/MysticEyesObservationAdapter.ts


import type {
    MysticRealityObservationContract
} from "../../../ui/reality/MysticRealityObservationContract";



export interface MysticEyesObservation {


    realityId: string;


    status: string;


    layers: string[];


    observedAt: number;


}




export class MysticEyesObservationAdapter {



    observe(

        reality:

            MysticRealityObservationContract

    ): MysticEyesObservation {



        return {


            realityId:

                reality.realityId,



            status:

                reality.state.canvas === "active"

                    ? "HEALTHY"

                    : "INACTIVE",



            layers:

                reality.state.layers,



            observedAt:

                reality.timestamp


        };


    }


}