import {
    describe,
    expect,
    it
}
from "vitest";


import {
    MysticOSTempleInteractionGateway
}
from "../MysticOSTempleInteractionGateway";



describe(
"MCK-UI-INTERACTION-001.2 Temple Gateway",
()=>{


it(
"creates temple open surface event",
()=>{


const gateway =
new MysticOSTempleInteractionGateway();



const event =
gateway.openSurface(
"RUNTIME"
);



expect(event.action)
.toBe(
"OPEN_SURFACE"
);



expect(event.target)
.toBe(
"RUNTIME"
);



expect(event.source)
.toBe(
"MYSTIC_TEMPLE"
);



});



it(
"creates focus event",
()=>{


const gateway =
new MysticOSTempleInteractionGateway();



const event =
gateway.focusSurface(
"INTELLIGENCE"
);



expect(event.action)
.toBe(
"FOCUS_SURFACE"
);



});


});