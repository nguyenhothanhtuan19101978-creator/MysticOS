import type {
    FounderDecisionContext
} from "./FounderDecisionContextBuilder";


export interface FounderAwarenessGovernanceResult {

    allowed: boolean;

    reason: string;
}


export class FounderAwarenessGovernanceBoundary {


    private readonly protectedAuthority =
        "FOUNDER";


    validate(
        context: FounderDecisionContext
    ):
        FounderAwarenessGovernanceResult {


        if (
            context.authority !==
            this.protectedAuthority
        ) {

            return {

                allowed: false,

                reason:
                    "Founder awareness authority validation failed"
            };
        }


        return {

            allowed: true,

            reason:
                "Founder awareness boundary accepted"
        };
    }
}