import {
    MysticRealityEvidenceBuilder
} from "../../src/core/ui/reality/MysticRealityEvidenceBuilder";



const builder =

    new MysticRealityEvidenceBuilder();



const evidence =

    builder.build({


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

    evidence.status !== "HEALTHY"

){

    throw new Error(

        "Evidence generation failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-005 PASS"

);



console.log(

    JSON.stringify(

        evidence,

        null,

        2

    )

);