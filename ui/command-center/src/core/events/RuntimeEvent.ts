// src/core/events/RuntimeEvent.ts


export interface RuntimeEvent {


    id:string;


    type:string;


    source:string;


    message:string;


    timestamp:number;


    payload?:unknown;


}