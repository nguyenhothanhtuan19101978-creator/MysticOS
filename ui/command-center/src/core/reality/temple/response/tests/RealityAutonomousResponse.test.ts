import {
    RealityAutonomousResponseAdapter
} from "../RealityAutonomousResponseAdapter";

export function RealityAutonomousResponseTest() {

    const adapter =
        new RealityAutonomousResponseAdapter();

    const result =
        adapter.adapt({

            active: true,

            presence: {

                presenceMode: "visible",

                resonanceLevel: 90,

                interactionAvailable: true,

                evolutionState: "adaptive"

            }

        });

    return (
        result.responseMode === "adaptive" &&
        result.responseAllowed === true &&
        result.responseIntensity === 90 &&
        result.governanceStatus === "eligible"
    );
}
