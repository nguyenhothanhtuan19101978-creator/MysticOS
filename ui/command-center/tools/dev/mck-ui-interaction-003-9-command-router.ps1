$root="src/ui/temple/interaction/router"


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
export type TempleCommandTarget =

    | "TEMPLE"
    | "FOUNDER"
    | "INTELLIGENCE"
    | "COMMAND";



export type TempleCommandType =

    | "OPEN"
    | "FOCUS"
    | "SELECT"
    | "RESET";



export interface TempleInteractionCommand {


    source:string;


    target:TempleCommandTarget;


    type:TempleCommandType;


    payload?:unknown;


}
'@ |
Set-Content `
"$root/TempleInteractionCommandRouterContract.ts"






@'
import type {

TempleInteractionCommand,

TempleCommandTarget

}

from "./TempleInteractionCommandRouterContract";




type Handler =

(
command:TempleInteractionCommand
)=>void;




class TempleInteractionCommandRouter {



private handlers:

Map<TempleCommandTarget,Handler>

=

new Map();





register(

target:TempleCommandTarget,

handler:Handler

){


this.handlers.set(

target,

handler

);



return ()=>{


this.handlers.delete(target);


};


}





route(

command:TempleInteractionCommand

){


const handler =

this.handlers.get(

command.target

);



if(handler){

handler(command);

}



return command;


}





clear(){

this.handlers.clear();

}



}



export const templeInteractionCommandRouter =

new TempleInteractionCommandRouter();
'@ |
Set-Content `
"$root/TempleInteractionCommandRouter.ts"







@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionCommandRouter

}

from "../TempleInteractionCommandRouter";



describe(

"MCK-UI-INTERACTION-003.9 Command Router",

()=>{


it(

"routes command to target handler",

()=>{


let received:any;



templeInteractionCommandRouter.register(

"TEMPLE",

command=>{

received=command;

}

);



templeInteractionCommandRouter.route({

source:

"user",


target:

"TEMPLE",


type:

"OPEN"

});



expect(

received.type

)

.toBe(

"OPEN"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionCommandRouter.test.ts"