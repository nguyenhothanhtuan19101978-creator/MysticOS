import {
  describe,
  expect,
  it
} from "vitest";


import {
  RepairSimulationEngine
} from "../repair/simulation/RepairSimulationEngine";


import {
  ApprovalGate
} from "../repair/simulation/ApprovalGate";



describe(
"MCK-EYE-INTELLIGENCE-003.6 Repair Simulation Gate",
()=>{


it(
"simulates repair without applying changes",
()=>{


const engine =
 new RepairSimulationEngine();


const result =
 engine.simulate(
 {
   id:"repair-001",

   issue:
   "DEPENDENCY_VIOLATION",

   severity:
   "HIGH",

   strategy:
   "CREATE_ADAPTER" as Parameters<RepairSimulationEngine["simulate"]>[0]["strategy"],

   summary:
   "Create runtime adapter",

   evidence:[],

   confidence:
   {
    score:92,
    level:"HIGH"
   },

   approved:false
 }
);



expect(
 result.success
)
.toBe(true);



expect(
 result.runtimeImpact
)
.toBe(
"WARNING"
);



});




it(
"creates founder approval request",
()=>{


const gate =
 new ApprovalGate();



const decision =
 gate.requestApproval(
 {
  id:"repair-002"
 } as unknown as Parameters<ApprovalGate["requestApproval"]>[0]
);



expect(
 decision.status
)
.toBe(
"PENDING"
);


expect(
 decision.approvedBy
)
.toBe(
"FOUNDER"
);



});


});
