import type {
    MysticOSArchitectRealityObservation
} from "./MysticOSArchitectRealityObservation";

import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export class MysticOSArchitectVerificationRegistry {

    private readonly observations =
        new Map<
            string,
            MysticOSArchitectRealityObservation
        >();

    private readonly verifications =
        new Map<
            string,
            MysticOSArchitectEvolutionVerification
        >();

    registerObservation(
        observation:MysticOSArchitectRealityObservation
    ){

        if (
            !observation.sealed
        ){

            throw new Error(
                "Only sealed observations may be registered."
            );

        }

        this.observations.set(
            observation.observationId,
            observation
        );

        return observation;

    }

    registerVerification(
        verification:MysticOSArchitectEvolutionVerification
    ){

        if (
            !verification.sealed
        ){

            throw new Error(
                "Only sealed verification results may be registered."
            );

        }

        this.verifications.set(
            verification.verificationId,
            verification
        );

        return verification;

    }

    getExecutionObservations(
        executionId:string
    ){

        return [
            ...this.observations.values()
        ].filter(
            observation =>
                observation.executionId ===
                executionId
        );

    }

    getExecutionVerification(
        executionId:string
    ){

        return [
            ...this.verifications.values()
        ].find(
            verification =>
                verification.executionId ===
                executionId
        );

    }

}
