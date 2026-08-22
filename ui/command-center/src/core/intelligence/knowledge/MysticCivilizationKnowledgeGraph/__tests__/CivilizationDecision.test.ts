import {
describe,
it,
expect
} from "vitest";


import {
CivilizationDecisionRuntime
} from "../decision/CivilizationDecisionRuntime";


describe(
"MCK-CIVILIZATION-KNOWLEDGE-GRAPH-004",
()=>{


it(
"creates intelligence decision",
()=>{


const runtime =
new CivilizationDecisionRuntime();


const result =
runtime.decide({

subject:
"RealityRenderer",

insight:
"dependency changed",

risk:
"architecture drift"

});


expect(
result.priority
)
.toBe(
"high"
);


});


});
