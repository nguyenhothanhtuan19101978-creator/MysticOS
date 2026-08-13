import type {
RealityExperienceMemoryState
}
from "../RealityExperienceMemoryState";


export class RealityMemoryRuntimeStore {


private memories =
new Map<string, RealityExperienceMemoryState[]>();


store(
memory:RealityExperienceMemoryState
){


const current =
this.memories.get(memory.entityId)
?? [];


current.push(memory);


this.memories.set(
memory.entityId,
current
);


}



history(
entityId:string
){

return this.memories.get(entityId) ?? [];

}


}
