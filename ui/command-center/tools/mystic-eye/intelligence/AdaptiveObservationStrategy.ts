/**
 * Adaptive Observation Strategy
 *
 * MXA-EYE-005.A.4
 *
 * Responsibility:
 * Adapt observation priorities.
 *
 * No decision authority.
 */


export class AdaptiveObservationStrategy {


    adapt(
        prediction:any
    ){


        const stable =
            prediction?.trend === "STABLE";



        return {


            source:
                "MYSTIC_EYE_ADAPTIVE_STRATEGY",



            status:
                "GENERATED",



            strategy:
                {


                    interval:
                        stable
                            ? 5000
                            : 1000,


                    focus:
                        stable
                            ? "SYSTEM_HEALTH"
                            : "RUNTIME_ANOMALY"



                },



            authority:
                "PERCEPTION_ONLY"



        };


    }


}
