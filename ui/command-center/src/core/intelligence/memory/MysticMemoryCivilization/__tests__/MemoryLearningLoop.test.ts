import {
describe,
it,
expect
} from "vitest";


import {
LearningLoopRuntime
} from "../learning/LearningLoopRuntime";



describe(
"MCK-MEMORY-CIVILIZATION-004",
()=>{


it(
"creates learning from experience",
()=>{


const runtime =
new LearningLoopRuntime();



const result =
runtime.learn([

{

subject:
"MCK-REALITY-3D-VISUAL-016",

event:
"stabilization",

outcome:
"success"

}

]);



expect(
result.confidence
)
.toBeGreaterThan(0);



});


});
