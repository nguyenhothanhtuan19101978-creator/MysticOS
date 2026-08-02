import {
    runtimeEventStore
} from "../../../src/core/events/RuntimeEventStore";


import {
    RuntimeRegistry
} from "../../../src/core/runtime/RuntimeRegistry";


import {
    RuntimeSelfHealingEngine
} from "../../../src/core/runtime/RuntimeSelfHealingEngine";


import {
    RuntimeHealingManager
} from "../../../src/core/runtime/RuntimeHealingManager";



console.log(
    "🚀 Runtime Healing Intelligence Integration Test"
);



console.log(
    "\nSTEP 1: Prepare Runtime Healing"
);



runtimeEventStore
    .list()
    .length;



const registry =
    new RuntimeRegistry();



const engine =
    new RuntimeSelfHealingEngine(
        registry
    );


const manager =
    new RuntimeHealingManager(
        registry,
        engine
    );



console.log(
    "\nSTEP 2: Execute Healing"
);



const result =
    await manager.heal();



console.log(
    result
);



console.log(
    "\nSTEP 3: Verify Runtime Event Store"
);



const events =
    runtimeEventStore.latest();



const healingEvent =
    events.find(
        event =>
            event.type ===
            "RUNTIME_HEALING_EXECUTION"
    );



console.log(
    healingEvent
);



if(
    !healingEvent
){

    throw new Error(
        "Runtime healing event not found"
    );

}



if(
    healingEvent.source !==
    "RuntimeHealingManager"
){

    throw new Error(
        "Invalid healing event source"
    );

}



console.log(
    "\nSTATUS: PASS"
);