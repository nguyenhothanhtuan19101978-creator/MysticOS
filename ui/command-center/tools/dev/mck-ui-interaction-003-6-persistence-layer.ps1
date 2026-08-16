$root="src/ui/temple/interaction/persistence"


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
export type TemplePersistedState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleInteractionSnapshot {


    surfaceId:string;


    state:TemplePersistedState;


    context?:string;


    updatedAt:number;


}
'@ |
Set-Content `
"$root/TempleInteractionPersistenceContract.ts"





@'
import type {

TempleInteractionSnapshot

}

from "./TempleInteractionPersistenceContract";



class TempleInteractionPersistenceLayer {



private snapshot?:
TempleInteractionSnapshot;




save(

snapshot:
TempleInteractionSnapshot

){


this.snapshot={

...snapshot,

updatedAt:

Date.now()

};


return this.snapshot;


}





restore(){

return this.snapshot;

}





clear(){

this.snapshot=undefined;

}



}



export const templeInteractionPersistenceLayer =

new TempleInteractionPersistenceLayer();
'@ |
Set-Content `
"$root/TempleInteractionPersistenceLayer.ts"







@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionPersistenceLayer

}

from "../TempleInteractionPersistenceLayer";



describe(

"MCK-UI-INTERACTION-003.6 Persistence Layer",

()=>{


it(

"stores temple interaction snapshot",

()=>{


const saved =

templeInteractionPersistenceLayer.save({

surfaceId:

"temple-main",


state:

"ACTIVE",


context:

"TEMPLE",


updatedAt:

0

});



expect(

saved.state

)

.toBe(

"ACTIVE"

);



});





it(

"restores saved snapshot",

()=>{


const result =

templeInteractionPersistenceLayer.restore();



expect(

result?.surfaceId

)

.toBe(

"temple-main"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionPersistenceLayer.test.ts"