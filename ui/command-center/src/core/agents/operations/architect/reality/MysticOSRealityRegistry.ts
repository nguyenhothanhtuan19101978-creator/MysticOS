import type {
    MysticOSRealityObservation,
    MysticOSRealityVerification
} from "./MysticOSRealityVerification";

export class MysticOSRealityRegistry {

    private readonly observations =
        new Map<
            string,
            MysticOSRealityObservation
        >();

    private readonly verifications =
        new Map<
            string,
            MysticOSRealityVerification
        >();

    registerObservation(
        observation:MysticOSRealityObservation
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
        verification:MysticOSRealityVerification
    ){

        if (
            !verification.sealed
        ){

            throw new Error(
                "Only sealed verifications may be registered."
            );

        }

        this.verifications.set(
            verification.verificationId,
            verification
        );

        return verification;

    }

    getObservations(
        decisionId:string
    ){

        return [
            ...this.observations.values()
        ].filter(
            observation =>
                observation.decisionId ===
                decisionId
        );

    }

    getVerifications(
        decisionId:string
    ){

        return [
            ...this.verifications.values()
        ].filter(
            verification =>
                verification.decisionId ===
                decisionId
        );

    }

}
