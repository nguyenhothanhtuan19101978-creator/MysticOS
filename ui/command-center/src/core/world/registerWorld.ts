// src/core/world/registerWorld.ts


import type {
    World
} from "./World";



import {
    worldService
} from "../services";



export function registerWorld(){


    console.log(
        "🌌 Initializing MysticOS Worlds..."
    );



    const worlds: World[] = [



        {
            id:
            "founder-sanctum",

            name:
            "Founder Sanctum",

            description:
            "Private command space for Founder interaction",

            type:
            "command",

            portals: [],

            state:
            "offline"

        },



        {
            id:
            "command-center",

            name:
            "Command Center",

            description:
            "Central operational control space",

            type:
            "command",

            portals: [],

            state:
            "offline"

        },



        {
            id:
            "ai-council-space",

            name:
            "AI Council Space",

            description:
            "Home of MysticOS AI Council",

            type:
            "ai",

            portals: [],

            state:
            "offline"

        },



        {
            id:
            "knowledge-galaxy",

            name:
            "Knowledge Galaxy",

            description:
            "Universal knowledge repository",

            type:
            "knowledge",

            portals: [],

            state:
            "offline"

        },



        {
            id:
            "simulation-lab",

            name:
            "Simulation Lab",

            description:
            "Strategic simulation environment",

            type:
            "simulation",

            portals: [],

            state:
            "offline"

        }


    ];



    for(
        const world of worlds
    ){

        worldService.registerWorld(
            world
        );

    }



    console.log(
        "🌌 World Registry READY"
    );


}