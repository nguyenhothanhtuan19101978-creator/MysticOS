import type {

    FounderCommand

}

from "./FounderCommand";





export class FounderCommandGateway {



    create(


        founderId:string,


        intent:string,


        priority:number


    ):

    FounderCommand {



        return {


            commandId:

                crypto.randomUUID(),


            founderId,


            intent,


            priority,


            requiresApproval:

                priority >= 8,


            timestamp:

                Date.now()



        };


    }



}





export const founderCommandGateway =

    new FounderCommandGateway();

