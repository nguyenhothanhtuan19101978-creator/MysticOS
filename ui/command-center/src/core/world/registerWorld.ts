// src/core/world/registerWorld.ts


import type {
    World
} from "./World";



/**
 * MysticOS Default World Definitions
 *
 * This file only provides
 * world configuration.
 *
 * It does NOT:
 *
 * - access services
 * - boot systems
 * - modify runtime
 *
 */


export function getDefaultWorlds():

World[] {



    return [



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



}