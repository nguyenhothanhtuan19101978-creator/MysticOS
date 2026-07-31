// src/core/runtime/RuntimeFeedbackCollector.ts


/**
 * Runtime Feedback Collector
 *
 * MCK-002.9.1
 *
 * Collects runtime action results
 * for autonomous feedback intelligence.
 */



export type FeedbackStatus =

    | "SUCCESS"

    | "FAILED"

    | "WARNING"

    | "UNKNOWN";







export interface RuntimeFeedback {


    id:string;


    action:string;


    result:string;


    status:
        FeedbackStatus;


    performance:number;


    timestamp:number;


    metadata?:
        Record<string, unknown>;


}







export class RuntimeFeedbackCollector {



    private feedbacks:
        RuntimeFeedback[] =
        [];







    /**
     * Record runtime feedback
     */
    record(

        action:string,

        result:string,

        status:
        FeedbackStatus = "UNKNOWN",

        performance:number = 0,

        metadata?:
        Record<string, unknown>

    ):
    RuntimeFeedback {



        const feedback:
        RuntimeFeedback = {



            id:

                crypto.randomUUID(),



            action,



            result,



            status,



            performance:

                Math.min(

                    100,

                    Math.max(

                        0,

                        performance

                    )

                ),



            timestamp:

                Date.now(),



            metadata



        };



        this.feedbacks.push(

            feedback

        );



        return feedback;

    }







    /**
     * Get all feedback
     */
    all():

    RuntimeFeedback[] {


        return [

            ...this.feedbacks

        ];

    }







    /**
     * Latest feedback
     */
    latest(

        limit:number = 10

    ):
    RuntimeFeedback[] {


        return [

            ...this.feedbacks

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
     * Feedback statistics
     */
    stats(){



        const total =

            this.feedbacks.length;



        return {



            total,



            success:

                this.count(

                    "SUCCESS"

                ),



            failed:

                this.count(

                    "FAILED"

                ),



            warning:

                this.count(

                    "WARNING"

                ),



            averagePerformance:



                total === 0

                ?

                0

                :

                Number(

                    (

                        this.feedbacks.reduce(

                            (

                                sum,

                                item

                            ) =>

                            sum +

                            item.performance,

                            0

                        )

                        /

                        total

                    )

                    .toFixed(2)

                )



        };


    }







    /**
     * Clear feedback
     */
    clear():void {


        this.feedbacks = [];

    }







    private count(

        status:
        FeedbackStatus

    ):number {



        return this.feedbacks.filter(

            item =>

            item.status === status

        )

        .length;

    }


}







export const runtimeFeedbackCollector =

    new RuntimeFeedbackCollector();
