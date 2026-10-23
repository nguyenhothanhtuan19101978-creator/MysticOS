// src/core/commands/handlers/RuntimeHealingCommandHandlers.ts


import {

    runtimeCommandRegistry

}

from "../RuntimeCommandRegistry";



import {

    logRuntimeActivity

}

from "../../events";



import {

    Kernel

}

from "../../kernel/Kernel";



import {

    RuntimeHealingKernelService

}

from "../../runtime/RuntimeHealingKernelService";






function getHealingService():

RuntimeHealingKernelService {



    const kernel =

        Kernel.getInstance();



    return kernel.get<RuntimeHealingKernelService>(

        "runtime-healing"

    );


}








/**
 * Runtime Healing Status
 */
runtimeCommandRegistry.register(

    "RUNTIME_HEALING_STATUS",

    ()=>{


        const service =

            getHealingService();



        const status =

            service.command.status();



        logRuntimeActivity(

            "RuntimeHealing",

            "Healing status requested",

            "SYSTEM"

        );



        console.log(

            status

        );


    }

);








/**
 * Runtime Healing Analyze
 */
runtimeCommandRegistry.register(

    "RUNTIME_HEALING_ANALYZE",

    async ()=>{


        const service =

            getHealingService();



        const result =

            await service.command.analyze();



        logRuntimeActivity(

            "RuntimeHealing",

            "Healing analysis requested",

            "INTELLIGENCE"

        );



        console.log(

            result

        );


    }

);








/**
 * Runtime Healing Execute
 */
runtimeCommandRegistry.register(

    "RUNTIME_HEALING_EXECUTE",

    async ()=>{


        const service =

            getHealingService();



        const result =

            await service.command.execute();



        logRuntimeActivity(

            "RuntimeHealing",

            "Healing execution requested",

            "SYSTEM"

        );



        console.log(

            result

        );


    }

);