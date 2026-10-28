// src/ui/temple/memory/defaultMemory.ts


import {

    TempleMemoryBridge

} from "./TempleMemoryBridge";



import {

    MemoryAwarenessAdapter

} from "./MemoryAwarenessAdapter";





export const templeMemory =

new TempleMemoryBridge();





const adapter =

new MemoryAwarenessAdapter();





templeMemory.sync(


    adapter.create(

        "thanh-long-duong",

        124,

        "Decision execution history",

        "stable"

    )


);





templeMemory.sync(


    adapter.create(

        "thanh-phung-duong",

        87,

        "Learning cycle records",

        "active"

    )


);