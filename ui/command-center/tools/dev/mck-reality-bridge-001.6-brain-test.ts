import {
    MysticBrainObservationConsumer
} from "../../src/core/intelligence/brain/runtime/MysticBrainObservationConsumer";



const brain =

    new MysticBrainObservationConsumer();



const result =

    brain.consume({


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



if(

    result.health !== "HEALTHY"

){

    throw new Error(

        "Brain observation failed"

    );

}



if(

    result.detectedLayers.length !== 5

){

    throw new Error(

        "Layer detection failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-001.6 PASS"

);



console.log(

    JSON.stringify(

        result,

        null,

        2

    )

);