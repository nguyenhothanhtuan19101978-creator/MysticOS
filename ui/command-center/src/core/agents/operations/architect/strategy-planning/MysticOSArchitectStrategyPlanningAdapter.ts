import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyPlanner
} from "./MysticOSArchitectStrategyPlanner";

import type {
    MysticOSArchitectGuidedPlanningContext
} from "./MysticOSArchitectGuidedPlanningContext";

export class MysticOSArchitectStrategyPlanningAdapter {

    private readonly planner:
        MysticOSArchitectStrategyPlanner;

    constructor(){

        this.planner =
            new MysticOSArchitectStrategyPlanner();

    }

    buildContext(
        objective:string,

        strategies:
            MysticOSArchitectStrategy[]
    ):MysticOSArchitectGuidedPlanningContext {

        const guidance =
            strategies.map(
                strategy =>
                    this.planner.guide(
                        strategy
                    )
            );

        const selectedCapabilities =
            [
                ...new Set(
                    guidance
                        .filter(
                            item =>
                                item.applied
                        )
                        .flatMap(
                            item =>
                                item.recommendedCapabilities
                        )
                )
            ];

        return {

            planningContextId:
                "guided-planning-" +
                Date.now(),

            objective,

            strategyGuidance:
                guidance,

            selectedCapabilities,

            strategyInfluenceApplied:
                selectedCapabilities.length >
                0,

            createdAt:
                Date.now()

        };

    }

}
