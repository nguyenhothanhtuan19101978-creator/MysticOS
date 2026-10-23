/**
 * MysticOS Runtime Healing Pattern Analyzer v1.0
 *
 * Role:
 * - Analyze healing memories
 * - Detect healing patterns
 * - Produce knowledge signals
 */


import type {
    RuntimeHealingMemoryRecord
} from "./RuntimeHealingMemoryAdapter";




export interface RuntimeHealingPattern {


    eventType:string;


    occurrences:number;


    successful:number;


    failed:number;


    successRate:number;


    confidence:
        | "LOW"
        | "MEDIUM"
        | "HIGH";



    recommendation:string;

}





export class RuntimeHealingPatternAnalyzer {



    analyze(
        memories: RuntimeHealingMemoryRecord[]
    ):
    RuntimeHealingPattern[] {



        const groups =
            new Map<
                string,
                RuntimeHealingMemoryRecord[]
            >();



        for(
            const memory
            of memories
        ){


            const key =
                memory.eventType;



            const current =
                groups.get(key)
                ?? [];



            current.push(
                memory
            );


            groups.set(
                key,
                current
            );

        }





        return Array.from(
            groups.entries()
        )
        .map(
            ([eventType, records]) => {



                const successful =
                    records.filter(

                        record =>
                            record.healed === true

                    ).length;



                const failed =
                    records.filter(

                        record =>
                            record.healed === false

                    ).length;



                const occurrences =
                    records.length;



                const successRate =
                    occurrences === 0
                    ?
                    0
                    :
                    Math.round(
                        (
                            successful /
                            occurrences
                        )
                        *
                        100
                    );




                let confidence:
                    RuntimeHealingPattern["confidence"] =
                        "LOW";



                if(
                    occurrences >= 3
                ){

                    confidence = "MEDIUM";

                }



                if(
                    occurrences >= 10
                ){

                    confidence = "HIGH";

                }





                return {


                    eventType,


                    occurrences,


                    successful,


                    failed,


                    successRate,


                    confidence,



                    recommendation:
                        this.recommend(
                            successRate
                        )


                };


            }
        );

    }







    private recommend(
        successRate:number
    ):string {


        if(
            successRate >= 80
        ){

            return (
                "Safe for automatic healing recommendation."
            );

        }



        if(
            successRate >= 50
        ){

            return (
                "Require intelligence review before applying."
            );

        }



        return (
            "Avoid automatic healing."
        );

    }



}