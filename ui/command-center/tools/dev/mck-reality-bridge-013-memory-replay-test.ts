import {
    MysticRealityObservationBus
} from "../../src/core/ui/reality/MysticRealityObservationBus";


import {
    MysticRealityMemoryReplayAdapter
} from "../../src/core/ui/reality/MysticRealityMemoryReplayAdapter";


import {
    bindRealityMemoryReplay
} from "../../src/core/ui/reality/MysticRealityObservationMemoryBinding";



const bus =

    new MysticRealityObservationBus();



const memory =

    new MysticRealityMemoryReplayAdapter();



bindRealityMemoryReplay(

    bus,

    memory

);



bus.publish({

    realityId:

        "reality-test",


    state: {


        canvas:

            "active",


        layers:[

            "TEMPLE",

            "FOUNDER"

        ]


    },


    timestamp:

        Date.now()


});



const replay =

    memory.replay();



if(

    replay.length !== 1

){

    throw new Error(

        "Reality memory replay binding failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-013 PASS"

);