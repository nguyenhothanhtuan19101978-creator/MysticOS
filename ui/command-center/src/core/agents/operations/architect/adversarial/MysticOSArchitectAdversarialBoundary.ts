import type {
    MysticOSArchitectIndependentReview
} from "./MysticOSArchitectIndependentReview";

import type {
    MysticOSArchitectAdversarialChallenge
} from "./MysticOSArchitectAdversarialChallenge";

export class MysticOSArchitectAdversarialBoundary {

    validatePair(
        a:MysticOSArchitectIndependentReview,
        b:MysticOSArchitectIndependentReview
    ){

        if (
            a.pairId !==
            b.pairId
        ){

            return {

                allowed:false,

                reason:
                    "Reviews must belong to the same architect pair."

            };

        }

        if (
            a.architectId ===
            b.architectId
        ){

            return {

                allowed:false,

                reason:
                    "Dual review requires two distinct architects."

            };

        }

        if (
            a.proposalId !==
            b.proposalId
        ){

            return {

                allowed:false,

                reason:
                    "Both architects must review the same proposal."

            };

        }

        return {

            allowed:true,

            reason:
                "Independent dual-architect review is structurally valid."

        };

    }

    requiresResponse(
        challenge:MysticOSArchitectAdversarialChallenge
    ){

        return (
            challenge.requiresResponse
        );

    }

}
