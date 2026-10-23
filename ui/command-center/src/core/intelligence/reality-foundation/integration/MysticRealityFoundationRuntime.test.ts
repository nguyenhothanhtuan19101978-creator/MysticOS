import {
    describe,
    it,
    expect
}
from "vitest";


import {
    MysticEventBus
}
from "../events/MysticEventBus";


import {
    MysticObservationBus
}
from "../observation/MysticObservationBus";


import {
    MysticRealityFoundationRuntime
}
from "./MysticRealityFoundationRuntime";



describe(
"MysticRealityFoundationRuntime",
()=>{


it(
"connects observation to reality state",
()=>{


const eventBus =
new MysticEventBus();



const observationBus =
new MysticObservationBus(
    eventBus
);



const runtime =
new MysticRealityFoundationRuntime(
    observationBus
);



const state =
runtime.observe({

observer:
"MysticEyes",


category:
"RUNTIME",


subject:
"MysticOS",


evidence:
{
status:
"online"
}

});



expect(
state.intelligence.activeModule
)
.toBe(
"MysticEyes"
);



expect(
runtime.getState()
.timestamp
)
.toBeDefined();


});


});