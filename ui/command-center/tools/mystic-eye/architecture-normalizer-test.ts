/**
 * Mystic Eye Architecture Normalizer Test
 *
 * MXA-EYE-001.A.2.1
 */


import {
 ArchitectureEyeConnector
}
from "./connectors/ArchitectureEyeConnector";


import {
 ArchitecturePerceptionNormalizer
}
from "./normalizers/ArchitecturePerceptionNormalizer";



const raw =

new ArchitectureEyeConnector()
.observe();



const normalized =

new ArchitecturePerceptionNormalizer()
.normalize(raw);



console.log(
"👁 Mystic Eye Normalized Architecture Perception"
);



console.log(

JSON.stringify(
normalized,
null,
2
)

);
