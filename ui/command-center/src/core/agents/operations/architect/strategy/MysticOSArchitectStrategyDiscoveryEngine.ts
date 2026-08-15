import type {
    MysticOSArchitectCycleEvidence,
    MysticOSArchitectStrategy
} from "./MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyMemory
} from "./MysticOSArchitectStrategyMemory";

export class MysticOSArchitectStrategyDiscoveryEngine {

    private readonly memory:
        MysticOSArchitectStrategyMemory;

    constructor(
        memory:
            MysticOSArchitectStrategyMemory
    ){

        this.memory =
            memory;

    }

    discover(
        evidence:
            MysticOSArchitectCycleEvidence[]
    ):MysticOSArchitectStrategy[] {

        for (
            const item
            of evidence
        ){

            this.memory.remember(
                item
            );

        }

        return this.memory
            .list()
            .sort(
                (
                    left,
                    right
                ) =>
                    right.averageAlignment -
                    left.averageAlignment
            );

    }

    reusableStrategies(){

        return this.memory
            .list()
            .filter(
                strategy =>
                    strategy.reusable
            );

    }

}
