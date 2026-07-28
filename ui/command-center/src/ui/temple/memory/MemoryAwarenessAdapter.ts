// src/ui/temple/memory/MemoryAwarenessAdapter.ts


import type {

    TempleMemoryState

} from "./TempleMemoryState";





export class MemoryAwarenessAdapter {



    create(

        roomId:string,

        memoryCount:number,

        lastMemory:string,

        learningStatus:string

    ):TempleMemoryState {



        return {


            roomId,


            memoryCount,


            lastMemory,


            learningStatus,


            lastSync:

                Date.now()


        };


    }


}