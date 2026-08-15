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
