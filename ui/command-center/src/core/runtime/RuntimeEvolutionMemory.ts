// src/core/runtime/RuntimeEvolutionMemory.ts


/**
 * Runtime Evolution Memory
 *
 * MCK-002.6.2
 *
 * Stores evolution history and
 * provides long-term evolution recall.
 */



export type EvolutionMemoryType =

    | "IMPROVEMENT"

    | "FAILURE"

    | "ADAPTATION"

    | "DISCOVERY"

    | "OPTIMIZATION";







export interface EvolutionMemoryEntry {


    id:string;


    type:
        EvolutionMemoryType;


    title:string;


    description:string;


    impact:number;


    source:string;


    timestamp:number;


}







export class RuntimeEvolutionMemory {



    private memories:
        EvolutionMemoryEntry[] =
        [];







    /**
     * Store evolution memory
     */
    remember(

        type:
        EvolutionMemoryType,

        title:string,

        description:string,

        impact:number,

        source:string

    ):
    EvolutionMemoryEntry {



        const memory:
        EvolutionMemoryEntry = {


            id:
                crypto.randomUUID(),



            type,



            title,



            description,



            impact:



                Math.min(

                    100,

                    Math.max(

                        0,

                        impact

                    )

                ),



            source,



            timestamp:
                Date.now()


        };



        this.memories.push(
            memory
        );



        return memory;

    }







    /**
     * Recall all memories
     */
    all():

    EvolutionMemoryEntry[] {


        return [

            ...this.memories

        ];

    }







    /**
     * Find by type
     */
    findByType(

        type:
        EvolutionMemoryType

    ):
    EvolutionMemoryEntry[] {


        return this.memories.filter(

            item =>

            item.type === type

        );

    }







    /**
     * Search evolution memory
     */
    search(

        keyword:string

    ):
    EvolutionMemoryEntry[] {


        const key =
            keyword.toLowerCase();



        return this.memories.filter(

            item =>


            item.title
            .toLowerCase()
            .includes(key)

            ||

            item.description
            .toLowerCase()
            .includes(key)

        );

    }







    /**
     * Latest evolution memories
     */
    latest(

        limit:number = 10

    ):
    EvolutionMemoryEntry[] {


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
     * Evolution memory statistics
     */
    status(){


        return {


            total:
                this.memories.length,


            improvements:

                this.count(
                    "IMPROVEMENT"
                ),


            failures:

                this.count(
                    "FAILURE"
                ),


            adaptations:

                this.count(
                    "ADAPTATION"
                ),


            discoveries:

                this.count(
                    "DISCOVERY"
                ),


            optimizations:

                this.count(
                    "OPTIMIZATION"
                )


        };


    }







    private count(

        type:
        EvolutionMemoryType

    ):


    number {


        return this.memories.filter(

            item =>

            item.type === type

        ).length;


    }







    /**
     * Clear memory
     */
    clear():void {


        this.memories = [];

    }


}







export const runtimeEvolutionMemory =
    new RuntimeEvolutionMemory();
