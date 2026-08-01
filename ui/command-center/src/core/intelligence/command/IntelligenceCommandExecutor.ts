/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandExecutor
 *
 * Executes registered intelligence commands.
 *
 * MCK-027.2
 */


import {
    IntelligenceCommandRegistry
}
from "./IntelligenceCommandRegistry";


import type {
    IntelligenceCommandResult
}
from "./IntelligenceCommandResult";






export class IntelligenceCommandExecutor {



    private readonly registry:
        IntelligenceCommandRegistry;






    constructor(

        registry:
            IntelligenceCommandRegistry

    ){


        this.registry =
            registry;


    }









    async execute(

        commandId:string,

        payload?:
            unknown

    ):
    Promise<IntelligenceCommandResult> {



        const command =
            this.registry.resolve(
                commandId
            );





        if(!command){


            return {


                success:false,


                diagnostics:[

                    `Command not found: ${commandId}`

                ]


            };


        }






        try {


            return await command.execute(
                payload
            );



        }
        catch(error){



            return {


                success:false,


                diagnostics:[

                    error instanceof Error

                    ?

                    error.message

                    :

                    String(error)

                ]


            };


        }



    }





}