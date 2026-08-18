/**
 * MCK-EYE-003.6
 *
 * Simulation Test
 */


import {
 RepairSimulationEngine
}
from "../../src/core/intelligence/eye/architecture/approval/RepairSimulationEngine";


import {
 RepairApprovalGate
}
from "../../src/core/intelligence/eye/architecture/approval/RepairApprovalGate";



const repair:any={


 id:"repair-test-001",


 targetFile:

 "src/core/intelligence/eye/architecture/mutation/FileMutationBoundaryEngine.ts",


 action:{

  type:"RESTORE_FILE"

 },


 confidence:0.85


};



const simulation =
new RepairSimulationEngine()
.simulate(repair);



console.log(
JSON.stringify(
 simulation,
 null,
 2
)
);



const decision =
new RepairApprovalGate()
.evaluate(
 simulation
);



console.log(
JSON.stringify(
 decision,
 null,
 2
)
);