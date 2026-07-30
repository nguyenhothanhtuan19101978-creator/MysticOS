/**
 * Mystic Eye Council Perception Test
 *
 * MXA-EYE-001.A.4
 */


import {
 CouncilEyeConnector
}
from "./connectors/CouncilEyeConnector";



const perception =

new CouncilEyeConnector()
.observe();



console.log(
"👁 Mystic Eye Council Observation"
);



console.log(

JSON.stringify(
perception,
null,
2
)

);
