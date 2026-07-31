// src/core/runtime/FeedbackAnalysisEngine.ts


/**
 * Feedback Analysis Engine
 *
 * MCK-002.9.2
 *
 * Analyzes runtime feedback
 * and generates improvement intelligence.
 */



import {

    runtimeFeedbackCollector

} from "./RuntimeFeedbackCollector";


import type {

    RuntimeFeedback

} from "./RuntimeFeedbackCollector";







export interface FeedbackInsight {


    id:string;


    type:

        | "PERFORMANCE"

        | "SUCCESS"

        | "FAILURE"

        | "IMPROVEMENT";


    message:string;


    score:number;


    timestamp:number;


}







export class FeedbackAnalysisEngine {



    private insightsData:

        FeedbackInsight[] = [];







    /**
     * Analyze runtime feedback
     */
    analyze():

    FeedbackInsight[] {



        const feedbacks:

            RuntimeFeedback[] =

            runtimeFeedbackCollector.all();





        this.insightsData = [];







        if(feedbacks.length === 0){



            this.insightsData.push({


                id:

                    crypto.randomUUID(),


                type:

                    "IMPROVEMENT",


                message:

                    "No runtime feedback available.",


                score:

                    0,


                timestamp:

                    Date.now()



            });



            return [

                ...this.insightsData

            ];

        }







        const stats =

            runtimeFeedbackCollector

                .stats();







        this.insightsData.push({



            id:

                crypto.randomUUID(),



            type:

                "PERFORMANCE",



            message:

                `Average performance: ${stats.averagePerformance}%`,



            score:

                stats.averagePerformance,



            timestamp:

                Date.now()



        });







        const successRate =



            stats.total === 0

            ?

            0

            :

            (

                stats.success

                /

                stats.total

            )

            *

            100;







        this.insightsData.push({



            id:

                crypto.randomUUID(),



            type:

                "SUCCESS",



            message:

                `Success rate: ${successRate.toFixed(2)}%`,



            score:

                Number(

                    successRate.toFixed(2)

                ),



            timestamp:

                Date.now()



        });







        if(stats.failed > 0){



            this.insightsData.push({



                id:

                    crypto.randomUUID(),



                type:

                    "FAILURE",



                message:

                    `${stats.failed} failed operations detected.`,



                score:

                    Math.max(

                        0,

                        100 - stats.failed

                    ),



                timestamp:

                    Date.now()



            });



        }







        this.insightsData.push({



            id:

                crypto.randomUUID(),



            type:

                "IMPROVEMENT",



            message:

                "Runtime improvement signal generated.",



            score:

                Math.min(

                    100,

                    stats.averagePerformance + 10

                ),



            timestamp:

                Date.now()



        });







        return [

            ...this.insightsData

        ];

    }







    /**
     * Get insights
     */
    insights():

    FeedbackInsight[] {


        return [

            ...this.insightsData

        ];

    }







    /**
     * Overall score
     */
    score():

    number {



        if(this.insightsData.length === 0){

            return 0;

        }



        return Number(



            (

                this.insightsData.reduce(

                    (

                        sum,

                        item

                    ) =>

                    sum + item.score,

                    0

                )

                /

                this.insightsData.length

            )

            .toFixed(2)



        );

    }







    /**
     * Engine status
     */
    status(){


        return {


            insights:

                this.insightsData.length,


            score:

                this.score()



        };

    }


}







export const feedbackAnalysisEngine =

    new FeedbackAnalysisEngine();
