// src/core/commands/handlers/RuntimeCommandHandlers.ts


import {

    runtimeCommandRegistry

}

from "../RuntimeCommandRegistry";



import {

    logRuntimeActivity

}

from "../../events";

import {
    queryBus
} from "../../communication/queryBus";

import type {
    CouncilWorkRequest
} from "../../council/work/CouncilWorkContract";

runtimeCommandRegistry.register(
    "COUNCIL_WORK",
    async (payload?: unknown) => {

        return await queryBus.executeAsync({
            name: "GET_BICANH_COUNCIL_WORK",
            payload: payload as CouncilWorkRequest,
        });

    }
);



runtimeCommandRegistry.register(

    "REFRESH_RUNTIME",

    ()=>{


        logRuntimeActivity(

            "Runtime",

            "Runtime refresh requested",

            "SYSTEM"

        );


    }

);





runtimeCommandRegistry.register(

    "CLEAR_EVENTS",

    ()=>{


        logRuntimeActivity(

            "Runtime",

            "Event clear requested",

            "SYSTEM"

        );


    }

);





runtimeCommandRegistry.register(

    "INITIALIZE_SPATIAL",

    ()=>{


        logRuntimeActivity(

            "Spatial",

            "Spatial initialization requested",

            "WORLD"

        );


    }

);





runtimeCommandRegistry.register(

    "ACTIVATE_COMPANION",

    ()=>{


        logRuntimeActivity(

            "Companion",

            "Companion activation requested",

            "AI"

        );


    }

);