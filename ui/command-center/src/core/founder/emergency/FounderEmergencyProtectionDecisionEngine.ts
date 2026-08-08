import type {
    FounderEmergencyAuthorityContext
} from "./FounderEmergencyAuthorityKernel";


export interface FounderEmergencyProtectionStrategy {

    requestId: string;

    strategy:
        | "MONITOR"
        | "PROTECT"
        | "PRESERVE_CONTINUITY";

    rationale: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEmergencyProtectionDecisionEngine {


    evaluate(
        context:
            FounderEmergencyAuthorityContext
    ):
        FounderEmergencyProtectionStrategy {


        if (
            !context.approved
        ) {

            return {

                requestId:
                    context.requestId,

                strategy:
                    "MONITOR",

                rationale:
                    "Emergency authority validation failed",

                authority:
                    "FOUNDER",

                timestamp:
                    Date.now()
            };
        }


        return {

            requestId:
                context.requestId,

            strategy:
                context.action ===
                "RESTORE_CONTINUITY"

                    ? "PRESERVE_CONTINUITY"

                    : "PROTECT",

            rationale:
                "Founder emergency protection strategy generated",

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}