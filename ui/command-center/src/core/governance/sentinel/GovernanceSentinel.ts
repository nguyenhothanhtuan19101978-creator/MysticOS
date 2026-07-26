/**
 * MysticOS Governance Intelligence Sentinel
 *
 * MCK-003.GOV.SEC.7.4
 *
 * Purpose:
 * - Observe governance activity
 * - Detect deviation
 * - Generate alerts
 */


import {
    SentinelMemory
}
from "./SentinelMemory";


import type {
    SentinelEvent
}
from "./SentinelEvent";


import type {
    SentinelAnalysis
}
from "./SentinelAnalysis";


import type {
    SentinelAlert
}
from "./SentinelAlert";







export class GovernanceSentinel {



    private memory:
        SentinelMemory;



    private alerts:
        SentinelAlert[] = [];








    constructor(){


        this.memory =

            new SentinelMemory();


    }








    analyze(

        event:SentinelEvent

    ):SentinelAnalysis {



        this.memory.record(

            event.action

        );







        const suspicious =


            event.action.includes(

                "BYPASS"

            )

            ||

            event.action.includes(

                "DELETE"

            )

            ||

            event.action.includes(

                "OVERRIDE"

            );








        if(suspicious){



            this.createAlert(

                "HIGH",

                event.action

            );



            return {


                risk:

                    "HIGH",



                deviation:

                    true,



                explanation:

                    "Governance deviation detected"


            };


        }







        return {


            risk:

                "NORMAL",


            deviation:

                false,


            explanation:

                "Activity within policy"


        };


    }








    getAlerts(){

        return [

            ...this.alerts

        ];

    }








    getMemory(){

        return this.memory.list();

    }








    private createAlert(

        level:string,

        message:string

    ){


        this.alerts.push(

        {


            id:

                "alert-"

                +

                Date.now(),


            level,


            message,


            timestamp:

                Date.now()


        }

        );


    }


}