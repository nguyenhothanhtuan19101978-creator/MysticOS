import {
describe,
expect,
it
}
from "vitest";


import {
MysticOSUserCommandInputBridge
}
from "../MysticOSUserCommandInputBridge";


import {
mapCommandToInteraction
}
from "../MysticOSCommandInteractionAdapter";



describe(
"MCK-UI-INTERACTION-001.4 User Command Input Bridge",
()=>{


it(
"creates user command",
()=>{


const bridge =
new MysticOSUserCommandInputBridge();



const command =
bridge.receive(
"CLICK",
"RUNTIME",
"TEMPLE_BUTTON"
);



expect(command.type)
.toBe("CLICK");


expect(command.target)
.toBe("RUNTIME");


});




it(
"maps OPEN command to interaction",
()=>{


const bridge =
new MysticOSUserCommandInputBridge();


const command =
bridge.receive(
"OPEN",
"INTELLIGENCE",
"TEMPLE"
);



const event =
mapCommandToInteraction(command);



expect(event.action)
.toBe(
"OPEN_SURFACE"
);



});


});