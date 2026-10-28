/**
 * MCK-EYE-004.1
 *
 * Architecture Memory Graph Test
 */


import {
 ArchitectureMemoryStore
}
from "../../src/core/intelligence/eye/architecture/memory/ArchitectureMemoryStore";



const store =
new ArchitectureMemoryStore();



store.saveNode({

 id:
 "node-file-mutation",


 name:
 "FileMutationBoundaryEngine",


 path:
 "architecture/mutation/FileMutationBoundaryEngine.ts",


 type:
 "FILE",


 healthScore:
 77.5,


 observations:
 3,


 lastSeen:
 new Date().toISOString()

});



store.saveEdge({

 from:
 "node-file-mutation",


 to:
 "node-executor",


 relation:
 "REPAIRED_BY",


 createdAt:
 new Date().toISOString()

});



console.log(

JSON.stringify(
 store.snapshot(),
 null,
 2
)

);