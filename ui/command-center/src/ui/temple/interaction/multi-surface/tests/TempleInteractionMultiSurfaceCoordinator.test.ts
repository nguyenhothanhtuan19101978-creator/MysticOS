import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionMultiSurfaceCoordinator

}

from "../TempleInteractionMultiSurfaceCoordinator";



describe(

"MCK-UI-INTERACTION-004.4 Multi Surface Coordination",

()=>{


it(

"keeps founder priority over temple",

()=>{


templeInteractionMultiSurfaceCoordinator.register(

"FOUNDER"

);


templeInteractionMultiSurfaceCoordinator.register(

"TEMPLE"

);



templeInteractionMultiSurfaceCoordinator.activate(

"TEMPLE"

);



templeInteractionMultiSurfaceCoordinator.activate(

"FOUNDER"

);



const result =

templeInteractionMultiSurfaceCoordinator.resolveActiveSurface();



expect(

result?.surface

)

.toBe(

"FOUNDER"

);



});



});
