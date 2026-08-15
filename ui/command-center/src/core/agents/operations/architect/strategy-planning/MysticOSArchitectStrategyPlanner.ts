import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectStrategyGuidance
} from "./MysticOSArchitectStrategyGuidance";

export class MysticOSArchitectStrategyPlanner {

    guide(
        strategy:
            MysticOSArchitectStrategy
    ):MysticOSArchitectStrategyGuidance {

        if (
            strategy.confidence !==
            "ESTABLISHED"
        ){

            return {

                strategyId:
                    strategy.strategyId,

                applied:false,

                confidence:
                    strategy.confidence,

                reason:
                    "Strategy does not have sufficient repeated evidence.",

                recommendedCapabilities:[],

                evidenceCycles:
                    [...strategy.supportingCycles]

            };

        }

        if (
            !strategy.reusable
        ){

            return {

                strategyId:
                    strategy.strategyId,

                applied:false,

                confidence:
                    strategy.confidence,

                reason:
                    "Strategy contains failure evidence and is not reusable.",

                recommendedCapabilities:[],

                evidenceCycles:
                    [...strategy.supportingCycles]

            };

        }

        return {

            strategyId:
                strategy.strategyId,

            applied:true,

            confidence:
                strategy.confidence,

            reason:
                "Established strategy is eligible to guide planning.",

            recommendedCapabilities:
                [...strategy.capabilities],

            evidenceCycles:
                [...strategy.supportingCycles]

        };

    }

}
