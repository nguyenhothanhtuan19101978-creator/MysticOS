$root="src/ui/temple/interaction/experience"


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
export type TempleExperienceEvent =

    | "HOVER"
    | "FOCUS"
    | "CLICK"
    | "LEAVE";



export interface TempleExperienceState {

    surfaceId:string;

    event:TempleExperienceEvent;

    active:boolean;

}
'@ |
Set-Content `
"$root/TempleCommandExperienceContract.ts"





@'
import type {

TempleExperienceState

}

from "./TempleCommandExperienceContract";



class TempleCommandExperienceLayer {



private state:
TempleExperienceState = {

surfaceId:"",

event:"LEAVE",

active:false

};



dispatch(

surfaceId:string,

event:
TempleExperienceState["event"]

){


this.state={

surfaceId,

event,

active:

event !== "LEAVE"

};


return this.state;

}



snapshot(){

return this.state;

}


}



export const templeCommandExperienceLayer =

new TempleCommandExperienceLayer();
'@ |
Set-Content `
"$root/TempleCommandExperienceLayer.ts"






@'
import {

describe,

expect,

it

}

from "vitest";



import {

templeCommandExperienceLayer

}

from "../TempleCommandExperienceLayer";



describe(

"MCK-UI-INTERACTION-002.2 Command Experience",

()=>{


it(

"activates experience state",

()=>{


const state =

templeCommandExperienceLayer.dispatch(

"temple-main",

"FOCUS"

);



expect(

state.active

)

.toBe(true);



});


});
'@ |
Set-Content `
"$root/tests/TempleCommandExperienceLayer.test.ts"



Write-Host "

MCK-UI-INTERACTION-002.2 generated successfully

"