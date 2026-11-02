import type { Group } from "three";
import type { ReactNode } from "react";
import {

useRef

} from "react";


import {

useFrame

} from "@react-three/fiber";



interface Props {

children: ReactNode;

}



export function RealityAnimatedEntity({

children

}:Props){


const ref =
useRef<Group | null>(null);



useFrame(({clock})=>{


if(ref.current){

ref.current.rotation.y =
clock.elapsedTime * 0.2;


}


});



return (


<group ref={ref}>

{children}

</group>


);


}

