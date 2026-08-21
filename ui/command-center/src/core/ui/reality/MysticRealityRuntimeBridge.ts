// src/core/ui/reality/MysticRealityRuntimeBridge.ts


import {
    MysticRealityRuntimeRegistry
} from "./MysticRealityRuntimeRegistry";


import {
    MysticRealityObservationBus
} from "./MysticRealityObservationBus";



export class MysticRealityRuntimeBridge {



    private readonly registry:
        MysticRealityRuntimeRegistry;


    private readonly bus:
        MysticRealityObservationBus;



    constructor(

        registry:
            MysticRealityRuntimeRegistry,


        bus:
            MysticRealityObservationBus

    ){

        this.registry = registry;

        this.bus = bus;

    }




    sync(){


        const reality =

            this.registry.getCurrentReality();



        if(!reality){

            return null;

        }



        this.bus.publish(

            reality

        );



        return reality;


    }


}