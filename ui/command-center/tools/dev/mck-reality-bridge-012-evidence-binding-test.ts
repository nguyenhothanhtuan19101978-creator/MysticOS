import {
    MysticRealityObservationBus
} from "../../src/core/ui/reality/MysticRealityObservationBus";


import {
    MysticRealityEvidenceStreamAdapter
} from "../../src/core/ui/reality/MysticRealityEvidenceStreamAdapter";


import {
    createRealityRuntimeEvidence
} from "../../src/core/ui/reality/MysticRealityRuntimeEvidenceProducer";



const bus =

    new MysticRealityObservationBus();



let received = false;



bus.subscribe(

    () => {


        received = true;


    }

);



const adapter =

    new MysticRealityEvidenceStreamAdapter(

        bus

    );



adapter.publish(

    createRealityRuntimeEvidence(

        "REALITY_HEALTH_CHECK",

        {

            status:

                "HEALTHY"

        }

    )

);



if(

    !received

){

    throw new Error(

        "Evidence stream binding failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-012 PASS"

);