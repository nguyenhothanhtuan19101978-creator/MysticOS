/**
 * MCK-BRAIN-ARCH-001.3
 *
 * Root Cause Reasoning Test
 */


import {
 ArchitectureReasoningEngine
}
from "../../src/core/intelligence/brain/architecture/reasoning/ArchitectureReasoningEngine";



const engine =

new ArchitectureReasoningEngine();



const result =

engine.reason(

 "HEALTH_DECAY",


 [

  {
   source:
   "KnowledgeGraph",

   observation:
   "Health decreased repeatedly",

   weight:
   6

  },


  {
   source:
   "RepairHistory",

   observation:
   "Multiple repair attempts",

   weight:
   5

  }


 ]

);



console.log(

JSON.stringify(

result,

null,

2

)

);