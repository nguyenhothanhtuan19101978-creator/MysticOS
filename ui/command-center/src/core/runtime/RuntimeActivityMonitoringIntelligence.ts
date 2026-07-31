// src/core/runtime/RuntimeActivityMonitoringIntelligence.ts


/**
 * Runtime Activity Monitoring Intelligence
 *
 * MCK-002.8.3
 *
 * Collects runtime activities,
 * observes performance and generates reports.
 */



export type ActivityType =

    | "SYSTEM"

    | "COMMAND"

    | "MISSION"

    | "EVOLUTION"

    | "OPTIMIZATION";







export interface RuntimeActivity {


    id:string;


    type:
        ActivityType;


    name:string;


    description:string;


    performance:number;


    timestamp:number;


}







export interface ActivityReport {


    total:number;


    averagePerformance:number;


    latest?:RuntimeActivity;


    timestamp:number;


}







export class RuntimeActivityMonitoringIntelligence {



    private activities:
        RuntimeActivity[] =
        [];







    /**
     * Record activity
     */
    record(

        type:
        ActivityType,

        name:string,

        description:string,

        performance:number = 0

    ):
    RuntimeActivity {



        const activity:
        RuntimeActivity = {


            id:
                crypto.randomUUID(),



            type,



            name,



            description,



            performance:

                Math.min(

                    100,

                    Math.max(

                        0,

                        performance

                    )

                ),



            timestamp:
                Date.now()


        };



        this.activities.push(
            activity
        );



        return activity;

    }







    /**
     * Observe activities
     */
    observe():

    RuntimeActivity[] {


        return [

            ...this.activities

        ];

    }







    /**
     * Analyze activities
     */
    analyze():

    ActivityReport {



        const total =
            this.activities.length;



        const average =

            total === 0

            ?

            0

            :

            this.activities.reduce(

                (sum,item)=>

                sum + item.performance,

                0

            )
            /
            total;



        return {


            total,


            averagePerformance:

                Number(
                    average.toFixed(2)
                ),


            latest:

                this.activities.length > 0

                ?

                this.activities[
                    this.activities.length - 1
                ]

                :

                undefined,


            timestamp:
                Date.now()


        };

    }







    /**
     * Generate report
     */
    report():

    ActivityReport {


        return this.analyze();

    }







    /**
     * Status
     */
    status(){


        return {


            activities:
                this.activities.length,


            healthy:

                this.analyze()
                    .averagePerformance >= 50


        };


    }







    /**
     * Clear activities
     */
    clear():void {


        this.activities = [];

    }


}







export const runtimeActivityMonitoringIntelligence =
    new RuntimeActivityMonitoringIntelligence();
