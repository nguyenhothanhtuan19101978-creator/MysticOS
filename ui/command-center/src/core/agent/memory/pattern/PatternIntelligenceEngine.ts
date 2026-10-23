import type {

    ExperienceMemoryContract

} from "../ExperienceMemoryContract";


import type {

    ExperiencePatternContract

} from "./ExperiencePatternContract";



export class PatternIntelligenceEngine {



    analyze(

        memories:

            ExperienceMemoryContract[]

    ): ExperiencePatternContract[] {



        const patterns:

            ExperiencePatternContract[] = [];



        const groups =

            new Map<string, ExperienceMemoryContract[]>();



        for (const memory of memories) {


            const signature =

                `${memory.action}:${memory.outcome}`;



            const existing =

                groups.get(signature);



            if (existing) {

                existing.push(

                    memory

                );

            }

            else {


                groups.set(

                    signature,

                    [

                        memory

                    ]

                );

            }

        }



        for (

            const [

                signature,

                items

            ]

            of groups

        ) {



            if (items.length < 2) {

                continue;

            }



            patterns.push({


                patternId:

                    crypto.randomUUID(),



                sourceAgent:

                    items[0].sourceAgent,



                signature,



                occurrences:

                    items.length,



                severity:

                    items.length >= 5

                        ?

                        "HIGH"

                        :

                        "MEDIUM",



                insight:

                    `Repeated experience pattern detected: ${signature}`,



                createdAt:

                    Date.now()

            });

        }



        return patterns;

    }

}