// src/core/ui/reality/MysticRealityEvidenceStreamAdapter.ts


import type {
    MysticRealityEvidenceBindingContract
} from "./MysticRealityEvidenceBindingContract";


import {
    MysticRealityObservationBus
} from "./MysticRealityObservationBus";



export class MysticRealityEvidenceStreamAdapter {



    private readonly bus:

        MysticRealityObservationBus;



    constructor(

        bus:

            MysticRealityObservationBus

    ){

        this.bus = bus;

    }



    publish(

        evidence:

            MysticRealityEvidenceBindingContract

    ){


        this.bus.publish({

            realityId:

                "mystic-reality-runtime",



            state: {


                canvas:

                    "active",



                layers: [

                    evidence.source,

                    evidence.eventType

                ]


            },


            timestamp:

                evidence.timestamp


        });


    }


}