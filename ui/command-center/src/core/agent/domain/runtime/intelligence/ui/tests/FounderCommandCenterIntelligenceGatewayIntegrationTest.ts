/**
 * MCK-UI-003.12.2
 *
 * Founder Command Center Intelligence Gateway Integration Test
 */


import {
    FounderCommandCenterIntelligenceGateway
}
from "../FounderCommandCenterIntelligenceGateway";


const panel = {

    getPanelState() {

        return {

            title:
                "Founder Intelligence Panel",

            health:
                "healthy",

            confidence:
                0.95,

            observation:
                "Runtime intelligence available.",

            evidenceCount:
                1,

            governanceState:
                "observing"

        };

    }

};



const gateway =
    new FounderCommandCenterIntelligenceGateway(
        panel
    );



const state =
    gateway.getIntelligencePanelState();



if (
    state.title !==
    "Founder Intelligence Panel"
) {

    throw new Error(
        "Founder intelligence panel integration failed"
    );

}


console.log(
    "FounderCommandCenterIntelligenceGatewayIntegrationTest PASS",
    state
);
