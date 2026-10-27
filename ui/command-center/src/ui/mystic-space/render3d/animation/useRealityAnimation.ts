import {

useFrame

} from "@react-three/fiber";



import {

useRef

} from "react";



export function useRealityAnimation(){


const time =
useRef(0);



useFrame((_,delta)=>{


time.current += delta;



});



return time;


}
