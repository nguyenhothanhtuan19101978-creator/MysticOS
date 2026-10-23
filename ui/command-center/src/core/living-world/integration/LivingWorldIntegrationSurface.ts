
import type {
TempleRealityEvent
}
from "../../reality/temple/TempleRealityEvent";


export class LivingWorldIntegrationSurface {


private listeners:
Array<
(event:TempleRealityEvent)=>void
>
=[];



subscribe(
listener:(event:TempleRealityEvent)=>void
){

this.listeners.push(listener);

}



emit(
event:TempleRealityEvent
){

for(
const listener of this.listeners
){

listener(event);

}

}


}


