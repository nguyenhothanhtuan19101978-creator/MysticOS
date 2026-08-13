import {
MysticWorldCompositionRuntime
}
from "../runtime/MysticWorldCompositionRuntime";


import {
MysticTempleRealitySurface
}
from "../../reality-surface";


export function MysticWorldRuntimeSurface(){


const runtime =
new MysticWorldCompositionRuntime();


const state =
runtime.bind();



return (

<div

data-world-runtime="true"

data-world-id={state.worldId}

>


<MysticTempleRealitySurface />


</div>

);


}
