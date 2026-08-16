import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionPersistenceLayer

}

from "../TempleInteractionPersistenceLayer";



describe(

"MCK-UI-INTERACTION-003.6 Persistence Layer",

()=>{


it(

"stores temple interaction snapshot",

()=>{


const saved =

templeInteractionPersistenceLayer.save({

surfaceId:

"temple-main",


state:

"ACTIVE",


context:

"TEMPLE",


updatedAt:

0

});



expect(

saved.state

)

.toBe(

"ACTIVE"

);



});





it(

"restores saved snapshot",

()=>{


const result =

templeInteractionPersistenceLayer.restore();



expect(

result?.surfaceId

)

.toBe(

"temple-main"

);



});



});
