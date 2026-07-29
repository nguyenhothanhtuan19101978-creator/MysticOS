/**
 * MysticOS Runtime Intelligence Bridge
 *
 * MUI-003.4
 *
 * Bridge:
 *
 * Runtime Event
 *        |
 *        v
 * Intelligence Message
 *        |
 *        v
 * Intelligence Bus
 *
 */

import {
    IntelligenceBus,
    IntelligenceEvents
} from "../bus";


import type {
    RuntimeEvent
} from "./RuntimeEvent";



export class RuntimeIntelligenceBridge {



    publish(
        event: RuntimeEvent
    ): void {


        IntelligenceBus.publish({

            id:
                event.id,


            category:
                "system",


            action:
                this.mapEvent(event),


            data:
                event,


            createdAt:
                event.timestamp


        });


    }






    private mapEvent(
        event: RuntimeEvent
    ): string {


        switch(event.type){


            case "kernel.initialized":

                return IntelligenceEvents.SYSTEM_READY;



            case "kernel.started":

                return IntelligenceEvents.SYSTEM_STARTED;



            case "kernel.shutdown":

                return IntelligenceEvents.SYSTEM_ERROR;



            case "world.entered":

                return IntelligenceEvents.WORLD_CHANGED;



            default:

                return event.type;


        }


    }



}




export const runtimeIntelligenceBridge =
    new RuntimeIntelligenceBridge();

