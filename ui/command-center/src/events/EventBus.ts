import type {
MysticEvent
}
from "./EventTypes";



type Listener =
(event:MysticEvent)=>void;



class EventBus {


private listeners:Listener[]=[];



subscribe(
listener:Listener
){


this.listeners.push(listener);


}



emit(
event:MysticEvent
){


console.log(
"⚡ EVENT:",
event.message
);



this.listeners.forEach(
listener=>listener(event)
);


}


}


export const MysticEventBus =
new EventBus();
