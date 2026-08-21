import {
    MysticRealityObservationBus
} from "../../src/core/ui/reality/MysticRealityObservationBus";


import {
    MysticRealityObservationRuntime
} from "../../src/core/ui/reality/MysticRealityObservationRuntime";


import {
    MysticEyesObservationAdapter
} from "../../src/core/intelligence/eye/runtime/MysticEyesObservationAdapter";


import {
    MysticBrainObservationConsumer
} from "../../src/core/intelligence/brain/runtime/MysticBrainObservationConsumer";



const bus =

    new MysticRealityObservationBus();



const eyes =

    new MysticEyesObservationAdapter();



const brain =

    new MysticBrainObservationConsumer();



const runtime =

    new MysticRealityObservationRuntime(

        bus,

        eyes,

        brain

    );



runtime.activate();



bus.publish({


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



const brainState =

    brain.getLatestObservation();



if(!brainState){

    throw new Error(

        "Brain did not receive observation"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-004 PASS"

);


console.log(

    JSON.stringify(

        brainState,

        null,

        2

    )

);