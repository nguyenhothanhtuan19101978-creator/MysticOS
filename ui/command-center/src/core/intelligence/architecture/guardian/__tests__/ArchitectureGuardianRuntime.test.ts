import {
describe,
expect,
test
}
from "vitest";


import {
ArchitectureCapabilityRegistry
}
from "../registry/ArchitectureCapabilityRegistry";


import {
ArchitectureGuardianRuntime
}
from "../ArchitectureGuardianRuntime";



describe(
"Architecture Guardian",

()=>{


test(
"blocks duplicate capability creation",

()=>{


const registry =
new ArchitectureCapabilityRegistry();


registry.register({

name:
"Mystic Eye Runtime Observation",

owner:
"Mystic Eyes",

location:
"eye/runtime",

tags:[
"observation"
]

});



const guardian =
new ArchitectureGuardianRuntime(
registry
);



const result =
guardian.evaluate({

capability:
"Observation",

intent:
"create"

});



expect(
result.action
)
.toBe(
"EXTEND"
);


});


});