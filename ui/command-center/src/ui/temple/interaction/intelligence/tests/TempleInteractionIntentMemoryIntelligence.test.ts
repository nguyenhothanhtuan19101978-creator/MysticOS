import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionIntentMemoryIntelligence

}

from "../TempleInteractionIntentMemoryIntelligence";



describe(

"MCK-UI-INTERACTION-002.9 Intent Memory Intelligence",

()=>{


it(

"detects activation intent",

()=>{


const result =

templeInteractionIntentMemoryIntelligence.analyze(

"temple-main",

"OPEN"

);



expect(

result.intent

)

.toBe(

"ACTIVATING"

);



});


});
