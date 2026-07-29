import type {

    CommandIntent

}

from "./CommandIntent";





export class CommandIntentAnalyzer {



    analyze(

        input:string

    ):

    CommandIntent {



        return {


            id:

                crypto.randomUUID(),



            input,



            category:

                "automation",



            confidence:

                0.8,



            timestamp:

                Date.now()



        };



    }



}





export const commandIntentAnalyzer =

    new CommandIntentAnalyzer();

