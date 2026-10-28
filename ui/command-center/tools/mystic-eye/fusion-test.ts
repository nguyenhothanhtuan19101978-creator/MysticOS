/**
 * Mystic Perception Fusion Test
 *
 * MXA-EYE-001.A.5
 */


import {
 ArchitectureEyeConnector
}
from "./connectors/ArchitectureEyeConnector";


import {
 RuntimeEyeConnector
}
from "./connectors/RuntimeEyeConnector";


import {
 CouncilEyeConnector
}
from "./connectors/CouncilEyeConnector";


import {
 MysticPerceptionFusionCore
}
from "./fusion/MysticPerceptionFusionCore";



const architecture =

new ArchitectureEyeConnector()
.observe();



const runtime =

new RuntimeEyeConnector()
.observe();



const council =

new CouncilEyeConnector()
.observe();



const perception =

new MysticPerceptionFusionCore()
.fuse(
    architecture,
    runtime,
    council
);



console.log(
"👁 Mystic Unified Perception"
);



console.log(

JSON.stringify(
perception,
null,
2
)

);
