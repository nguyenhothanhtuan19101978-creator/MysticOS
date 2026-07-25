// src/core/commands/handlers/RuntimeCommandHandlers.ts


import {

    commandRegistry

}

from "../CommandRegistry";



import {

    logRuntimeActivity

}

from "../../events";





commandRegistry.register(

    "REFRESH_RUNTIME",

    ()=>{


        logRuntimeActivity(

            "Runtime",

            "Runtime refresh requested",

            "SYSTEM"

        );


    }

);





commandRegistry.register(

    "CLEAR_EVENTS",

    ()=>{


        logRuntimeActivity(

            "Runtime",

            "Event clear requested",

            "SYSTEM"

        );


    }

);





commandRegistry.register(

    "INITIALIZE_SPATIAL",

    ()=>{


        logRuntimeActivity(

            "Spatial",

            "Spatial initialization requested",

            "WORLD"

        );


    }

);





commandRegistry.register(

    "ACTIVATE_COMPANION",

    ()=>{


        logRuntimeActivity(

            "Companion",

            "Companion activation requested",

            "AI"

        );


    }

);