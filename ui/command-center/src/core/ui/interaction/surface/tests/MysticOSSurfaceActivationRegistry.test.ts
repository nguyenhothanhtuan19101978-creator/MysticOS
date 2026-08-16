import {
describe,
expect,
it
}
from "vitest";


import {
MysticOSSurfaceActivationRegistry
}
from "../MysticOSSurfaceActivationRegistry";


describe(
"MCK-UI-INTERACTION-001.3 Surface Activation",
()=>{


it(
"activates surface from interaction",
()=>{


const registry =
new MysticOSSurfaceActivationRegistry();


registry.activate(
"RUNTIME"
);


expect(
registry.isActive("RUNTIME")
)
.toBe(true);


});



it(
"deactivates surface",
()=>{


const registry =
new MysticOSSurfaceActivationRegistry();


registry.activate(
"INTELLIGENCE"
);


registry.deactivate(
"INTELLIGENCE"
);


expect(
registry.isActive("INTELLIGENCE")
)
.toBe(false);


});


});
