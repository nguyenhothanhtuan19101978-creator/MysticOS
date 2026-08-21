// src/core/ui/reality/MysticRealityObservationRuntime.ts


import {
    MysticRealityObservationBus
} from "./MysticRealityObservationBus";


import {
    MysticEyesObservationAdapter
} from "../../intelligence/eye/runtime/MysticEyesObservationAdapter";


import {
    MysticBrainObservationConsumer
} from "../../intelligence/brain/runtime/MysticBrainObservationConsumer";



export class MysticRealityObservationRuntime {



    private readonly bus:
        MysticRealityObservationBus;


    private readonly eyes:
        MysticEyesObservationAdapter;


    private readonly brain:
        MysticBrainObservationConsumer;



    private unsubscribe:
        (() => void) | null = null;



    constructor(

        bus:
            MysticRealityObservationBus,


        eyes:
            MysticEyesObservationAdapter,


        brain:
            MysticBrainObservationConsumer

    ){

        this.bus = bus;

        this.eyes = eyes;

        this.brain = brain;

    }




    activate(){


        this.unsubscribe =

            this.bus.subscribe(

                observation => {


                    this.eyes.observe(

                        observation

                    );


                    this.brain.consume(

                        observation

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