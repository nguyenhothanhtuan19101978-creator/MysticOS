import type {
    MysticOSArchitectStrategyHealthEvidence,
    MysticOSArchitectStrategyLifecycle
} from "./MysticOSArchitectStrategyLifecycle";

export class MysticOSArchitectStrategyLifecycleEvaluator {

    evaluate(
        current:
            MysticOSArchitectStrategyLifecycle,

        evidence:
            MysticOSArchitectStrategyHealthEvidence
    ):MysticOSArchitectStrategyLifecycle {

        const healthScore =
            Math.max(
                0,
                Math.min(
                    100,
                    Math.round(
                        evidence.realityAlignment
                    )
                )
            );

        let state =
            current.state;

        let reason =
            "Strategy remains healthy.";

        const failures =
            evidence.outcome ===
            "FAILED"
                ? current.consecutiveFailures + 1
                : 0;

        if (
            current.state ===
            "RETIRED"
        ){

            return {

                ...current,

                healthScore,

                totalEvidence:
                    current.totalEvidence + 1,

                reason:
                    "Retired strategies cannot be automatically reactivated.",

                updatedAt:
                    Date.now()

            };

        }

        if (
            failures >= 3
        ){

            state =
                "RETIRED";

            reason =
                "Strategy produced three consecutive failures.";

        } else if (
            failures >= 2
        ){

            state =
                "SUSPENDED";

            reason =
                "Repeated failures require strategy suspension.";

        } else if (
            failures === 1 ||
            healthScore < 60
        ){

            state =
                "DEGRADED";

            reason =
                "Recent reality evidence indicates strategy degradation.";

        } else if (
            healthScore >= 80 &&
            evidence.outcome ===
            "SUCCESS"
        ){

            state =
                "ACTIVE";

            reason =
                "Recent reality evidence confirms strategy health.";

        }

        return {

            ...current,

            state,

            healthScore,

            consecutiveFailures:
                failures,

            totalEvidence:
                current.totalEvidence + 1,

            reason,

            updatedAt:
                Date.now()

        };

    }

}
