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

            style={{

                width: "100%",

                height: "100%",

                display: "grid",

                gridTemplateColumns:
                    "repeat(2, minmax(0, 1fr))",

                gap: "16px",

                padding: "16px",

                boxSizing: "border-box",

                overflow: "auto"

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