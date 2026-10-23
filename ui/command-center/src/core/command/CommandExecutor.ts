// src/core/command/CommandExecutor.ts


/**
 * Command Executor Core
 *
 * MCK-002.8.5.2
 *
 * Executes MysticOS commands
 * and tracks execution history.
 */



import {

    commandRegistry

} from "./CommandRegistry";







export type ExecutionStatus =

    | "SUCCESS"

    | "FAILED"

    | "NOT_FOUND";







export interface CommandExecutionResult {


    id:string;


    commandId:string;


    status:
        ExecutionStatus;


    result?:unknown;


    error?:string;


    timestamp:number;


}







export class CommandExecutor {



    private executions:
        CommandExecutionResult[] =
        [];







    /**
     * Validate command
     */
    validate(

        commandId:string

    ):boolean {


        return (

            commandRegistry
                .get(commandId)

            !==

            undefined

        );

    }







    /**
     * Execute command
     */
    execute(

        commandId:string,

        payload?:unknown

    ):
    CommandExecutionResult {



        const command =
            commandRegistry
                .get(commandId);





        if(!command){



            const failed:
            CommandExecutionResult = {


                id:
                    crypto.randomUUID(),


                commandId,


                status:
                    "NOT_FOUND",


                error:
                    "Command not found.",


                timestamp:
                    Date.now()


            };



            this.executions.push(
                failed
            );



            return failed;

        }







        try {



            const result =

                command.handler(
                    payload
                );



            const execution:
            CommandExecutionResult = {


                id:
                    crypto.randomUUID(),


                commandId,


                status:
                    "SUCCESS",


                result,


                timestamp:
                    Date.now()


            };



            this.executions.push(
                execution
            );



            return execution;



        }

        catch(error){



            const execution:
            CommandExecutionResult = {


                id:
                    crypto.randomUUID(),


                commandId,


                status:
                    "FAILED",


                error:

                    error instanceof Error

                    ?

                    error.message

                    :

                    String(error),


                timestamp:
                    Date.now()


            };



            this.executions.push(
                execution
            );



            return execution;


        }

    }







    /**
     * Execution history
     */
    history():

    CommandExecutionResult[] {


        return [

            ...this.executions

        ];

    }







    /**
     * Executor status
     */
    status(){


        return {


            executions:
                this.executions.length,


            successful:

                this.executions.filter(

                    item =>

                    item.status
                    ===
                    "SUCCESS"

                ).length,


            failed:

                this.executions.filter(

                    item =>

                    item.status
                    ===
                    "FAILED"

                ).length


        };


    }


}







export const commandExecutor =
    new CommandExecutor();