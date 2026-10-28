/**
 * Runtime Signal Collector Test
 *
 * MXA-EYE-004.A.3
 */


import {
 RuntimeSignalCollector
}
from "./runtime/RuntimeSignalCollector";



const collector =

new RuntimeSignalCollector();



const result =

collector.collect();



console.log(
"📡 Mystic Eye Runtime Signal Collection"
);



console.log(

JSON.stringify(
result,
null,
2
)

);
