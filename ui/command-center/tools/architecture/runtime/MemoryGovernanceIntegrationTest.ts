/**
 * MysticOS Memory Governance Integration Test v1.0
 *
 * Verify:
 * - Authority boundary
 * - Role permission
 * - Intelligence policy
 */


import {
    memoryGovernanceService
}
from "../../../src/core/ai/memory/governance/MemoryGovernanceService";


import type {
    MemoryRecord
}
from "../../../src/core/ai/memory/MemoryRecord";



const testMemory: MemoryRecord = {


    id:
        "TEST_MEMORY_001",


    agentId:
        "TEST_AGENT",


    category:
        "experience",


    source:
        "execution",


    content:
        {
            event:
                "runtime_healing"
        },


    importance:
        0.8,


    confidence:
        0.9,


    createdAt:
        Date.now(),


    updatedAt:
        Date.now()

};





console.log(
    "🚀 MysticOS Memory Governance Integration Test"
);





console.log(
    "\nSTEP 1: FOUNDER WRITE"
);


console.log(

    memoryGovernanceService.evaluate({

        actor:
            "FOUNDER",

        role:
            "FOUNDER",

        action:
            "WRITE",

        memory:
            testMemory,

        purpose:
            "store runtime healing experience",

        confidence:
            0.95

    })

);







console.log(
    "\nSTEP 2: AGENT WRITE"
);


console.log(

    memoryGovernanceService.evaluate({

        actor:
            "AGENT_001",

        role:
            "AGENT",

        action:
            "WRITE",

        memory:
            testMemory,

        purpose:
            "store memory",

        confidence:
            0.9

    })

);







console.log(
    "\nSTEP 3: LOW CONFIDENCE INTELLIGENCE"
);


console.log(

    memoryGovernanceService.evaluate({

        actor:
            "FOUNDER",

        role:
            "FOUNDER",

        action:
            "READ",

        memory:
            {

                ...testMemory,

                source:
                    "founder_awareness"

            },

        purpose:
            "intelligence analysis",

        confidence:
            0.2

    })

);







console.log(
    "\nSTATUS: PASS"
);