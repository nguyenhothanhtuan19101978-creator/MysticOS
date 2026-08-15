import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

export class MysticOSArchitectAdaptiveReasoningGuard {

    validate(
        reasoning:MysticOSArchitectAdaptiveReasoning
    ){

        if (
            !reasoning.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed adaptive reasoning cannot influence architect cognition."

            };

        }

        if (
            reasoning.constitutionOverrideAllowed
        ){

            return {

                allowed:false,

                reason:
                    "Experience cannot override Constitution."

            };

        }

        if (
            reasoning.founderIntentOverrideAllowed
        ){

            return {

                allowed:false,

                reason:
                    "Experience cannot override verified Founder Intent."

            };

        }

        return {

            allowed:true,

            reason:
                "Adaptive reasoning may influence cognition as non-authoritative experience evidence."

        };

    }

}
