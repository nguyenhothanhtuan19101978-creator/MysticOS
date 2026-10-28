$root="src/ui/temple/interaction/binding"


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
export type TempleUserCommand =

    | "OPEN_SURFACE"
    | "FOCUS_SURFACE"
    | "SELECT_SURFACE";



export interface TempleCommandBinding {

    command:TempleUserCommand;

    source:string;

    target:string;

}
'@ |
Set-Content `
"$root/TempleUserCommandBindingContract.ts"





@'
import type {
TempleCommandBinding
}
from "./TempleUserCommandBindingContract";



class TempleUserCommandBindingLayer {


private bindings:
TempleCommandBinding[] = [

{

command:"OPEN_SURFACE",

source:"temple",

target:"temple-main"

},


{

command:"FOCUS_SURFACE",

source:"founder",

target:"founder-zone"

},


{

command:"SELECT_SURFACE",

source:"command",

target:"command-surface"

}

];



resolve(
command:string
){

return this.bindings.find(

binding =>
binding.command === command

);

}



getBindings(){

return this.bindings;

}


}



export const templeUserCommandBindingLayer =
new TempleUserCommandBindingLayer();
'@ |
Set-Content `
"$root/TempleUserCommandBindingLayer.ts"





@'
import {

describe,

expect,

it

}

from "vitest";



import {

templeUserCommandBindingLayer

}

from "../TempleUserCommandBindingLayer";




describe(

"MCK-UI-INTERACTION-001.7 Temple User Command Binding",

()=>{


it(

"resolves user command",

()=>{


const result =

templeUserCommandBindingLayer.resolve(

"OPEN_SURFACE"

);



expect(result?.target)

.toBe(

"temple-main"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleUserCommandBindingLayer.test.ts"





Write-Host "

MCK-UI-INTERACTION-001.7 generated successfully

"