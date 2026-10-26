import { runtimeCommandRegistry } from "./RuntimeCommandRegistry";
// src/core/commands/RuntimeCommandBus.ts


import type {

    RuntimeCommand

}

from "./RuntimeCommand";



import {

    commandExecutor

}

from "./CommandExecutor";



export type CommandHandler =

(

    command: RuntimeCommand

)

=> void;



export class RuntimeCommandBus {



    private handlers:

    CommandHandler[] = [];




    register(

        handler: CommandHandler

    ){

        this.handlers.push(

            handler

        );

    }




    constructor(){


        this.register(

            command => {


                commandExecutor.execute({

                    commandId:
                        command.id,


                    actorId:
                        "FOUNDER-001",


                });


            }

        );


    }




    dispatch(

        command: RuntimeCommand

    ){
        runtimeCommandRegistry.execute(command.type, command.payload);


        this.handlers.forEach(

            handler =>

                handler(command)

        );


    }


}




export const runtimeCommandBus =

new RuntimeCommandBus();