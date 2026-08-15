import {
    MysticOSArchitectStrategyPortfolioAnalyzer
} from "../MysticOSArchitectStrategyPortfolioAnalyzer";

import {
    MysticOSArchitectStrategyPortfolioIntelligence
} from "../MysticOSArchitectStrategyPortfolioIntelligence";

export function MysticOSArchitectStrategyPortfolioTest(){

    const analyzer =
        new MysticOSArchitectStrategyPortfolioAnalyzer();

    const intelligence =
        new MysticOSArchitectStrategyPortfolioIntelligence();

    const strategies = [

        {

            strategyId:
                "strategy-001",

            capabilities:[
                "WORKSHEET_ANALYSIS",
                "CAPABILITY_GAP_DETECTION"
            ],

            lifecycle:
                "ACTIVE" as const,

            healthScore:
                92,

            averageAlignment:
                94,

            risk:
                "LOW" as const

        },

        {

            strategyId:
                "strategy-002",

            capabilities:[
                "WORKSHEET_ANALYSIS"
            ],

            lifecycle:
                "ACTIVE" as const,

            healthScore:
                88,

            averageAlignment:
                90,

            risk:
                "LOW" as const

        },

        {

            strategyId:
                "strategy-003",

            capabilities:[
                "CAPABILITY_GAP_DETECTION"
            ],

            lifecycle:
                "DEGRADED" as const,

            healthScore:
                50,

            averageAlignment:
                55,

            risk:
                "MEDIUM" as const

        }

    ];

    const portfolio =
        analyzer.analyze(
            strategies,
            [
                "WORKSHEET_ANALYSIS",
                "CAPABILITY_GAP_DETECTION",
                "PREDICTIVE_ANALYSIS"
            ]
        );

    if (
        portfolio.activeStrategies !==
        2
    ){

        throw new Error(
            "Portfolio must count active strategies correctly"
        );

    }

    if (
        !portfolio.blindSpotCapabilities.includes(
            "PREDICTIVE_ANALYSIS"
        )
    ){

        throw new Error(
            "Missing capability must be detected as blind spot"
        );

    }

    const recommendations =
        intelligence.recommend(
            portfolio
        );

    if (
        !recommendations.some(
            recommendation =>
                recommendation.type ===
                "EXPAND_COVERAGE"
        )
    ){

        throw new Error(
            "Portfolio must recommend capability expansion"
        );

    }

    if (
        !recommendations.some(
            recommendation =>
                recommendation.type ===
                "MONITOR_DEGRADATION"
        )
    ){

        throw new Error(
            "Degraded strategies must trigger monitoring"
        );

    }

    return
        "MysticOS Architect Strategy Portfolio PASS";

}
