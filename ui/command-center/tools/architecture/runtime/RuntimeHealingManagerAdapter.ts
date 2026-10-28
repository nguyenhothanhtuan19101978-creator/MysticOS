import {
    RuntimeHealingManager
} from "../../../src/core/runtime/RuntimeHealingManager";


import type {
    RuntimeHealingReport
} from "../../../src/core/runtime/RuntimeSelfHealingEngine";


import type {
    RuntimeHealingExecutionRequest
} from "./RuntimeHealingExecutionAdapter";


import {
    RuntimeHealingLifecycleBridge
} from "./RuntimeHealingLifecycleBridge";




export interface RuntimeHealingManagerExecutionResult {


    executed:boolean;


    message:string;


    reports:RuntimeHealingReport[];


    timestamp:string;


}






export class RuntimeHealingManagerAdapter {




    private readonly manager:
        RuntimeHealingManager;



    private readonly lifecycle:
        RuntimeHealingLifecycleBridge;






    constructor(

        manager:RuntimeHealingManager,

        lifecycle:
        RuntimeHealingLifecycleBridge =
            new RuntimeHealingLifecycleBridge()

    ){

        this.manager =
            manager;


        this.lifecycle =
            lifecycle;

    }








    async execute(

        request:
        RuntimeHealingExecutionRequest

    ):
    Promise<RuntimeHealingManagerExecutionResult> {




        if(
            request.permission !==
            "ALLOWED"
        ){


            this.lifecycle.publish({

                status:
                    "FAILED",

                message:
                    "Healing execution denied.",

                payload:
                    {
                        permission:
                            request.permission
                    }

            });



            return {


                executed:false,


                message:
                    "Healing execution denied.",


                reports:
                    [],


                timestamp:
                    new Date()
                    .toISOString()


            };


        }







        this.lifecycle.publish({

            status:
                "REQUESTED",

            message:
                "Runtime healing requested."

        });






        this.lifecycle.publish({

            status:
                "STARTED",

            message:
                "Runtime healing started."

        });








        try {


            const reports =

                await this.manager
                    .heal();







            this.lifecycle.publish({

                status:
                    "COMPLETED",

                message:
                    "Runtime healing completed.",

                payload:
                    {
                        reports
                    }

            });






            return {


                executed:true,


                message:
                    "Runtime healing manager executed.",


                reports,


                timestamp:
                    new Date()
                    .toISOString()


            };



        }
        catch(error){



            this.lifecycle.publish({

                status:
                    "FAILED",

                message:
                    "Runtime healing failed.",

                payload:
                    {
                        error:
                            String(error)
                    }

            });




            return {


                executed:false,


                message:
                    String(error),


                reports:
                    [],


                timestamp:
                    new Date()
                    .toISOString()


            };


        }



    }




}