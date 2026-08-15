import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

export class MysticOSArchitectPairCapabilityBoundary {

    evaluate(
        state:MysticOSArchitectPairCapabilityState
    ){

        if (
            !state.sealed
        ){

            throw new Error(
                "Unsealed pair capability state is invalid."
            );

        }

        switch (
            state.state
        ){

            case "SYNCHRONIZED":

                return {

                    state:
                        state.state,

                    executionAllowed:
                        true,

                    requiresDeliberation:
                        false,

                    reason:
                        "Pair capability is synchronized."

                };

            case "DIVERGED":

                return {

                    state:
                        state.state,

                    executionAllowed:
                        false,

                    requiresDeliberation:
                        true,

                    reason:
                        "Architect capabilities diverged and require pair deliberation."

                };

            case "PENDING":

                return {

                    state:
                        state.state,

                    executionAllowed:
                        false,

                    requiresDeliberation:
                        false,

                    reason:
                        "Pair capability synchronization is incomplete."

                };

            default:

                return {

                    state:
                        state.state,

                    executionAllowed:
                        false,

                    requiresDeliberation:
                        true,

                    reason:
                        "Pair capability is blocked."

                };

        }

    }

}
