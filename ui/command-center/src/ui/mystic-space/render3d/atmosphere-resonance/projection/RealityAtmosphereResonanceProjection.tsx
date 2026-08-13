import {
RealityAtmosphereResonanceRuntime
}
from "../runtime/RealityAtmosphereResonanceRuntime";


interface Props {

energy?:number;

lighting?:number;

}


export function RealityAtmosphereResonanceProjection({

energy=0.8,

lighting=0.7

}:Props){


const atmosphere =

new RealityAtmosphereResonanceRuntime()
.generate(
energy,
lighting
);



return (

<group

data-atmosphere-resonance={
atmosphere.resonance
}

>

<ambientLight

intensity={
atmosphere.ambientGlow
}

/>


<fog

attach="fog"

color="#442266"

near={
5
}

far={
30
}

/>


</group>

);


}

