$root="src/ui/temple/interaction/synchronization"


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
export type TempleInteractionSyncState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleInteractionStateSnapshot {

    surfaceId:string;

    state:TempleInteractionSyncState;

    updatedAt:number;

}
'@ |
Set-Content `
"$root/TempleInteractionStateSyncContract.ts"





@'
import type {

TempleInteractionStateSnapshot

}

from "./TempleInteractionStateSyncContract";



class TempleInteractionStateSynchronization {



private state:
TempleInteractionStateSnapshot = {

surfaceId:"",

state:"IDLE",

updatedAt:Date.now()

};




update(

surfaceId:string,

state:

TempleInteractionStateSnapshot["state"]

){


this.state={

surfaceId,

state,

updatedAt:

Date.now()

};


return this.state;

}





snapshot(){

return this.state;

}





reset(){

this.state={

surfaceId:"",

state:"IDLE",

updatedAt:

Date.now()

};


}



}



export const templeInteractionStateSynchronization =

new TempleInteractionStateSynchronization();
'@ |
Set-Content `
"$root/TempleInteractionStateSynchronization.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionStateSynchronization

}

from "../TempleInteractionStateSynchronization";



describe(

"MCK-UI-INTERACTION-002.8 State Synchronization",

()=>{


it(

"syncs active state",

()=>{


const result =

templeInteractionStateSynchronization.update(

"temple-main",

"ACTIVE"

);



expect(

result.state

)

.toBe(

"ACTIVE"

);



expect(

result.surfaceId

)

.toBe(

"temple-main"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractionStateSynchronization.test.ts"




Write-Host "

MCK-UI-INTERACTION-002.8 generated successfully

"