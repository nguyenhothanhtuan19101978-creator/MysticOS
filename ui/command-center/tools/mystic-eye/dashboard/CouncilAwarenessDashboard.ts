/**
 * Council Awareness Dashboard
 *
 * MXA-EYE-006.A.3
 */


import {
 CouncilAwarenessStatus
}
from "./CouncilAwarenessStatus";



export class CouncilAwarenessDashboard {


    generate(
        perception:any
    ){


        const dashboard:
        CouncilAwarenessStatus = {


            source:
                "MYSTIC_EYE",


            target:
                "COUNCIL",


            type:
                "AWARENESS_STATUS",



            status:
                {


                    health:
                        perception.health ?? 0,


                    trend:
                        perception.trend ?? "UNKNOWN",


                    confidence:
                        perception.confidence ?? 0



                },



            authority:
                "GOVERNANCE_REVIEW"



        };



        return dashboard;


    }


}
