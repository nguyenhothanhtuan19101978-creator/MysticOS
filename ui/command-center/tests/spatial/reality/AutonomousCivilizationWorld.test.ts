
import {

describe,

expect,

it

} from "vitest";



import {

AutonomousCivilizationWorldRuntime

} from "../../../src/ui/mystic-space/render3d/civilization-autonomous/runtime/AutonomousCivilizationWorldRuntime";



describe(

"Autonomous Civilization World Runtime",

()=>{


it(

"creates autonomous civilization decision",

()=>{


const runtime =

new AutonomousCivilizationWorldRuntime();



const result =

runtime.evaluate({

intelligence:0.9

});



expect(

result.autonomousDecision

).toBe(true);



expect(

result.growthState

).toBe(

"expanding"

);



});


});


