// src/core/commands/registerCommands.ts

import "./handlers/RuntimeHealingCommandHandlers";
import "./handlers/RuntimeCommandHandlers";
import {
    registerRuntimeCommandService
} from "./RuntimeCommandService";

let initialized = false;

export function registerCommands(): void {

    if(initialized){

        return;

    }

    initialized = true;


    registerRuntimeCommandService();

}
