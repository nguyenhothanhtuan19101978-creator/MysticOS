import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectContextStrategyMatcher
} from "./MysticOSArchitectContextStrategyMatcher";

import type {
    MysticOSArchitectPlanningContext,
    MysticOSArchitectStrategyContextMatch
} from "./MysticOSArchitectPlanningContext";

export interface MysticOSArchitectContextSelectionResult {

    contextId:string;

    selectedStrategyId?:string;

    matches:
        MysticOSArchitectStrategyContextMatch[];

    strategyInfluenceApplied:boolean;

    reason:string;

}

export class MysticOSArchitectContextAwareStrategySelector {

    private readonly matcher:
        MysticOSArchitectContextStrategyMatcher;

    constructor(){

        this.matcher =
            new MysticOSArchitectContextStrategyMatcher();

    }

    select(
        strategies:
            MysticOSArchitectStrategy[],

        context:
            MysticOSArchitectPlanningContext
    ):MysticOSArchitectContextSelectionResult {

        const matches =
            strategies
                .map(
                    strategy =>
                        this.matcher.match(
                            strategy,
                            context
                        )
                )
                .sort(
                    (
                        left,
                        right
                    ) =>
                        right.compatibilityScore -
                        left.compatibilityScore
                );

        const selected =
            matches.find(
                match =>
                    match.compatible
            );

        return {

            contextId:
                context.contextId,

            selectedStrategyId:
                selected?.strategyId,

            matches,

            strategyInfluenceApplied:
                Boolean(
                    selected
                ),

            reason:
                selected
                    ? "Highest compatible strategy selected for current context."
                    : "No established strategy is sufficiently compatible with current context."

        };

    }

}
