// src/core/memory/MemoryQuery.ts


import type {

    MemoryItem

}

from "./MemoryItem";





export class MemoryQuery {



search(

    memories:MemoryItem[],

    keyword:string

){


    return memories.filter(

        memory =>

            JSON.stringify(

                memory.content

            )

            .includes(

                keyword

            )

    );


}



}