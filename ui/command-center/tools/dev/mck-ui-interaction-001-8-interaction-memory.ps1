$root="src/ui/temple/interaction/memory"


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
export type TempleInteractionAction =

    | "OPEN"
    | "FOCUS"
    | "SELECT";



export interface TempleInteractionMemoryRecord {

    surfaceId:string;

    action:TempleInteractionAction;

    timestamp:number;

}
'@ |
Set-Content `
"$root/TempleInteractionMemoryContract.ts"





@'
import type {

TempleInteractionMemoryRecord

}

from "./TempleInteractionMemoryContract";



class TempleInteractionMemoryLayer {


private records:
TempleInteractionMemoryRecord[] = [];



record(

entry:TempleInteractionMemoryRecord

){


this.records.push(entry);


return entry;

}



latest(){

return this.records[
this.records.length - 1
];

}



history(){

return [
...this.records
];

}



clear(){

this.records=[];

}


}



export const templeInteractionMemoryLayer =

new TempleInteractionMemoryLayer();
'@ |
Set-Content `
"$root/TempleInteractionMemoryLayer.ts"






@'
import {

describe,

expect,

it

}

from "vitest";



import {

templeInteractionMemoryLayer

}

from "../TempleInteractionMemoryLayer";



describe(

"MCK-UI-INTERACTION-001.8 Temple Interaction Memory",

()=>{


it(

"stores interaction record",

()=>{


templeInteractionMemoryLayer.record({

surfaceId:

"temple-main",


action:

"OPEN",


timestamp:

Date.now()

});



const latest =

templeInteractionMemoryLayer.latest();



expect(

latest?.surfaceId

)

.toBe(

"temple-main"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractionMemoryLayer.test.ts"




Write-Host "

MCK-UI-INTERACTION-001.8 generated successfully

"