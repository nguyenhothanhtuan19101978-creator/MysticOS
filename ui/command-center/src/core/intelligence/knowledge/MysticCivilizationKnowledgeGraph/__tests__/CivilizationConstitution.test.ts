import {
describe,
it,
expect
} from "vitest";


import {
CivilizationConstitutionRuntime
} from "../constitution/CivilizationConstitutionRuntime";


describe(
"MCK-CIVILIZATION-KNOWLEDGE-GRAPH-007",
()=>{


it(
"validates intelligence constitution",
()=>{


const runtime =
new CivilizationConstitutionRuntime();


const result =
runtime.check(

{

principle:
"Evidence First",

requirement:
"evidence"

},

{

evidence:
"runtime observation"

}

);



expect(
result.allowed
)
.toBe(
true
);


});


});
