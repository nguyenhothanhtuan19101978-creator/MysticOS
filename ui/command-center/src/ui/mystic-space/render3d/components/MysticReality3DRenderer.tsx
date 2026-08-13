import {
    Canvas
} from "@react-three/fiber";


import {
    OrbitControls
} from "@react-three/drei";


import type {
    ReactNode
} from "react";



interface Props {

children:ReactNode;

}



export function MysticReality3DRenderer({

children

}:Props){


return (

<Canvas

camera={{

position:[
0,
3,
8
]

}}

>


<ambientLight />



{children}



<OrbitControls />

</Canvas>


);


}

