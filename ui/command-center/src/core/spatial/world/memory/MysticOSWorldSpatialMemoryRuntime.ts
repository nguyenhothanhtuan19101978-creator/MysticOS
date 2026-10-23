import type {
MysticOSWorldSpatialMemoryContract
}
from "./MysticOSWorldSpatialMemoryContract";


export class MysticOSWorldSpatialMemoryRuntime {


private memories =
new Map<
string,
MysticOSWorldSpatialMemoryContract[]
>();



remember(
memory:MysticOSWorldSpatialMemoryContract
){

const current =
this.memories.get(
memory.worldId
)
??
[];


current.push(
memory
);


this.memories.set(
memory.worldId,
current
);

}



recall(
worldId:string
){

return this.memories.get(worldId)
??
[];

}



all(){

return Array.from(
this.memories.entries()
);

}


}
