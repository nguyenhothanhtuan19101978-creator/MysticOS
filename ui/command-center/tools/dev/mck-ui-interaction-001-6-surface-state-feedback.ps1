$root="src/ui/temple/interaction/state"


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
export type TempleInteractionState =
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";


export interface TempleSurfaceState {

    surfaceId:string;

    state:TempleInteractionState;

}
'@ |
Set-Content `
"$root/TempleSurfaceStateContract.ts"



@'
import type {
TempleSurfaceState
}
from "./TempleSurfaceStateContract";


class TempleSurfaceStateEngine {


private state:
TempleSurfaceState = {

surfaceId:"",

state:"IDLE"

};



activate(
surfaceId:string
){

this.state={

surfaceId,

state:"ACTIVE"

};


return this.state;

}



focus(
surfaceId:string
){

this.state={

surfaceId,

state:"FOCUS"

};


return this.state;

}



getState(){

return this.state;

}


}


export const templeSurfaceStateEngine =
new TempleSurfaceStateEngine();
'@ |
Set-Content `
"$root/TempleSurfaceStateEngine.ts"



@'
import {
describe,
expect,
it
}
from "vitest";


import {
templeSurfaceStateEngine
}
from "../TempleSurfaceStateEngine";


describe(
"MCK-UI-INTERACTION-001.6 Surface State Feedback",
()=>{


it(
"activates surface state",
()=>{


const result =
templeSurfaceStateEngine.activate(
"temple-command"
);



expect(result.state)
.toBe("ACTIVE");


});


});
'@ |
Set-Content `
"$root/tests/TempleSurfaceStateEngine.test.ts"



Write-Host "
MCK-UI-INTERACTION-001.6 generated
"