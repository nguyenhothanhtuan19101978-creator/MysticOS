import type {

    FounderCommandContract

}
from "../commands/FounderCommandContract";



export const MYSTICOS_FOUNDER_COMMANDS:

FounderCommandContract[] = [


    {

        id:

            "system-overview",


        label:

            "System Overview",


        description:

            "Observe MysticOS runtime condition",


        visibility:

            "HIDDEN",


        enabled:

            true

    },


    {

        id:

            "constitution-view",


        label:

            "Constitution",


        description:

            "Observe constitutional intelligence",


        visibility:

            "HIDDEN",


        enabled:

            true

    },


    {

        id:

            "memory-domain",


        label:

            "Memory Domain",


        description:

            "Observe unified memory",


        visibility:

            "HIDDEN",


        enabled:

            true

    },


    {

        id:

            "agent-intelligence",


        label:

            "Agent Intelligence",


        description:

            "Observe agent ecosystem",


        visibility:

            "HIDDEN",


        enabled:

            true

    }

];