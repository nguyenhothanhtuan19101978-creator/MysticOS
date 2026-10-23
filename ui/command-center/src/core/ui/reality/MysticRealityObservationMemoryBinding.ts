// src/core/ui/reality/MysticRealityObservationMemoryBinding.ts


import {
    MysticRealityMemoryReplayAdapter
} from "./MysticRealityMemoryReplayAdapter";



import {
    MysticRealityObservationBus
} from "./MysticRealityObservationBus";



export function bindRealityMemoryReplay(


    bus:

        MysticRealityObservationBus,


    memory:

        MysticRealityMemoryReplayAdapter


){


    return bus.subscribe(


        observation => {


            memory.capture(

                observation

            );


        }


    );


}