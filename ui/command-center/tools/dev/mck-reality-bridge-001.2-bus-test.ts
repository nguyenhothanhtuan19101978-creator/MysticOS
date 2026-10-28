import type {
    MysticRealityObservationContract
} from "../../src/core/ui/reality/MysticRealityObservationContract";


import {
    MysticRealityObservationBus
} from "../../src/core/ui/reality/MysticRealityObservationBus";



const bus =

    new MysticRealityObservationBus();



let received:

    MysticRealityObservationContract | null

        = null;



bus.subscribe(

    observation => {

        received = observation;

    }

);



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



if(!received){

    throw new Error(

        "Observation Bus failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-001.2 PASS"

);


console.log(

    JSON.stringify(

        received,

        null,

        2

    )

);