// src/core/interaction/InteractionEvent.ts


export interface InteractionEvent {


    targetId:string;


    type:string;


    timestamp:number;


    payload?:unknown;


}