import type {

    RealityIntentObservationInput,

    RealityIntentObservationOutput

} from "./MysticRealityIntentObservationContract";



export class MysticRealityIntentObservationEngine {



    observe(

        input:
        RealityIntentObservationInput

    ):
    RealityIntentObservationOutput {



        const candidates =
            input.signals.length;



        const strength =

            candidates === 0

            ?

            0

            :

            input.signals.reduce(

                (
                    total,
                    signal

                ) =>

                    total +

                    signal.activityLevel,

                0

            )
            /
            candidates;



        return {


            realityId:
            input.realityId,


            candidates,


            observationStrength:
            Math.min(
                strength,
                1
            ),


            brainTransferReady:
            strength >= 0.4,


            evidence:
            {

                observedSignals:
                input.signals

            },


            timestamp:
            Date.now()

        };

    }

}