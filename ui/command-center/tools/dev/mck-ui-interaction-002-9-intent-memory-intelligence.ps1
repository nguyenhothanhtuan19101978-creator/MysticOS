$root="src/ui/temple/interaction/intelligence"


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
export type TempleInteractionIntent =

    | "EXPLORING"
    | "FOCUSING"
    | "ACTIVATING"
    | "IDLE";



export interface TempleIntentMemoryRecord {

    surfaceId:string;

    intent:TempleInteractionIntent;

    command:string;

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



class TempleInteractionIntentMemoryIntelligence {



private memory:
TempleIntentMemoryRecord[] = [];




analyze(

surfaceId:string,

command:string

){


const intent =

command === "OPEN"

? "ACTIVATING"

:

command === "FOCUS"

? "FOCUSING"

:

command === "SELECT"

? "EXPLORING"

:

"IDLE";




const record:TempleIntentMemoryRecord = {

surfaceId,

intent,

command,

timestamp:

Date.now()

};



this.memory.push(record);



return record;

}




latest(){

return this.memory[

this.memory.length - 1

];

}




history(){

return [

...this.memory

];

}



}



export const templeInteractionIntentMemoryIntelligence =

new TempleInteractionIntentMemoryIntelligence();
'@ |
Set-Content `
"$root/TempleInteractionIntentMemoryIntelligence.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionIntentMemoryIntelligence

}

from "../TempleInteractionIntentMemoryIntelligence";



describe(

"MCK-UI-INTERACTION-002.9 Intent Memory Intelligence",

()=>{


it(

"detects activation intent",

()=>{


const result =

templeInteractionIntentMemoryIntelligence.analyze(

"temple-main",

"OPEN"

);



expect(

result.intent

)

.toBe(

"ACTIVATING"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractionIntentMemoryIntelligence.test.ts"




Write-Host "

MCK-UI-INTERACTION-002.9 generated successfully

"