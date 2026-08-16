$root="src/ui/temple/interaction/multi-surface"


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
export type TempleInteractionSurface =

    | "FOUNDER"
    | "TEMPLE"
    | "INTELLIGENCE"
    | "GOVERNANCE"
    | "COMMAND";



export interface TempleSurfacePriority {


    surface:
    TempleInteractionSurface;


    priority:number;


    active:boolean;


}
'@ |
Set-Content `
"$root/TempleMultiSurfaceCoordinationContract.ts"






@'
import type {

TempleInteractionSurface,

TempleSurfacePriority

}

from "./TempleMultiSurfaceCoordinationContract";




class TempleInteractionMultiSurfaceCoordinator {



private surfaces:

Map<TempleInteractionSurface,TempleSurfacePriority>

=

new Map();





register(

surface:TempleInteractionSurface

){


const priority =

this.resolvePriority(surface);



this.surfaces.set(

surface,

{

surface,

priority,

active:false

}

);



}




activate(

surface:TempleInteractionSurface

){


const item =

this.surfaces.get(surface);



if(item){

item.active=true;

}



return this.resolveActiveSurface();


}





deactivate(

surface:TempleInteractionSurface

){


const item =

this.surfaces.get(surface);



if(item){

item.active=false;

}



return this.resolveActiveSurface();


}






resolveActiveSurface(){


return Array.from(

this.surfaces.values()

)

.filter(

surface=>surface.active

)

.sort(

(a,b)=>

b.priority-a.priority

)[0];

}





private resolvePriority(

surface:TempleInteractionSurface

){


switch(surface){


case "FOUNDER":

return 100;


case "TEMPLE":

return 90;


case "INTELLIGENCE":

return 70;


case "GOVERNANCE":

return 60;


case "COMMAND":

return 50;


}



}



}



export const

templeInteractionMultiSurfaceCoordinator

=

new TempleInteractionMultiSurfaceCoordinator();
'@ |
Set-Content `
"$root/TempleInteractionMultiSurfaceCoordinator.ts"









@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionMultiSurfaceCoordinator

}

from "../TempleInteractionMultiSurfaceCoordinator";



describe(

"MCK-UI-INTERACTION-004.4 Multi Surface Coordination",

()=>{


it(

"keeps founder priority over temple",

()=>{


templeInteractionMultiSurfaceCoordinator.register(

"FOUNDER"

);


templeInteractionMultiSurfaceCoordinator.register(

"TEMPLE"

);



templeInteractionMultiSurfaceCoordinator.activate(

"TEMPLE"

);



templeInteractionMultiSurfaceCoordinator.activate(

"FOUNDER"

);



const result =

templeInteractionMultiSurfaceCoordinator.resolveActiveSurface();



expect(

result?.surface

)

.toBe(

"FOUNDER"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionMultiSurfaceCoordinator.test.ts"