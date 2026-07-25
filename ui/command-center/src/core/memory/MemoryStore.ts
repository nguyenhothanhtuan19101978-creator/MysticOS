// src/core/memory/MemoryStore.ts


import type {
    MemoryRecord
} from "./MemoryRecord";





type LegacyMemoryInput = {


    source?: string;


    key: string;


    value: unknown;


    timestamp: number;


};






export class MemoryStore {



    private memories:
        Map<string, MemoryRecord>;




    constructor(){

        this.memories =
            new Map();

    }






    /**
     * Modern Memory API
     */
    add(
        memory: MemoryRecord
    ): MemoryRecord {


        this.memories.set(
            memory.id,
            memory
        );


        return memory;

    }







    /**
     * Legacy compatibility API
     *
     * Used by MemoryBus
     */
    set(
        memory:
        MemoryRecord | LegacyMemoryInput
    ): MemoryRecord {



        const normalized:

        MemoryRecord =

        "id" in memory

        ?

        memory

        :

        {


            id:
                crypto.randomUUID(),



            key:
                memory.key,



            type:
                "SYSTEM",



            content:
                String(memory.value),



            value:
                memory.value,



            source:
                memory.source,



            entityId:
                memory.key,



            timestamp:
                memory.timestamp,



            createdAt:
                memory.timestamp,



            updatedAt:
                memory.timestamp,



            importance:
                50



        };



        return this.add(
            normalized
        );

    }







    get(
        id:string
    ):
    MemoryRecord | undefined {


        return this.memories.get(
            id
        );

    }







    find(
        predicate:
        (
            memory:MemoryRecord
        )=>boolean
    ):
    MemoryRecord[] {


        return Array.from(
            this.memories.values()
        )
        .filter(
            predicate
        );

    }







    findByEntity(
        entityId:string
    ):
    MemoryRecord[] {


        return this.find(
            memory =>
                memory.entityId === entityId
        );

    }







    all():
    MemoryRecord[] {


        return Array.from(
            this.memories.values()
        );

    }







    remove(
        id:string
    ):
    boolean {


        return this.memories.delete(
            id
        );

    }







    clear():
    void {


        this.memories.clear();

    }







    count():
    number {


        return this.memories.size;

    }


}





/**
 * MysticOS Global Memory Store
 */
export const memoryStore =

    new MemoryStore();