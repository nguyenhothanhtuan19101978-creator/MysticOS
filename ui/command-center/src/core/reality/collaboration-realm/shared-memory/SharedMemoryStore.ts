/**
 *
 * MCK-TEMPLE-REALITY-008.5
 *
 * Shared Memory Bridge
 *
 */



import {

 SharedMemoryEntry

}

from "./SharedMemoryEntry";



import {

 MemoryEvent

}

from "./MemoryEvent";







export class SharedMemoryStore {



private memories:

 SharedMemoryEntry[] = [];



private events:

 MemoryEvent[] = [];








remember(

 memory:

 SharedMemoryEntry

){


 this.memories.push(

   memory

 );



 this.events.push({

    id:

    this.createId("memory-event"),



    type:

    "CREATED",



    memoryId:

    memory.id,



    actor:

    memory.owner,



    timestamp:

    new Date()

    .toISOString()

 });



}








observe(

 memoryId:string,


 observer:string


){



const memory =

this.memories.find(

 item =>

 item.id === memoryId

);




if(!memory){

 throw new Error(

 "Memory not found"

 );

}





memory.observations.push(

 observer

);





this.events.push({

 id:

 this.createId("memory-event"),



 type:

 "OBSERVED",



 memoryId,



 actor:

 observer,



 timestamp:

 new Date()

 .toISOString()



});



}








learn(

 memoryId:string,


 learner:string


){



const memory =

this.memories.find(

 item =>

 item.id === memoryId

);




if(!memory){

 throw new Error(

 "Memory not found"

 );

}



this.events.push({

 id:

 this.createId("memory-event"),



 type:

 "LEARNED",



 memoryId,



 actor:

 learner,



 timestamp:

 new Date()

 .toISOString()



});




}









snapshot(){


return {


 memories:

 this.memories,


 events:

 this.events,



 generatedAt:

 new Date()

 .toISOString()



};


}







private createId(

 prefix:string

){


return (

 prefix

 +

 "-"

 +

 Date.now()

 +

 "-"

 +

 Math.random()

 .toString(36)

 .substring(2,8)

);



}



}