import type {
    MysticOSArchitectPortfolioStrategy,
    MysticOSArchitectStrategyPortfolio
} from "./MysticOSArchitectStrategyPortfolio";

export class MysticOSArchitectStrategyPortfolioAnalyzer {

    analyze(
        strategies:
            MysticOSArchitectPortfolioStrategy[],

        requiredCapabilities:
            string[] = []
    ):MysticOSArchitectStrategyPortfolio {

        const active =
            strategies.filter(
                strategy =>
                    strategy.lifecycle ===
                    "ACTIVE"
            );

        const degraded =
            strategies.filter(
                strategy =>
                    strategy.lifecycle ===
                    "DEGRADED"
            );

        const suspended =
            strategies.filter(
                strategy =>
                    strategy.lifecycle ===
                    "SUSPENDED"
            );

        const retired =
            strategies.filter(
                strategy =>
                    strategy.lifecycle ===
                    "RETIRED"
            );

        const capabilityCoverage:
            Record<string,number> = {};

        for (
            const strategy of active
        ){

            for (
                const capability
                of strategy.capabilities
            ){

                capabilityCoverage[capability] =
                    (
                        capabilityCoverage[capability] ||
                        0
                    ) + 1;

            }

        }

        const uniqueCapabilities =
            Object.keys(
                capabilityCoverage
            );

        const blindSpotCapabilities =
            requiredCapabilities.filter(
                capability =>
                    !capabilityCoverage[
                        capability
                    ]
            );

        const coverageScore =
            requiredCapabilities.length === 0
                ? 100
                : Math.round(
                    (
                        requiredCapabilities.length -
                        blindSpotCapabilities.length
                    ) /
                    requiredCapabilities.length *
                    100
                );

        const totalCoverage =
            uniqueCapabilities.length === 0
                ? 0
                : uniqueCapabilities.reduce(
                    (
                        total,
                        capability
                    ) =>
                        total +
                        capabilityCoverage[
                            capability
                        ],
                    0
                );

        const averageCoverage =
            uniqueCapabilities.length === 0
                ? 0
                : totalCoverage /
                    uniqueCapabilities.length;

        const redundantCapabilities =
            uniqueCapabilities.filter(
                capability =>
                    capabilityCoverage[
                        capability
                    ] > 1
            ).length;

        const diversityScore =
            uniqueCapabilities.length === 0
                ? 0
                : Math.round(
                    (
                        uniqueCapabilities.length /
                        Math.max(
                            active.length,
                            1
                        )
                    ) *
                    100
                );

        const concentrationRisk =
            active.length === 0
                ? 100
                : Math.round(
                    Math.min(
                        100,
                        (
                            1 /
                            Math.max(
                                averageCoverage,
                                1
                            )
                        ) *
                        100
                    )
                );

        const activeHealth =
            active.length === 0
                ? 0
                : active.reduce(
                    (
                        total,
                        strategy
                    ) =>
                        total +
                        strategy.healthScore,
                    0
                ) /
                active.length;

        const healthScore =
            Math.round(
                activeHealth *
                0.6 +
                coverageScore *
                0.25 +
                diversityScore *
                0.15
            );

        return {

            totalStrategies:
                strategies.length,

            activeStrategies:
                active.length,

            degradedStrategies:
                degraded.length,

            suspendedStrategies:
                suspended.length,

            retiredStrategies:
                retired.length,

            capabilityCoverage,

            uniqueCapabilities,

            coverageScore,

            diversityScore,

            concentrationRisk,

            blindSpotCapabilities,

            healthScore,

            generatedAt:
                Date.now()

        };

    }

}
