// src/core/spatial/registerPortals.ts


import type {
    Portal
} from "./Portal";


import {
    portalManager
} from "./PortalManager";


import {
    portalGraph
} from "./PortalNetwork";



export function registerPortals(){


    console.log(
        "🚪 Initializing MysticOS Portal Network..."
    );



    const portals: Portal[] = [



        {
            id:
            "founder-to-command",

            name:
            "Founder Command Gateway",

            fromWorld:
            "founder-sanctum",

            toWorld:
            "command-center",

            state:
            "closed"

        },



        {
            id:
            "command-to-council",

            name:
            "Council Gateway",

            fromWorld:
            "command-center",

            toWorld:
            "ai-council-space",

            state:
            "closed"

        },



        {
            id:
            "council-to-knowledge",

            name:
            "Knowledge Gateway",

            fromWorld:
            "ai-council-space",

            toWorld:
            "knowledge-galaxy",

            state:
            "closed"

        },



        {
            id:
            "knowledge-to-simulation",

            name:
            "Simulation Gateway",

            fromWorld:
            "knowledge-galaxy",

            toWorld:
            "simulation-lab",

            state:
            "closed"

        }


    ];



    for(
        const portal of portals
    ){


        portalManager.register(
            portal
        );


        portalGraph.addPortal(
            portal
        );


    }



    console.log(
        "🌌 Portal Network READY"
    );


}