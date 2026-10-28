/**
 * Runtime Healing Constitution Timeline Test
 */



import {

    runtimeHealingConstitutionHeartbeat

}
from "../../../src/core/runtime/RuntimeHealingConstitutionHeartbeat";



import {

    runtimeHealingConstitutionTimeline

}
from "../../../src/core/runtime/RuntimeHealingConstitutionTimeline";







console.log(
    "📜 Runtime Healing Constitution Timeline Test"
);







console.log(
    "\nSTEP 1: CREATE HEARTBEAT HISTORY"
);







runtimeHealingConstitutionHeartbeat

    .pulse(

        1,

        95,

        "NORMAL"

    );



runtimeHealingConstitutionHeartbeat

    .pulse(

        2,

        98,

        "NORMAL"

    );



runtimeHealingConstitutionHeartbeat

    .pulse(

        3,

        99,

        "NORMAL"

    );







console.log(
    "\nSTEP 2: BUILD TIMELINE"
);







const timeline =

    runtimeHealingConstitutionTimeline

        .snapshot();







console.log(timeline);







console.log(
    "\nSTEP 3: VERIFY TIMELINE"
);







if(

    timeline.total === 3 &&

    timeline.latestHealthScore === 99 &&

    timeline.trend === "IMPROVING"

){

    console.log(
        "\nSTATUS: PASS"
    );

}

else {


    console.log(
        "\nSTATUS: FAIL"
    );

}