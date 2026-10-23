import {

useRef

} from "react";


import {

useFrame

} from "@react-three/fiber";



interface Props {

children:any;

}



export function RealityAnimatedEntity({

children

}:Props){


const ref =
useRef<any>(null);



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

