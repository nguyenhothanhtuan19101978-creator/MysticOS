import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectPlanningContext,
    MysticOSArchitectStrategyContextMatch
} from "./MysticOSArchitectPlanningContext";

export class MysticOSArchitectContextStrategyMatcher {

    match(
        strategy:
            MysticOSArchitectStrategy,

        context:
            MysticOSArchitectPlanningContext
    ):MysticOSArchitectStrategyContextMatch {

        const required =
            new Set(
                context.requiredCapabilities
            );

        const provided =
            new Set(
                strategy.capabilities
            );

        const matchedCapabilities =
            [
                ...required
            ].filter(
                capability =>
                    provided.has(
                        capability
                    )
            );

        const missingCapabilities =
            [
                ...required
            ].filter(
                capability =>
                    !provided.has(
                        capability
                    )
            );

        const capabilityScore =
            required.size === 0
                ? 100
                : Math.round(
                    matchedCapabilities.length /
                    required.size *
                    100
                );

        const alignmentScore =
            Math.round(
                strategy.averageAlignment
            );

        const compatibilityScore =
            Math.round(
                capabilityScore *
                0.6 +
                alignmentScore *
                0.4
            );

        const compatible =
            strategy.confidence ===
                "ESTABLISHED" &&
            strategy.reusable &&
            missingCapabilities.length === 0 &&
            compatibilityScore >= 70;

        return {

            strategyId:
                strategy.strategyId,

            compatible,

            compatibilityScore,

            matchedCapabilities,

            missingCapabilities,

            reason:
                compatible
                    ? "Strategy is compatible with current planning context."
                    : "Strategy does not sufficiently match the current context."

        };

    }

}
