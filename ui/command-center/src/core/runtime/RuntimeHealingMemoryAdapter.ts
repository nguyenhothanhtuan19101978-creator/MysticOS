/**
 * MysticOS Runtime Healing Memory Adapter v1.0
 *
 * Role:
 * - Convert healing events into runtime memory
 * - Preserve healing experience
 * - Provide historical intelligence data
 */


import {
    runtimeEventStore
} from "../events/RuntimeEventStore";



export interface RuntimeHealingMemoryRecord {


    id:string;


    timestamp:number;


    eventType:
        | "RUNTIME_HEALING_INTELLIGENCE"
        | "RUNTIME_HEALING_EXECUTION";



    severity?:string;


    issueCount?:number;


    healed?:boolean;


    source:string;


    summary:string;


}




interface RuntimeHealingEventPayload {


    severity?:string;


    issueCount?:number;


    healed?:boolean;


}





function isRuntimeHealingPayload(
    payload:unknown
): payload is RuntimeHealingEventPayload {


    if (
        typeof payload !== "object"
        ||
        payload === null
    ) {

        return false;

    }


    return true;

}






export class RuntimeHealingMemoryAdapter {



    private memory:
        RuntimeHealingMemoryRecord[] = [];







    /**
     * Capture latest healing events
     */
    capture():
        RuntimeHealingMemoryRecord[] {


        const events =
            runtimeEventStore.list();




        const healingEvents =
            events.filter(

                event =>
                    event.type ===
                    "RUNTIME_HEALING_INTELLIGENCE"
                    ||
                    event.type ===
                    "RUNTIME_HEALING_EXECUTION"

            );






        const records =
            healingEvents.map(

                event => {


                    const payload =
                        isRuntimeHealingPayload(
                            event.payload
                        )
                        ?
                        event.payload
                        :
                        {};



                    return {


                        id:
                            event.id,



                        timestamp:
                            event.timestamp,



                        eventType:
                            event.type as
                            RuntimeHealingMemoryRecord["eventType"],



                        severity:
                            payload.severity,



                        issueCount:
                            payload.issueCount,



                        healed:
                            payload.healed,



                        source:
                            event.source,



                        summary:
                            event.message


                    };

                }

            );






        this.memory =
            records;





        return [
            ...this.memory
        ];

    }








    /**
     * Query healing history
     */
    history():
        RuntimeHealingMemoryRecord[] {


        return [
            ...this.memory
        ];

    }








    /**
     * Count memories
     */
    count():
        number {


        return this.memory.length;

    }



}