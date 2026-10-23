import {
    describe,
    expect,
    it
}
from "vitest";


import {
    createMysticOSInteractionEvent
}
from "../MysticOSInteractionFactory";


import {
    MysticOSInteractionRegistry
}
from "../MysticOSInteractionRegistry";



describe(
"MCK-UI-INTERACTION-001.1",
()=>{


it(
"creates interaction event",
()=>{


const event =
createMysticOSInteractionEvent(
    "OPEN_SURFACE",
    "TEMPLE",
    "FOUNDER_BUTTON"
);


expect(event.target)
.toBe("TEMPLE");


expect(event.action)
.toBe("OPEN_SURFACE");


});




it(
"dispatches event to target",
()=>{


let received=false;


const registry =
new MysticOSInteractionRegistry();



registry.register(
"TEMPLE",
()=>{

received=true;

}
);



registry.dispatch({

id:"test",

action:"OPEN_SURFACE",

target:"TEMPLE",

source:"TEST",

timestamp:Date.now()

});



expect(received)
.toBe(true);



});


});