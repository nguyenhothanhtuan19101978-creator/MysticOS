import {
    FounderZone
} from "../zones/FounderZone";

import {
    RuntimeZone
} from "../zones/RuntimeZone";

import {
    IntelligenceZone
} from "../zones/IntelligenceZone";

import {
    GovernanceZone
} from "../zones/GovernanceZone";

import {
    EvolutionZone
} from "../zones/EvolutionZone";

import {
    StrategicPlanningZone
} from "../zones/StrategicPlanningZone";


export function MysticCommandSpace() {

    return (

        <main

            data-mystic-command-space="grid"

            style={{

                width:
                    "100%",

                minHeight:
                    "100%",

                display:
                    "grid",

                gridTemplateColumns:
                    "repeat(auto-fit, minmax(240px, 1fr))",

                gap:
                    "16px",

                padding:
                    "16px",

                boxSizing:
                    "border-box",

                overflowX:
                    "hidden",

                overflowY:
                    "auto",

                alignItems:
                    "start"

            }}

        >

            <FounderZone />

            <RuntimeZone />

            <IntelligenceZone />

            <GovernanceZone />

            <EvolutionZone />

            <StrategicPlanningZone />

        </main>

    );

}