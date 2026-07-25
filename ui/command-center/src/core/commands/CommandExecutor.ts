// src/core/commands/CommandExecutor.ts


import {

    commandRegistry

}

from "./CommandRegistry";



import {

    logRuntimeActivity

}

from "../events";



import type {

    RuntimeCommand

}

from "./RuntimeCommand";





export class CommandExecutor {



    execute(

        command:RuntimeCommand

    ){



        const handler =

        commandRegistry.get(

            command.type

        );





        if(!handler){


            logRuntimeActivity(

                "CommandExecutor",

                `Unknown command ${command.type}`,

                "ERROR"

            );


            return;

        }





        handler(

            command

        );





        logRuntimeActivity(

            "CommandExecutor",

            `Executed ${command.type}`,

            "COMMAND"

        );



    }



}





export const commandExecutor =

new CommandExecutor();