import type {
    MemoryRecord
} from "./MemoryRecord";



export class MemoryStore {


    private memories:
        MemoryRecord[] = [];



    add(
        memory: MemoryRecord
    ): void {


        this.memories.push(
            memory
        );


    }





    getByAgent(
        agentId: string
    ): MemoryRecord[] {


        return this.memories.filter(

            memory =>

                memory.agentId === agentId

        );


    }





    getAll():
    MemoryRecord[] {


        return [
            ...this.memories
        ];


    }





    find(
        predicate:
        (memory: MemoryRecord)=>boolean

    ):
    MemoryRecord[] {


        return this.memories.filter(
            predicate
        );


    }





    clear():

    void {


        this.memories = [];

    }



    count():

    number {


        return this.memories.length;

    }


}



export const memoryStore =

    new MemoryStore();