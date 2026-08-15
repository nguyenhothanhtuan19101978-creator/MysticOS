import {
    MysticOSArchitectStrategyMemory
} from "../MysticOSArchitectStrategyMemory";

export function MysticOSArchitectStrategyMemoryTest(){

    const memory =
        new MysticOSArchitectStrategyMemory();

    const base = {

        planId:
            "plan-strategy",

        capabilities:[
            "WORKSHEET_INGESTION",
            "CAPABILITY_GAP_DETECTION",
            "IMPROVEMENT_IMPACT_PREDICTION"
        ],

        lessons:[
            "Historical evidence available."
        ],

        reusablePatterns:[
            "Evidence-driven improvement."
        ]

    };

    const first =
        memory.remember({

            ...base,

            cycleId:
                "cycle-001",

            outcome:
                "SUCCESS",

            realityAlignment:
                90,

            createdAt:
                Date.now()

        });

    if (
        first.confidence !==
        "CANDIDATE"
    ){

        throw new Error(
            "Single cycle must remain CANDIDATE"
        );

    }

    if (
        first.reusable
    ){

        throw new Error(
            "Single cycle must not become reusable strategy"
        );

    }

    const second =
        memory.remember({

            ...base,

            cycleId:
                "cycle-002",

            outcome:
                "SUCCESS",

            realityAlignment:
                85,

            createdAt:
                Date.now()

        });

    if (
        second.confidence !==
        "EMERGING"
    ){

        throw new Error(
            "Two successful cycles should become EMERGING"
        );

    }

    const third =
        memory.remember({

            ...base,

            cycleId:
                "cycle-003",

            outcome:
                "SUCCESS",

            realityAlignment:
                95,

            createdAt:
                Date.now()

        });

    if (
        third.confidence !==
        "ESTABLISHED"
    ){

        throw new Error(
            "Repeated successful cycles should become ESTABLISHED"
        );

    }

    if (
        !third.reusable
    ){

        throw new Error(
            "Established successful strategy should be reusable"
        );

    }

    const failed =
        memory.remember({

            ...base,

            cycleId:
                "cycle-004",

            outcome:
                "FAILED",

            realityAlignment:
                20,

            createdAt:
                Date.now()

        });

    if (
        failed.reusable
    ){

        throw new Error(
            "Strategy with failure evidence must not remain reusable"
        );

    }

    return
        "MysticOS Architect Strategy Memory PASS";

}
