$root="src/ui/temple/interaction/integration"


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
export interface TempleInteractiveComponentBinding {

    componentId:string;

    surfaceId:string;

    enabled:boolean;

}
'@ |
Set-Content `
"$root/TempleInteractiveComponentBindingContract.ts"





@'
import type {

TempleInteractiveComponentBinding

}

from "./TempleInteractiveComponentBindingContract";



import {

templeSurfaceInteractionAdapter

}

from "../adapter/TempleSurfaceInteractionAdapter";



class TempleInteractiveComponentIntegration {



private bindings:
TempleInteractiveComponentBinding[] = [

{

componentId:

"TempleShell",

surfaceId:

"temple-main",

enabled:true

},


{

componentId:

"TempleEmblem",

surfaceId:

"temple-emblem",

enabled:true

}

];





bind(

componentId:string

){


const binding =

this.bindings.find(

item =>
item.componentId === componentId

);



return binding;

}





hover(

componentId:string

){


const binding =

this.bind(componentId);



if(!binding?.enabled){

return null;

}



return templeSurfaceInteractionAdapter.hover(

binding.surfaceId

);


}





click(

componentId:string

){


const binding =

this.bind(componentId);



if(!binding?.enabled){

return null;

}



return templeSurfaceInteractionAdapter.click(

binding.surfaceId

);


}





}



export const templeInteractiveComponentIntegration =

new TempleInteractiveComponentIntegration();
'@ |
Set-Content `
"$root/TempleInteractiveComponentIntegration.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractiveComponentIntegration

}

from "../TempleInteractiveComponentIntegration";



describe(

"MCK-UI-INTERACTION-002.5 Component Integration",

()=>{


it(

"binds TempleShell component",

()=>{


const result =

templeInteractiveComponentIntegration.bind(

"TempleShell"

);



expect(

result?.surfaceId

)

.toBe(

"temple-main"

);



});



it(

"activates component click",

()=>{


const result =

templeInteractiveComponentIntegration.click(

"TempleShell"

);



expect(

result?.state

)

.toBe(

"ACTIVE"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractiveComponentIntegration.test.ts"




Write-Host "

MCK-UI-INTERACTION-002.5 generated successfully

"