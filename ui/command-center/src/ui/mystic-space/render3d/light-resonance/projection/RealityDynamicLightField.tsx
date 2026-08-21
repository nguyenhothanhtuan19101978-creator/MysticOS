import {
    RealityDynamicLightingRuntime
}
from "../runtime/RealityDynamicLightingRuntime";


interface Props {

    energy?:number;

    resonance?:number;

}



export function RealityDynamicLightField({

    energy=0.8,

    resonance=0.5

}:Props){



    const lightState =

        new RealityDynamicLightingRuntime()

            .generate(

                energy,

                resonance

            );



    return (


        <pointLight


            position={[

                0,

                4,

                0

            ]}


            color="#8b7cff"


            intensity={

                lightState.intensity

            }


            distance={

                15

            }


        />


    );


}