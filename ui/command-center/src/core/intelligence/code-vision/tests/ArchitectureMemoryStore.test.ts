import {
    describe,
    expect,
    it
}
from "vitest";


import {
    ArchitectureMemoryStore
}
from "../memory/ArchitectureMemoryStore";



import {
    ArchitectureEvolutionEngine
}
from "../memory/ArchitectureEvolutionEngine";



describe(

"MCK-EYE-INTELLIGENCE-004 Architecture Memory",

()=>{


it(

"stores architecture repair knowledge",

()=>{


const store =
    new ArchitectureMemoryStore();



const engine =
    new ArchitectureEvolutionEngine(
        store
    );



engine.learn({

    id:
    "MCK-EYE-REPAIR-001",


    incident:
    "White Screen",


    detectedIssue:
    "DOM inside R3F Canvas",


    resolution:
    "Separate Reality and UI layers",


    verified:true,


    createdAt:
    new Date().toISOString(),


    pattern:{


        id:
        "R3F-DOM-BOUNDARY",


        name:
        "DOM inside Canvas",


        category:
        "BOUNDARY",


        description:
        "HTML entered Three runtime",


        preventionRule:
        "Canvas accepts only Three objects",


        confidence:
        99

    }


});



const result =
    engine.predict(
        "canvas"
    );



expect(
    result.length
)
.toBe(1);



expect(
    result[0].verified
)
.toBe(true);



});


});