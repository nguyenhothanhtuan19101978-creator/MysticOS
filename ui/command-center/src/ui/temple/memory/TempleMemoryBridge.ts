// src/ui/temple/memory/TempleMemoryBridge.ts


import type {

    TempleMemoryState

} from "./TempleMemoryState";





export class TempleMemoryBridge {



    private memories:

    TempleMemoryState[] = [];





    sync(

        memory:TempleMemoryState

    ){


        const index =

        this.memories.findIndex(

            item =>

            item.roomId === memory.roomId

        );




        if(index >= 0){


            this.memories[index] = memory;


        }

        else {


            this.memories.push(memory);


        }


    }





    get(

        roomId:string

    ){


        return this.memories.find(

            memory =>

            memory.roomId === roomId

        );


    }





    all(){


        return this.memories;


    }


}