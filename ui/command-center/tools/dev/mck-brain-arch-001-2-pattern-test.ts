/**
 * MCK-BRAIN-ARCH-001.2
 *
 * Pattern Recognition Test
 */


import {
 ArchitecturePatternEngine
}
from "../../src/core/intelligence/brain/architecture/pattern/ArchitecturePatternEngine";



const engine =

new ArchitecturePatternEngine();



const result =

engine.analyze(

 [
 95,
 85,
 70,
 60
 ],


 7


);



console.log(

JSON.stringify(

 result,

 null,

 2

)

);