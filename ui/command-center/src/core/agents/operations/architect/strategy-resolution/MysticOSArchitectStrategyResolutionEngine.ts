import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyConflictDetector
} from "./MysticOSArchitectStrategyConflictDetector";

import type {
    MysticOSArchitectStrategyResolution
} from "./MysticOSArchitectStrategyResolution";

export class MysticOSArchitectStrategyResolutionEngine {

    private readonly detector:
        MysticOSArchitectStrategyConflictDetector;

    constructor(){

        this.detector =
            new MysticOSArchitectStrategyConflictDetector();

    }

    resolve(
        strategies:
            MysticOSArchitectStrategy[]
    ):MysticOSArchitectStrategyResolution[] {

        const eligible =
            strategies.filter(
                strategy =>
                    strategy.confidence ===
                    "ESTABLISHED" &&
                    strategy.reusable
            );

        const resolutions =
            this.detector.detect(
                eligible
            );

        const ranked =
            resolutions
                .map(
                    resolution => {

                        const strategy =
                            eligible.find(
                                item =>
                                    item.strategyId ===
                                    resolution.strategyId
                            );

                        if (
                            !strategy
                        ){

                            return resolution;

                        }

                        const evidenceScore =
                            Math.min(
                                strategy.evidenceCount *
                                10,
                                30
                            );

                        const alignmentScore =
                            Math.min(
                                strategy.averageAlignment *
                                0.5,
                                50
                            );

                        const reliabilityPenalty =
                            strategy.failedCount *
                            20;

                        const conflictPenalty =
                            resolution.conflict ===
                            "SOFT"
                                ? 10
                                : 0;

                        const score =
                            Math.max(
                                0,
                                Math.round(
                                    evidenceScore +
                                    alignmentScore -
                                    reliabilityPenalty -
                                    conflictPenalty
                                )
                            );

                        return {

                            ...resolution,

                            score,

                            reason:
                                "Strategy ranked using evidence, alignment, reliability and conflict."

                        };

                    }
                )
                .sort(
                    (
                        left,
                        right
                    ) =>
                        right.score -
                        left.score
                );

        let selectedOne = false;

        return ranked.map(
            resolution => {

                /*
                 * Only the highest-ranked
                 * eligible strategy is selected.
                 *
                 * This prevents conflicting
                 * strategies from simultaneously
                 * controlling planning.
                 */

                if (
                    !selectedOne &&
                    resolution.score > 0
                ){

                    selectedOne = true;

                    return {

                        ...resolution,

                        selected:true

                    };

                }

                return resolution;

            }
        );

    }

}
