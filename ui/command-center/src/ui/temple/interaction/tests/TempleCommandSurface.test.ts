import {
describe,
expect,
it
}
from "vitest";


import {
templeCommandSurfaces
}
from "../TempleCommandSurfaceProvider";


describe(
"MCK-UI-INTERACTION-001.5 Temple Command Surface",
()=>{


it(
"provides temple commands",
()=>{


expect(
templeCommandSurfaces.length
)
.toBeGreaterThan(0);



expect(
templeCommandSurfaces[0].action
)
.toBe("OPEN");


});


});