import {
    describe,
    it,
    expect
}
from "vitest";


import {
    MysticObservationBus
}
from "./MysticObservationBus";


import {
    MysticEventBus
}
from "../events/MysticEventBus";



describe(
"MysticObservationBus",
()=>{


it(
"publishes observation events",
()=>{


const eventBus =
new MysticEventBus();



let received =
false;



eventBus.subscribe(
"OBSERVATION_CREATED",
()=>{

received=true;

}
);



const observer =
new MysticObservationBus(eventBus);



observer.observe({

observer:
"MysticEyes",


category:
"ARCHITECTURE",


subject:
"MysticOS",


evidence:
{
status:"verified"
}

});



expect(received)
.toBe(true);



});



});