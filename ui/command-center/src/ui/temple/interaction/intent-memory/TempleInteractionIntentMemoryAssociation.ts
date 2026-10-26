import type {

TempleIntentMemoryRecord

}

from "./TempleInteractionIntentMemoryContract";



class TempleInteractionIntentMemoryAssociation {



private memory:

TempleIntentMemoryRecord[]

=

[];





associate(

record:TempleIntentMemoryRecord

){


this.memory.push(record);


return record;


}





getLast(

surfaceId:string

){


return this.memory

.filter(

item=>

item.surfaceId===surfaceId

)

.pop();


}






getHistory(

surfaceId:string

){


return this.memory.filter(

item=>

item.surfaceId===surfaceId

);


}





clear(){


this.memory=[];


}



}



export const

templeInteractionIntentMemoryAssociation

=

new TempleInteractionIntentMemoryAssociation();
