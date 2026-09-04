// src/core/command/registerCommands.ts


/**
 * MysticOS Command Registration Bootstrap
 *
 * MCK-002.8.5.5
 *
 * Registers default MysticOS commands.
 */



import {

    commandRegistry

} from "./CommandRegistry";



import {

    runtimeAutonomousOperationController

} from "../runtime/RuntimeAutonomousOperationController";


import {
    queryBus
} from "../communication/queryBus";

import type {
    CouncilWorkRequest
} from "../council/work/CouncilWorkContract";




let initialized = false;







export function registerCommands():void {



    if(initialized){

        return;

    }



    initialized = true;







    commandRegistry.register({



        id:

            "FULL_SOURCE",



        label:

            "FULL SOURCE 🚀",



        description:

            "Generate full source code.",



        handler:

            () => {



                return {


                    command:

                        "FULL_SOURCE",


                    status:

                        "READY",


                    message:

                        "Source generation requested."


                };


            },



        createdAt:

            Date.now()


    });







    commandRegistry.register({



        id:

            "PASS",



        label:

            "PASS ✅",



        description:

            "Confirm current milestone.",



        handler:

            () => {


                return {


                    command:

                        "PASS",


                    status:

                        "CONFIRMED"


                };


            },



        createdAt:

            Date.now()


    });







    commandRegistry.register({



        id:

            "NEXT",



        label:

            "NEXT 🚀",



        description:

            "Move to next milestone.",



        handler:

            () => {


                return {


                    command:

                        "NEXT",


                    status:

                        "CONTINUE"


                };


            },



        createdAt:

            Date.now()


    });







    commandRegistry.register({



        id:

            "DEBUG_BUILD",



        label:

            "DEBUG BUILD 🔍",



        description:

            "Analyze build errors.",



        handler:

            () => {


                return {


                    command:

                        "DEBUG_BUILD",


                    status:

                        "ANALYZING"


                };


            },



        createdAt:

            Date.now()


    });







    commandRegistry.register({



        id:

            "COMMIT_PUSH",



        label:

            "COMMIT PUSH 💾",



        description:

            "Prepare source control action.",



        handler:

            () => {


                return {


                    command:

                        "COMMIT_PUSH",


                    status:

                        "READY"


                };


            },



        createdAt:

            Date.now()


    });







    commandRegistry.register({



        id:

            "AUTONOMOUS_OPERATION",



        label:

            "AUTONOMOUS OPERATION 🧙",



        description:

            "Execute MysticOS autonomous runtime operation.",



        handler:

            () => {



                return runtimeAutonomousOperationController

                    .execute(

                        "Autonomous operation command"

                    );


            },



        createdAt:

            Date.now()


    });



}
    commandRegistry.register({
        id: "COUNCIL_WORK",
        label: "COUNCIL WORK",
        description:
            "Execute autonomous Council Work through the production Council Work boundary.",
        handler: async (payload?: unknown) => {
            return queryBus.executeAsync({
                name: "GET_BICANH_COUNCIL_WORK",
                payload: payload as CouncilWorkRequest,
            });
        },
        createdAt: Date.now(),
    });
