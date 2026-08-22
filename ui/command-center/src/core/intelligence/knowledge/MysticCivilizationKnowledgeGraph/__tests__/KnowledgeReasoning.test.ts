import {
describe,
it,
expect
} from "vitest";


import {
CivilizationReasoningRuntime
} from "../reasoning/CivilizationReasoningRuntime";


describe(
"MCK-CIVILIZATION-KNOWLEDGE-GRAPH-003",
()=>{


it(
"creates knowledge inference",
()=>{


const runtime =
new CivilizationReasoningRuntime();


const result =
runtime.reason({

name:
"DependencyImpact",

condition:
"depends_on + changed",

result:
"affected_component_detected"

});



expect(
result.statement
)
.toBe(
"affected_component_detected"
);


});


});
