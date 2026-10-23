
import type {
TempleRealityEvent
}
from "../TempleRealityEvent";


export class TemplePerceptionEngine {


observe(
event:TempleRealityEvent
){

return {

signal:event.type,

source:event.source,

timestamp:event.timestamp

};

}


}

