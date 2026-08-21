/**
 * Shared Memory Event
 *
 */


export type MemoryEventType =


    | "CREATED"

    | "UPDATED"

    | "OBSERVED"

    | "LEARNED";





export interface MemoryEvent {


    id:string;


    type:

      MemoryEventType;



    memoryId:string;


    actor:string;


    timestamp:string;


}