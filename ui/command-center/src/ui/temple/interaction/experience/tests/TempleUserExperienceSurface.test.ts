import {

describe,

expect,

it

}

from "vitest";


import {

templeUserExperienceSurface

}

from "../TempleUserExperienceSurface";



describe(

"MCK-UI-INTERACTION-003.1 Experience Surface",

()=>{


it(

"translates user click into temple state",

()=>{


const result =

templeUserExperienceSurface.handle({

surfaceId:

"temple-main",

event:

"CLICK"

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
