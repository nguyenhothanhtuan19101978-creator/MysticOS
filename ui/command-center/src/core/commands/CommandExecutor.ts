import {

  commandRegistry,

} from "./CommandRegistry";



import {

  securityAudit,

} from "../security";



export interface CommandExecutionRequest {


  commandId: string;


  actorId: string;


}



export interface CommandExecutionResult {


  success: boolean;


  commandId: string;


  message: string;


}



class CommandExecutor {



  execute(

    request:
      CommandExecutionRequest

  ): CommandExecutionResult {



    const command =
      commandRegistry.get(

        request.commandId

      );



    if(!command){


      securityAudit.record({

        actorId:
          request.actorId,

        type:
          "access_denied",

        description:
          `Unknown command: ${request.commandId}`,

      });



      return {

        success:false,

        commandId:
          request.commandId,

        message:
          "Command not found",

      };

    }



    securityAudit.record({

      actorId:
        request.actorId,

      type:
        "access_granted",

      description:
        `Executed command: ${command.title}`,

    });



    return {


      success:true,


      commandId:
        command.id,


      message:
        `Command ${command.title} executed`,

    };


  }


}



export const commandExecutor =
new CommandExecutor();