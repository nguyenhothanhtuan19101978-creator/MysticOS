import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectStrategyResolution
} from "./MysticOSArchitectStrategyResolution";

export class MysticOSArchitectStrategyConflictDetector {

    detect(
        strategies:
            MysticOSArchitectStrategy[]
    ):MysticOSArchitectStrategyResolution[] {

        const capabilityOwners =
            new Map<string,string>();

        return strategies.map(
            strategy => {

                let conflict:
                    "NONE"
                    | "SOFT"
                    | "HARD" =
                        "NONE";

                for (
                    const capability
                    of strategy.capabilities
                ){

                    const owner =
                        capabilityOwners.get(
                            capability
                        );

                    if (
                        owner &&
                        owner !==
                        strategy.strategyId
                    ){

                        conflict =
                            "SOFT";

                    }

                }

                for (
                    const capability
                    of strategy.capabilities
                ){

                    capabilityOwners.set(
                        capability,
                        strategy.strategyId
                    );

                }

                return {

                    strategyId:
                        strategy.strategyId,

                    selected:false,

                    score:0,

                    risk:
                        strategy.failedCount > 0
                            ? "HIGH"
                            : strategy.averageAlignment < 75
                                ? "MEDIUM"
                                : "LOW",

                    conflict,

                    reason:
                        conflict === "SOFT"
                            ? "Strategy overlaps another strategy."
                            : "No direct strategy conflict detected."

                };

            }
        );

    }

}
