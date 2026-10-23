import {

describe,

expect,

it

}

from "vitest";


import {

templeUserIntentRecognition

}

from "../TempleUserIntentRecognition";



describe(

"MCK-UI-INTERACTION-004.5 User Intent Recognition",

()=>{


it(

"recognizes open intent",

()=>{


const result =

templeUserIntentRecognition.recognize({

event:"open",

target:"temple-main"

});



expect(

result.intent

)

.toBe(

"OPEN"

);



expect(

result.confidence

)

.toBe(

1

);



});



});
