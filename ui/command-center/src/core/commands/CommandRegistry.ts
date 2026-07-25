// src/core/commands/CommandRegistry.ts


import type {

    RuntimeCommand

}

from "./RuntimeCommand";



export type CommandHandler =

(

    command:RuntimeCommand

)

=> void;





export class CommandRegistry {



    private handlers:

    Map<string,CommandHandler> = new Map();





    register(

        type:string,

        handler:CommandHandler

    ){


        this.handlers.set(

            type,

            handler

        );


    }





    get(

        type:string

    ){


        return this.handlers.get(

            type

        );


    }




}





export const commandRegistry =

new CommandRegistry();