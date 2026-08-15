import type {
    MysticOSArchitectRealityObservation
} from "./MysticOSArchitectRealityObservation";

import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export class MysticOSArchitectRealityVerificationEngine {

    verify(
        executionId:string,
        capabilityId:string,
        observations:MysticOSArchitectRealityObservation[]
    ):MysticOSArchitectEvolutionVerification {

        if (
            observations.length ===
            0
        ){

            return {

                verificationId:
                    executionId +
                    "-verification-" +
                    Date.now(),

                executionId,

                capabilityId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    0,

                observedScore:
                    0,

                improvement:
                    0,

                regressionDetected:
                    false,

                evidenceCount:
                    0,

                confidence:
                    0,

                reason:
                    "No reality observations were supplied.",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        const valid =
            observations.filter(
                observation =>
                    observation.sealed
            );

        if (
            valid.length !==
            observations.length
        ){

            throw new Error(
                "All reality observations must be sealed."
            );

        }

        let baselineTotal = 0;
        let observedTotal = 0;
        let expectedTotal = 0;

        let regressionDetected =
            false;

        let confidenceTotal = 0;

        for (
            const observation
            of valid
        ){

            baselineTotal +=
                observation.baselineValue;

            observedTotal +=
                observation.observedValue;

            expectedTotal +=
                observation.expectedValue;

            confidenceTotal +=
                observation.confidence;

            const improvement =
                observation.direction ===
                "HIGHER_IS_BETTER"
                    ?
                    observation.observedValue -
                    observation.baselineValue
                    :
                    observation.baselineValue -
                    observation.observedValue;

            const expectedImprovement =
                observation.direction ===
                "HIGHER_IS_BETTER"
                    ?
                    observation.expectedValue -
                    observation.baselineValue
                    :
                    observation.baselineValue -
                    observation.expectedValue;

            if (
                improvement <
                0
            ){

                regressionDetected =
                    true;

            }

            if (
                expectedImprovement > 0 &&
                improvement <
                expectedImprovement * 0.5
            ){

                regressionDetected =
                    true;

            }

        }

        const baselineScore =
            baselineTotal /
            valid.length;

        const observedScore =
            observedTotal /
            valid.length;

        const expectedScore =
            expectedTotal /
            valid.length;

        const improvement =
            observedScore -
            baselineScore;

        const confidence =
            confidenceTotal /
            valid.length;

        let status:
            "PASS" |
            "FAIL" |
            "INCONCLUSIVE";

        let reason:string;

        if (
            regressionDetected
        ){

            status =
                "FAIL";

            reason =
                "Reality verification detected regression or insufficient expected improvement.";

        }
        else if (
            confidence <
            60
        ){

            status =
                "INCONCLUSIVE";

            reason =
                "Reality evidence confidence is below verification threshold.";

        }
        else if (
            observedScore >=
            expectedScore
        ){

            status =
                "PASS";

            reason =
                "Observed reality meets or exceeds expected evolution outcome.";

        }
        else {

            status =
                "INCONCLUSIVE";

            reason =
                "Observed improvement exists but does not yet satisfy the expected outcome.";

        }

        return {

            verificationId:
                executionId +
                "-verification-" +
                Date.now(),

            executionId,

            capabilityId,

            status,

            baselineScore,

            observedScore,

            improvement,

            regressionDetected,

            evidenceCount:
                valid.length,

            confidence,

            reason,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
