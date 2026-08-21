import {
    MysticRealityObservationBus
} from "../../src/core/ui/reality/MysticRealityObservationBus";


import {
    MysticRealitySnapshotProvider
} from "../../src/core/ui/reality/MysticRealitySnapshotProvider";


import {
    MysticRealityObservationPublisher
} from "../../src/core/ui/reality/MysticRealityObservationPublisher";



const bus =

    new MysticRealityObservationBus();



const provider =

    new MysticRealitySnapshotProvider(

        "mystic-living-reality"

    );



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



const publisher =

    new MysticRealityObservationPublisher(

        provider,

        bus

    );



publisher.publishSnapshot();



if(!received){

    throw new Error(

        "Observation publisher failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-001.4 PASS"

);