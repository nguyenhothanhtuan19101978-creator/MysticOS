import type {
MemoryGraphNode
} from "./MemoryGraphNode";

import type { MemoryRecord } from "../contracts/MemoryRecordContract";


export class MemoryGraphBuilder {


build(
memory: Pick<MemoryRecord, "id" | "category" | "subject"> & { confidence?: number }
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
