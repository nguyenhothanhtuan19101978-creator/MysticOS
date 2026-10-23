import type {

    FounderCommand

}

from "../founder-command/FounderCommand";


import type {

    CommandApproval

}

from "./CommandApproval";





export class CommandExecutionBridge {



    approve(


        command:FounderCommand


    ):

    CommandApproval {



        const approved =

            !command.requiresApproval;



        return {


            commandId:

                command.commandId,


            approved,


            reviewer:

                "Founder Authority Guard",


            reason:


                approved

                ?

                "Command approved for execution"

                :

                "Requires higher authority approval",


            timestamp:

                Date.now()



        };


    }



}





export const commandExecutionBridge =

    new CommandExecutionBridge();

