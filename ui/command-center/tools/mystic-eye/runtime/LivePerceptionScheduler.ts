/**
 * Live Perception Scheduler
 *
 * MXA-EYE-004.A.2
 *
 * Responsibility:
 * Schedule Mystic Eye observations.
 *
 * No reasoning authority.
 */


export class LivePerceptionScheduler {


    schedule(
        interval:number
    ){


        return {


            source:
                "MYSTIC_EYE_SCHEDULER",


            status:
                "SCHEDULED",


            interval,


            unit:
                "milliseconds",


            authority:
                "PERCEPTION_ONLY"



        };


    }


}
