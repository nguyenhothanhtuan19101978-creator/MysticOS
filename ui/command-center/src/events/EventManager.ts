import {
MysticEventBus
}
from "./EventBus";


export function SystemEvent(
message:string
){


MysticEventBus.emit({

type:
"SYSTEM_READY",


message,


timestamp:
Date.now()


});


}
