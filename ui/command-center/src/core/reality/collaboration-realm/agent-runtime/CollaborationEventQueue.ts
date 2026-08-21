/**
 *
 * Collaboration Event Queue
 *
 */


export interface CollaborationRuntimeEvent {


    id:string;


    type:string;


    payload:any;


    createdAt:string;


}





export class CollaborationEventQueue {


private events:

CollaborationRuntimeEvent[]=[];





push(

event:CollaborationRuntimeEvent

){


this.events.push(event);


}





consume(){


const current=

[...this.events];


this.events=[];


return current;


}





size(){


return this.events.length;


}



}