import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionCommandCenter

}

from "../TempleInteractionCommandCenter";



describe(

"MCK-UI-INTERACTION-002.7 Command Center",

()=>{


it(

"routes interaction command",

()=>{


const result =

templeInteractionCommandCenter.execute({

surfaceId:

"temple-main",

command:

"OPEN"

});



expect(

result.accepted

)

.toBe(true);



expect(

result.state

)

.toBe(

"ACTIVE"

);



});


});
