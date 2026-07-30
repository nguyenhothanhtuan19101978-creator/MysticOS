/**
 * Mystic Eye Architecture Perception Test
 *
 * MXA-EYE-001.A.2
 */


import {
 ArchitectureEyeConnector
}
from "./connectors/ArchitectureEyeConnector";



const eye =

new ArchitectureEyeConnector();



const perception =

eye.observe();



console.log(
"👁 Mystic Eye Architecture Observation"
);



console.log(

JSON.stringify(
perception,
null,
2
)

);
