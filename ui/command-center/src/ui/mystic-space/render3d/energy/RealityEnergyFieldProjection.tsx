import {

Sphere

} from "@react-three/drei";


import type {

RealityEnergyFieldBinding

}

from "../contracts/RealityEnergyFieldBinding";


interface Props {

field:
RealityEnergyFieldBinding;

}


export function RealityEnergyFieldProjection({

field

}:Props){


return (

<Sphere

scale={

[
field.radius / 5,
field.radius / 5,
field.radius / 5
]

}


position={[0,1,0]}

>


<meshStandardMaterial

transparent

opacity={
field.intensity * 0.35
}

/>


</Sphere>


);


}
