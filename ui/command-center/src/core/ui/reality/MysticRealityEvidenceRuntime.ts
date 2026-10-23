// src/core/ui/reality/MysticRealityEvidenceRuntime.ts


import {
    MysticRealityObservationBus
} from "./MysticRealityObservationBus";


import {
    MysticRealityEvidenceStream
} from "./MysticRealityEvidenceStream";


import {
    MysticRealityEvidenceBuilder
} from "./MysticRealityEvidenceBuilder";



export class MysticRealityEvidenceRuntime {



    private readonly bus:
        MysticRealityObservationBus;



    private readonly stream:
        MysticRealityEvidenceStream;



    private readonly builder:
        MysticRealityEvidenceBuilder;



    private unsubscribe:
        (() => void) | null = null;




    constructor(

        bus:
            MysticRealityObservationBus,


        stream:
            MysticRealityEvidenceStream,


        builder:
            MysticRealityEvidenceBuilder

    ){

        this.bus = bus;

        this.stream = stream;

        this.builder = builder;

    }





    activate(){


        this.unsubscribe =

            this.bus.subscribe(

                observation => {


                    const evidence =

                        this.builder.build(

                            observation

                        );



                    this.stream.publish(

                        evidence

                    );


                }

            );


    }





    deactivate(){


        if(this.unsubscribe){

            this.unsubscribe();

            this.unsubscribe = null;

        }


    }


}