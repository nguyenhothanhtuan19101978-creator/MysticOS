import type {
RealityExperienceMemoryState
}
from "../RealityExperienceMemoryState";


export class RealityMemoryQueryEngine {


static latest(
memories:RealityExperienceMemoryState[]
){

return memories
.sort(
(a,b)=>b.timestamp-a.timestamp
)[0];

}

}
