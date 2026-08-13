import type {
    TempleRealityEvent
}
from "../TempleRealityEvent";


import type {
    TempleMemoryRecord
}
from "./TempleMemoryRecord";



export class TempleExperienceEncoder {


    encode(
        event:TempleRealityEvent
    ):TempleMemoryRecord{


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