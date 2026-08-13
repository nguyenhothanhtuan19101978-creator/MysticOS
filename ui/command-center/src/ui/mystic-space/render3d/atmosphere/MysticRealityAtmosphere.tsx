export function MysticRealityAtmosphere(){


return (

<>


<ambientLight

intensity={0.45}

/>



<directionalLight

position={[5,8,5]}

intensity={1.2}

/>



<pointLight

position={[0,2,0]}

intensity={2}

distance={10}

/>



<fog

attach="fog"

args={[

"#111111",

5,

30

]}

/>


</>

);


}
