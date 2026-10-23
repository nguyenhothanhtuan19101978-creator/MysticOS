// src/core/command/CommandRegistry.ts


/**
 * Command Registry Core
 *
 * MCK-002.8.5.1
 *
 * Stores and manages MysticOS commands.
 */



export type CommandHandler = (

    payload?: unknown

) => unknown;







export interface MysticCommand {


    id:string;


    label:string;


    description:string;


    handler:
        CommandHandler;


    createdAt:number;


}







export class CommandRegistry {



    private commands:
        MysticCommand[] =
        [];







    /**
     * Register command
     */
    register(

        command:
        MysticCommand

    ):MysticCommand {



        const exists =

            this.commands.find(

                item =>

                item.id === command.id

            );



        if(exists){

            return exists;

        }



        this.commands.push(
            command
        );



        return command;

    }







    /**
     * Get command
     */
    get(

        id:string

    ):
    MysticCommand | undefined {



        return this.commands.find(

            command =>

            command.id === id

        );

    }







    /**
     * Remove command
     */
    remove(

        id:string

    ):boolean {



        const before =
            this.commands.length;



        this.commands =

            this.commands.filter(

                command =>

                command.id !== id

            );



        return (

            this.commands.length
            <
            before

        );

    }







    /**
     * All commands
     */
    all():

    MysticCommand[] {


        return [

            ...this.commands

        ];

    }







    /**
     * Clear registry
     */
    clear():void {


        this.commands = [];

    }







    /**
     * Registry status
     */
    status(){


        return {


            total:
                this.commands.length


        };

    }


}







export const commandRegistry =
    new CommandRegistry();