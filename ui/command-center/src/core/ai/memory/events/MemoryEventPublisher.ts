/**
 * MysticOS Memory Event Publisher
 *
 * Bridge:
 *
 * Memory Layer
 *      |
 *      |
 *      v
 * Intelligence Bus
 *
 * Memory không biết EventBus.
 * Memory chỉ phát tín hiệu thông qua Publisher.
 */


import {

    IntelligenceBus,
    IntelligenceEvents

}

from "../../../intelligence";



import type {

    MemoryRecord

}

from "../MemoryRecord";





class MemoryEventPublisher {



    publishCreated(
        memory: MemoryRecord
    ): void {


        IntelligenceBus.publish({

            id:
            `memory-${Date.now()}`,


            category:
            "memory",


            action:
            IntelligenceEvents.MEMORY_CREATED,


            data:
            memory,


            createdAt:
            Date.now()

        });


    }





    publishUpdated(
        memory: MemoryRecord
    ): void {


        IntelligenceBus.publish({

            id:
            `memory-update-${Date.now()}`,


            category:
            "memory",


            action:
            IntelligenceEvents.MEMORY_UPDATED,


            data:
            memory,


            createdAt:
            Date.now()

        });


    }



}



export const memoryEventPublisher =

    new MemoryEventPublisher();