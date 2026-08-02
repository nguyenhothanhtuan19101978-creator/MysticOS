/**
 * MysticOS Memory Intelligence Bridge v1.1
 *
 * Role:
 * - Connect Intelligence Layer with Memory Kernel
 * - Use MemoryPort boundary
 * - Remove direct MemoryStore dependency
 * - Prepare Governance controlled memory access
 */


import type {

    MemoryRecord

} from "../../ai/memory/MemoryRecord";



import type {

    MemoryPort

} from "./MemoryPort";



import {

    unifiedMemoryAdapter

} from "./UnifiedMemoryAdapter";





export interface MemoryIntelligenceInsight {


    totalMemories:number;


    experienceCount:number;


    knowledgeCount:number;


    insightCount:number;


    averageConfidence:number;


}






export class MemoryIntelligenceBridge {



    private memory: MemoryPort;





    constructor(

        memory:
            MemoryPort = unifiedMemoryAdapter

    ){

        this.memory = memory;

    }








    analyze():

    MemoryIntelligenceInsight {



        const memories =

            this.memory.getAll();





        const experience =

            memories.filter(

                memory =>

                    memory.category === "experience"

            );





        const knowledge =

            memories.filter(

                memory =>

                    memory.category === "knowledge"

            );





        const insights =

            memories.filter(

                memory =>

                    memory.category === "insight"

            );





        const confidence =

            memories.length === 0

            ?

            0

            :

            memories.reduce(

                (
                    total,
                    memory
                ) =>

                    total + memory.confidence,

                0

            )
            /
            memories.length;







        return {



            totalMemories:

                memories.length,



            experienceCount:

                experience.length,



            knowledgeCount:

                knowledge.length,



            insightCount:

                insights.length,



            averageConfidence:

                confidence


        };

    }









    recall(

        predicate:

        (
            memory: MemoryRecord

        ) => boolean


    ):

    MemoryRecord[] {



        return this.memory.find(

            predicate

        );


    }









    getAll():

    MemoryRecord[] {



        return this.memory.getAll();


    }









    count():

    number {



        return this.memory.count();


    }









    add(

        memory:

        MemoryRecord

    ):

    MemoryRecord {



        return this.memory.add(

            memory

        );


    }



}






export const memoryIntelligenceBridge =

    new MemoryIntelligenceBridge();