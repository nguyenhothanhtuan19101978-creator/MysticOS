import type { MysticAgent }
from "../core/agents";

export const FounderAssistant:
MysticAgent = {

    id:"founder",

    name:"Founder Assistant",

    description:
    "Supports Founder",

    start() {

        console.log(
            "Founder Assistant READY"
        );

    },

    think() {

        console.log(
            "Founder Assistant THINKING..."
        );

    },

    stop(){}

};
const revenue =
memoryBus.recall("today.revenue");