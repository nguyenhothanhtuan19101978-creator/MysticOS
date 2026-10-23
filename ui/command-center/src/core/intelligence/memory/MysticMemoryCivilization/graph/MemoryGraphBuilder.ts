import type {
MemoryGraphNode
} from "./MemoryGraphNode";


export class MemoryGraphBuilder {


build(
memory:any
):MemoryGraphNode {


return {

id:
memory.id ??
"MEMORY-NODE",

type:
memory.category ??
"memory",

subject:
memory.subject,

confidence:
memory.confidence ??
0.5

};


}


}
