# tools/dev/mck-operation-architect-021-strategy-portfolio.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-021 ==="
Write-Host "Architect Strategy Portfolio & Diversity Intelligence Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/strategy-portfolio"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Portfolio Contract"

@"
import type {
    MysticOSArchitectStrategyLifecycleState
} from "../strategy-lifecycle/MysticOSArchitectStrategyLifecycle";

export interface MysticOSArchitectPortfolioStrategy {

    strategyId:string;

    capabilities:string[];

    lifecycle:
        MysticOSArchitectStrategyLifecycleState;

    healthScore:number;

    averageAlignment:number;

    risk:
        "LOW"
        | "MEDIUM"
        | "HIGH";

}

export interface MysticOSArchitectStrategyPortfolio {

    totalStrategies:number;

    activeStrategies:number;

    degradedStrategies:number;

    suspendedStrategies:number;

    retiredStrategies:number;

    capabilityCoverage:
        Record<string,number>;

    uniqueCapabilities:string[];

    coverageScore:number;

    diversityScore:number;

    concentrationRisk:number;

    blindSpotCapabilities:string[];

    healthScore:number;

    generatedAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPortfolio.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Portfolio Analyzer"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPortfolioAnalyzer.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Portfolio Intelligence"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPortfolioIntelligence.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Portfolio Adapter"

@"
import {
    MysticOSArchitectStrategyPortfolioAnalyzer
} from "./MysticOSArchitectStrategyPortfolioAnalyzer";

import {
    MysticOSArchitectStrategyPortfolioIntelligence
} from "./MysticOSArchitectStrategyPortfolioIntelligence";

export class MysticOSArchitectStrategyPortfolioAdapter {

    private readonly analyzer:
        MysticOSArchitectStrategyPortfolioAnalyzer;

    private readonly intelligence:
        MysticOSArchitectStrategyPortfolioIntelligence;

    constructor(){

        this.analyzer =
            new MysticOSArchitectStrategyPortfolioAnalyzer();

        this.intelligence =
            new MysticOSArchitectStrategyPortfolioIntelligence();

    }

    analyze(
        strategies:any[],
        requiredCapabilities:string[] = []
    ){

        const portfolio =
            this.analyzer.analyze(
                strategies,
                requiredCapabilities
            );

        const recommendations =
            this.intelligence.recommend(
                portfolio
            );

        return {

            portfolio,

            recommendations

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPortfolioAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Portfolio Test"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectStrategyPortfolio.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-021 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-021 Complete"
Write-Host ""