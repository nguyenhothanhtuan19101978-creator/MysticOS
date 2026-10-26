/**
 * MysticOS Runtime Healing Event Analyzer v1.0
 *
 * Converts runtime events into healing intelligence signals.
 */


import {
    runtimeEventStore
}
from "../events/RuntimeEventStore";




export interface RuntimeHealingSignal {

    issueCount:number;

    severity:
        "NONE"
        |
        "LOW"
        |
        "MEDIUM"
        |
        "HIGH"
        |
        "CRITICAL";

    healingRequired:boolean;

}




export class RuntimeHealingEventAnalyzer {



    analyze():
    RuntimeHealingSignal {


        const events =
    runtimeEventStore.list();


        const faults =
            events.filter(

                event =>
                    event.type ===
                    "RUNTIME_FAULT_INJECTED"

            );



        if(
            faults.length === 0
        ){

            return {

                issueCount:0,

                severity:"NONE",

                healingRequired:false

            };

        }




        const highest =
            faults.reduce(

                (level,event)=>{


                    const severity =
                        (event.payload as { severity?: RuntimeHealingSignal["severity"] })
                        ?.severity;


                    if(
                        severity === "CRITICAL"
                    )
                        return "CRITICAL";


                    if(
                        severity === "HIGH"
                    )
                        return "HIGH";


                    return level;


                },

                "LOW"

            );





        return {

            issueCount:
                faults.length,


            severity:
                highest as RuntimeHealingSignal["severity"],


            healingRequired:true


        };


    }


}
