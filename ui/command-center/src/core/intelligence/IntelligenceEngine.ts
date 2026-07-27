// src/core/intelligence/IntelligenceEngine.ts


import {

    systemStatusService,

    runtimeMonitor,

    activityTracker,

} from "../operations";



import type {

    IntelligenceSnapshot,

} from "./IntelligenceSnapshot";





class IntelligenceEngine {



    generateSnapshot():

    IntelligenceSnapshot {



        const system =

            systemStatusService.getStatus();




        const runtime =

            runtimeMonitor.getSnapshot();




        const totalActivities =

            activityTracker.count();




        const recentActivities =

            activityTracker.getRecent(10);





        return {



            timestamp:

                Date.now(),




            healthScore:

                this.calculateHealthScore(

                    system.status,

                    runtime.status

                ),




            system: {


                status:

                    system.status,


                version:

                    system.version,


            },




            runtime: {


                status:

                    runtime.status,


                activeCommands:

                    runtime.activeCommands,


            },




            activity: {


                total:

                    totalActivities,


                recent:

                    recentActivities.length,


            },




            security: {


                status:

                    "secure",


                events:

                    0,


            },


        };


    }







    private calculateHealthScore(

        systemStatus:string,

        runtimeStatus:string

    ){



        let score = 100;




        if(systemStatus !== "online"){

            score -= 40;

        }




        if(runtimeStatus !== "running"){

            score -= 40;

        }




        return Math.max(

            score,

            0

        );


    }



}




export const intelligenceEngine =

new IntelligenceEngine();