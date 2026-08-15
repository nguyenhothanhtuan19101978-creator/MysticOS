import type {
    MysticOSArchitectCycleEvidence
} from "./MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyMemory
} from "./MysticOSArchitectStrategyMemory";

import {
    MysticOSArchitectStrategyDiscoveryEngine
} from "./MysticOSArchitectStrategyDiscoveryEngine";

export class MysticOSArchitectStrategyMemoryAdapter {

    private readonly memory:
        MysticOSArchitectStrategyMemory;

    private readonly discovery:
        MysticOSArchitectStrategyDiscoveryEngine;

    constructor(){

        this.memory =
            new MysticOSArchitectStrategyMemory();

        this.discovery =
            new MysticOSArchitectStrategyDiscoveryEngine(
                this.memory
            );

    }

    learn(
        evidence:
            MysticOSArchitectCycleEvidence[]
    ){

        return this.discovery.discover(
            evidence
        );

    }

    reusable(){

        return this.discovery
            .reusableStrategies();

    }

}
