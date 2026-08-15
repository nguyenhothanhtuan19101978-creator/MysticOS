import {
    MysticOSArchitectStrategyLifecycleRegistry
} from "../MysticOSArchitectStrategyLifecycleRegistry";

export function MysticOSArchitectStrategyLifecycleTest(){

    const registry =
        new MysticOSArchitectStrategyLifecycleRegistry();

    registry.register(
        "strategy-001"
    );

    const active =
        registry.activate(
            "strategy-001"
        );

    if (
        active.state !==
        "ACTIVE"
    ){

        throw new Error(
            "Promoted strategy must become ACTIVE"
        );

    }

    const healthy =
        registry.observe({

            strategyId:
                "strategy-001",

            realityAlignment:
                92,

            outcome:
                "SUCCESS",

            consecutiveFailures:
                0,

            recentEvidenceCount:
                1,

            createdAt:
                Date.now()

        });

    if (
        healthy.state !==
        "ACTIVE"
    ){

        throw new Error(
            "Healthy strategy must remain ACTIVE"
        );

    }

    const degraded =
        registry.observe({

            strategyId:
                "strategy-001",

            realityAlignment:
                55,

            outcome:
                "FAILED",

            consecutiveFailures:
                1,

            recentEvidenceCount:
                1,

            createdAt:
                Date.now()

        });

    if (
        degraded.state !==
        "DEGRADED"
    ){

        throw new Error(
            "First failure must degrade strategy"
        );

    }

    const suspended =
        registry.observe({

            strategyId:
                "strategy-001",

            realityAlignment:
                40,

            outcome:
                "FAILED",

            consecutiveFailures:
                2,

            recentEvidenceCount:
                2,

            createdAt:
                Date.now()

        });

    if (
        suspended.state !==
        "SUSPENDED"
    ){

        throw new Error(
            "Repeated failures must suspend strategy"
        );

    }

    const retired =
        registry.observe({

            strategyId:
                "strategy-001",

            realityAlignment:
                20,

            outcome:
                "FAILED",

            consecutiveFailures:
                3,

            recentEvidenceCount:
                3,

            createdAt:
                Date.now()

        });

    if (
        retired.state !==
        "RETIRED"
    ){

        throw new Error(
            "Three consecutive failures must retire strategy"
        );

    }

    const reactivationAttempt =
        registry.activate(
            "strategy-001"
        );

    if (
        reactivationAttempt.state !==
        "RETIRED"
    ){

        throw new Error(
            "Retired strategy must not auto-reactivate"
        );

    }

    return
        "MysticOS Architect Strategy Lifecycle PASS";

}
