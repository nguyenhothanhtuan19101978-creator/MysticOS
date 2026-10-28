import {
    useFrame
} from "@react-three/fiber";

import {
    useRef
} from "react";


export function useEnergyPulse(){

    const energyRef = useRef(0.5);


    useFrame(({clock})=>{


        energyRef.current =

            (Math.sin(
                clock.elapsedTime * 1.5
            ) + 1) / 2;


    });


    return energyRef;

}