/**
 * MCK-UI-003.13.2
 *
 * Founder Command Center Intelligence View Adapter
 *
 * Responsibility:
 * - Transform surface state into UI view representation.
 *
 * Boundary:
 * Adapter translates.
 * UI renders.
 */


import type {
    FounderIntelligenceSurfaceState
}
from "./FounderIntelligenceSurfaceState";


import type {
    FounderCommandCenterIntelligenceViewModel
}
from "./FounderCommandCenterIntelligenceViewModel";



export class FounderCommandCenterIntelligenceViewAdapter {


    adapt(
        state:
            FounderIntelligenceSurfaceState
    ):
        FounderCommandCenterIntelligenceViewModel {


        return {

            header:
                "Founder Intelligence",


            health:
                state.health,


            confidenceLabel:
                `${Math.round(state.confidence * 100)}%`,


            observation:
                state.observation,


            evidenceSummary:
                `${state.evidence.count} evidence records`,


            governanceSummary:
                state.governance.observation

        };

    }

}
