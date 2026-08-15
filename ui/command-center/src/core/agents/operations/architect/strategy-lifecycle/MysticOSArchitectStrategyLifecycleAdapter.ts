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
