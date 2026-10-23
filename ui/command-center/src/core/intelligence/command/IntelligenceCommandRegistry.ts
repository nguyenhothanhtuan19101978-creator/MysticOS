/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandRegistry
 *
 * Stores and resolves executable commands.
 *
 * MCK-027.1
 */



import type {
    IntelligenceCommand
}
from "./IntelligenceCommand";






export class IntelligenceCommandRegistry {



    private readonly commands:
        Map<string, IntelligenceCommand>;





    constructor(){


        this.commands =
            new Map();


    }








    register(

        command: IntelligenceCommand

    ):
    void {


        this.commands.set(

            command.id,

            command

        );


    }









    resolve(

        id:string

    ):
    IntelligenceCommand | undefined {


        return this.commands.get(
            id
        );


    }









    list():

    IntelligenceCommand[] {


        return Array.from(

            this.commands.values()

        );


    }









    has(

        id:string

    ):
    boolean {


        return this.commands.has(
            id
        );


    }



}