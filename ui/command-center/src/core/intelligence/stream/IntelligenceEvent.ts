// src/core/intelligence/stream/IntelligenceEvent.ts


export type IntelligenceEventType =


    | "SYSTEM"

    | "RUNTIME"

    | "COMMAND"

    | "SECURITY"

    | "LEARNING"

    | "DECISION";





export interface IntelligenceEvent {


    id:string;



    type:IntelligenceEventType;



    source:string;



    message:string;



    timestamp:number;



    payload?:unknown;


}