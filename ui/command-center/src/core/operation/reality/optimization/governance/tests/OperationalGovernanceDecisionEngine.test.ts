import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalGovernanceDecisionEngine
}
from "../engine/OperationalGovernanceDecisionEngine";



describe(
"MCK-OPERATION-004.4 Operational Governance Decision Layer",
()=>{


it(
"approve evidence based recommendation",
()=>{


const engine =
new OperationalGovernanceDecisionEngine();



const result =
engine.evaluate({


routeId:
"MST-02",


confidence:
0.95,


evidence:
[

"STABLE_OPERATION",

"LOW_RISK_SCENARIO"

]


});



expect(result.decision)
.toBe("ALLOW");



expect(result.requiresHumanApproval)
.toBe(true);



});


});
