import type {

    CommandResult

}

from "./CommandResult";


import type {

    CommandFeedback

}

from "./CommandFeedback";





export class CommandFeedbackLoop {



    analyze(

        result:CommandResult

    ):

    CommandFeedback {



        const qualityScore =

            result.success

            ?

            1

            :

            0;



        return {


            commandId:

                result.commandId,


            qualityScore,


            insight:

                result.success

                ?

                "Command execution successful"

                :

                "Command requires improvement",


            timestamp:

                Date.now()



        };


    }



}





export const commandFeedbackLoop =

    new CommandFeedbackLoop();

