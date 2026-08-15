import type {
    MysticOSArchitectStrategyPortfolio
} from "./MysticOSArchitectStrategyPortfolio";

export interface MysticOSArchitectPortfolioRecommendation {

    type:
        | "EXPAND_COVERAGE"
        | "REDUCE_CONCENTRATION"
        | "IMPROVE_DIVERSITY"
        | "MONITOR_DEGRADATION"
        | "HEALTHY";

    priority:
        "LOW"
        | "MEDIUM"
        | "HIGH";

    targetCapabilities:string[];

    reason:string;

}

export class MysticOSArchitectStrategyPortfolioIntelligence {

    recommend(
        portfolio:
            MysticOSArchitectStrategyPortfolio
    ):MysticOSArchitectPortfolioRecommendation[] {

        const recommendations:
            MysticOSArchitectPortfolioRecommendation[] = [];

        if (
            portfolio.blindSpotCapabilities.length > 0
        ){

            recommendations.push({

                type:
                    "EXPAND_COVERAGE",

                priority:
                    "HIGH",

                targetCapabilities:
                    portfolio.blindSpotCapabilities,

                reason:
                    "Required capabilities have no active strategy coverage."

            });

        }

        if (
            portfolio.concentrationRisk >= 70
        ){

            recommendations.push({

                type:
                    "REDUCE_CONCENTRATION",

                priority:
                    "HIGH",

                targetCapabilities:
                    portfolio.uniqueCapabilities,

                reason:
                    "Strategy portfolio is overly concentrated."

            });

        }

        if (
            portfolio.diversityScore < 50
        ){

            recommendations.push({

                type:
                    "IMPROVE_DIVERSITY",

                priority:
                    "MEDIUM",

                targetCapabilities:
                    portfolio.uniqueCapabilities,

                reason:
                    "Portfolio lacks sufficient strategy diversity."

            });

        }

        if (
            portfolio.degradedStrategies >
            0 ||
            portfolio.suspendedStrategies >
            0
        ){

            recommendations.push({

                type:
                    "MONITOR_DEGRADATION",

                priority:
                    "MEDIUM",

                targetCapabilities:
                    portfolio.uniqueCapabilities,

                reason:
                    "One or more strategies are degraded or suspended."

            });

        }

        if (
            recommendations.length === 0
        ){

            recommendations.push({

                type:
                    "HEALTHY",

                priority:
                    "LOW",

                targetCapabilities:
                    portfolio.uniqueCapabilities,

                reason:
                    "Strategy portfolio is currently balanced and healthy."

            });

        }

        return recommendations;

    }

}
