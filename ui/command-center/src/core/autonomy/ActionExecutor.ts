// src/core/autonomy/ActionExecutor.ts


import {

    runtimeCommandBus

}

from "../commands";



import {

    commandGenerator

}

from "./CommandGenerator";



import type {

    PlannedAction

}

from "./ActionPlanner";



import type {

    ExecutionResult

}

from "./ExecutionResult";





export class ActionExecutor {



    execute(

        action:PlannedAction

    ):ExecutionResult {



        const command =

        commandGenerator.generate(

            action

        );





        runtimeCommandBus.dispatch(

            command

        );





        return {


            success:true,


            action:

            action.type,


            message:

            "Action executed",


            timestamp:

            Date.now()


        };


    }



}





export const actionExecutor =

new ActionExecutor();