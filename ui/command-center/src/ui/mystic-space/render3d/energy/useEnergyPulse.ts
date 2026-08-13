import {

useFrame

} from "@react-three/fiber";



export function useEnergyPulse(){


useFrame(({clock})=>{


const energy =

(Math.sin(clock.elapsedTime)+1)/2;



return energy;


});


}

