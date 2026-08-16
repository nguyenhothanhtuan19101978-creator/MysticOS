$root="src/ui/temple/interaction/gesture"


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
export type TempleGestureEvent =

    | "MOUSE_ENTER"
    | "MOUSE_LEAVE"
    | "CLICK"
    | "KEY_ENTER"
    | "SPACE";



export interface TempleGestureCommand {

    surfaceId:string;

    command:
        "FOCUS"
        |
        "OPEN"
        |
        "SELECT";

}
'@ |
Set-Content `
"$root/TempleGestureCommandContract.ts"





@'
import type {

TempleGestureEvent,

TempleGestureCommand

}

from "./TempleGestureCommandContract";



class TempleGestureCommandLayer {



translate(

surfaceId:string,

event:TempleGestureEvent

):

TempleGestureCommand {



switch(event){


case "MOUSE_ENTER":

return {

surfaceId,

command:"FOCUS"

};



case "CLICK":

return {

surfaceId,

command:"OPEN"

};



case "KEY_ENTER":

return {

surfaceId,

command:"OPEN"

};



case "SPACE":

return {

surfaceId,

command:"SELECT"

};



case "MOUSE_LEAVE":

default:

return {

surfaceId,

command:"FOCUS"

};


}



}



}



export const templeGestureCommandLayer =

new TempleGestureCommandLayer();
'@ |
Set-Content `
"$root/TempleGestureCommandLayer.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeGestureCommandLayer

}

from "../TempleGestureCommandLayer";



describe(

"MCK-UI-INTERACTION-003.3 Gesture Command Layer",

()=>{


it(

"maps click to open command",

()=>{


const result =

templeGestureCommandLayer.translate(

"temple-main",

"CLICK"

);



expect(

result.command

)

.toBe(

"OPEN"

);



});



it(

"maps mouse enter to focus",

()=>{


const result =

templeGestureCommandLayer.translate(

"temple-main",

"MOUSE_ENTER"

);



expect(

result.command

)

.toBe(

"FOCUS"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleGestureCommandLayer.test.ts"