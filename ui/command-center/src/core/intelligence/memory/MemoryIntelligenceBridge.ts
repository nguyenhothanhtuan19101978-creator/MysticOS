/**
 * MysticOS Memory Intelligence Bridge v1.2
 *
 * Role:
 * - Connect Intelligence Layer with Memory Kernel
 * - Use MemoryPort boundary
 * - Enforce governance controlled memory access
 * - Prevent direct memory bypass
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



import {

    memoryIntelligenceGateway

} from "../../ai/memory/governance/MemoryIntelligenceGateway";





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

            memoryIntelligenceGateway.recallAll({

                source:
                    "intelligence",


                purpose:
                    "memory_analysis",


                confidence:
                    0.9

            });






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

            memory:MemoryRecord

        ) => boolean



    ):


    MemoryRecord[] {





        const memories =


            memoryIntelligenceGateway.recallAll({


                source:

                    "intelligence",



                purpose:

                    "memory_recall",



                confidence:

                    0.9


            });






        return memories.filter(

            predicate

        );


    }












    getAll():


    MemoryRecord[] {



        return memoryIntelligenceGateway.recallAll({


            source:

                "intelligence",



            purpose:

                "memory_access",



            confidence:

                0.9


        });


    }












    count():


    number {



        return this.getAll().length;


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