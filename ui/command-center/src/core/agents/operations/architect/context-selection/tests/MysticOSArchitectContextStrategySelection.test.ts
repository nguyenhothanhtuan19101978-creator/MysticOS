import {
    MysticOSArchitectContextAwareStrategySelector
} from "../MysticOSArchitectContextAwareStrategySelector";

export function MysticOSArchitectContextStrategySelectionTest(){

    const selector =
        new MysticOSArchitectContextAwareStrategySelector();

    const operationalStrategy = {

        strategyId:
            "strategy-operational",

        signature:
            "OPERATIONAL",

        capabilities:[
            "WORKSHEET_ANALYSIS",
            "CAPABILITY_GAP_DETECTION"
        ],

        supportingCycles:[
            "001",
            "002",
            "003"
        ],

        successCount:3,

        partialCount:0,

        failedCount:0,

        averageAlignment:95,

        confidence:
            "ESTABLISHED" as const,

        reusable:true,

        evidenceCount:3,

        createdAt:
            Date.now(),

        updatedAt:
            Date.now()

    };

    const unrelatedStrategy = {

        ...operationalStrategy,

        strategyId:
            "strategy-unrelated",

        capabilities:[
            "CIVILIZATION_VISUALIZATION"
        ]

    };

    const context = {

        contextId:
            "context-operational-001",

        objective:
            "Analyze operational worksheet.",

        operationalState:
            "WORKSHEET_AVAILABLE",

        environmentSignals:[
            "NEW_WORKSHEET",
            "OPERATIONAL_DATA"
        ],

        constraints:[],

        requiredCapabilities:[
            "WORKSHEET_ANALYSIS",
            "CAPABILITY_GAP_DETECTION"
        ],

        riskTolerance:
            "MEDIUM" as const,

        createdAt:
            Date.now()

    };

    const result =
        selector.select(
            [
                unrelatedStrategy,
                operationalStrategy
            ],
            context
        );

    if (
        result.selectedStrategyId !==
        "strategy-operational"
    ){

        throw new Error(
            "Context-compatible strategy must be selected"
        );

    }

    if (
        !result.strategyInfluenceApplied
    ){

        throw new Error(
            "Compatible strategy must influence planning"
        );

    }

    const emptyContext = {

        ...context,

        contextId:
            "context-empty",

        requiredCapabilities:[
            "UNKNOWN_CAPABILITY"
        ]

    };

    const fallback =
        selector.select(
            [
                operationalStrategy
            ],
            emptyContext
        );

    if (
        fallback.strategyInfluenceApplied
    ){

        throw new Error(
            "Incompatible strategy must not influence planning"
        );

    }

    if (
        fallback.selectedStrategyId !==
        undefined
    ){

        throw new Error(
            "No compatible strategy should be selected"
        );

    }

    return
        "MysticOS Architect Context Strategy Selection PASS";

}
