
import {

describe,

expect,

it

} from "vitest";


import {

RealityMemorySynchronizationRuntime

} from "../../../src/ui/mystic-space/render3d/reality-memory/synchronization/RealityMemorySynchronizationRuntime";



describe(

"Reality Memory World State Synchronization",

()=>{


it(

"syncs memory into world state",

()=>{


const runtime =

new RealityMemorySynchronizationRuntime();



const state =

runtime.synchronize({

continuityScore:.8,

memoryResonance:.7,

historicalMemory:.6,

experienceMemory:.8,

spatialMemory:.9

});



expect(

state.worldAwareness

).toBeCloseTo(.85);



});


});


