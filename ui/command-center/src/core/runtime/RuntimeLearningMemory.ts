// src/core/runtime/RuntimeLearningMemory.ts


/**
 * Runtime Learning Memory
 *
 * MCK-002.2.1
 *
 * Stores runtime experience data
 * for future intelligence analysis.
 */



export type RuntimeMemoryType =

    | "EVENT"

    | "FAILURE"

    | "RECOVERY"

    | "PERFORMANCE"

    | "BEHAVIOR";







export interface RuntimeMemoryEntry {


    id:string;


    runtimeId:string;


    type:RuntimeMemoryType;


    message:string;


    data?:Record<string, unknown>;


    timestamp:number;


}







export class RuntimeLearningMemory {



    private memories:
        RuntimeMemoryEntry[] =
        [];







    /**
     * Store runtime experience
     */
    remember(
        entry:
        RuntimeMemoryEntry
    ):void{


        this.memories.push(
            entry
        );


    }







    /**
     * Create memory shortcut
     */
    add(
        runtimeId:string,

        type:
        RuntimeMemoryType,

        message:string,

        data?:
        Record<string, unknown>

    ):RuntimeMemoryEntry {



        const memory:
            RuntimeMemoryEntry = {


                id:
                    crypto.randomUUID(),


                runtimeId,


                type,


                message,


                data,


                timestamp:
                    Date.now()


            };



        this.remember(
            memory
        );



        return memory;

    }







    /**
     * Get all memories
     */
    all():
    RuntimeMemoryEntry[] {


        return [
            ...this.memories
        ];

    }







    /**
     * Find by runtime
     */
    findByRuntime(
        runtimeId:string
    ):
    RuntimeMemoryEntry[] {


        return this.memories
            .filter(

                memory =>
                memory.runtimeId === runtimeId

            );

    }







    /**
     * Find by type
     */
    findByType(
        type:
        RuntimeMemoryType
    ):
    RuntimeMemoryEntry[] {


        return this.memories
            .filter(

                memory =>
                memory.type === type

            );

    }







    /**
     * Latest experiences
     */
    latest(
        limit:number = 10
    ):
    RuntimeMemoryEntry[] {


        return [
            ...this.memories
        ]
        .sort(

            (a,b)=>
            b.timestamp
            -
            a.timestamp

        )
        .slice(
            0,
            limit
        );

    }







    /**
     * Clear memory
     */
    clear():void{


        this.memories =
            [];

    }







    /**
     * Memory statistics
     */
    stats(){


        return {


            total:
                this.memories.length,



            events:
                this.count(
                    "EVENT"
                ),



            failures:
                this.count(
                    "FAILURE"
                ),



            recoveries:
                this.count(
                    "RECOVERY"
                ),



            performance:
                this.count(
                    "PERFORMANCE"
                ),



            behavior:
                this.count(
                    "BEHAVIOR"
                )


        };


    }







    private count(
        type:
        RuntimeMemoryType
    ):number{


        return this.memories
            .filter(

                memory =>
                memory.type === type

            )
            .length;

    }


}







export const runtimeLearningMemory =
    new RuntimeLearningMemory();
