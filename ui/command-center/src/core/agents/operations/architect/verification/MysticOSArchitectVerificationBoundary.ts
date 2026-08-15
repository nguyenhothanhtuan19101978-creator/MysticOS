import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export class MysticOSArchitectVerificationBoundary {

    decide(
        verification:MysticOSArchitectEvolutionVerification
    ){

        if (
            !verification.sealed
        ){

            throw new Error(
                "Unsealed verification cannot control capability state."
            );

        }

        return {

            verificationId:
                verification.verificationId,

            activate:
                verification.status ===
                "PASS",

            rollback:
                verification.status ===
                "FAIL",

            continueCanary:
                verification.status ===
                "INCONCLUSIVE",

            requiresReview:
                verification.status !==
                "PASS",

            reason:
                verification.reason

        };

    }

}
