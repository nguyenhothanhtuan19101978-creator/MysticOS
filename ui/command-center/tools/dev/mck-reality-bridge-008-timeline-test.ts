import {
    MysticRealityMemoryStore
} from "../../src/core/ui/reality/MysticRealityMemoryStore";


import {
    MysticRealityTimelineReplay
} from "../../src/core/ui/reality/MysticRealityTimelineReplay";



const store =

    new MysticRealityMemoryStore();



store.store({


    evidenceId:

        "evidence-001",


    realityId:

        "mystic-living-reality",


    status:

        "HEALTHY",


    layers:

    [

        "Temple",

        "Founder",

        "Energy"

    ],


    observers:
    {

        eyes:true,

        brain:true

    },


    timestamp:

        Date.now()


});



const replay =

    new MysticRealityTimelineReplay(

        store

    );



const timeline =

    replay.replay(

        "mystic-living-reality"

    );



if(

    timeline.events.length !== 1

){

    throw new Error(

        "Timeline replay failed"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-008 PASS"

);


console.log(

    JSON.stringify(

        timeline,

        null,

        2

    )

);