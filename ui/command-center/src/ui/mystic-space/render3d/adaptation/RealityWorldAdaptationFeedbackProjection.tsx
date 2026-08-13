
import {

RealityWorldAdaptationFeedbackRuntime

}

from "./RealityWorldAdaptationFeedbackRuntime";



export function RealityWorldAdaptationFeedbackProjection(){



    const runtime =

    new RealityWorldAdaptationFeedbackRuntime();



    const feedback =

    runtime.process(1);



    return (


        <group


            data-adaptation-feedback="true"


            data-world-id={
                feedback.worldId
            }


            data-state={
                feedback.feedbackState
            }


            data-learning={
                feedback.learningEnabled
            }


        >


            <mesh>


                <sphereGeometry

                    args={[
                        2.5,
                        32,
                        32
                    ]}

                />


                <meshStandardMaterial />


            </mesh>


        </group>


    );


}

