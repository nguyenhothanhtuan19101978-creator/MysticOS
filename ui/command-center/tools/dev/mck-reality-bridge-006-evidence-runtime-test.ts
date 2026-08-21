import {
    MysticRealityObservationBus
} from "../../src/core/ui/reality/MysticRealityObservationBus";


import {
    MysticRealityEvidenceStream
} from "../../src/core/ui/reality/MysticRealityEvidenceStream";


import {
    MysticRealityEvidenceBuilder
} from "../../src/core/ui/reality/MysticRealityEvidenceBuilder";


import {
    MysticRealityEvidenceRuntime
} from "../../src/core/ui/reality/MysticRealityEvidenceRuntime";



const bus =

    new MysticRealityObservationBus();



const stream =

    new MysticRealityEvidenceStream();



const builder =

    new MysticRealityEvidenceBuilder();



let received = false;



stream.subscribe(

    evidence => {


        if(

            evidence.realityId ===

            "mystic-living-reality"

        ){

            received = true;

        }


    }

);



const runtime =

    new MysticRealityEvidenceRuntime(

        bus,

        stream,

        builder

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



if(!received){

    throw new Error(

        "Evidence stream activation failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-006 PASS"

);