/**
 * MysticOS Runtime Event Intelligence Bridge
 *
 * MUI-003.4
 *
 * Bridge:
 *
 * Runtime Event
 *      |
 *      v
 * RuntimeEventStream
 *      |
 *      v
 * IntelligenceBus
 *
 * Bridge ch? chuy?n d?i d? li?u.
 * Kh�ng quy?t d?nh.
 * Kh�ng di?u khi?n Runtime.
 */

import {
    runtimeEventStream
} from "../../events/RuntimeEventStream";


import {
    IntelligenceBus
} from "../IntelligenceBus";


import {
    IntelligenceEvents
} from "../bus";



export class RuntimeEventIntelligenceBridge {



    private unsubscribe:
        (() => void) | null = null;



    start(): void {


        if(this.unsubscribe){

            return;

        }



        this.unsubscribe =

            runtimeEventStream.subscribe(

                (event)=>{


                    IntelligenceBus.publish({

                        id:
                            event.id,


                        category:
                            "system",


                        action:
                            this.mapEvent(event.type),


                        data:{
    source:
        event.source,


    message:
        event.message,


    payload:
        event.payload
},


                        createdAt:
                            event.timestamp


                    });


                }

            );



        console.log(
            "?? Runtime Event Intelligence Bridge Started"
        );

    }





    stop(): void {


        if(this.unsubscribe){


            this.unsubscribe();


            this.unsubscribe = null;


        }



        console.log(
            "?? Runtime Event Intelligence Bridge Stopped"
        );

    }





    private mapEvent(
        type:string
    ):string {


        switch(type){


            case "kernel.initialized":

                return IntelligenceEvents.SYSTEM_READY;



            case "kernel.started":

                return IntelligenceEvents.SYSTEM_STARTED;



            case "kernel.shutdown":

                return IntelligenceEvents.SYSTEM_ERROR;



            default:

                return type;


        }

    }


}





export const runtimeEventIntelligenceBridge =

    new RuntimeEventIntelligenceBridge();

