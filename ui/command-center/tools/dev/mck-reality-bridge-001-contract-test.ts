import type {
    MysticRealityObservationContract
} from "../../src/core/ui/reality/MysticRealityObservationContract";


const snapshot: MysticRealityObservationContract = {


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


};


console.log(
    JSON.stringify(
        snapshot,
        null,
        2
    )
);