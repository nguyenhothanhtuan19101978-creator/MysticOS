import { useMemo } from "react";

import {
    MysticTempleVisualRealityRuntime
} from "./MysticTempleVisualRealityRuntime";

import {
    MysticTempleRealityObservationAdapter
} from "./MysticTempleRealityObservationAdapter";


export function MysticTempleVisualRealityLayer() {


    const runtime = useMemo(
        () => new MysticTempleVisualRealityRuntime(),
        []
    );


    const observer = useMemo(
        () => new MysticTempleRealityObservationAdapter(),
        []
    );


    const state =
        runtime.getVisualState();


    observer.observe(state);



    return (

        <group
            name="MysticTempleVisualRealityLayer"
        >

            <mesh
                name="TempleRealityPresence"
            >

                <sphereGeometry
                    args={[0.01, 8, 8]}
                />

                <meshBasicMaterial
                    transparent
                    opacity={state.atmosphere * 0.1}
                />

            </mesh>


        </group>

    );

}