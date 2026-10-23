/**
 * MysticOS Runtime Healing Constitution Timeline v1.0
 *
 * Role:
 * - Build constitution intelligence timeline
 * - Analyze heartbeat evolution
 * - Read-only intelligence layer
 */



import {

    runtimeHealingConstitutionHeartbeat

}
from "./RuntimeHealingConstitutionHeartbeat";


import type {

    ConstitutionHeartbeatRecord

}
from "./RuntimeHealingConstitutionHeartbeat";







export interface ConstitutionTimelineSnapshot {


    total:number;


    latestHealthScore:number;


    averageHealthScore:number;


    trend:string;


    records:

        ConstitutionHeartbeatRecord[];


}








export class RuntimeHealingConstitutionTimeline {







    snapshot():

    ConstitutionTimelineSnapshot {







        const records =

            runtimeHealingConstitutionHeartbeat

                .history();







        if(

            records.length === 0

        ){

            return {


                total:0,


                latestHealthScore:0,


                averageHealthScore:0,


                trend:"UNKNOWN",


                records:[]

            };

        }







        const totalScore =

            records.reduce(

                (

                    sum,

                    record

                ) =>

                    sum + record.healthScore,

                0

            );







        const average =

            totalScore /

            records.length;







        const latest =

            records[

                records.length - 1

            ];







        let trend =

            "STABLE";







        if(

            latest.healthScore < average

        ){

            trend =

                "DECLINING";

        }

        else if(

            latest.healthScore > average

        ){

            trend =

                "IMPROVING";

        }







        return {


            total:

                records.length,


            latestHealthScore:

                latest.healthScore,


            averageHealthScore:

                average,


            trend,


            records

        };



    }





}







export const runtimeHealingConstitutionTimeline =

    new RuntimeHealingConstitutionTimeline();