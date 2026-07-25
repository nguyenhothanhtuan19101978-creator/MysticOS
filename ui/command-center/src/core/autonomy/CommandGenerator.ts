// src/core/autonomy/CommandGenerator.ts


import type {

    PlannedAction

}

from "./ActionPlanner";



import type {

    RuntimeCommand

}

from "../commands";





export class CommandGenerator {



    generate(

        action:PlannedAction

    ):RuntimeCommand {



        return {


            id:

            crypto.randomUUID(),



            type:

            action.type,



            source:

            "AutonomousSystem",



            timestamp:

            Date.now(),



            payload:

            action.payload


        };


    }



}





export const commandGenerator =

new CommandGenerator();