import type {
    MysticOSArchitectCycleEvidence,
    MysticOSArchitectStrategy
} from "./MysticOSArchitectStrategy";

export class MysticOSArchitectStrategyMemory {

    private readonly strategies =
        new Map<
            string,
            MysticOSArchitectStrategy
        >();

    remember(
        evidence:
            MysticOSArchitectCycleEvidence
    ):MysticOSArchitectStrategy {

        const signature =
            [...evidence.capabilities]
                .sort()
                .join("|");

        const existing =
            this.strategies.get(
                signature
            );

        if (
            !existing
        ){

            const strategy:
                MysticOSArchitectStrategy = {

                strategyId:
                    "strategy-" +
                    Date.now(),

                signature,

                capabilities:
                    [...evidence.capabilities],

                supportingCycles:[
                    evidence.cycleId
                ],

                successCount:
                    evidence.outcome ===
                    "SUCCESS"
                        ? 1
                        : 0,

                partialCount:
                    evidence.outcome ===
                    "PARTIAL"
                        ? 1
                        : 0,

                failedCount:
                    evidence.outcome ===
                    "FAILED"
                        ? 1
                        : 0,

                averageAlignment:
                    evidence.realityAlignment,

                confidence:
                    "CANDIDATE",

                reusable:false,

                evidenceCount:1,

                createdAt:
                    Date.now(),

                updatedAt:
                    Date.now()

            };

            this.strategies.set(
                signature,
                strategy
            );

            return strategy;

        }

        const evidenceCount =
            existing.evidenceCount + 1;

        const successCount =
            existing.successCount +
            (
                evidence.outcome ===
                "SUCCESS"
                    ? 1
                    : 0
            );

        const partialCount =
            existing.partialCount +
            (
                evidence.outcome ===
                "PARTIAL"
                    ? 1
                    : 0
            );

        const failedCount =
            existing.failedCount +
            (
                evidence.outcome ===
                "FAILED"
                    ? 1
                    : 0
            );

        const averageAlignment =
            Math.round(
                (
                    existing.averageAlignment *
                    existing.evidenceCount +
                    evidence.realityAlignment
                ) /
                evidenceCount
            );

        /*
         * Strategy confidence intentionally requires
         * repeated evidence.
         *
         * One successful cycle is not enough.
         */

        let confidence:
            "CANDIDATE"
            | "EMERGING"
            | "ESTABLISHED" =
                "CANDIDATE";

        if (
            evidenceCount >= 3 &&
            successCount >= 2 &&
            averageAlignment >= 70
        ){

            confidence =
                "ESTABLISHED";

        } else if (
            evidenceCount >= 2 &&
            successCount >= 1 &&
            averageAlignment >= 60
        ){

            confidence =
                "EMERGING";

        }

        const reusable =
            confidence ===
            "ESTABLISHED" &&
            failedCount === 0;

        const updated:
            MysticOSArchitectStrategy = {

            ...existing,

            supportingCycles:[
                ...existing.supportingCycles,
                evidence.cycleId
            ],

            successCount,

            partialCount,

            failedCount,

            averageAlignment,

            confidence,

            reusable,

            evidenceCount,

            updatedAt:
                Date.now()

        };

        this.strategies.set(
            signature,
            updated
        );

        return updated;

    }

    get(
        signature:string
    ){

        return this.strategies.get(
            signature
        );

    }

    list(){

        return [
            ...this.strategies.values()
        ];

    }

}
