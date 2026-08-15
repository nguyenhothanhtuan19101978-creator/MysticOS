# tools/dev/mck-operation-architect-020-strategy-lifecycle.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-020 ==="
Write-Host "Architect Strategy Lifecycle & Retirement Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/strategy-lifecycle"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Lifecycle Contract"

@"
export type MysticOSArchitectStrategyLifecycleState =
    | "CANDIDATE"
    | "ACTIVE"
    | "DEGRADED"
    | "SUSPENDED"
    | "RETIRED";

export interface MysticOSArchitectStrategyHealthEvidence {

    strategyId:string;

    realityAlignment:number;

    outcome:
        "SUCCESS"
        | "PARTIAL"
        | "FAILED";

    consecutiveFailures:number;

    recentEvidenceCount:number;

    createdAt:number;

}

export interface MysticOSArchitectStrategyLifecycle {

    strategyId:string;

    state:
        MysticOSArchitectStrategyLifecycleState;

    healthScore:number;

    consecutiveFailures:number;

    totalEvidence:number;

    reason:string;

    updatedAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyLifecycle.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Lifecycle Evaluator"

@"
import type {
    MysticOSArchitectStrategyHealthEvidence,
    MysticOSArchitectStrategyLifecycle
} from "./MysticOSArchitectStrategyLifecycle";

export class MysticOSArchitectStrategyLifecycleEvaluator {

    evaluate(
        current:
            MysticOSArchitectStrategyLifecycle,

        evidence:
            MysticOSArchitectStrategyHealthEvidence
    ):MysticOSArchitectStrategyLifecycle {

        const healthScore =
            Math.max(
                0,
                Math.min(
                    100,
                    Math.round(
                        evidence.realityAlignment
                    )
                )
            );

        let state =
            current.state;

        let reason =
            "Strategy remains healthy.";

        const failures =
            evidence.outcome ===
            "FAILED"
                ? current.consecutiveFailures + 1
                : 0;

        if (
            current.state ===
            "RETIRED"
        ){

            return {

                ...current,

                healthScore,

                totalEvidence:
                    current.totalEvidence + 1,

                reason:
                    "Retired strategies cannot be automatically reactivated.",

                updatedAt:
                    Date.now()

            };

        }

        if (
            failures >= 3
        ){

            state =
                "RETIRED";

            reason =
                "Strategy produced three consecutive failures.";

        } else if (
            failures >= 2
        ){

            state =
                "SUSPENDED";

            reason =
                "Repeated failures require strategy suspension.";

        } else if (
            failures === 1 ||
            healthScore < 60
        ){

            state =
                "DEGRADED";

            reason =
                "Recent reality evidence indicates strategy degradation.";

        } else if (
            healthScore >= 80 &&
            evidence.outcome ===
            "SUCCESS"
        ){

            state =
                "ACTIVE";

            reason =
                "Recent reality evidence confirms strategy health.";

        }

        return {

            ...current,

            state,

            healthScore,

            consecutiveFailures:
                failures,

            totalEvidence:
                current.totalEvidence + 1,

            reason,

            updatedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyLifecycleEvaluator.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Lifecycle Registry"

@"
import type {
    MysticOSArchitectStrategyHealthEvidence,
    MysticOSArchitectStrategyLifecycle,
    MysticOSArchitectStrategyLifecycleState
} from "./MysticOSArchitectStrategyLifecycle";

import {
    MysticOSArchitectStrategyLifecycleEvaluator
} from "./MysticOSArchitectStrategyLifecycleEvaluator";

export class MysticOSArchitectStrategyLifecycleRegistry {

    private readonly strategies =
        new Map<
            string,
            MysticOSArchitectStrategyLifecycle
        >();

    private readonly evaluator:
        MysticOSArchitectStrategyLifecycleEvaluator;

    constructor(){

        this.evaluator =
            new MysticOSArchitectStrategyLifecycleEvaluator();

    }

    register(
        strategyId:string
    ):MysticOSArchitectStrategyLifecycle {

        const existing =
            this.strategies.get(
                strategyId
            );

        if (
            existing
        ){

            return existing;

        }

        const lifecycle:
            MysticOSArchitectStrategyLifecycle = {

            strategyId,

            state:
                "CANDIDATE",

            healthScore:0,

            consecutiveFailures:0,

            totalEvidence:0,

            reason:
                "Strategy registered as candidate.",

            updatedAt:
                Date.now()

        };

        this.strategies.set(
            strategyId,
            lifecycle
        );

        return lifecycle;

    }

    activate(
        strategyId:string
    ){

        const current =
            this.strategies.get(
                strategyId
            ) ||
            this.register(
                strategyId
            );

        if (
            current.state ===
            "RETIRED"
        ){

            return current;

        }

        const active = {

            ...current,

            state:
                "ACTIVE" as const,

            reason:
                "Strategy activated by promotion.",

            updatedAt:
                Date.now()

        };

        this.strategies.set(
            strategyId,
            active
        );

        return active;

    }

    observe(
        evidence:
            MysticOSArchitectStrategyHealthEvidence
    ){

        const current =
            this.strategies.get(
                evidence.strategyId
            ) ||
            this.register(
                evidence.strategyId
            );

        const updated =
            this.evaluator.evaluate(
                current,
                evidence
            );

        this.strategies.set(
            evidence.strategyId,
            updated
        );

        return updated;

    }

    get(
        strategyId:string
    ){

        return this.strategies.get(
            strategyId
        );

    }

    activeStrategies(){

        return [
            ...this.strategies.values()
        ].filter(
            strategy =>
                strategy.state ===
                "ACTIVE"
        );

    }

    list(){

        return [
            ...this.strategies.values()
        ];

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyLifecycleRegistry.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Lifecycle Adapter"

@"
import {
    MysticOSArchitectStrategyLifecycleRegistry
} from "./MysticOSArchitectStrategyLifecycleRegistry";

import type {
    MysticOSArchitectStrategyHealthEvidence
} from "./MysticOSArchitectStrategyLifecycle";

export class MysticOSArchitectStrategyLifecycleAdapter {

    private readonly registry:
        MysticOSArchitectStrategyLifecycleRegistry;

    constructor(){

        this.registry =
            new MysticOSArchitectStrategyLifecycleRegistry();

    }

    register(
        strategyId:string
    ){

        return this.registry.register(
            strategyId
        );

    }

    activate(
        strategyId:string
    ){

        return this.registry.activate(
            strategyId
        );

    }

    observe(
        evidence:
            MysticOSArchitectStrategyHealthEvidence
    ){

        return this.registry.observe(
            evidence
        );

    }

    active(){

        return this.registry.activeStrategies();

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyLifecycleAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Lifecycle Test"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectStrategyLifecycle.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-020 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-020 Complete"
Write-Host ""