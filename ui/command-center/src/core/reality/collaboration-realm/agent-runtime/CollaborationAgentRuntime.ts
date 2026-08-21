/**
 *
 * MCK-TEMPLE-REALITY-009.4
 *
 * Collaboration Agent Runtime
 *
 */


import {

CollaborationAgent

}

from "./CollaborationAgent";



import {

CollaborationEventQueue

}

from "./CollaborationEventQueue";








export class CollaborationAgentRuntime {



private agent:

CollaborationAgent;



private queue:

CollaborationEventQueue;






constructor(){


this.agent=

new CollaborationAgent();



this.queue=

new CollaborationEventQueue();



}







emit(

event:any

){


this.queue.push(event);


}







run(){



const events=

this.queue.consume();





const context={


artifactCount:

events.filter(

e=>

e.type==="ARTIFACT_CREATED"

).length,



observationCount:

events.filter(

e=>

e.type==="ARTIFACT_OBSERVED"

).length,



allowShare:true,



members:[],


memories:[]


};







const intelligence=

this.agent.observe(

context

);







return {


events,


intelligence,


agent:

this.agent.snapshot()



};



}






}