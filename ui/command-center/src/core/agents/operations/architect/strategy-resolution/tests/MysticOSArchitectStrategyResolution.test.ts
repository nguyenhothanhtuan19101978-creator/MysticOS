import {
    MysticOSArchitectStrategyResolutionEngine
} from "../MysticOSArchitectStrategyResolutionEngine";

export function MysticOSArchitectStrategyResolutionTest(){

    const engine =
        new MysticOSArchitectStrategyResolutionEngine();

    const strategyA = {

        strategyId:
            "strategy-a",

        signature:
            "A",

        capabilities:[
            "WORKSHEET_ANALYSIS"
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

    const strategyB = {

        strategyId:
            "strategy-b",

        signature:
            "B",

        capabilities:[
            "WORKSHEET_ANALYSIS"
        ],

        supportingCycles:[
            "004",
            "005",
            "006"
        ],

        successCount:3,

        partialCount:0,

        failedCount:0,

        averageAlignment:75,

        confidence:
            "ESTABLISHED" as const,

        reusable:true,

        evidenceCount:3,

        createdAt:
            Date.now(),

        updatedAt:
            Date.now()

    };

    const result =
        engine.resolve([
            strategyA,
            strategyB
        ]);

    if (
        result.length !== 2
    ){

        throw new Error(
            "Both established strategies must be evaluated"
        );

    }

    const selected =
        result.filter(
            item =>
                item.selected
        );

    if (
        selected.length !== 1
    ){

        throw new Error(
            "Exactly one strategy must control planning"
        );

    }

    if (
        selected[0].strategyId !==
        "strategy-a"
    ){

        throw new Error(
            "Higher quality strategy must win conflict"
        );

    }

    const failedStrategy = {

        ...strategyB,

        strategyId:
            "strategy-failed",

        failedCount:1,

        reusable:false

    };

    const safeResult =
        engine.resolve([
            strategyA,
            failedStrategy
        ]);

    if (
        safeResult.some(
            item =>
                item.strategyId ===
                "strategy-failed" &&
                item.selected
        )
    ){

        throw new Error(
            "Non-reusable strategy must never be selected"
        );

    }

    return
        "MysticOS Architect Strategy Resolution PASS";

}
