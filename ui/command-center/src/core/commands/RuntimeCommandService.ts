// src/core/commands/RuntimeCommandService.ts


import {

    runtimeCommandBus

}

from "./RuntimeCommandBus";



import {

    logRuntimeActivity

}

from "../events";





runtimeCommandBus.register(

    command => {



        logRuntimeActivity(

            "Command",

            `Executed ${command.type}`,

            "COMMAND"

        );



    }

);