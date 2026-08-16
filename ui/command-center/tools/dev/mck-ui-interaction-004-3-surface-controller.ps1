$root="src/ui/temple/interaction/surface-controller"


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
export type TempleSurfaceLifecycle =

    | "MOUNTED"
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleSurfaceState {


    surfaceId:string;


    lifecycle:
    TempleSurfaceLifecycle;


    updatedAt:number;


}
'@ |
Set-Content `
"$root/TempleInteractionSurfaceControllerContract.ts"







@'
import type {

TempleSurfaceState,

TempleSurfaceLifecycle

}

from "./TempleInteractionSurfaceControllerContract";



class TempleInteractionSurfaceController {



private surfaces:

Map<string,TempleSurfaceState>

=

new Map();





mount(

surfaceId:string

){


const state={


surfaceId,


lifecycle:

"MOUNTED" as TempleSurfaceLifecycle,


updatedAt:

Date.now()


};



this.surfaces.set(

surfaceId,

state

);



return state;


}






transition(

surfaceId:string,

lifecycle:

TempleSurfaceLifecycle

){


const current =

this.surfaces.get(surfaceId);



const next={


surfaceId,


lifecycle,


updatedAt:

Date.now()


};



this.surfaces.set(

surfaceId,

next

);



return next;


}






get(

surfaceId:string

){


return this.surfaces.get(surfaceId);


}






reset(

surfaceId:string

){


return this.transition(

surfaceId,

"IDLE"

);


}



}



export const templeInteractionSurfaceController =

new TempleInteractionSurfaceController();
'@ |
Set-Content `
"$root/TempleInteractionSurfaceController.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionSurfaceController

}

from "../TempleInteractionSurfaceController";



describe(

"MCK-UI-INTERACTION-004.3 Surface Controller",

()=>{


it(

"mounts temple surface",

()=>{


const result =

templeInteractionSurfaceController.mount(

"temple-main"

);



expect(

result.lifecycle

)

.toBe(

"MOUNTED"

);



});





it(

"moves surface to active",

()=>{


templeInteractionSurfaceController.transition(

"temple-main",

"ACTIVE"

);



const result =

templeInteractionSurfaceController.get(

"temple-main"

);



expect(

result?.lifecycle

)

.toBe(

"ACTIVE"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionSurfaceController.test.ts"