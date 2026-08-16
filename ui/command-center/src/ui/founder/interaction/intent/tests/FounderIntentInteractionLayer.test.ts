import {

describe,

expect,

it

}

from "vitest";



import {

founderIntentInteractionLayer

}

from "../FounderIntentInteractionLayer";



describe(

"MCK-UI-INTERACTION-002.1 Founder Intent",

()=>{


it(

"activates founder interaction",

()=>{


const result =

founderIntentInteractionLayer.execute({

founderId:

"founder-main",

command:

"OPEN_FOUNDER"

});



expect(

result.state

)

.toBe(

"ACTIVE"

);



});


});
