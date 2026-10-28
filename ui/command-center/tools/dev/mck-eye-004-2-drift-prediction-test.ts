/**
 * MCK-EYE-004.2
 *
 * Drift Prediction Test
 */


import {
 ArchitectureDriftPredictionEngine
}
from "../../src/core/intelligence/eye/architecture/prediction/ArchitectureDriftPredictionEngine";



const engine =
new ArchitectureDriftPredictionEngine();



const result =

engine.predict(

 "node-file-mutation",

 [
 95,
 90,
 85,
 78,
 70
 ]

);



console.log(

JSON.stringify(
 result,
 null,
 2
)

);