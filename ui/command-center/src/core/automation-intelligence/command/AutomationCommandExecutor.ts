import type {

    AutomationCommand

}

from "./AutomationCommand";


import {

    automationIntelligenceOrchestrator

}

from "../orchestrator";





export class AutomationCommandExecutor {



    execute(

        command:AutomationCommand

    ){



        const result =

            automationIntelligenceOrchestrator.execute();





        return {


            commandId:

                command.id,



            result



        };



    }



}





export const automationCommandExecutor =

    new AutomationCommandExecutor();

