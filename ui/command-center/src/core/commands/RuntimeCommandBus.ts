// src/core/commands/RuntimeCommandBus.ts

import type {
    RuntimeCommand
} from "./RuntimeCommand";

import {
    runtimeCommandRegistry
} from "./RuntimeCommandRegistry";


export type CommandHandler = (
    command: RuntimeCommand
) => unknown | Promise<unknown>;


export class RuntimeCommandBus {

    private handlers:
        CommandHandler[] = [];


    register(
        handler: CommandHandler
    ): void {

        this.handlers.push(
            handler
        );

    }


    constructor(){

        this.register(

            command => {

                return runtimeCommandRegistry.execute(
                    command.type,
                    command.payload
                );

            }

        );

    }


    async dispatch(
        command: RuntimeCommand
    ): Promise<unknown[]> {

        return await Promise.all(

            this.handlers.map(

                handler =>
                    handler(command)

            )

        );

    }

}


export const runtimeCommandBus =
    new RuntimeCommandBus();