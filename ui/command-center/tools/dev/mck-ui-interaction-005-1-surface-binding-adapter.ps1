$root="src/ui/temple/interaction/surface-binding"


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
export type TempleBoundSurface =

    | "TEMPLE"
    | "FOUNDER"
    | "INTELLIGENCE"
    | "GOVERNANCE";



export interface TempleSurfaceBinding {


    surface:

    TempleBoundSurface;


    enabled:boolean;


    bindingKey:string;


}
'@ |
Set-Content `
"$root/TempleInteractionSurfaceBindingContract.ts"







@'
import type {

TempleBoundSurface,

TempleSurfaceBinding

}

from "./TempleInteractionSurfaceBindingContract";



class TempleInteractionSurfaceBindingAdapter {



private bindings:

Map<TempleBoundSurface,TempleSurfaceBinding>

=

new Map();






bind(

surface:TempleBoundSurface,

bindingKey:string

){


const binding={


surface,


enabled:true,


bindingKey


};



this.bindings.set(

surface,

binding

);



return binding;


}






resolve(

surface:TempleBoundSurface

){


return this.bindings.get(surface);


}





unbind(

surface:TempleBoundSurface

){


this.bindings.delete(surface);


}



}



export const

templeInteractionSurfaceBindingAdapter

=

new TempleInteractionSurfaceBindingAdapter();
'@ |
Set-Content `
"$root/TempleInteractionSurfaceBindingAdapter.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionSurfaceBindingAdapter

}

from "../TempleInteractionSurfaceBindingAdapter";



describe(

"MCK-UI-INTERACTION-005.1 Surface Binding Adapter",

()=>{


it(

"binds temple surface",

()=>{


const result =

templeInteractionSurfaceBindingAdapter.bind(

"TEMPLE",

"temple-shell"

);



expect(

result.enabled

)

.toBe(

true

);



expect(

result.bindingKey

)

.toBe(

"temple-shell"

);



});





it(

"resolves founder surface",

()=>{


templeInteractionSurfaceBindingAdapter.bind(

"FOUNDER",

"founder-zone"

);



const result =

templeInteractionSurfaceBindingAdapter.resolve(

"FOUNDER"

);



expect(

result?.bindingKey

)

.toBe(

"founder-zone"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionSurfaceBindingAdapter.test.ts"