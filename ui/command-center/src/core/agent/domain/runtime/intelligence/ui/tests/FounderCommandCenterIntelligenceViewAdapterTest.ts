/**
 * MCK-UI-003.13.2
 *
 * Founder Command Center Intelligence View Adapter Test
 */


import {
    FounderCommandCenterIntelligenceViewAdapter
}
from "../FounderCommandCenterIntelligenceViewAdapter";


const adapter =
    new FounderCommandCenterIntelligenceViewAdapter();



const view =
    adapter.adapt({

        surface:
            "founder-intelligence",

        availability:
            "available",

        health:
            "healthy",

        confidence:
            0.95,

        observation:
            "Intelligence surface active.",

        evidence: {

            count:
                3,

            latestSource:
                "runtime"

        },

        governance: {

            state:
                "observing",

            observation:
                "Governance monitoring active.",

            confidence:
                1

        }

    });



if (
    view.confidenceLabel !== "95%"
) {

    throw new Error(
        "View adapter confidence mapping failed"
    );

}


console.log(
    "FounderCommandCenterIntelligenceViewAdapterTest PASS",
    view
);
