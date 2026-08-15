import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectPlanningContext
} from "./MysticOSArchitectPlanningContext";

import {
    MysticOSArchitectContextAwareStrategySelector
} from "./MysticOSArchitectContextAwareStrategySelector";

export class MysticOSArchitectContextSelectionAdapter {

    private readonly selector:
        MysticOSArchitectContextAwareStrategySelector;

    constructor(){

        this.selector =
            new MysticOSArchitectContextAwareStrategySelector();

    }

    select(
        strategies:
            MysticOSArchitectStrategy[],

        context:
            MysticOSArchitectPlanningContext
    ){

        return this.selector.select(
            strategies,
            context
        );

    }

}
