
import {

describe,

expect,

it

} from "vitest";


import {

CivilizationDecisionEvolutionRuntime

} from "../../../src/ui/mystic-space/render3d/civilization-autonomous/evolution/runtime/CivilizationDecisionEvolutionRuntime";



describe(

"Decision Evolution Loop",

()=>{


it(

"evolves civilization directive",

()=>{


const runtime =

new CivilizationDecisionEvolutionRuntime();



const result =

runtime.evaluate({

intelligence:0.9,

memory:0.8

});



expect(

result.nextDirective

).toBe(

"advance-civilization"

);



});


});


