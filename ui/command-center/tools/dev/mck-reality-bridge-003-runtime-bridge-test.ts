import {
    MysticRealityRuntimeRegistry
} from "../../src/core/ui/reality/MysticRealityRuntimeRegistry.ts";

import {
    MysticRealityObservationBus
} from "../../src/core/ui/reality/MysticRealityObservationBus.ts";

import {
    MysticRealityRuntimeBridge
} from "../../src/core/ui/reality/MysticRealityRuntimeBridge.ts";


const registry =

    new MysticRealityRuntimeRegistry();



const bus =

    new MysticRealityObservationBus();



let received = false;



bus.subscribe(

    observation => {


        if(

            observation.realityId ===

            "mystic-living-reality"

        ){

            received = true;

        }


    }

);



registry.register({


    realityId:

        "mystic-living-reality",


    state:
    {

        canvas:

            "active",


        layers:

        [

            "Temple",

            "Founder",

            "Energy",

            "Civilization",

            "Evolution"

        ]

    },


    timestamp:

        Date.now()


});



const bridge =

    new MysticRealityRuntimeBridge(

        registry,

        bus

    );



bridge.sync();



if(!received){

    throw new Error(

        "Runtime bridge failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-003 PASS"

);