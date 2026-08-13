
import {

describe,

expect,

it

} from "vitest";


import {

AutonomousCivilizationCommandRuntime

} from "../../../src/ui/mystic-space/render3d/civilization-autonomous/command/runtime/AutonomousCivilizationCommandRuntime";



describe(

"Autonomous Civilization Command Runtime",

()=>{


it(

"binds world command",

()=>{


const runtime =

new AutonomousCivilizationCommandRuntime();



const result =

runtime.bind({

directive:

"advance-civilization"

});



expect(

result.worldAction

).toBe(

"evolve-world"

);



});


});


