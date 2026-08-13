import {
    describe,
    expect,
    test
}
from "vitest";


import {
    RealityEntityInteractionRuntime
}
from "../RealityEntityInteractionRuntime";


describe(
"MCK-SPATIAL-REALITY-003.3",
()=>{


test(
"entity interaction runtime",
()=>{


const runtime =
    new RealityEntityInteractionRuntime();



runtime.register({

    entityId:"realm-core",

    canObserve:true,

    canInteract:true,

    interactionModes:[
        "observe",
        "activate"
    ]

});


expect(
    runtime.interact(
        "realm-core",
        "activate"
    )
)
.toBe(true);



expect(
    runtime.getState()[0]
    .lastInteraction
)
.toBe("activate");


});


});
