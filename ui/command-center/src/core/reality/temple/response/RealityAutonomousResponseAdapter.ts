import type {
    RealityEvolutionPresenceState
} from "../presence/RealityEvolutionPresenceState";

import type {
    RealityAutonomousResponseContract
} from "./RealityAutonomousResponseContract";

export class RealityAutonomousResponseAdapter {

    adapt(
        state: RealityEvolutionPresenceState
    ): RealityAutonomousResponseContract {

        const intensity =
            Math.max(
                0,
                Math.min(
                    100,
                    state.presence.resonanceLevel
                )
            );

        const responseAllowed =
            state.active &&
            state.presence.interactionAvailable;

        return {

            responseMode:
                responseAllowed
                    ? "adaptive"
                    : "passive",

            evolutionState:
                state.presence.evolutionState,

            responseIntensity:
                intensity,

            responseAllowed,

            governanceStatus:
                responseAllowed
                    ? "eligible"
                    : "blocked"

        };
    }
}
