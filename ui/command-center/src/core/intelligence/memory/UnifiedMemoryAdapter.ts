/**
 * MysticOS Unified Memory Adapter v1.0
 *
 * Role:
 * - Bridge Intelligence Layer with Memory Kernel
 * - Hide MemoryStore implementation
 */


import type {
    MemoryRecord
} from "../../ai/memory/MemoryRecord";


import type {
    MemoryPort
} from "./MemoryPort";


import {
    memoryStore
} from "../../ai/memory/MemoryStore";





export class UnifiedMemoryAdapter

implements MemoryPort {



    add(

        memory:
            MemoryRecord

    ):

    MemoryRecord {


        memoryStore.add(

            memory

        );


        return memory;

    }





    getAll():

    MemoryRecord[] {


        return memoryStore.getAll();

    }





    find(

        predicate:
        (
            memory: MemoryRecord
        ) => boolean

    ):

    MemoryRecord[] {


        return memoryStore.find(

            predicate

        );

    }





    count():

    number {


        return memoryStore.count();

    }



}




export const unifiedMemoryAdapter =

    new UnifiedMemoryAdapter();