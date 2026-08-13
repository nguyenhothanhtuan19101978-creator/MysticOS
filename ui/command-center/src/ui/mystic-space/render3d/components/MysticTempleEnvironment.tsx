import {

Box,

Cylinder,

Sphere

} from "@react-three/drei";



export function MysticTempleEnvironment(){


return (

<>


<ambientLight
intensity={0.6}
/>



<Box

position={[0,-0.5,0]}

scale={[8,0.2,8]}

>

<meshStandardMaterial />

</Box>



{Array.from({

length:8

}).map((_,index)=>(


<Cylinder

key={index}

position={[

Math.cos(index*Math.PI/4)*4,

1,

Math.sin(index*Math.PI/4)*4

]}

args={[

0.25,

0.25,

2

]}

>

<meshStandardMaterial />

</Cylinder>


))}



<Sphere

position={[0,1,0]}

>

<meshStandardMaterial />

</Sphere>



</>

);


}
