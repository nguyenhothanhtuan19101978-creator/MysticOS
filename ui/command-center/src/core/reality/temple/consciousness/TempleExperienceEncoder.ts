
import type {
TempleRealityEvent
}
from "../TempleRealityEvent";


export class TempleExperienceEncoder {


encode(
event:TempleRealityEvent
){


return {


id:
crypto.randomUUID(),


eventType:
event.type,


emotion:
"CURIOUS",


importance:
0.5,


timestamp:
Date.now(),


context:
event.payload


};


}


}

