// src/core/runtime/RuntimeEvolutionAnalyzer.ts


/**
 * Runtime Evolution Intelligence Analyzer
 *
 * MCK-002.6.3
 *
 * Analyzes evolution memories
 * and generates intelligence insights.
 */



import {

    runtimeEvolutionMemory

} from "./RuntimeEvolutionMemory";







export type EvolutionInsightType =

    | "GROWTH"

    | "RISK"

    | "OPPORTUNITY"

    | "STABILITY";







export interface EvolutionInsight {


    id:string;


    type:
        EvolutionInsightType;


    title:string;


    description:string;


    score:number;


    timestamp:number;


}







export class RuntimeEvolutionAnalyzer {



    private insights:
        EvolutionInsight[] =
        [];







    /**
     * Analyze evolution state
     */
    analyze():

    EvolutionInsight[] {



        const memory =
            runtimeEvolutionMemory
                .all();



        this.insights = [];



        if(
            memory.length === 0
        ){


            this.createInsight(

                "STABILITY",

                "No evolution history",

                "Runtime has no evolution data yet.",

                0

            );


            return this.insights;

        }







        const averageImpact =

            memory.reduce(

                (sum,item)=>

                sum + item.impact,

                0

            )
            /
            memory.length;







        if(
            averageImpact >= 50
        ){


            this.createInsight(

                "GROWTH",

                "Positive evolution trend",

                "Runtime evolution impact is increasing.",

                averageImpact

            );


        }

        else{


            this.createInsight(

                "OPPORTUNITY",

                "Evolution improvement required",

                "Runtime can improve through additional cycles.",

                averageImpact

            );


        }







        const failures =

            memory.filter(

                item =>

                item.type === "FAILURE"

            ).length;







        if(
            failures > 0
        ){


            this.createInsight(

                "RISK",

                "Evolution failures detected",

                "Previous failures require adaptation.",

                failures

            );


        }



        return [

            ...this.insights

        ];

    }







    /**
     * Create insight
     */
    private createInsight(

        type:
        EvolutionInsightType,

        title:string,

        description:string,

        score:number

    ):void {



        this.insights.push({



            id:

                crypto.randomUUID(),



            type,



            title,



            description,



            score,



            timestamp:
                Date.now()



        });


    }







    /**
     * Get insights
     */
    all():

    EvolutionInsight[] {


        return [

            ...this.insights

        ];

    }







    /**
     * Analyzer status
     */
    status(){


        return {


            insights:
                this.insights.length,


            memories:

                runtimeEvolutionMemory
                    .all()
                    .length


        };


    }


}







export const runtimeEvolutionAnalyzer =
    new RuntimeEvolutionAnalyzer();
