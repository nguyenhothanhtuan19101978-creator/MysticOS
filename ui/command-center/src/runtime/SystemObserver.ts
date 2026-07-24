import {
MysticEventBus
}
from "../events/EventBus";
import type {
MysticEvent
}
from "../events/EventTypes";

export function StartObserver(){


MysticEventBus.subscribe(

(event:MysticEvent)=>{


console.log(

"👁 Observer:",
event.message

);


}

);


}
