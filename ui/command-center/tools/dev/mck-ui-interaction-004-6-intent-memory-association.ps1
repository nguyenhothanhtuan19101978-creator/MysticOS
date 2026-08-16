$root="src/ui/temple/interaction/intent-memory"


$folders=@(
    $root,
    "$root/tests"
)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        | Out-Null

    }

}



@'
export type TempleIntentMemoryType =

    | "CLICK"
    | "FOCUS"
    | "OPEN"
    | "SELECT"
    | "NAVIGATE"
    | "RESET";



export interface TempleIntentMemoryRecord {


    surfaceId:string;


    intent:
    TempleIntentMemoryType;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleInteractionIntentMemoryContract.ts"







@'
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
'@ |
Set-Content `
"$root/TempleInteractionIntentMemoryAssociation.ts"








@'
import {

describe,

expect,

it

}

from "vitest";



import {

templeInteractionIntentMemoryAssociation

}

from "../TempleInteractionIntentMemoryAssociation";



describe(

"MCK-UI-INTERACTION-004.6 Intent Memory Association",

()=>{


it(

"stores interaction memory",

()=>{


templeInteractionIntentMemoryAssociation.associate({

surfaceId:

"temple-main",


intent:

"OPEN",


timestamp:

Date.now()

});



const result =

templeInteractionIntentMemoryAssociation.getLast(

"temple-main"

);



expect(

result?.intent

)

.toBe(

"OPEN"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionIntentMemoryAssociation.test.ts"