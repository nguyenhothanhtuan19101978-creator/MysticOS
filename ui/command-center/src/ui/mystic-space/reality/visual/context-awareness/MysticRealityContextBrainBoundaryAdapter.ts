import {

    MysticRealityContextAwarenessRuntime

} from "./MysticRealityContextAwarenessRuntime";



export class MysticRealityContextBrainBoundaryAdapter {


    private runtime =
        new MysticRealityContextAwarenessRuntime();



    sendContext(

        realityId:
        string

    ){


        return this.runtime.capture({

            realityId,


            signals:[

                {

                    category:
                    "LOCATION",


                    value:
                    "MYSTIC_TEMPLE_COMMAND_SPACE",


                    confidence:
                    0.95,


                    evidence:
                    {

                        source:
                        "VISUAL_REALITY"

                    }

                },


                {

                    category:
                    "ACTIVITY",


                    value:
                    "ACTIVE_OPERATION",


                    confidence:
                    0.85,


                    evidence:
                    {

                        source:
                        "RUNTIME"

                    }

                }

            ]

        });

    }

}