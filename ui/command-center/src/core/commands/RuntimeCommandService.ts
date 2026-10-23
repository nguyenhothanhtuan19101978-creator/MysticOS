// src/core/commands/RuntimeCommandService.ts

import {
    runtimeCommandBus
} from "./RuntimeCommandBus";

import {
    logRuntimeActivity
} from "../events";


let initialized = false;


export function registerRuntimeCommandService(): void {

    if(initialized){

        return;

    }


    initialized = true;


    runtimeCommandBus.register(

        command => {

            logRuntimeActivity(
                "Command",
                `Executed ${command.type}`,
                "COMMAND"
            );

        }

    );

}