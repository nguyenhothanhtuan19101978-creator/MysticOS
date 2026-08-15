import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyResolutionEngine
} from "./MysticOSArchitectStrategyResolutionEngine";

export class MysticOSArchitectStrategyResolutionAdapter {

    private readonly engine:
        MysticOSArchitectStrategyResolutionEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectStrategyResolutionEngine();

    }

    resolve(
        strategies:
            MysticOSArchitectStrategy[]
    ){

        return this.engine.resolve(
            strategies
        );

    }

}
