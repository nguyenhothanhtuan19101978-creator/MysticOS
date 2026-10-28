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

    | "ENTER"
    | "CLICK"
    | "FOCUS"
    | "LEAVE";



export interface TempleExperienceRequest {

    surfaceId:string;

    event:TempleExperienceEvent;

}



export interface TempleExperienceResponse {

    accepted:boolean;

    state:string;

}
'@ |
Set-Content `
"$root/TempleUserExperienceSurfaceContract.ts"





@'
import type {

TempleExperienceRequest,

TempleExperienceResponse

}

from "./TempleUserExperienceSurfaceContract";


import {

templeInteractionIntelligenceOrchestrator

}

from "../orchestrator/TempleInteractionIntelligenceOrchestrator";




class TempleUserExperienceSurface {



handle(

request:
TempleExperienceRequest

):

TempleExperienceResponse {



const command =

request.event === "CLICK"

? "OPEN"

:

request.event === "FOCUS"

? "FOCUS"

:

"SELECT";




const result =

templeInteractionIntelligenceOrchestrator.execute({

surfaceId:

request.surfaceId,

command

});



return {

accepted:

true,

state:

result.state

};


}



}



export const templeUserExperienceSurface =

new TempleUserExperienceSurface();
'@ |
Set-Content `
"$root/TempleUserExperienceSurface.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeUserExperienceSurface

}

from "../TempleUserExperienceSurface";



describe(

"MCK-UI-INTERACTION-003.1 Experience Surface",

()=>{


it(

"translates user click into temple state",

()=>{


const result =

templeUserExperienceSurface.handle({

surfaceId:

"temple-main",

event:

"CLICK"

});



expect(

result.accepted

)

.toBe(true);



expect(

result.state

)

.toBe(

"ACTIVE"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleUserExperienceSurface.test.ts"