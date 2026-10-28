import type {

    RealityContextObservationInput,

    RealityContextProjection

} from "./MysticRealityContextAwarenessContract";



export class MysticRealityContextProjectionEngine {



    project(

        input:
        RealityContextObservationInput

    ):
    RealityContextProjection {



        const count =
            input.signals.length;



        const strength =

            count === 0

            ?

            0

            :

            input.signals.reduce(

                (
                    total,
                    signal

                ) =>

                    total + signal.confidence,

                0

            )
            /
            count;



        return {


            realityId:
            input.realityId,


            contextCount:
            count,


            projectionStrength:
            Math.min(
                strength,
                1
            ),


            brainTransferReady:
            strength >= 0.5,


            contextSurface:
            input.signals,


            timestamp:
            Date.now()

        };

    }

}