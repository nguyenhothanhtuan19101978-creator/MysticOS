import {
    runtimeCommandBus
} from "./RuntimeCommandBus";

import {
    logRuntimeActivity
} from "../events";

let registered = false;

export function registerRuntimeCommandService(): void {
    if (registered) {
        return;
    }

    registered = true;

    runtimeCommandBus.register(command => {
        logRuntimeActivity(
            "Command",
            "Executed " + command.type,
            "COMMAND"
        );
    });
}