import type { MysticAgent } from "./Agent";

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
