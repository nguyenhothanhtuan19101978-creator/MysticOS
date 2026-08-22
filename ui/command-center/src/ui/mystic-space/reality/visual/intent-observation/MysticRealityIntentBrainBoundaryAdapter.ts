import {

    MysticRealityIntentObservationRuntime

} from "./MysticRealityIntentObservationRuntime";



export class MysticRealityIntentBrainBoundaryAdapter {


    private runtime =
        new MysticRealityIntentObservationRuntime();



    sendObservation(

        realityId:
        string

    ){


        return this.runtime.capture({

            realityId,


            signals:[

                {

                    source:
                    "USER",


                    context:
                    "USER_INTERACTION_DETECTED",


                    activityLevel:
                    0.8,


                    evidence:
                    {

                        channel:
                        "VISUAL_REALITY"

                    }

                }

            ]

        });

    }

}