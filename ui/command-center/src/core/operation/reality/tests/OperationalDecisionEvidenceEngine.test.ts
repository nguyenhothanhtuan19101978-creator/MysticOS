import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalDecisionEvidenceEngine
}
from "../engine/OperationalDecisionEvidenceEngine";



describe(
"MCK-OPERATION-002.4 Operational Decision Evidence Layer",
()=>{


it(
"generate critical evidence when anomaly and risk forecast exist",
()=>{


const engine =
new OperationalDecisionEvidenceEngine();



const result =
engine.generate(
true,
"RISK"
);



expect(result)
.toBe("CRITICAL");


});


});
