/**
 * Runtime Healing Memory Adapter Test
 *
 * Verify:
 * Healing Events
 *        |
 *        v
 * Memory Adapter
 */


import {
    RuntimeRegistry
} from "../../../src/core/runtime/RuntimeRegistry";


import {
    RuntimeHealingIntelligenceService
} from "../../../src/core/runtime/RuntimeHealingIntelligenceService";


import {
    RuntimeHealingManager
} from "../../../src/core/runtime/RuntimeHealingManager";


import {
    RuntimeSelfHealingEngine
} from "../../../src/core/runtime/RuntimeSelfHealingEngine";


import {
    RuntimeHealingMemoryAdapter
} from "../../../src/core/runtime/RuntimeHealingMemoryAdapter";



console.log(
    "🚀 Runtime Healing Memory Adapter Test"
);





console.log(
    "\nSTEP 1: Generate Healing Events"
);



const registry =
    new RuntimeRegistry();



const intelligence =
    new RuntimeHealingIntelligenceService(
        registry
    );



const engine =
    new RuntimeSelfHealingEngine();



const manager =
    new RuntimeHealingManager(
        registry,
        engine
    );




intelligence.heal();


await manager.heal();







console.log(
    "\nSTEP 2: Capture Healing Memory"
);



const adapter =
    new RuntimeHealingMemoryAdapter();



const memory =
    adapter.capture();



console.log(
    memory
);







console.log(
    "\nSTEP 3: Verify Memory"
);



if(memory.length < 2){

    throw new Error(
        "Healing memory incomplete"
    );

}



console.log(
    "\nMemory Count:",
    adapter.count()
);



console.log(
    "\nSTATUS: PASS"
);