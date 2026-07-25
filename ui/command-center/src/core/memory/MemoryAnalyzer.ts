// src/core/memory/MemoryAnalyzer.ts


import type {
    MemoryRecord
} from "./MemoryRecord";





/**
 * MysticOS Memory Insight
 *
 * Result generated from memory analysis
 */
export interface MemoryInsight {


    total:number;


    important:number;


    categories:string[];


    summary:string;


}







/**
 * MysticOS Memory Analyzer
 *
 * First intelligence layer
 * above MemoryStore.
 */
export class MemoryAnalyzer {



    /**
     * Analyze memory collection
     */
    analyze(
        memories: MemoryRecord[]
    ): MemoryInsight {



        const importantMemories =

            memories.filter(
                memory =>
                    memory.importance >= 80
            );




        const categories =

            Array.from(

                new Set(

                    memories.map(
                        memory =>
                            memory.type
                    )

                )

            );





        return {


            total:
                memories.length,



            important:
                importantMemories.length,



            categories,



            summary:

                this.createSummary(
                    memories.length,
                    importantMemories.length
                )


        };

    }







    /**
     * Generate simple insight text
     */
    private createSummary(
        total:number,
        important:number
    ):string {



        if(total === 0){

            return "No memories available.";

        }





        return (

            `MysticOS analyzed ${total} memories ` +

            `and identified ${important} important memories.`

        );

    }



}