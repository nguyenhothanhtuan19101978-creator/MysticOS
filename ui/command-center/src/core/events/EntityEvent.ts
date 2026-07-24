// src/core/event/EntityEvent.ts


export interface EntityEvent {


    id:string;


    type:string;


    source:string;


    timestamp:number;


    payload?:

        unknown;


}