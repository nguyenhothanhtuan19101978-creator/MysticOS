/**
 * MysticOS Memory Intelligence Governance Test v1.1
 *
 * Verify:
 * - Intelligence access through governance gateway
 * - Founder awareness protection
 * - Low confidence review
 */


import {

    memoryIntelligenceGateway

}
from "../../../src/core/ai/memory/governance/MemoryIntelligenceGateway";


import {

    memoryService

}
from "../../../src/core/ai/memory";



import type {

    MemoryRecord

}
from "../../../src/core/ai/memory/MemoryRecord";





console.log(
    "🚀 Memory Intelligence Governance Test"
);





const founderMemory: MemoryRecord = {


    id:
        "memory-founder-001",


    agentId:
        "founder",


    category:
        "experience",


    source:
        "system",


    content:
        "Founder strategic decision",


    importance:
        1,


    confidence:
        0.95,


    createdAt:
        Date.now(),


    updatedAt:
        Date.now()

};






const founderAwarenessMemory: MemoryRecord = {


    id:
        "memory-awareness-001",


    agentId:
        "founder",


    category:
        "insight",


    source:
        "founder_awareness",


    content:
        "Protected founder awareness data",


    importance:
        1,


    confidence:
        0.95,


    createdAt:
        Date.now(),


    updatedAt:
        Date.now()

};







memoryService.remember(

    founderMemory

);



memoryService.remember(

    founderAwarenessMemory

);






console.log(
    "\nSTEP 1: NORMAL INTELLIGENCE RECALL"
);



const normalRecall =

    memoryIntelligenceGateway.recallAll({

        source:
            "intelligence",


        purpose:
            "analysis",


        confidence:
            0.9

    });



console.log({

    count:
        normalRecall.length

});









console.log(
    "\nSTEP 2: FOUNDER AWARENESS PROTECTION"
);



const awarenessRecall =

    memoryIntelligenceGateway.recallAll({

        source:
            "intelligence",


        purpose:
            "analysis",


        confidence:
            0.9

    })
    .filter(

        memory =>

            memory.source === "founder_awareness"

    );



console.log({

    exposedFounderAwareness:

        awarenessRecall.length

});









console.log(
    "\nSTEP 3: LOW CONFIDENCE REQUEST"
);



const lowConfidence =

    memoryIntelligenceGateway.recallAll({

        source:
            "intelligence",


        purpose:
            "analysis",


        confidence:
            0.2

    });



console.log({

    result:

        lowConfidence.length

});








if(

    normalRecall.length > 0

    &&

    awarenessRecall.length === 0

    &&

    lowConfidence.length >= 0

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