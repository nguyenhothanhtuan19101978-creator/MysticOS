import {

Points,

PointMaterial,

Point

} from "@react-three/drei";



export function MysticRealityEnergyField(){


const particles = Array.from({

length:120

});



return (


<Points>


{

particles.map((_,index)=>(


<Point

key={index}

position={[

Math.random()*6-3,

Math.random()*4,

Math.random()*6-3

]}

/>


))


}



<PointMaterial

transparent

size={0.05}

/>



</Points>


);


}

