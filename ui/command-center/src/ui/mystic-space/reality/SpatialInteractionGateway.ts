export type SpatialInteractionType =

    | "focus"

    | "enter"

    | "select"

    | "activate";




export interface SpatialInteractionEvent {


objectId:string;


type:SpatialInteractionType;


payload?:unknown;


}




export class SpatialInteractionGateway {



private listeners:

Array<

(event:SpatialInteractionEvent)=>void

>

= [];





subscribe(

listener:(event:SpatialInteractionEvent)=>void

){


this.listeners.push(listener);



return ()=>{


this.listeners =

this.listeners.filter(

item=>item!==listener

);



};


}




dispatch(

event:SpatialInteractionEvent

){



this.listeners.forEach(

listener=>listener(event)

);



}



}



export const spatialInteractionGateway =

new SpatialInteractionGateway();

