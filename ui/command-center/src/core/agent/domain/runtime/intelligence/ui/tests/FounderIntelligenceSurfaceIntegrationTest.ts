/**
 * MCK-UI-003.13.3
 *
 * Founder Intelligence Surface Integration Test
 */

import {
    createFounderCommandCenterIntelligenceRuntimeBinding
}
from "../FounderCommandCenterIntelligenceRuntimeBinding";

import {
    FounderCommandCenterIntelligenceViewAdapter
}
from "../FounderCommandCenterIntelligenceViewAdapter";



const surface = {


    getStatus() {


        return {


            domain:
                "runtime",


            health:
                "healthy" as const,


            confidence:
                0.97,


            observation:
                "Runtime intelligence observation active."

        };

    },


    getEvidence() {


        return [


            {


                id:
                    "runtime-evidence-001",


                source:
                    "runtime",


                category:
                    "runtime" as const,


                severity:
                    "info" as const,


                timestamp:
                    Date.now()

            }

        ];

    },


    getGovernanceState() {


        return {


            state:
                "observing" as const,


            observation:
                "Governance boundary preserved.",


            confidence:
                1

        };

    }

};



const binding =
    createFounderCommandCenterIntelligenceRuntimeBinding(
        surface
    );



const panelState =
    binding.gateway.getIntelligencePanelState();



const surfaceState = {


    surface:
        "founder-intelligence" as const,


    availability:
        "available" as const,


    health:
        panelState.health as "healthy",


    confidence:
        panelState.confidence,


    observation:
        panelState.observation,


    evidence: {


        count:
            panelState.evidenceCount,


        latestSource:
            "runtime"

    },


    governance: {


        state:
            panelState.governanceState,


        observation:
            "Governance boundary preserved.",


        confidence:
            1

    }

};



const adapter =
    new FounderCommandCenterIntelligenceViewAdapter();



const view =
    adapter.adapt(
        surfaceState
    );



if (
    view.header !==
    "Founder Intelligence"
) {

    throw new Error(
        "Founder Intelligence Surface integration failed"
    );

}



if (
    view.confidenceLabel !==
    "97%"
) {

    throw new Error(
        "Confidence propagation failed"
    );

}



console.log(
    "FounderIntelligenceSurfaceIntegrationTest PASS",
    view
);