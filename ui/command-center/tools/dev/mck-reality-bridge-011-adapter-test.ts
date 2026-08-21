import {
    createMysticRealityExistingIntelligenceMap
} from "../../src/core/ui/reality/MysticRealityExistingIntelligenceMap";



const registry =

    createMysticRealityExistingIntelligenceMap();



const connected =

    registry.connected();



if(

    connected.length !== 3

){

    throw new Error(

        "Reality intelligence adapters incomplete"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-011 PASS"

);



console.log(

    JSON.stringify(

        connected,

        null,

        2

    )

);